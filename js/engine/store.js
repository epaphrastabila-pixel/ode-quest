// Progress, XP, streaks, topic mastery and spaced-repetition flashcards (saved in localStorage).

const KEY = 'odequest.v1';
const DAY = 86400000;
const blank = () => ({ xp: 0, streak: { count: 0, last: null }, levels: {}, mastery: {}, cards: {} });

const storage = typeof localStorage !== 'undefined' ? localStorage : { getItem: () => null, setItem: () => {} };
let state = load();

function load() {
  try { return { ...blank(), ...JSON.parse(storage.getItem(KEY) || '{}') }; } catch { return blank(); }
}
function save() { storage.setItem(KEY, JSON.stringify(state)); }
const dayKey = (t = Date.now()) => new Date(t).toISOString().slice(0, 10);

export const store = {
  get: () => state,
  reset() { state = blank(); save(); },
  reload() { state = load(); },

  addXP(n) {
    state.xp += n;
    const today = dayKey(), yesterday = dayKey(Date.now() - DAY);
    if (state.streak.last !== today) {
      state.streak.count = state.streak.last === yesterday ? state.streak.count + 1 : 1;
      state.streak.last = today;
    }
    save();
  },

  level: (id) => state.levels[id],
  completeLevel(id, stars) {
    const prev = state.levels[id];
    state.levels[id] = { stars: Math.max(stars, prev?.stars || 0), done: true, at: Date.now() };
    save();
  },

  // first-attempt accuracy per world → "Exam radar"
  record(worldId, ok) {
    const m = (state.mastery[worldId] ||= { right: 0, total: 0 });
    m.total++; if (ok) m.right++;
    save();
  },
  mastery(worldId) {
    const m = state.mastery[worldId];
    return m && m.total ? m.right / m.total : null;
  },

  // SM-2 spaced repetition. grade: 1 again, 3 hard, 4 good, 5 easy
  card: (id) => state.cards[id],
  isDue: (id) => !state.cards[id] || state.cards[id].due <= Date.now(),
  gradeCard(id, q) {
    const c = state.cards[id] || { ef: 2.5, interval: 0, reps: 0, due: 0 };
    if (q < 3) { c.reps = 0; c.interval = 0; c.due = Date.now() + 60 * 1000; }
    else {
      c.reps++;
      c.interval = c.reps === 1 ? 1 : c.reps === 2 ? 6 : Math.round(c.interval * c.ef);
      if (q === 3) c.interval = Math.max(1, Math.round(c.interval * 0.6));
      c.due = Date.now() + c.interval * DAY;
    }
    c.ef = Math.max(1.3, c.ef + 0.1 - (5 - q) * (0.08 + (5 - q) * 0.02));
    state.cards[id] = c; save();
    return c;
  },
};
