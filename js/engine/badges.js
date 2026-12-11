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
  const cards = Object.keys(st.cards || {}).length, streak = st.streak?.count || 0, xp = st.xp || 0;
  return [
    ['🚀', 'First steps', 'Clear your first level', 'Common', done, 1],
    ['🔥', 'Warming up', '3-day streak', 'Common', streak, 3],
    ['🌋', 'On fire', '7-day streak', 'Rare', streak, 7],
    ['🎯', 'Sharpshooter', '10 perfect (3★) levels', 'Rare', perfect, 10],
    ['👹', 'Boss slayer', 'Beat a boss battle', 'Rare', bosses, 1],
    ['🗺️', 'Explorer', 'Clear a whole world', 'Epic', cleared, 1],
    ['🃏', 'Memory master', 'Study 50 flashcards', 'Epic', cards, 50],
    ['🛠️', 'Builder', 'Finish a coding project', 'Epic', projects, 1],
    ['⚡', 'Powerhouse', 'Earn 1,000 XP', 'Legendary', xp, 1000],
  ].map(([icon, title, desc, rarity, have, need]) => ({ icon, title, desc, rarity, have: Math.min(have, need), need, got: have >= need }));
}

/** ctx: { worlds (this course, unlocked), due, weakest: world|null, lab: bool, now } */
export function missions(st, ctx) {
  const today = dayKey(ctx.now), xpToday = todayXP(st, ctx.now);
  const clearedToday = Object.values(st.levels || {}).filter((l) => l.at && dayKey(l.at) === today).length;
  const list = [
    { icon: '🏁', title: 'Clear a level today', desc: 'Any lesson, puzzle or boss counts.', xp: 30, have: Math.min(clearedToday, 1), need: 1, href: '#/', act: 'Play' },
    { icon: '🃏', title: 'Review your flashcards', desc: ctx.due ? `${ctx.due} card${ctx.due > 1 ? 's' : ''} due right now.` : 'Nothing due. Nice!', xp: 20, have: ctx.due ? 0 : 1, need: 1, href: '#/cards', act: 'Review' },
    { icon: '⚡', title: `Earn ${DAILY_GOAL} XP today`, desc: 'Your daily learning goal.', xp: 40, have: Math.min(xpToday, DAILY_GOAL), need: DAILY_GOAL, href: '#/', act: 'Go' },
  ];
  if (ctx.weakest) list.push({ icon: '🎲', title: `Practise ${ctx.weakest.name}`, desc: 'Your weakest world: fresh random questions.', xp: 25, have: 0, need: 1, href: ctx.weakest.drills?.length ? `#/drill/${ctx.weakest.id}` : `#/w/${ctx.weakest.id}`, act: 'Practise' });
  else if (ctx.lab) list.push({ icon: '🧪', title: 'Write code in the C Lab', desc: 'Try any idea; it runs right in the page.', xp: 25, have: 0, need: 1, href: '#/lab', act: 'Open lab' });
  return list.map((m) => ({ ...m, done: m.have >= m.need }));
}
