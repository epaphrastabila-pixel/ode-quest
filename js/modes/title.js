// The title screen: sign in, create an Explorer account, reset a passcode, or play as a guest; then a short
// "Entering the realm" transition. Every control does what it says: account features appear only when the online
// server is configured, there is no social login (no provider is set up), and guests play exactly as before
// (progress on this device only, moved into an account if they create one later).
import { icon } from '../ui/icons.js';
import { rich } from '../engine/tex.js';
import { avatar, avatarPicker } from '../ui/avatars.js';
import * as online from '../net/online.js';
import { store } from '../engine/store.js';

const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MIN_PASS = 8;

// ---- background: a starry sky over the archipelago, a faint glowing slope field and drifting notation ----
function background() {
  let field = '';
  for (let i = 0; i < 26; i++) for (let j = 0; j < 14; j++) {
    const x = 20 + i * 60, y = 20 + j * 60, X = (x - 780) / 200, Y = (430 - y) / 200, m = Math.sin(X) - Y / 2, a = Math.atan(m), dx = Math.cos(a) * 14, dy = Math.sin(a) * 14;
    field += `<line x1="${(x - dx).toFixed(0)}" y1="${(y + dy).toFixed(0)}" x2="${(x + dx).toFixed(0)}" y2="${(y - dy).toFixed(0)}"/>`;
  }
  const stars = Array.from({ length: 70 }, (_, i) => { const r = (n) => { const v = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453; return v - Math.floor(v); }; return `<circle class="tstar" style="animation-delay:${(r(3) * 5).toFixed(1)}s" cx="${(r(1) * 1600).toFixed(0)}" cy="${(r(2) * 520).toFixed(0)}" r="${(0.6 + r(4) * 1.6).toFixed(1)}"/>`; }).join('');
  const island = (x, y, s, c) => `<g class="tisl" style="animation-delay:-${(x / 300).toFixed(1)}s"><ellipse cx="${x}" cy="${y}" rx="${110 * s}" ry="${26 * s}" fill="${c}"/><path d="M${x - 90 * s} ${y + 8 * s}Q${x} ${y + 120 * s} ${x + 90 * s} ${y + 8 * s}z" fill="#1a1440"/><path d="M${x - 40 * s} ${y - 10 * s}l18 ${-40 * s} 18 ${40 * s}z" fill="#1e3a5f"/></g>`;
  const notes = ['dy/dx = ky', '∫ f(x) dx', "y'' + y = 0", 'μ(x) = e^{∫P dx}', '∂y/∂t', 'y = Ce^{kt}', 'Σ', "X' = AX"].map((t, i) => `<span class="tnote" style="left:${8 + i * 12}%;top:${12 + (i % 4) * 20}%;animation-delay:-${i * 4}s">${esc(t)}</span>`).join('');
  return `<div class="ttl-bg" aria-hidden="true"><svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
    <defs><linearGradient id="tsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1026"/><stop offset=".55" stop-color="#1e1b4b"/><stop offset="1" stop-color="#0f3a55"/></linearGradient>
      <radialGradient id="tglow" cx=".5" cy=".45" r=".6"><stop offset="0" stop-color="#2dd4bf" stop-opacity=".18"/><stop offset="1" stop-color="#2dd4bf" stop-opacity="0"/></radialGradient></defs>
    <rect width="1600" height="900" fill="url(#tsky)"/><rect width="1600" height="900" fill="url(#tglow)"/>${stars}
    <g class="tfield">${field}</g><path class="tcurve" d="M0 640C300 600 420 420 780 430S1260 300 1600 260" />
    <rect y="700" width="1600" height="200" fill="#0b2a44" opacity=".85"/>${[0, 1, 2].map((k) => `<path class="twave" style="animation-delay:-${k * 2}s" d="M0 ${730 + k * 40}q50 -10 100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0"/>`).join('')}
    ${island(240, 560, 1.2, '#1f5f4a')}${island(1340, 520, 1, '#245a52')}${island(820, 640, 0.7, '#1f4f45')}</svg>${notes}<div class="tfog"></div></div>`;
}

