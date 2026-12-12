// Dashboard logic: level curve, badges and daily missions computed from saved progress.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { levelInfo, dayKey } from '../js/engine/store.js';
import { badges, missions, DAILY_GOAL } from '../js/engine/badges.js';
import { courses } from '../js/content/index.js';

const worlds = courses.flatMap((c) => c.worlds);
const blank = () => ({ xp: 0, streak: { count: 0, last: null }, levels: {}, mastery: {}, cards: {}, daily: { day: null, xp: 0 } });

test('level curve: 0, 100, 300, 600 XP', () => {
  assert.deepEqual([0, 99, 100, 299, 300, 600].map((x) => levelInfo(x).level), [1, 1, 2, 2, 3, 4]);
  const L = levelInfo(150); assert.equal(L.into, 50); assert.equal(L.need, 200); assert.equal(L.frac, 0.25);
});

test('badges unlock from progress', () => {
  const st = blank();
  assert.ok(badges(st, worlds).every((b) => !b.got));
  const boss = worlds[0].levels.find((l) => l.type === 'boss');
  Object.assign(st, { xp: 1200, streak: { count: 7 }, levels: { [boss.id]: { done: true, stars: 3 } } });
  const got = Object.fromEntries(badges(st, worlds).map((b) => [b.title, b.got]));
  assert.ok(got['First steps'] && got['On fire'] && got['Consistent learner'] && got['Perfect thinker'] && got['Boss slayer'] && got.Powerhouse);
  assert.ok(!got.Sharpshooter && !got['Memory master']);
});

test('missions follow today\'s activity', () => {
  const now = Date.now(), st = blank();
  let ms = missions(st, { due: 4, weakest: null, lab: true, now });
  assert.equal(ms.length, 4); assert.ok(ms.every((m) => !m.done)); assert.equal(ms[3].href, '#/lab');
  Object.assign(st, { daily: { day: dayKey(now), xp: DAILY_GOAL + 5 }, levels: { x: { done: true, stars: 1, at: now } } });
  ms = missions(st, { due: 0, weakest: worlds[0], lab: false, now });
  assert.ok(ms[0].done && ms[1].done && ms[2].done && !ms[3].done);
  assert.equal(ms[3].href, worlds[0].drills?.length ? `#/drill/${worlds[0].id}` : `#/w/${worlds[0].id}`);
  st.daily.day = '2000-01-01';
  assert.ok(!missions(st, { due: 0, now })[2].done, 'yesterday\'s XP does not count');
});

test('first-goal achievements: math explorer, code apprentice, perfect thinker', () => {
  const st = blank(), done = (l, stars = 1) => { st.levels[l.id] = { done: true, stars }; };
  const math = worlds.filter((w) => /^w\d/.test(w.id)).flatMap((w) => w.levels).slice(0, 5);
  math.slice(0, 4).forEach((l) => done(l));
  let got = Object.fromEntries(badges(st, worlds).map((b) => [b.title, b]));
  assert.ok(!got['Math explorer'].got && got['Math explorer'].have === 4 && !got['Perfect thinker'].got);
  done(math[4], 3);
  const c = worlds.filter((w) => /^c\d/.test(w.id)).flatMap((w) => w.levels).find((l) => l.steps?.some((s) => s.type === 'code'));
  done(c);
  got = Object.fromEntries(badges(st, worlds).map((b) => [b.title, b]));
  assert.ok(got['Math explorer'].got && got['Perfect thinker'].got && got['Code apprentice'].got);
});

test('next badge: closest to unlocking first, never an earned one', async () => {
  const { nextBadge } = await import('../js/engine/badges.js');
  const st = blank();
  assert.equal(nextBadge(badges(st, worlds)).title, 'First steps');
  Object.assign(st, { streak: { count: 2 }, levels: { 'w1-1': { done: true, stars: 1 } } });
  assert.equal(nextBadge(badges(st, worlds)).title, 'Consistent learner'); // 2/3 beats 1/5
  assert.equal(nextBadge(badges(st, worlds).map((b) => ({ ...b, got: true }))), null);
});

test('flashcard mission follows real card records, never inventing due cards', async () => {
  const { cardStatus, cardMission, whenText } = await import('../js/engine/badges.js');
  const now = Date.now(), deck = worlds[0].flashcards, st = blank();
  let cs = cardStatus(deck, st, now);
  assert.deepEqual([cs.studied, cs.due, cs.fresh, cs.next], [0, 0, deck.length, null], 'unseen cards are not "due"');
  assert.equal(cardMission(cs, now).title, 'Study your first flashcards');
  st.cards[deck[0].id] = { due: now - 1000 }; st.cards[deck[1].id] = { due: now + 3 * 3600e3 };
  cs = cardStatus(deck, st, now);
  assert.equal(cs.due, 1); assert.equal(cardMission(cs, now).title, '1 flashcard due right now');
  delete st.cards[deck[0].id];
  const m = cardMission(cardStatus(deck, st, now), now);
  assert.ok(m.title.includes('caught up') && m.desc.includes('in 3 h') && m.have === m.need);
  assert.equal(cardMission(cardStatus([], st, now), now), null, 'no cards in open worlds: no flashcard mission');
  assert.equal(missions(blank(), { cards: cardStatus([], blank(), now), now }).length, 2);
  assert.equal(whenText(now + 864e5 * 1.2, now), 'tomorrow');
});

