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

// A world with comingSoon: true is shown on the map but locked (used for future courses / worlds).
const soon = (num, id, name, icon, color, blurb) => ({ id, num, name, icon, color, blurb, comingSoon: true, levels: [], flashcards: [] });

export const course = {
  code: 'MATH 251',
  title: 'Differential Equations',
  worlds: [
    w1, w2, w3, w4, w5, w6, w7, w8, w9, w10, w11,
  ],
};

export const findLevel = (id) => {
  for (const w of course.worlds) {
    const i = w.levels.findIndex((l) => l.id === id);
    if (i >= 0) return { world: w, level: w.levels[i], index: i };
  }
  return null;
};
