import { test } from 'node:test';
import assert from 'node:assert/strict';
import { courses } from '../js/content/index.js';
import { simulate } from '../js/modes/breadboard.js';
import { numberMatches } from '../js/engine/expr.js';
import { resolveStep } from '../js/modes/steps.js';

const ee = courses.find((c) => c.id === 'ee271');
const steps = ee.worlds.flatMap((w) => w.levels.flatMap((l) => l.steps.map((s) => ({ ...s, where: l.id }))));

test('EE 271 has 10 worlds from the 10 lectures, each with a boss, drills and flashcards', () => {
  assert.equal(ee.worlds.length, 10);
  for (const w of ee.worlds) {
    assert.ok(w.levels.some((l) => l.type === 'boss'), `${w.id} boss`);
    assert.ok(w.drills.length >= 1, `${w.id} drills`); assert.ok(w.flashcards.length >= 6, `${w.id} flashcards`);
  }
});

test('breadboard labs: the model solution passes, an empty or unfinished board does not', () => {
  const labs = steps.filter((s) => s.type === 'circuit');
  assert.ok(labs.length >= 2);
  for (const s of labs) {
    const board = (list) => list.map((p, i) => ({ ...p, id: p.id || `X${i}`, holes: [...p.holes] }));
    const good = board(s.solution), rg = simulate(good, s.supply ?? 5);
    assert.ok(rg.ok, `${s.where}: ${rg.error}`); assert.deepEqual(s.goal(rg, { parts: good }).ok, true, `${s.where} solution`);
    const bad = board(s.wrong || []), rb = simulate(bad, s.supply ?? 5);
    assert.equal(s.goal(rb, { parts: bad }).ok, false, `${s.where} wrong board accepted`);
  }
});

test('every generated drill accepts its own answer and rejects a 10 % error (200 samples each)', () => {
  let seed = 7; const rand = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  for (const w of ee.worlds) for (const g of w.drills) for (let k = 0; k < 200; k++) {
    const s = resolveStep(g, rand);
    assert.equal(s.type, 'input');
    assert.ok(Number.isFinite(s.num), `${w.id}: ${s.q}`);
    assert.ok(numberMatches(String(s.num), s.num, { rel: s.rel }), `${w.id} own answer: ${s.num}`);
    if (Math.abs(s.num) > 1e-12) assert.ok(!numberMatches(String(s.num * 1.1), s.num, { rel: s.rel }), `${w.id} accepts +10 %: ${s.q}`);
  }
});
