// Online features on top of the Supabase client: settings, player profile, leaderboard and duels.
import { SUPABASE } from './config.js';
import { createClient, OnlineError } from './supa.js';
import { store, mergeProgress } from '../engine/store.js';
import { courses } from '../content/index.js';

const LS = typeof localStorage !== 'undefined' ? localStorage : null;
const CFG_KEY = 'odequest.online', PROFILE_KEY = 'odequest.profile';
const read = (k, d) => { try { return JSON.parse(LS?.getItem(k) || 'null') ?? d; } catch { return d; } };

export { OnlineError };

export function getConfig() {
  const o = read(CFG_KEY, {});
  return { url: (o.url || SUPABASE.url || '').trim(), key: (o.key || SUPABASE.key || '').trim(), fromFile: !o.url && !!SUPABASE.url };
}
export function setConfig({ url, key }) {
  url = (url || '').trim().replace(/\/+$/, ''); key = (key || '').trim();
  if (url && !/^https?:\/\/[^\s/]+/.test(url)) throw new OnlineError('The Project URL should look like https://abcdxyz.supabase.co');
  if (url && /service_role|sb_secret_/.test(key)) throw new OnlineError('That is a SECRET key. Use the anon / publishable key instead: secret keys must never go in an app.');
  LS?.setItem(CFG_KEY, JSON.stringify({ url, key }));
  client = null;
}
export const isConfigured = () => { const c = getConfig(); return !!(c.url && c.key); };

export const getProfile = () => ({ name: '', cls: '', avatar: '', ...read(PROFILE_KEY, {}) });
export function setProfile({ name, cls }) {
  name = (name || '').trim().slice(0, 24); cls = (cls || '').trim().toUpperCase().slice(0, 24);
  if (!name) throw new OnlineError('Please enter a name');
  LS?.setItem(PROFILE_KEY, JSON.stringify({ ...getProfile(), name, cls }));
  return { name, cls };
}

let client = null;
function api() {
  if (!client) { const c = getConfig(); client = createClient({ url: c.url, key: c.key, storage: authStore, onSignedOut: () => { try { dispatchEvent(new CustomEvent('odq:signedout')); } catch { /* not a browser */ } } }); }
  return client;
}

const totalStars = () => Object.values(store.get().levels).reduce((s, l) => s + (l.stars || 0), 0);

// push my XP/stars (safe to call often; errors are swallowed unless `loud`)
export async function syncPlayer({ loud = false } = {}) {
  const p = getProfile();
  if (!isConfigured() || !p.name) { if (loud) throw new OnlineError(!p.name ? 'Please enter a name' : 'Online play is not set up yet.'); return false; }
  try { await api().rpc('save_player', { p_name: p.name, p_class: p.cls, p_xp: store.get().xp, p_stars: totalStars() }); return true; }
  catch (e) { if (loud) throw e; return false; }
}
export const leaderboard = (cls = getProfile().cls, limit = 50) => api().rpc('leaderboard', { p_class: cls || '', p_limit: limit });
export const createDuel = (world, rounds = 5) => api().rpc('create_duel', { p_world: world, p_rounds: rounds });
export const joinDuel = (code) => api().rpc('join_duel', { p_code: code });
export const duelState = (code) => api().rpc('duel_state', { p_code: code });
export const submitDuel = (code, { score, answered, ms }) => api().rpc('submit_duel', { p_code: code, p_score: score, p_answered: answered, p_ms: Math.round(ms) });

