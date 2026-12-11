// Sound effects, synthesized with Web Audio (no files to download, so nothing to preload and they work offline).
// Two categories the student controls separately: interface sounds (clicks, whooshes) and achievement sounds
// (XP chimes, lesson complete, unlocks, badges, daily goal). Settings persist in localStorage.
// Nothing plays on page load: the audio context is created on the first sound, which only follows a tap or click.

const KEY = 'odequest.sound', OLD_KEY = 'odequest.muted';
const LS = typeof localStorage !== 'undefined' ? localStorage : null;
const DEFAULTS = { on: true, vol: 0.7, ui: true, reward: true, amb: true, ambVol: 0.5 };
export function getSound() {
  try {
    const s = JSON.parse(LS?.getItem(KEY) || 'null');
    if (s) return { ...DEFAULTS, ...s };
    return { ...DEFAULTS, on: LS?.getItem(OLD_KEY) !== '1' }; // the old on/off switch
  } catch { return { ...DEFAULTS }; }
}
export function setSound(patch) { const s = { ...getSound(), ...patch }; try { LS?.setItem(KEY, JSON.stringify(s)); } catch { /* fine */ } return s; }
export const isMuted = () => !getSound().on;
export const setMuted = (m) => setSound({ on: !m });

// [freq Hz, start s, duration s, wave, gain]; 'noise' entries are filtered-noise sweeps [from Hz, to Hz, start, dur, gain]
const SOUNDS = {
  // achievement sounds
  right: { cat: 'reward', notes: [[660, 0, 0.08], [880, 0.08, 0.14]] }, // XP for a correct answer
  wrong: { cat: 'reward', notes: [[220, 0, 0.16, 'triangle', 0.08]] },
  win: { cat: 'reward', dur: 0.75, notes: [[523, 0, 0.12], [659, 0.1, 0.12], [784, 0.2, 0.14], [1047, 0.32, 0.4]], noise: [[600, 3000, 0, 0.35, 0.025]] },
  lose: { cat: 'reward', notes: [[392, 0, 0.2, 'triangle'], [330, 0.2, 0.2, 'triangle'], [262, 0.4, 0.4, 'triangle']] },
  unlock: { cat: 'reward', dur: 0.9, notes: [[587, 0, 0.18], [880, 0.12, 0.18], [1175, 0.24, 0.5], [1760, 0.3, 0.45, 'sine', 0.03]] },
  badge: { cat: 'reward', dur: 0.8, notes: [[784, 0, 0.1], [988, 0.09, 0.1], [1319, 0.18, 0.45], [1568, 0.26, 0.4, 'sine', 0.04]] },
  goal: { cat: 'reward', dur: 0.9, notes: [[523, 0, 0.1], [784, 0.1, 0.1], [1047, 0.2, 0.12], [1319, 0.32, 0.5]] },
  flip: { cat: 'ui', notes: [[500, 0, 0.05, 'sine', 0.05]] },
  // interface sounds
  click: { cat: 'ui', notes: [[1800, 0, 0.025, 'sine', 0.035]] },
  whoosh: { cat: 'ui', noise: [[300, 2400, 0, 0.28, 0.05]] },
};

