// Sound effects, synthesized with Web Audio (no files to download, so nothing to preload and they work offline).
// Two categories the student controls separately: interface sounds (clicks, whooshes) and achievement sounds
// (XP chimes, lesson complete, unlocks, badges, daily goal). Settings persist in localStorage.
// Nothing plays on page load: the audio context is created on the first sound, which only follows a tap or click.

const KEY = 'odequest.sound', OLD_KEY = 'odequest.muted';
const LS = typeof localStorage !== 'undefined' ? localStorage : null;
const DEFAULTS = { on: true, vol: 0.7, ui: true, reward: true };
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