const field = (id, label, type, ic, { auto = '', extra = '', hint = '' } = {}) => `<div class="tf" data-f="${id}"><span class="tf-ic">${icon(ic)}</span>
  <input id="tf-${id}" name="${id}" type="${type}" placeholder=" " autocomplete="${auto}" aria-describedby="tf-${id}-msg${hint ? ` tf-${id}-hint` : ''}" required>
  <label for="tf-${id}">${label}</label>${extra}</div>${hint ? `<p class="tf-hint" id="tf-${id}-hint">${hint}</p>` : ''}<p class="tf-msg" id="tf-${id}-msg" role="status"></p>`;
const passField = (id, label, auto, hint = '') => field(id, label, 'password', 'lock', { auto, hint, extra: `<button type="button" class="tf-eye" aria-label="Show passcode" aria-pressed="false">${icon('eye')}</button>` });
const keep = `<label class="tkeep"><input type="checkbox" name="keep" checked><span class="tkeep-box" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 2l8 3v6c0 5-3.4 9.4-8 11-4.6-1.6-8-6-8-11V5z" fill="currentColor" opacity=".18"/><path d="M12 2l8 3v6c0 5-3.4 9.4-8 11-4.6-1.6-8-6-8-11V5z" fill="none" stroke="currentColor" stroke-width="1.6"/><path class="tick" d="M8 12l3 3 5-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></span><span>Keep me logged in <small>Untick on a shared computer: you'll be signed out when the browser closes.</small></span></label>`;

/**
 * view: 'signin' | 'signup' | 'forgot' | 'reset' | 'confirm'. opts: { go, notice, next } — next(destination) runs after a
 * successful sign-in (with the transition).
 */
