// Small synthesized sound effects (Web Audio, no files). Can be muted.
let ctx = null;
const KEY = 'odequest.muted';
export const isMuted = () => localStorage.getItem(KEY) === '1';
export const setMuted = (m) => localStorage.setItem(KEY, m ? '1' : '0');

const SOUNDS = {
  right: [[660, 0, 0.08], [880, 0.08, 0.12]],
  wrong: [[220, 0, 0.18, 'sawtooth']],
  win: [[523, 0, 0.12], [659, 0.12, 0.12], [784, 0.24, 0.12], [1047, 0.36, 0.3]],
  lose: [[392, 0, 0.2], [330, 0.2, 0.2], [262, 0.4, 0.4]],
  flip: [[500, 0, 0.05]],
};

export function sfx(name) {
  if (isMuted()) return;
  try {
    ctx ||= new (window.AudioContext || window.webkitAudioContext)();
    const now = ctx.currentTime;
    for (const [f, at, dur, type = 'sine'] of SOUNDS[name] || []) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, now + at);
      g.gain.exponentialRampToValueAtTime(0.12, now + at + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, now + at + dur);
      o.connect(g).connect(ctx.destination); o.start(now + at); o.stop(now + at + dur + 0.02);
    }
  } catch { /* audio not available */ }
}
