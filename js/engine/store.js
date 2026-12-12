// Progress, XP, streaks, topic mastery and spaced-repetition flashcards (saved in localStorage).

const KEY = 'odequest.v1';
const DAY = 86400000;
const blank = () => ({ xp: 0, streak: { count: 0, last: null }, levels: {}, mastery: {}, cards: {}, daily: { day: null, xp: 0 }, activity: {}, last: null, badges: {} });

const storage = typeof localStorage !== 'undefined' ? localStorage : { getItem: () => null, setItem: () => {} };
let state = load();

function load() {
  try {
    const saved = JSON.parse(storage.getItem(KEY) || '{}');
    // a save from before badge dates were tracked: badges it already has get "earned earlier", not today's date
    if (Object.keys(saved).length && !('badges' in saved)) saved.badges = null;
    return { ...blank(), ...saved };
  } catch { return blank(); }
}
const listeners = new Set();
function save() { storage.setItem(KEY, JSON.stringify(state)); listeners.forEach((f) => { try { f(state); } catch { /* a listener must never break saving */ } }); }

/**
 * Merge two saves of the same student (e.g. this device and the cloud). Nothing earned is ever lost:
 * completed levels keep the higher stars, flashcards keep the further-along review, each day's activity keeps the
 * larger numbers, badges keep the earliest date, the streak keeps the later/longer one. Total XP is the larger of the
 * two (XP is a running total, so adding them would double-count work done before the devices split).
 */
const earliest = (x, y) => (x && y ? Math.min(x, y) : x || y || 0);
export function mergeProgress(a, b) {
  if (!a) return b; if (!b) return a;
  const out = { ...blank(), ...a };
  out.xp = Math.max(a.xp || 0, b.xp || 0);
  out.levels = { ...(a.levels || {}) };
  for (const [id, r] of Object.entries(b.levels || {})) { const m = out.levels[id]; out.levels[id] = !m ? r : { done: !!(m.done || r.done), stars: Math.max(m.stars || 0, r.stars || 0), at: earliest(m.at, r.at) }; }
  out.mastery = { ...(a.mastery || {}) };
  for (const [id, r] of Object.entries(b.mastery || {})) { const m = out.mastery[id]; out.mastery[id] = !m || (r.total || 0) > (m.total || 0) ? r : m; }
  out.cards = { ...(a.cards || {}) };
  for (const [id, r] of Object.entries(b.cards || {})) { const m = out.cards[id]; out.cards[id] = !m || (r.reps || 0) > (m.reps || 0) || ((r.reps || 0) === (m.reps || 0) && (r.due || 0) > (m.due || 0)) ? r : m; }
  out.activity = { ...(a.activity || {}) };
  for (const [d, r] of Object.entries(b.activity || {})) { const m = out.activity[d]; out.activity[d] = !m ? r : { xp: Math.max(m.xp || 0, r.xp || 0), levels: Math.max(m.levels || 0, r.levels || 0), secs: Math.max(m.secs || 0, r.secs || 0) }; }
  const sa = a.streak || {}, sb = b.streak || {};
  out.streak = (sb.last || '') > (sa.last || '') || ((sb.last || '') === (sa.last || '') && (sb.count || 0) > (sa.count || 0)) ? { ...sb } : { ...sa };
  out.streak.best = Math.max(sa.best || 0, sb.best || 0, sa.count || 0, sb.count || 0);
  const da = a.daily || {}, db = b.daily || {};
  out.daily = (db.day || '') > (da.day || '') ? db : (db.day === da.day ? { day: da.day, xp: Math.max(da.xp || 0, db.xp || 0) } : da);
  out.last = (b.last?.at || 0) > (a.last?.at || 0) ? b.last : a.last || b.last || null;
  if (a.badges || b.badges) { out.badges = { ...(b.badges || {}) }; for (const [t, r] of Object.entries(a.badges || {})) { const m = out.badges[t]; out.badges[t] = !m ? r : { at: earliest(m.at, r.at) }; } }
  return out;
}
// A learning day is the student's LOCAL calendar day (YYYY-MM-DD in the device's timezone).
const dayKey = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
/** the local day before `day` (handles month ends and daylight-saving changes) */
const prevDay = (day) => { const [y, m, d] = day.split('-').map(Number); return dayKey(new Date(y, m - 1, d - 1, 12).getTime()); };
/** milliseconds until the next local midnight (when the daily goal resets) */
export const msToMidnight = (t = Date.now()) => { const d = new Date(t); return new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime() - t; };

