// All courses in the game. Each course is a list of worlds; world and level ids must be unique across courses
// (MATH 251 uses w1…, COE 253 uses d1…) because progress, flashcards and duels are keyed by them.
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