export function runTitle(root, { view = 'signin', go, notice = '', course }) {
  const accounts = online.accountsAvailable(), returning = !store.isEmpty() || !!online.getProfile().name, prof = online.getProfile();
  const guestBtn = `<button type="button" class="btn tguest">${icon('compass')} ${returning && !online.isSignedIn() ? 'CONTINUE AS GUEST EXPLORER' : 'TRY AS GUEST EXPLORER'}</button><p class="tguest-note">Guest progress is saved on this device only. Create an account any time to keep it everywhere.</p>`;
  const views = {
    signin: () => `<h2>${returning && prof.name ? `Welcome back, ${esc(prof.name)}` : 'Sign in, Explorer'}</h2>
      ${returning && prof.avatar ? `<div class="twho">${avatar(prof.avatar, 'sm')}</div>` : ''}
      <form class="tform" novalidate data-act="signin">${field('email', 'Email Address', 'email', 'mail', { auto: 'email' })}${passField('pass', 'Secret Passcode', 'current-password')}
        <div class="tkeeprow">${keep}</div><p class="tform-msg" role="alert"></p>
        <button class="btn primary tgo" type="submit"><span class="tspin" aria-hidden="true"></span><span class="tgo-l">${returning ? 'CONTINUE ADVENTURE' : 'ENTER THE REALM'}</span></button></form>
      <p class="tlinks"><a href="#/welcome/forgot">Forgotten your scroll? <b>Reset Password</b></a></p>
      <div class="tor"><span>or</span></div>${guestBtn}
      <p class="tfoot">New to the archipelago? <a href="#/welcome/signup"><b>Create your Explorer Account.</b></a></p>`,
    signup: () => `<h2>Create your Explorer Account</h2>
      <form class="tform" novalidate data-act="signup">${avatarPicker('avatar', prof.avatar || 'explorer')}
        ${field('name', 'Explorer Name', 'text', 'user', { auto: 'nickname', hint: 'Shown on the class leaderboard. Up to 24 characters.' })}${field('email', 'Email Address', 'email', 'mail', { auto: 'email' })}
        ${passField('pass', 'Secret Passcode', 'new-password', `At least ${MIN_PASS} characters.`)}
        <div class="tkeeprow">${keep}</div><p class="tform-msg" role="alert"></p>
        <button class="btn primary tgo" type="submit"><span class="tspin" aria-hidden="true"></span><span class="tgo-l">ENTER THE REALM</span></button></form>
      ${!store.isEmpty() ? '<p class="tnote2">Your progress on this device comes with you into the new account.</p>' : ''}
      <p class="tfoot">Already an Explorer? <a href="#/welcome"><b>Sign in</b></a></p>`,
    forgot: () => `<h2>Reset your passcode</h2><p class="tsub">Enter the email of your Explorer account. We'll send a link to choose a new passcode.</p>
      <form class="tform" novalidate data-act="forgot">${field('email', 'Email Address', 'email', 'mail', { auto: 'email' })}<p class="tform-msg" role="alert"></p>
        <button class="btn primary tgo" type="submit"><span class="tspin" aria-hidden="true"></span><span class="tgo-l">SEND RESET LINK</span></button></form>
      <p class="tfoot"><a href="#/welcome">${icon('back')} Back to sign in</a></p>`,
    reset: () => `<h2>Choose a new passcode</h2><p class="tsub">You're signed in from your reset link. Pick a new passcode to finish.</p>
      <form class="tform" novalidate data-act="reset">${passField('pass', 'New Secret Passcode', 'new-password', `At least ${MIN_PASS} characters.`)}${passField('pass2', 'Repeat the passcode', 'new-password')}<p class="tform-msg" role="alert"></p>
        <button class="btn primary tgo" type="submit"><span class="tspin" aria-hidden="true"></span><span class="tgo-l">SAVE AND CONTINUE</span></button></form>`,
    confirm: () => `<h2>Check your email</h2><div class="tdone">${icon('mail')}<p>We sent a confirmation link to your email. Open it on this device to activate your Explorer account (check your spam folder too).</p></div>
      <p class="tfoot"><a href="#/welcome"><b>Back to sign in</b></a></p>`,
    sent: () => `<h2>Check your email</h2><div class="tdone">${icon('mail')}<p>If an Explorer account exists for that email, a reset link is on its way. It works once and expires after a while.</p></div>
      <p class="tfoot"><a href="#/welcome"><b>Back to sign in</b></a></p>`,
  };
  const body = accounts ? views[view]?.() || views.signin() : `<h2>Welcome, Explorer</h2><p class="tsub">Explorer accounts need the online server, which is not connected on this copy of the game. You can play as a guest: progress is saved on this device.</p>${guestBtn}`;
  root.innerHTML = `<div class="ttl">${background()}
    <div class="ttl-in"><header class="ttl-logo"><span class="ttl-mark">∂y</span><h1>ODE Quest</h1><p>Your Mathematical Adventure Begins Here.</p></header>
      <main class="ttl-panel">${notice ? `<p class="tnotice" role="status">${esc(notice)}</p>` : ''}${body}</main>
      <p class="ttl-small">KNUST course games · MATH 251 · COE 253 · COE 281 · EE 271 · COE 261</p></div></div>`;
  bind(root, { go, course });
}