/** Level from XP: level n starts at 50·n·(n−1) XP (0, 100, 300, 600, …). */
export function levelInfo(xp) {
  let n = 1; while (50 * (n + 1) * n <= xp) n++;
  const lo = 50 * n * (n - 1), hi = 50 * (n + 1) * n;
  return { level: n, into: xp - lo, need: hi - lo, frac: (xp - lo) / (hi - lo) };
}
export const todayXP = (st, t = Date.now()) => (st.daily && st.daily.day === dayKey(t) ? st.daily.xp : 0);
export { dayKey, prevDay };

function act(day) { state.activity ||= {}; return (state.activity[day] ||= { xp: 0, levels: 0, secs: 0 }); }

export const store = {
  get: () => state,
  reset() { state = blank(); save(); },
  /** replace the whole save (after merging with the cloud copy) */
  replace(next) { state = { ...blank(), ...next }; save(); },
  /** run fn after every save (used to back progress up to the student's account) */
  onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); },
  isEmpty: () => !state.xp && !Object.keys(state.levels).length && !Object.keys(state.cards).length,
  reload() { state = load(); },

  addXP(n) {
    state.xp += n;
    const today = dayKey(), yesterday = prevDay(today);
    if (!state.daily || state.daily.day !== today) state.daily = { day: today, xp: 0 };
    state.daily.xp += n;
    act(today).xp += n;
    if (state.streak.last !== today) {
      state.streak.count = state.streak.last === yesterday ? state.streak.count + 1 : 1;
      state.streak.last = today;
    }
    // a learning day = any XP earned that day (answers, levels, flashcard reviews, duels); one increment per day at most
    state.streak.best = Math.max(state.streak.best || 0, state.streak.count);
    save();
  },

  level: (id) => state.levels[id],
  completeLevel(id, stars, seconds = 0) {
    const prev = state.levels[id];
    state.levels[id] = { stars: Math.max(stars, prev?.stars || 0), done: true, at: Date.now() };
    const a = act(dayKey()); a.levels++; a.secs += Math.min(1800, Math.max(0, Math.round(seconds)));
    save();
  },
  /** where the student left off: the level they last opened and how far into it they got */
  touch(id, step = 0, total = 0) {
    const prev = state.last?.id === id ? state.last : null;
    state.last = { id, step, total, at: Date.now(), started: prev?.started || Date.now() };
    save();
  },
  /**
   * Record when badges were earned. `titles` = badges currently earned. Saves made before dates were tracked
   * get at: 0 ("earned earlier") rather than an invented date. Returns the titles that are new since last time.
   */
  noteBadges(titles, now = Date.now()) {
    const first = !state.badges; state.badges ||= {};
    const fresh = titles.filter((t) => !state.badges[t]);
    fresh.forEach((t) => { state.badges[t] = { at: first ? 0 : now }; });
    if (fresh.length || first) save();
    return first ? [] : fresh;
  },
  badgeAt: (title) => state.badges?.[title]?.at ?? null,
  /**
   * The streak as it really is now: kept if the last learning day was today or yesterday (today still has time),
   * 0 if a whole day was missed. Opening the app never changes it; only earning XP does.
   */
  streakNow(t = Date.now()) {
    const s = state.streak || {}, today = dayKey(t);
    const count = s.last === today || s.last === prevDay(today) ? s.count || 0 : 0;
    return { count, today: s.last === today, best: Math.max(s.best || 0, s.count || 0) };
  },
  /** all study time ever recorded, in seconds */
  totalSecs: () => Object.values(state.activity || {}).reduce((a, d) => a + (d.secs || 0), 0),
  /** true until the student has done anything at all (drives the first-time states) */
  isNew: () => !state.xp && !Object.keys(state.levels).length && !state.last,
  /** last n days of activity, oldest first: [{day, xp, levels, secs}] */
  week(n = 7) { return Array.from({ length: n }, (_, i) => { const d = dayKey(Date.now() - (n - 1 - i) * DAY); return { day: d, ...(state.activity?.[d] || { xp: 0, levels: 0, secs: 0 }) }; }); },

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