// ---------- deterministic question set: both players get the same questions in the same order ----------
export function rng(seed) { // mulberry32
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const DUEL_TYPES = new Set(['mcq', 'input', 'gen']);
// "whole course" duel id: 'mix' for MATH 251 (kept for old duels), 'mix-<course>' for the others (≤ 16 chars for the server)
export const mixId = (c) => (c.id === 'math251' ? 'mix' : `mix-${c.id}`);
// boss questions are self-contained (no "problem" context needed), so duels draw from them
export function duelPool(worldId) {
  const mixOf = courses.find((c) => mixId(c) === worldId);
  const worlds = mixOf ? mixOf.worlds.filter((w) => !w.comingSoon) : courses.flatMap((c) => c.worlds).filter((w) => w.id === worldId);
  return worlds.flatMap((w) => w.levels.filter((l) => l.type === 'boss').flatMap((l) => l.steps.filter((s) => DUEL_TYPES.has(s.type) && (s.type !== 'gen' || ['mcq', 'input'].includes(s.make(rng(7)).type))).map((s) => ({ ...s, world: w }))));
}
export function duelQuestions(worldId, seed, rounds) {
  const pool = duelPool(worldId), rand = rng(seed);
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  // generated questions use the same seeded rng, so both players still get identical questions
  return pool.slice(0, Math.min(rounds, pool.length)).map((s) => (s.type === 'gen' ? { ...s.make(rand), world: s.world, generated: true } : s));
}
// 100 for a right answer + up to 50 speed bonus
export const DUEL_TIME = 60;
export const pointsFor = (ok, secondsUsed) => (ok ? 100 + Math.round(50 * Math.max(0, 1 - secondsUsed / DUEL_TIME)) : 0);
export function winner(d) {
  const h = d.host, g = d.guest; if (!g) return null;
  if (h.score !== g.score) return h.score > g.score ? 'host' : 'guest';
  if (h.ms !== g.ms) return h.ms < g.ms ? 'host' : 'guest';
  return 'draw';
}

// ======================= Explorer accounts (email + password, Supabase Auth) =======================
// Guests play exactly as before: progress on this device, an anonymous account for duels. An Explorer account adds a
// cloud save (supabase/accounts.sql) so progress follows the student, and carries over this device's guest progress
// and leaderboard entry. "Keep me logged in" off = the session lives in sessionStorage only and this device's copy of
// the progress is removed the next time the app starts without it (it is safe in the cloud).
const SS = typeof sessionStorage !== 'undefined' ? sessionStorage : null;
const REMEMBER_KEY = 'odequest.remember', OWNER_KEY = 'odequest.owner', GUEST_KEY = 'odequest.guest';
const authStore = {
  getItem: (k) => SS?.getItem(k) ?? LS?.getItem(k) ?? null,
  setItem: (k, v) => { const keep = LS?.getItem(REMEMBER_KEY) !== '0'; (keep ? LS : SS)?.setItem(k, v); (keep ? SS : LS)?.removeItem(k); },
  removeItem: (k) => { LS?.removeItem(k); SS?.removeItem(k); },
};
const session = () => { try { return isConfigured() ? api().session : null; } catch { return null; } };
export const accountsAvailable = () => isConfigured();
export const isSignedIn = () => session()?.anon === false;
export function account() {
  const s = session(); if (s?.anon !== false) return null;
  const p = getProfile();
  return { email: s.email, name: s.meta?.name || p.name || '', avatar: s.meta?.avatar || p.avatar || 'explorer' };
}
export const isGuest = () => LS?.getItem(GUEST_KEY) === '1';
export const setGuest = (on) => { if (on) LS?.setItem(GUEST_KEY, '1'); else LS?.removeItem(GUEST_KEY); };
export const setAvatar = (id) => { LS?.setItem(PROFILE_KEY, JSON.stringify({ ...getProfile(), avatar: id })); };
const siteURL = () => (typeof location !== 'undefined' ? location.origin + location.pathname : undefined);

/** Human, safe messages: never reveal whether an account exists, never echo secrets. */
export function authError(e, ctx = 'signin') {
  const m = String(e?.message || ''), code = e?.status;
  if (e?.offline) return "We couldn't reach the realm. Check your internet connection and try again.";
  if (code === 429 || /rate limit|too many/i.test(m)) return 'Too many attempts. Please wait a minute and try again.';
  if (/error sending|sending (confirmation|recovery|magic)|smtp|email.*(send|deliver)/i.test(m)) return "We couldn't send the email right now. Please try again in a few minutes, or play as a guest meanwhile.";
  if (/not confirmed/i.test(m)) return 'Please confirm your email first: open the link we sent you (check spam too), then sign in.';
  if (/invalid login|invalid_credentials|invalid grant/i.test(m)) return 'Your Explorer credentials could not be verified. Please check them and try again.';
  if (/already registered|already exists/i.test(m)) return "We couldn't create an account with that email. If you already have one, sign in or reset your passcode.";
  if (/password/i.test(m) && /least|short|weak|characters/i.test(m)) return m.replace(/Password/i, 'Your passcode');
  if (/valid.*email|email.*invalid|validate email/i.test(m)) return 'Please enter a valid email address.';
  if (/signups? not allowed|disabled/i.test(m)) return 'Explorer accounts are not switched on for this game yet. You can play as a guest meanwhile.';
  if (/expired|invalid.*(token|link)|otp/i.test(m)) return 'That link has expired or was already used. Please request a new one.';
  if (/cloud save|schema cache|function/i.test(m)) return 'Your account works, but the cloud save is not set up yet (supabase/accounts.sql).';
  // unknown: say so plainly and show the server's short reason (Supabase error texts never contain secrets)
  const why = m ? ` (${m.slice(0, 140)})` : '';
  return ctx === 'reset' ? `Something went wrong sending the link. Please try again.${why}` : `Something went wrong. Please try again.${why}`;
}

let pushTimer = null, pushing = null;
async function pushNow() {
  clearTimeout(pushTimer); pushTimer = null;
  if (!isSignedIn()) return;
  pushing = api().rpc('save_progress', { p_data: store.get() }).catch(() => { /* retried on the next save */ });
  await pushing;
}
store.onChange(() => { if (isSignedIn()) { clearTimeout(pushTimer); pushTimer = setTimeout(pushNow, 2500); } });

/** Bring the cloud save and this device's progress together (nothing earned is lost), then save the result to both. */
export async function pullAndMerge() {
  if (!isSignedIn()) return false;
  const s = session(), owner = read(OWNER_KEY, null);
  const local = owner && owner.uid !== s.user ? null : store.get(); // another account's leftover progress is never merged in
  const cloud = await api().rpc('load_progress');
  const merged = mergeProgress(local && !store.isEmpty() ? local : null, cloud) || store.get();
  store.replace(merged);
  LS?.setItem(OWNER_KEY, JSON.stringify({ uid: s.user, ephemeral: LS?.getItem(REMEMBER_KEY) === '0' }));
  await api().rpc('save_progress', { p_data: merged });
  return true;
}
async function afterSignIn(oldAnon) {
  const a = account();
  LS?.setItem(PROFILE_KEY, JSON.stringify({ ...getProfile(), name: a.name || getProfile().name, avatar: a.avatar }));
  setGuest(false);
  if (oldAnon) { try { await api().rpc('claim_player', { p_old: oldAnon }); } catch { /* the leaderboard can catch up later */ } }
  try { await pullAndMerge(); syncError = ''; } catch (e) { syncError = authError(e); } // signing in never fails because the cloud save is unavailable
  syncPlayer();
}
let syncError = '';
/** why the cloud save could not be reached on the last attempt ('' when it is fine) */
export const cloudStatus = () => syncError;
const guestId = () => { const s = session(); return s && s.anon !== false ? s.user : null; };
const remember = (on) => { LS?.setItem(REMEMBER_KEY, on ? '1' : '0'); };

export async function signUp({ name, email, password, avatar = 'explorer', remember: keep = true }) {
  remember(keep); const old = guestId();
  const r = await api().signUp({ email: email.trim(), password, data: { name: name.trim(), avatar }, redirectTo: siteURL() });
  if (r.confirm) return { confirm: true };
  await afterSignIn(old); return { ok: true };
}
export async function signIn({ email, password, remember: keep = true }) {
  remember(keep); const old = guestId();
  await api().signInWithPassword({ email: email.trim(), password });
  await afterSignIn(old); return { ok: true };
}
/** Always resolves the same way whether or not the email has an account. */
export const requestReset = (email) => api().recover(email.trim(), siteURL());
export const setNewPassword = (password) => api().updateUser({ password });
export async function updateAccount({ name, avatar }) {
  const data = {}; if (name) data.name = name.trim().slice(0, 24); if (avatar) data.avatar = avatar;
  if (isSignedIn()) await api().updateUser({ data });
  LS?.setItem(PROFILE_KEY, JSON.stringify({ ...getProfile(), ...data }));
}
/** A session handed back by an email link (#access_token=…&type=recovery|signup). → 'recovery' | 'signin' */
export async function completeFromLink(params) {
  remember(true); const old = guestId();
  await api().adoptSession(params);
  if (params.type === 'recovery') { await afterSignIn(old); return 'recovery'; }
  await afterSignIn(old); return 'signin';
}
/** Save to the cloud, sign out, and remove this account's progress from the device. */
export async function signOut() {
  try { await pushNow(); await pushing; } catch { /* best effort */ }
  try { await api().logout(); } catch { /* signed out locally anyway */ }
  store.reset(); LS?.removeItem(OWNER_KEY); setGuest(false);
  LS?.setItem(PROFILE_KEY, JSON.stringify({ ...getProfile(), name: '', avatar: '' }));
}
/** On start-up: drop a not-remembered account's leftovers; otherwise refresh from the cloud in the background. */
export function startupAccount() {
  const owner = read(OWNER_KEY, null);
  if (owner && !isSignedIn()) {
    if (owner.ephemeral) { store.reset(); LS?.setItem(PROFILE_KEY, JSON.stringify({ ...getProfile(), name: '', avatar: '' })); }
    LS?.removeItem(OWNER_KEY);
  }
  return isSignedIn() ? pullAndMerge() : Promise.resolve(false);
}