function bind(root, { go, course }) {
  const form = root.querySelector('.tform');
  root.querySelector('.tguest')?.addEventListener('click', () => { online.setGuest(true); enter(root, Promise.resolve(), { go, course }); });
  root.querySelectorAll('.tf-eye').forEach((b) => { b.onclick = () => { const inp = b.parentElement.querySelector('input'), show = inp.type === 'password'; inp.type = show ? 'text' : 'password'; b.setAttribute('aria-pressed', String(show)); b.setAttribute('aria-label', show ? 'Hide passcode' : 'Show passcode'); b.innerHTML = icon(show ? 'eyeoff' : 'eye'); }; });
  if (!form) return;
  const err = (f, msg) => { const box = form.querySelector(`[data-f="${f}"]`), m = form.querySelector(`#tf-${f}-msg`); box?.classList.toggle('bad', !!msg); box?.querySelector('input')?.setAttribute('aria-invalid', msg ? 'true' : 'false'); if (m) m.innerHTML = msg ? `${icon('close')} ${esc(msg)}` : ''; return !msg; };
  form.querySelectorAll('input').forEach((i) => i.addEventListener('input', () => { if (i.name !== 'avatar' && i.name !== 'keep') err(i.name, ''); }));
  const msg = form.querySelector('.tform-msg'), btn = form.querySelector('.tgo'), lab = btn.querySelector('.tgo-l'), orig = lab.textContent;
  const busy = (on, text) => { btn.disabled = on; btn.classList.toggle('busy', on); lab.textContent = on ? text : orig; form.querySelectorAll('input').forEach((i) => { i.readOnly = on; }); };
  let inflight = false;
  form.onsubmit = async (e) => {
    e.preventDefault(); if (inflight) return; // never two requests at once
    const v = Object.fromEntries(new FormData(form)), act = form.dataset.act; v.keep = form.querySelector('[name=keep]')?.checked;
    msg.textContent = '';
    let ok = true;
    if ('email' in v) ok = err('email', !v.email.trim() ? 'Please enter your email address.' : !EMAIL.test(v.email.trim()) ? 'Please enter a valid email address.' : '') && ok;
    if (act === 'signup') ok = err('name', !v.name.trim() ? 'Please choose an Explorer name.' : v.name.trim().length > 24 ? 'Up to 24 characters, please.' : '') && ok;
    if ('pass' in v) ok = err('pass', !v.pass ? 'Please enter your passcode.' : act !== 'signin' && v.pass.length < MIN_PASS ? `Your passcode must be at least ${MIN_PASS} characters long.` : '') && ok;
    if (act === 'reset') ok = err('pass2', v.pass2 !== v.pass ? 'The two passcodes are different.' : '') && ok;
    if (!ok) { form.querySelector('[aria-invalid=true]')?.focus(); return; }
    inflight = true;
    try {
      if (act === 'signin') { busy(true, 'ENTERING THE REALM…'); await online.signIn({ email: v.email, password: v.pass, remember: v.keep }); return enter(root, Promise.resolve(), { go, course }); }
      if (act === 'signup') {
        busy(true, 'SUMMONING…');
        const r = await online.signUp({ name: v.name, email: v.email, password: v.pass, avatar: v.avatar || 'explorer', remember: v.keep });
        if (r.confirm) return go('#/welcome/confirm');
        return enter(root, Promise.resolve(), { go, course });
      }
      if (act === 'forgot') { busy(true, 'SENDING…'); try { await online.requestReset(v.email); } catch (e2) { if (e2?.offline || e2?.status === 429) throw e2; } return go('#/welcome/sent'); }
      if (act === 'reset') { busy(true, 'SAVING…'); await online.setNewPassword(v.pass); return enter(root, Promise.resolve(), { go, course }); }
    } catch (e2) {
      busy(false); inflight = false;
      msg.innerHTML = `${icon('close')} ${esc(online.authError(e2, act === 'forgot' ? 'reset' : act))}`;
      if (act === 'signin') { form.querySelector('[data-f="pass"]')?.classList.add('bad'); form.querySelector('#tf-pass').select(); }
    }
  };
}

/** "Entering the realm": a real course fact while the dashboard data is ready (≈1 s, longer only if loading is slower). */
export function enter(root, ready, { go, course }) {
  const cards = (course?.worlds || []).filter((w) => !w.comingSoon).slice(0, 3).flatMap((w) => w.flashcards || []);
  const c = cards.length ? cards[Math.floor(Math.random() * cards.length)] : null;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.innerHTML = `<div class="ttl entering">${background()}<div class="tenter" role="status" aria-live="polite"><span class="tenter-mark">∂y</span><h2>ENTERING THE REALM</h2><p>Preparing your next adventure…</p>
    ${c ? `<div class="ttip"><small>Did you know?</small><b>${rich(c.front)}</b><span>${rich(c.back)}</span></div>` : ''}<div class="tbar"><i></i></div><p class="tenter-msg"></p></div></div>`;
  const min = new Promise((r) => setTimeout(r, still ? 400 : 1100));
  Promise.all([ready, min]).then(() => go('#/')).catch(() => {
    const m = root.querySelector('.tenter-msg');
    m.innerHTML = `Your cloud save couldn't load right now. You can keep playing: your progress is safe and syncs when the connection is back. <button class="btn primary">Continue</button>`;
    m.querySelector('button').onclick = () => go('#/');
  });
}