test('streak: local days, one step per day, ends after a missed day, badges keep the best', async () => {
  const mem = {}; globalThis.localStorage = { getItem: (k) => mem[k] ?? null, setItem: (k, v) => { mem[k] = v; } };
  const { store, dayKey: dk, prevDay } = await import('../js/engine/store.js?streak');
  store.reset();
  assert.equal(prevDay('2026-03-01'), '2026-02-28'); assert.equal(prevDay('2026-01-01'), '2025-12-31');
  assert.equal(store.streakNow().count, 0);
  store.addXP(10); store.addXP(10);
  assert.deepEqual(store.streakNow(), { count: 1, today: true, best: 1 }, 'two XP events on one day count once');
  const st = store.get(), today = dk();
  st.streak = { count: 5, last: prevDay(today), best: 5 };
  assert.deepEqual(store.streakNow(), { count: 5, today: false, best: 5 }, 'yesterday: still alive');
  st.streak.last = prevDay(prevDay(today));
  assert.equal(store.streakNow().count, 0, 'a missed day ends it');
  store.addXP(5); assert.equal(store.get().streak.count, 1);
  assert.ok(badges({ ...blank(), streak: { count: 1, best: 7 } }, worlds).find((b) => b.title === 'On fire').got);
});

test('level path: states and level facts come from real data', async () => {
  const { levelStates, levelMeta } = await import('../js/ui/levelpath.js');
  const w = worlds[0], L = w.levels, recs = L.map(() => undefined);
  const openUpTo = (k) => (i) => i <= k;
  let s = levelStates(L, recs, openUpTo(0), null);
  assert.equal(s[0], 'next'); assert.ok(s.slice(1).every((x) => x === 'locked'), 'only level 1 is open at the start');
  recs[0] = { done: true, stars: 3 }; recs[1] = { done: true, stars: 1 };
  s = levelStates(L, recs, openUpTo(2), { id: L[2].id, step: 2, total: 6 });
  assert.deepEqual(s.slice(0, 4), ['perfect', 'done', 'progress', 'locked']);
  const m = levelMeta(L[0]), graded = L[0].steps.filter((x) => x.type !== 'learn').length;
  assert.equal(m.maxXP, graded * 10 + 20); assert.equal(m.stars.length, 3); assert.ok(m.activities.length > 0);
  const boss = worlds.flatMap((x) => x.levels).find((l) => l.type === 'boss');
  assert.ok(levelMeta(boss).boss && levelMeta(boss).stars[2].includes('3 hearts'));
});

test('Basics Village: one real place per World 1 level, Town Hall first, Lighthouse for the boss', async () => {
  const { SCENES, building, sceneLayer } = await import('../js/ui/village.js');
  const w1 = worlds.find((w) => w.id === 'w1'), sc = SCENES.w1;
  assert.equal(sc.places.length, w1.levels.length);
  assert.equal(sc.places[0][1], 'Town Hall');
  assert.equal(w1.levels[w1.levels.length - 1].type, 'boss'); assert.equal(sc.places.at(-1)[0], 'lighthouse');
  for (const [k] of sc.places) assert.ok(building(k).startsWith('<svg'), k);
  assert.ok(sceneLayer(1200).includes('vscene'));
});

test('every world has a story introduction, and stories only name real worlds', async () => {
  const { STORIES } = await import('../js/content/stories.js');
  const ids = new Set(worlds.filter((w) => !w.comingSoon).map((w) => w.id));
  for (const id of ids) assert.ok(STORIES[id]?.length > 40, `story for ${id}`);
  for (const id of Object.keys(STORIES)) assert.ok(ids.has(id), `story for unknown world ${id}`);
  for (const w of worlds) if (STORIES[w.id]) assert.ok(STORIES[w.id].length < 420, `${w.id} story is concise`);
});

test('merging two saves of one student never loses earned progress', async () => {
  const { mergeProgress } = await import('../js/engine/store.js');
  const a = { ...blank(), xp: 300, levels: { 'w1-1': { done: true, stars: 2, at: 10 } }, cards: { f1: { reps: 1, due: 5 } }, streak: { count: 2, last: '2026-12-10', best: 4 }, activity: { '2026-12-10': { xp: 50, levels: 1, secs: 60 } }, badges: { 'First steps': { at: 100 } } };
  const b = { ...blank(), xp: 250, levels: { 'w1-1': { done: true, stars: 3, at: 20 }, 'w1-2': { done: true, stars: 1, at: 30 } }, cards: { f1: { reps: 3, due: 9 }, f2: { reps: 1, due: 1 } }, streak: { count: 1, last: '2026-12-11', best: 1 }, activity: { '2026-12-10': { xp: 80, levels: 0, secs: 10 } }, badges: { 'First steps': { at: 50 }, Explorer: { at: 70 } } };
  const m = mergeProgress(a, b);
  assert.equal(m.xp, 300);
  assert.deepEqual(m.levels['w1-1'], { done: true, stars: 3, at: 10 }); assert.ok(m.levels['w1-2'].done);
  assert.equal(m.cards.f1.reps, 3); assert.ok(m.cards.f2);
  assert.deepEqual(m.streak, { count: 1, last: '2026-12-11', best: 4 });
  assert.deepEqual(m.activity['2026-12-10'], { xp: 80, levels: 1, secs: 60 });
  assert.equal(m.badges['First steps'].at, 50); assert.equal(m.badges.Explorer.at, 70);
  assert.deepEqual(mergeProgress(a, null), a); assert.deepEqual(mergeProgress(null, b), b);
});
