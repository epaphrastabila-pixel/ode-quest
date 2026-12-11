// Dashboard logic (pure, unit-tested): achievement badges and today's missions, computed from saved progress.
import { dayKey, todayXP } from './store.js';

export const DAILY_GOAL = 100;

/** worlds = every world of every course (badges count progress across subjects) */
export function badges(st, worlds) {
  const lv = Object.values(st.levels || {});
  const done = lv.filter((l) => l.done).length, perfect = lv.filter((l) => l.stars >= 3).length;
  const levels = worlds.flatMap((w) => w.levels);
  const bosses = levels.filter((l) => l.type === 'boss' && st.levels?.[l.id]?.done).length;
  const cleared = worlds.filter((w) => w.levels.length && st.levels?.[w.levels[w.levels.length - 1].id]?.done).length;
  const projects = levels.filter((l) => l.type === 'project' && st.levels?.[l.id]?.done).length;
  const doneIn = (re) => levels.filter((l) => st.levels?.[l.id]?.done && re.test(l.id)).length;
  // world/level ids: MATH 251 w…, COE 253 d…, COE 281 c…, EE 271 e…
  const mathDone = doneIn(/^[wd]\d/), codeDone = levels.filter((l) => /^c\d/.test(l.id) && st.levels?.[l.id]?.done && l.steps?.some((s) => s.type === 'code' || s.type === 'predict')).length;
  const cards = Object.keys(st.cards || {}).length, streak = st.streak?.count || 0, xp = st.xp || 0;
  return [
    ['play', 'First steps', 'Complete your first lesson', 'Common', done, 1, 'lesson'],
    ['star', 'Perfect thinker', 'Earn your first perfect (3★) score', 'Common', perfect, 1, 'perfect level'],
    ['flame', 'Consistent learner', 'Keep a 3-day learning streak', 'Common', streak, 3, 'day streak'],
    ['book', 'Math explorer', 'Complete 5 mathematics lessons (MATH 251 or COE 253)', 'Rare', mathDone, 5, 'math lessons'],
    ['code', 'Code apprentice', 'Complete your first C programming challenge', 'Rare', codeDone, 1, 'C challenge'],
    ['flame', 'On fire', '7-day streak', 'Rare', streak, 7, 'day streak'],
    ['target', 'Sharpshooter', '10 perfect (3★) levels', 'Rare', perfect, 10, 'perfect levels'],
    ['swords', 'Boss slayer', 'Beat a boss battle', 'Rare', bosses, 1, 'boss'],
    ['map', 'Explorer', 'Clear a whole world', 'Epic', cleared, 1, 'world'],
    ['cards', 'Memory master', 'Study 50 flashcards', 'Epic', cards, 50, 'flashcards'],
    ['code', 'Builder', 'Finish a coding project', 'Epic', projects, 1, 'project'],
    ['bolt', 'Powerhouse', 'Earn 1,000 XP', 'Legendary', xp, 1000, 'XP'],
  ].map(([icon, title, desc, rarity, have, need, unit]) => ({ icon, title, desc, rarity, unit, have: Math.min(have, need), need, got: have >= need }));
}

/** The badge to aim for next: the closest to unlocking (largest fraction done), then the smallest goal. null when all are earned. */
export function nextBadge(list) {
  const left = list.map((b, i) => ({ b, i })).filter((x) => !x.b.got);
  left.sort((x, y) => y.b.have / y.b.need - x.b.have / x.b.need || x.b.need - y.b.need || x.i - y.i);
  return left[0]?.b || null;
}

/** ctx: { worlds (this course, unlocked), due, weakest: world|null, lab: bool, now } */
export function missions(st, ctx) {
  const today = dayKey(ctx.now), xpToday = todayXP(st, ctx.now);
  const clearedToday = Object.values(st.levels || {}).filter((l) => l.at && dayKey(l.at) === today).length;
  const list = [
    { icon: 'target', title: 'Clear a level today', desc: 'Any lesson, puzzle or boss counts.', xp: 30, have: Math.min(clearedToday, 1), need: 1, href: '#/', act: 'Play' },
    { icon: 'cards', title: 'Review your flashcards', desc: ctx.due ? `${ctx.due} card${ctx.due > 1 ? 's' : ''} due right now.` : 'Nothing due. Nice!', xp: 20, have: ctx.due ? 0 : 1, need: 1, href: '#/cards', act: 'Review' },
    { icon: 'bolt', title: `Earn ${DAILY_GOAL} XP today`, desc: 'Your daily learning goal.', xp: 40, have: Math.min(xpToday, DAILY_GOAL), need: DAILY_GOAL, href: '#/', act: 'Go' },
  ];
  if (ctx.weakest) list.push({ icon: 'compass', title: `Practise ${ctx.weakest.name}`, desc: 'Your weakest world: fresh random questions.', xp: 25, have: 0, need: 1, href: ctx.weakest.drills?.length ? `#/drill/${ctx.weakest.id}` : `#/w/${ctx.weakest.id}`, act: 'Practise' });
  else if (ctx.lab) list.push({ icon: 'code', title: 'Write code in the C Lab', desc: 'Try any idea; it runs right in the page.', xp: 25, have: 0, need: 1, href: '#/lab', act: 'Open lab' });
  return list.map((m) => ({ ...m, done: m.have >= m.need }));
}
