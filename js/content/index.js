// All courses in the game. Each course is a list of worlds; world and level ids must be unique across courses
// (MATH 251 uses w1…, COE 253 uses d1…, COE 281 uses c1…, EE 271 uses e1…, COE 261 uses m1…, ACF 255 uses a1…) because progress, flashcards and duels are keyed by them.
import w1 from './world1.js';
import w2 from './world2.js';
import w3 from './world3.js';
import w4 from './world4.js';
import w5 from './world5.js';
import w6 from './world6.js';
import w7 from './world7.js';
import w8 from './world8.js';
import w9 from './world9.js';
import w10 from './world10.js';
import w11 from './world11.js';
import d1 from './coe253/d1.js';
import d2 from './coe253/d2.js';
import d3 from './coe253/d3.js';
import d4 from './coe253/d4.js';
import d5 from './coe253/d5.js';
import d6 from './coe253/d6.js';
import d7 from './coe253/d7.js';
import d8 from './coe253/d8.js';
import d9 from './coe253/d9.js';
import c1 from './coe281/c1.js';
import c2 from './coe281/c2.js';
import c3 from './coe281/c3.js';
import c4 from './coe281/c4.js';
import c5 from './coe281/c5.js';
import c6 from './coe281/c6.js';
import c7 from './coe281/c7.js';
import c8 from './coe281/c8.js';
import c9 from './coe281/c9.js';
import c10 from './coe281/c10.js';
import c11 from './coe281/c11.js';
import e1 from './ee271/e1.js';
import e2 from './ee271/e2.js';
import e3 from './ee271/e3.js';
import e4 from './ee271/e4.js';
import e5 from './ee271/e5.js';
import e6 from './ee271/e6.js';
import e7 from './ee271/e7.js';
import e8 from './ee271/e8.js';
import e9 from './ee271/e9.js';
import e10 from './ee271/e10.js';
import m1 from './coe261/m1.js';
import m2 from './coe261/m2.js';
import m3 from './coe261/m3.js';
import m4 from './coe261/m4.js';
import m5 from './coe261/m5.js';
import m6 from './coe261/m6.js';
import m7 from './coe261/m7.js';
import m8 from './coe261/m8.js';
import a1 from './acf255/a1.js';
import a2 from './acf255/a2.js';
import a3 from './acf255/a3.js';
import a4 from './acf255/a4.js';
import a5 from './acf255/a5.js';
import a6 from './acf255/a6.js';
import a7 from './acf255/a7.js';
import a8 from './acf255/a8.js';

// A world with comingSoon: true is shown on the map but locked.
const soon = (num, id, name, icon, color, blurb) => ({ id, num, name, icon, color, blurb, comingSoon: true, levels: [], flashcards: [] });

export const courses = [
  {
    id: 'math251', code: 'MATH 251', title: 'Differential Equations', icon: '∂y', color: '#6366f1',
    tagline: 'Master ODEs one level at a time.', lecturer: 'Dr F. A. Wireko',
    worlds: [w1, w2, w3, w4, w5, w6, w7, w8, w9, w10, w11],
  },
  {
    id: 'coe253', code: 'COE 253', title: 'Discrete Structures', icon: '∑', color: '#14b8a6',
    tagline: 'Think like a computer engineer.', lecturer: 'Dr P. A. Kwabi',
    worlds: [d1, d2, d3, d4, d5, d6, d7, d8, d9],
  },
  {
    id: 'coe281', code: 'COE 281', title: 'C Programming', icon: '{ }', color: '#f97316',
    tagline: 'Write it, run it, see every line work.', lecturer: 'Dr (Mrs) T-S.M.A. Adjaidoo',
    worlds: [c1, c2, c3, c4, c5, c6, c7, c8, c9, c10, c11],
  },
  {
    id: 'ee271', code: 'EE 271', title: 'Semiconductor Devices', icon: '⏚', color: '#f59e0b',
    tagline: 'From silicon atoms to transistors, op-amps and thyristors.', lecturer: 'Prof. B. Kommey',
    worlds: [e1, e2, e3, e4, e5, e6, e7, e8, e9, e10],
  },
  {
    id: 'coe261', code: 'COE 261', title: 'Communication Systems', icon: '∿', color: '#0ea5e9',
    tagline: 'From “Hello” to entropy: how messages travel, survive noise and get compressed.', lecturer: 'Dr N. K. Akrasi-Mensah',
    worlds: [m1, m2, m3, m4, m5, m6, m7, m8],
  },
  {
    id: 'acf255', code: 'ACF 255', title: 'Financial Accounting 1', icon: '₵', color: '#16a34a',
    tagline: 'From a market stall to a trial balance that agrees.', lecturer: 'A. Peprah-Yeboah, K. Mireku, K. Appiagyei & A. Agyei',
    worlds: [a1, a2, a3, a4, a5, a6, a7, a8],
  },
];

const KEY = 'odequest.course';
const LS = typeof localStorage === 'undefined' ? null : localStorage;
const byId = (id) => courses.find((c) => c.id === id);

/** The course being played. A live binding: importers always see the current one after setCourse(). */
export let course = byId(LS?.getItem(KEY)) || courses[0];
export function setCourse(id) {
  const c = byId(id); if (!c) return false;
  course = c; LS?.setItem(KEY, id); return true;
}
// a shared link like index.html?course=coe253 opens straight into that course
if (typeof location !== 'undefined') { const q = new URLSearchParams(location.search).get('course'); if (q) setCourse(q.toLowerCase()); }

export const courseOfWorld = (worldId) => courses.find((c) => c.worlds.some((w) => w.id === worldId)) || null;
export const allWorlds = () => courses.flatMap((c) => c.worlds);

export const findLevel = (id) => {
  for (const c of courses) for (const w of c.worlds) {
    const i = w.levels.findIndex((l) => l.id === id);
    if (i >= 0) return { course: c, world: w, level: w.levels[i], index: i };
  }
  return null;
};
