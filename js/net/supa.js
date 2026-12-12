// Minimal Supabase client (no dependencies): anonymous sign-in, token refresh, and RPC calls.
// Works in browsers and in Node 18+ (global fetch). Only the database functions in supabase/schema.sql are used.

export class OnlineError extends Error {
  constructor(message, { status = 0, offline = false } = {}) { super(message); this.status = status; this.offline = offline; }
}

const memoryStorage = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }; };

export function createClient({ url, key, storage, storageKey = 'odequest.auth', timeoutMs = 15000, onSignedOut = null }) {
  if (!url || !key) throw new OnlineError('Online play is not set up yet.');
  const base = url.replace(/\/+$/, '');
  const store = storage || (typeof localStorage !== 'undefined' ? localStorage : memoryStorage());
  let session = null;
  try { session = JSON.parse(store.getItem(storageKey) || 'null'); } catch { session = null; }
  const saveSession = (s) => { session = s; if (s) store.setItem(storageKey, JSON.stringify(s)); else store.removeItem(storageKey); };

  async function request(path, { body, token, method = 'POST' } = {}) {
    const headers = { apikey: key, 'Content-Type': 'application/json' };
    if (token) headers.Authorization = `Bearer ${token}`;
    const ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const t = ctl && setTimeout(() => ctl.abort(), timeoutMs);
    let res;
    try {
      res = await fetch(base + path, { method, headers, body: method === 'GET' ? undefined : JSON.stringify(body ?? {}), signal: ctl?.signal });
    } catch (e) {
      throw new OnlineError(e?.name === 'AbortError' ? 'The server took too long to answer. Check your connection.' : 'No connection to the game server. Check your internet.', { offline: true });
    } finally { if (t) clearTimeout(t); }
    const text = await res.text();
    let data = null;
    try { data = text ? JSON.parse(text) : null; } catch { data = text; }
    if (!res.ok) {
      const msg = (data && (data.message || data.msg || data.error_description || data.error)) || `Server error (${res.status})`;
      throw new OnlineError(String(msg), { status: res.status });
    }
    return data;
  }

  // what we keep of a Supabase session: tokens + who it is (anonymous guest device, or an email account)
  const toSession = (s, prev = null) => ({ access_token: s.access_token, refresh_token: s.refresh_token || prev?.refresh_token, expires_at: s.expires_at || Math.floor(Date.now() / 1000) + (s.expires_in || 3600),
    user: s.user?.id || prev?.user, anon: s.user ? s.user.is_anonymous !== false && !s.user.email : prev?.anon ?? true, email: s.user?.email || prev?.email || '', meta: s.user?.user_metadata || prev?.meta || {} });
  const q = (redirectTo) => (redirectTo ? `?redirect_to=${encodeURIComponent(redirectTo)}` : '');

  async function signIn() {
    // Supabase anonymous sign-in = POST /auth/v1/signup with no email/password
    try {
      const s = await request('/auth/v1/signup', { body: { data: {} } });
      if (!s?.access_token) throw new OnlineError('Sign-in failed: no session returned.');
      saveSession({ ...toSession(s), anon: true });
      return session;
    } catch (e) {
      if (/anonymous/i.test(e.message)) throw new OnlineError('Anonymous sign-ins are disabled. In Supabase: Authentication → Sign In / Providers → enable "Allow anonymous sign-ins".', { status: e.status });
      if (/invalid api key|no api key/i.test(e.message) || e.status === 401) throw new OnlineError('The Supabase key was rejected. Check the anon/publishable key in Online setup.', { status: e.status });
      throw e;
    }
  }

  async function refresh() {
    if (!session?.refresh_token) return signIn();
    try {
      const s = await request('/auth/v1/token?grant_type=refresh_token', { body: { refresh_token: session.refresh_token } });
      saveSession(toSession(s, session));
      return session;
    } catch (e) {
      if (e.offline) throw e;
      if (session.anon === false) { // an email account must never silently turn into a new anonymous one
        saveSession(null); onSignedOut?.();
        throw new OnlineError('Your sign-in has expired. Please sign in again.', { status: 401 });
      }
      saveSession(null); // refresh token no longer valid: start a fresh anonymous account
      return signIn();
    }
  }

  async function ensureSession() {
    if (!session) return signIn();
    if (session.expires_at && session.expires_at - 60 < Date.now() / 1000) return refresh();
    return session;
  }

  async function rpc(fn, args = {}) {
    await ensureSession();
    try {
      return await request(`/rest/v1/rpc/${fn}`, { body: args, token: session.access_token });
    } catch (e) {
      if (e.status === 401 || /jwt/i.test(e.message)) { await refresh(); return request(`/rest/v1/rpc/${fn}`, { body: args, token: session.access_token }); }
      if (e.status === 404 && /function|schema cache/i.test(e.message)) throw new OnlineError('The database is not set up yet: run supabase/schema.sql in the Supabase SQL Editor.', { status: 404 });
      throw e;
    }
  }

  // ---- email + password accounts (Supabase Auth) ----
  async function signUp({ email, password, data = {}, redirectTo }) {
    const s = await request(`/auth/v1/signup${q(redirectTo)}`, { body: { email, password, data } });
    if (s?.access_token) { saveSession(toSession(s)); return { session }; }
    return { confirm: true }; // the project asks new users to confirm their email first
  }
  async function signInWithPassword({ email, password }) {
    const s = await request('/auth/v1/token?grant_type=password', { body: { email, password } });
    saveSession(toSession(s)); return session;
  }
  const recover = (email, redirectTo) => request(`/auth/v1/recover${q(redirectTo)}`, { body: { email } });
  /** change password / profile data of the signed-in account */
  async function updateUser(attrs) {
    await ensureSession();
    const u = await request('/auth/v1/user', { method: 'PUT', body: attrs, token: session.access_token });
    saveSession(toSession({ access_token: session.access_token, refresh_token: session.refresh_token, expires_at: session.expires_at, user: u }, session));
    return session;
  }
  /** a session handed back in the URL by an email link (password reset, email confirmation) */
  async function adoptSession({ access_token, refresh_token, expires_in }) {
    const u = await request('/auth/v1/user', { method: 'GET', token: access_token });
    saveSession(toSession({ access_token, refresh_token, expires_in: +expires_in || 3600, user: u }));
    return session;
  }
  async function logout() {
    const t = session?.access_token;
    saveSession(null);
    if (t) { try { await request('/auth/v1/logout', { token: t }); } catch { /* signed out locally either way */ } }
  }

  return { rpc, ensureSession, signOut: () => saveSession(null), signUp, signInWithPassword, recover, updateUser, adoptSession, logout,
    get userId() { return session?.user || null; }, get session() { return session; } };
}