let ctx = null, busyUntil = 0, pendingClick = null;
// sounds are only allowed after the student has actually interacted (autoplay rules, and never a sound on page load)
let armed = false;
if (typeof window !== 'undefined') { const arm = () => { armed = true; }; addEventListener('pointerdown', arm, { capture: true, once: true }); addEventListener('keydown', arm, { capture: true, once: true }); }
const last = {};
function audio() {
  ctx ||= new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function play(name, s) {
  const def = SOUNDS[name]; if (!def) return;
  const a = audio(), now = a.currentTime, vol = s.vol;
  for (const [f, at, dur, type = 'sine', g0 = 0.12] of def.notes || []) {
    const o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, now + at);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, g0 * vol), now + at + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, now + at + dur);
    o.connect(g).connect(a.destination); o.start(now + at); o.stop(now + at + dur + 0.02);
  }
  for (const [f0, f1, at, dur, g0] of def.noise || []) {
    const len = Math.ceil(a.sampleRate * dur), buf = a.createBuffer(1, len, a.sampleRate), ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
    const src = a.createBufferSource(), bp = a.createBiquadFilter(), g = a.createGain();
    src.buffer = buf; bp.type = 'bandpass'; bp.Q.value = 1.2;
    bp.frequency.setValueAtTime(f0, now + at); bp.frequency.exponentialRampToValueAtTime(f1, now + at + dur);
    g.gain.setValueAtTime(0.0001, now + at); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, g0 * vol), now + at + dur * 0.4); g.gain.exponentialRampToValueAtTime(0.0001, now + at + dur);
    src.connect(bp).connect(g).connect(a.destination); src.start(now + at); src.stop(now + at + dur + 0.02);
  }
  if (def.cat === 'reward') busyUntil = performance.now() + (def.dur || 0.3) * 1000;
}

/** Play one effect if the student's settings allow it. Never stacks: interface sounds stay quiet under a reward sound. */
export function sfx(name) {
  const s = getSound(), def = SOUNDS[name];
  if (!def || !s.on || !s[def.cat] || typeof window === 'undefined' || !armed) return;
  const t = performance.now();
  if (t - (last[name] || 0) < 90) return; // the same sound twice in a row would just be noise
  last[name] = t;
  if (pendingClick && name !== 'click') { clearTimeout(pendingClick); pendingClick = null; } // a real sound replaces the click
  if (def.cat === 'ui' && t < busyUntil) return;
  try {
    // a click waits a moment: if the tap also triggers a meaningful sound (a chime, a whoosh), only that one plays
    if (name === 'click') { pendingClick = setTimeout(() => { pendingClick = null; try { play('click', s); } catch { /* no audio */ } }, 45); return; }
    play(name, s);
  } catch { /* audio not available */ }
}

/** Several reward moments at once (lesson done + badge + unlock): play them one after another, never on top. */
export function sfxSequence(names) {
  let at = 0;
  names.filter((n) => SOUNDS[n]).forEach((n, i) => {
    if (i === 0) sfx(n); else setTimeout(() => sfx(n), at * 1000);
    at += (SOUNDS[n].dur || 0.4) + 0.1;
  });
}

/** One delegated listener: a very soft click for buttons (only after a real user gesture, so never on page load). */
export function installClickSounds(doc = document) {
  doc.addEventListener('click', (e) => { if (e.isTrusted && e.target.closest?.('.btn, .icon-btn, .chip, .dgo2, .actl, .azoom button')) sfx('click'); }, true);
}

