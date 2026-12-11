// First-time experience: a one-off welcome card and a short, skippable guided first quest
// (choose a course → meet the map → first destination → its panel → first lesson → celebration).
// Everything is remembered in localStorage so returning students never see it again.
import { icon } from './icons.js';
import { slopeField } from './thumbs.js';

const KEY = 'odequest.onboard';
const LS = typeof localStorage !== 'undefined' ? localStorage : null;
const read = () => { try { return JSON.parse(LS?.getItem(KEY) || '{}'); } catch { return {}; } };
const write = (o) => { try { LS?.setItem(KEY, JSON.stringify({ ...read(), ...o })); } catch { /* private mode: fine */ } };
const q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : new URLSearchParams();
// never interrupt lecturers' previews, screenshots or the automated playthrough
const QUIET = q.has('selftest') || q.has('preview') || q.has('static');

/** tour stage: '' (not started) | 'pick' | 'map' | 'lesson' | 'done' */
export const tourStage = () => (QUIET ? 'done' : read().tour || '');
export const setTour = (stage) => write({ tour: stage });
export const skipTour = () => write({ tour: 'done', welcomed: true });

/** Show the welcome card once, to a student with no progress at all. */
export function maybeWelcome(root, { isNew, go }) {
  if (QUIET || read().welcomed || !isNew || document.querySelector('.fr-back')) return;
  const el = document.createElement('div');
  el.className = 'fr-back';
  el.innerHTML = `<div class="fr-card" role="dialog" aria-modal="true" aria-labelledby="frt">
    <button class="icon-btn fr-x" aria-label="Close">${icon('close')}</button>
    <div class="fr-art">${slopeField({ w: 420, h: 150, n: 18, y0: -2.6, f: (x, y) => Math.sin(x) - y / 2 })}</div>
    <h2 id="frt">Welcome, Explorer!</h2>
    <p>Every great journey begins with one discovery. Your academic adventure starts today.</p>
    <ol class="fr-steps"><li><span>1</span><b>Choose your course</b></li><li><span>2</span><b>Explore your learning world</b></li><li><span>3</span><b>Complete your first quest</b></li></ol>
    <div class="fr-btns"><button class="btn primary big fr-go">${icon('compass')} START EXPLORING</button><button class="linkish fr-skip">Skip the introduction</button></div></div>`;
  document.body.appendChild(el);
  const close = () => { el.remove(); document.removeEventListener('keydown', onKey); };
  const onKey = (e) => { if (e.key === 'Escape') { write({ welcomed: true }); close(); } };
  document.addEventListener('keydown', onKey);
  el.querySelector('.fr-x').onclick = () => { write({ welcomed: true }); close(); };
  el.querySelector('.fr-skip').onclick = () => { skipTour(); close(); };
  el.querySelector('.fr-go').onclick = () => { write({ welcomed: true, tour: 'pick' }); close(); go('#/courses'); };
  el.querySelector('.fr-go').focus();
}

// ---- coach marks: one small bubble at a time, pointing at a real element ----
let active = null;
export function endCoach() { active?.remove(); active = null; document.querySelectorAll('.fr-hi').forEach((e) => e.classList.remove('fr-hi')); }

/**
 * steps: [{ target?: selector | () => Element, title, text, next?: label, onNext?: fn }]
 * The last step's button finishes; "Skip guide" ends the tour for good.
 */
export function coach(steps, { onFinish } = {}) {
  endCoach();
  let i = 0;
  const box = document.createElement('div');
  box.className = 'fr-coach'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-live', 'polite');
  document.body.appendChild(box); active = box;
  const place = (el) => {
    box.classList.toggle('free', !el);
    if (!el) { box.style.left = ''; box.style.top = ''; return; }
    const r = el.getBoundingClientRect(), bw = box.offsetWidth, bh = box.offsetHeight, vw = innerWidth, vh = innerHeight;
    const below = r.bottom + 12 + bh < vh, top = below ? r.bottom + 12 : Math.max(8, r.top - bh - 12);
    box.style.left = `${Math.max(8, Math.min(vw - bw - 8, r.left + r.width / 2 - bw / 2))}px`; box.style.top = `${Math.max(8, Math.min(vh - bh - 8, top))}px`;
  };
  const visible = (el) => { if (!el) return false; const r = el.getBoundingClientRect(); return r.width > 0 && r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth; };
  const show = () => {
    document.querySelectorAll('.fr-hi').forEach((e) => e.classList.remove('fr-hi'));
    const s = steps[i], el0 = typeof s.target === 'function' ? s.target() : s.target ? document.querySelector(s.target) : null, el = visible(el0) ? el0 : null;
    el?.classList.add('fr-hi');
    box.innerHTML = `<small>Guide${steps.length > 1 ? ` · ${i + 1} of ${steps.length}` : ''}</small><b>${s.title}</b><p>${s.text}</p>
      <div class="fr-cb"><button class="linkish fr-skip">Skip guide</button>${s.next === false ? '' : `<button class="btn primary fr-next">${s.next || (i === steps.length - 1 ? 'Got it' : 'Next')} ${icon('play')}</button>`}</div>`;
    place(el);
    box.querySelector('.fr-skip').onclick = () => { skipTour(); endCoach(); };
    const nb = box.querySelector('.fr-next');
    if (nb) nb.onclick = async () => { await s.onNext?.(); if (++i < steps.length) setTimeout(show, s.delay || 0); else { endCoach(); onFinish?.(); } };
  };
  const onResize = () => { if (!box.isConnected) { removeEventListener('resize', onResize); return; } show(); };
  addEventListener('resize', onResize);
  addEventListener('hashchange', endCoach, { once: true });
  show();
}
