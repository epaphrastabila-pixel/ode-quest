// COE 261 Communication Systems: structure, teach-before-test rules, and generated practice that grades correctly.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { courses } from '../js/content/index.js';
import { numberMatches } from '../js/engine/expr.js';
import { resolveStep } from '../js/modes/steps.js';

const cs = courses.find((c) => c.id === 'coe261');
let seed = 11; const rand = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);

test('COE 261 has 8 worlds from Lectures 1–4, each with a boss, drills and flashcards', () => {
  assert.equal(cs.worlds.length, 8);
  for (const w of cs.worlds) {
    assert.ok(w.levels.some((l) => l.type === 'boss'), `${w.id} boss`);
    assert.ok(w.drills.length >= 1, `${w.id} drills`); assert.ok(w.flashcards.length >= 6, `${w.id} flashcards`);
  }
});

test('teach first: every non-boss level opens with a lesson, and no question comes before the first lesson', () => {
  for (const w of cs.worlds) for (const l of w.levels.filter((x) => x.type !== 'boss')) {
    assert.equal(l.steps[0].type, 'learn', `${l.id} must start by teaching`);
    assert.ok(l.steps.filter((s) => s.type === 'learn').length >= 2 || l.type === 'mission', `${l.id} teaches in more than one card`);
  }
});

test('every hand-written question explains its answer (explain, per-option why, or an obvious order)', () => {
  for (const w of cs.worlds) for (const l of w.levels.filter((x) => x.type !== 'boss')) for (const s of l.steps) {
    if (s.type === 'mcq') assert.ok(s.explain || s.why, `${l.id}: ${s.q}`);
    if (s.type === 'sort' || s.type === 'order' || s.type === 'input') assert.ok(s.explain, `${l.id}: ${s.q}`);
  }
});

test('generated practice: 300 samples each, valid answers, numbers accept themselves and reject a 10 % error', () => {
  const gens = cs.worlds.flatMap((w) => [...w.drills, ...w.levels.flatMap((l) => l.steps.filter((s) => s.type === 'gen'))]);
  assert.ok(gens.length >= 10);
  for (const g of gens) for (let k = 0; k < 300; k++) {
    const s = resolveStep(g, rand);
    assert.ok(s.explain, `generated question has an explanation: ${s.q}`);
    if (s.type === 'mcq') {
      assert.ok(s.options.length >= 2 && s.answer >= 0 && s.answer < s.options.length, s.q);
      assert.equal(new Set(s.options).size, s.options.length, `duplicate options: ${s.q}`);
    } else {
      assert.equal(s.type, 'input');
      assert.ok(Number.isFinite(s.num), s.q);
      assert.ok(numberMatches(String(s.num), s.num, { tol: s.tol, rel: s.rel }), `own answer ${s.num}: ${s.q}`);
      if (Math.abs(s.num) >= 1) assert.ok(!numberMatches(String(s.num * 1.1), s.num, { tol: s.tol, rel: s.rel }), `accepts +10 %: ${s.q}`);
    }
  }
});

test('slide and practice-sheet answers are reproduced by the formulas', async () => {
  const { H, isPrefixFree } = await import('../js/content/coe261/gens.js');
  const near = (a, b, t = 0.005) => assert.ok(Math.abs(a - b) <= t, `${a} vs ${b}`);
  near(H([0.5, 0.25, 0.25]), 1.5); near(H([0.48, 0.32, 0.2]), 1.50, 0.01); near(H([0.25, 0.125, 0.5, 0.125]), 1.75);
  near(H([0.4, 0.3, 0.2, 0.05, 0.05]), 1.95); near(H([0.9, 0.1]), 0.47); near(Math.log2(10), 3.32);
  near(300000 * Math.log2(255) / 1e6, 2.40, 0.01);
  near(30 + 10 * Math.log10(25e-3), 13.98); near(10 ** ((13.98 - 43 - 30) / 10), 1.25e-6, 1e-8); near(10 * Math.log10(1.25e-6 / 5e-9), 23.98);
  near(2 * 10 ** (-1.5 / 10), 1.42, 0.01); near(5 * 10 ** (-1), 0.5); near(10 * Math.log10(0.9), -0.46); near(10 * Math.log10(200e-3 / 20e-6), 40);
  assert.ok(isPrefixFree(['0', '10', '110', '111'])); assert.ok(!isPrefixFree(['0', '01', '011']));
  const cafe = { C: '101', A: '100', F: '11', 'É': '00' }; assert.equal(['C', 'A', 'F', 'É'].map((c) => cafe[c]).join(''), '1011001100');
});

test('worked numbers in the lessons are right', () => {
  assert.equal(3e8 / 100e6, 3); // FM wavelength at 100 MHz
  assert.equal(2 * 4 * 8, 64); // PCM: 2 × 4 kHz × 8 bits = 64 kb/s
  assert.ok(Math.abs((2 * 35786e3) / 3e8 - 0.2386) < 1e-3); // geostationary hop
  assert.equal(Math.round(10 * Math.log10(1000)), 30);
  const ones = (b) => [...b].filter((c) => c === '1').length;
  assert.equal(ones('10100010') % 2, 1); // the parity question's byte really is odd
  assert.equal(ones('1011001') % 2, 0);
});