// ---------- ambient soundscapes (separate from effects: own switch and volume) ----------
// Synthesized and never a fixed loop: each wave has its own length and strength, gulls come at random intervals,
// so it does not become repetitive. Starts only after the student has interacted; fades in and out.
let amb = null;
function noiseBuffer(a, secs = 3) { const len = a.sampleRate * secs, b = a.createBuffer(1, len, a.sampleRate), d = b.getChannelData(0); let last = 0; for (let i = 0; i < len; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.5 + (Math.random() * 2 - 1) * 0.15; } return b; }
function shores(a, out) {
  const timers = [], nodes = [];
  const loop = (filter, f, q) => { const src = a.createBufferSource(); src.buffer = noiseBuffer(a); src.loop = true; const fl = a.createBiquadFilter(); fl.type = filter; fl.frequency.value = f; fl.Q.value = q; const g = a.createGain(); g.gain.value = 0; src.connect(fl).connect(g).connect(out); src.start(); nodes.push(src); return g; };
  const waves = loop('lowpass', 520, 0.4), breeze = loop('bandpass', 900, 0.35);
  const wave = () => { const t = a.currentTime, up = 2 + Math.random() * 2, down = 3 + Math.random() * 3, peak = 0.35 + Math.random() * 0.35;
    waves.gain.cancelScheduledValues(t); waves.gain.setValueAtTime(waves.gain.value, t); waves.gain.linearRampToValueAtTime(peak, t + up); waves.gain.linearRampToValueAtTime(0.06, t + up + down);
    timers.push(setTimeout(wave, (up + down + Math.random() * 1.5) * 1000)); };
  const gust = () => { const t = a.currentTime; breeze.gain.linearRampToValueAtTime(0.02 + Math.random() * 0.05, t + 4 + Math.random() * 4); timers.push(setTimeout(gust, 6000 + Math.random() * 6000)); };
  const gull = () => {
    const t = a.currentTime + 0.05, lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600; lp.connect(out);
    for (let k = 0, n = 2 + Math.floor(Math.random() * 2); k < n; k++) {
      const o = a.createOscillator(), g = a.createGain(), at = t + k * (0.32 + Math.random() * 0.1), f = 1150 + Math.random() * 250;
      o.type = 'triangle'; o.frequency.setValueAtTime(f * 1.25, at); o.frequency.exponentialRampToValueAtTime(f * 0.8, at + 0.12); o.frequency.exponentialRampToValueAtTime(f, at + 0.24);
      g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(0.018, at + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, at + 0.26);
      o.connect(g).connect(lp); o.start(at); o.stop(at + 0.3);
    }
    timers.push(setTimeout(gull, 14000 + Math.random() * 26000));
  };
  wave(); gust(); timers.push(setTimeout(gull, 5000 + Math.random() * 8000));
  return () => { timers.forEach(clearTimeout); nodes.forEach((n) => { try { n.stop(); } catch { /* stopped */ } }); };
}
const SCAPES = { shores };

/** Play a soundscape for the current place (null stops it). Waits for the first tap if the student has not interacted yet. */
export function ambient(name) {
  if (amb?.name === name) return;
  stopAmbient();
  if (!name || !SCAPES[name] || typeof window === 'undefined') return;
  const start = () => {
    const s = getSound(); if (!s.amb || amb?.name !== name || amb.stop) return;
    try {
      const a = audio(), master = a.createGain(); master.gain.setValueAtTime(0.0001, a.currentTime); master.gain.linearRampToValueAtTime(0.5 * s.ambVol, a.currentTime + 2.5); master.connect(a.destination);
      amb.master = master; amb.stop = SCAPES[name](a, master);
    } catch { /* no audio */ }
  };
  amb = { name, master: null, stop: null };
  if (armed) start(); else { const go = () => { removeEventListener('pointerdown', go, true); removeEventListener('keydown', go, true); setTimeout(start, 0); }; addEventListener('pointerdown', go, true); addEventListener('keydown', go, true); amb.cancel = go; }
}
export function stopAmbient() {
  if (!amb) return;
  const { master, stop, cancel } = amb; amb = null;
  if (cancel) { removeEventListener('pointerdown', cancel, true); removeEventListener('keydown', cancel, true); }
  if (master && ctx) { const t = ctx.currentTime; master.gain.cancelScheduledValues(t); master.gain.setValueAtTime(master.gain.value, t); master.gain.linearRampToValueAtTime(0.0001, t + 1.2); setTimeout(() => { stop?.(); master.disconnect(); }, 1300); } else stop?.();
}
/** apply a new ambient volume / switch immediately */
export function refreshAmbient() {
  const s = getSound(); if (!amb) return;
  if (!s.amb) { const n = amb.name; stopAmbient(); amb = { name: n, master: null, stop: null, off: true }; return; }
  if (amb.master && ctx) amb.master.gain.linearRampToValueAtTime(0.5 * s.ambVol, ctx.currentTime + 0.3);
  else if (amb.off) { const n = amb.name; amb = null; ambient(n); }
}
// never keep sound going in a hidden tab
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) ctx.suspend(); else ctx.resume(); });
