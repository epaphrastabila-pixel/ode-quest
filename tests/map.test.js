// Adventure map config: every world of every course appears exactly once, inside the stage, on its own map.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { courses } from '../js/content/index.js';
import { MAPS, resolveMap } from '../js/content/maps.js';

test('each course has its own map with 3–5 islands', () => {
  for (const c of courses) { assert.ok(MAPS[c.id], c.id); assert.ok(MAPS[c.id].islands.length >= 3 && MAPS[c.id].islands.length <= 5); }
});

test('every world has exactly one destination, inside the map, in learning order', () => {
  for (const c of courses) {
    const m = resolveMap(c);
    assert.deepEqual(m.dests.map((d) => d.world.id), c.worlds.map((w) => w.id), c.id);
    for (const d of m.dests) assert.ok(d.x > 40 && d.x < m.w - 40 && d.y > 40 && d.y < m.h - 40, `${d.world.id} at ${d.x},${d.y}`);
    for (let i = 0; i < m.dests.length; i++) for (let j = i + 1; j < m.dests.length; j++) {
      const a = m.dests[i], b = m.dests[j];
      assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > 70, `${a.world.id} and ${b.world.id} overlap`);
    }
  }
});

test('a world missing from the config still appears (added to the last island)', () => {
  const c = courses[0], extra = { ...c, worlds: [...c.worlds, { id: 'wX', num: c.worlds.length + 1, name: 'New', levels: [] }] };
  const m = resolveMap(extra);
  assert.ok(m.dests.some((d) => d.world.id === 'wX'));
  assert.ok(m.islands.at(-1).worlds.includes('wX'));
});
