// ACF 255 Financial Accounting 1: structure, teach-before-test rules, bookkeeping that balances, and generated practice.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { courses } from '../js/content/index.js';
import { numberMatches, cleanMoney } from '../js/engine/expr.js';
import { resolveStep } from '../js/modes/steps.js';
import { AMA, APINO, apino, post, trial, balance } from '../js/content/acf255/kit.js';
import { TX } from '../js/content/acf255/gens.js';

const ac = courses.find((c) => c.id === 'acf255');
let seed = 11; const rand = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);

test('ACF 255 has 8 worlds, each ending in a boss, with drills and flashcards', () => {
  assert.equal(ac.worlds.length, 8);
  for (const w of ac.worlds) { assert.equal(w.levels.at(-1).type, 'boss'); assert.ok(w.drills.length && w.flashcards.length >= 8, w.id); }
});

test('teach first: every level opens with a lesson and every question explains its answer', () => {
  for (const w of ac.worlds) for (const l of w.levels.filter((x) => x.type !== 'boss')) {
    assert.equal(l.steps[0].type, 'learn', l.id);
    assert.ok(l.steps.filter((s) => s.type === 'learn').length >= 2, `${l.id} teaches in more than one card`);
    for (const s of l.steps) if (!['learn', 'gen'].includes(s.type)) assert.ok(s.explain, `${l.id}: ${s.q}`);
  }
});

test('money answers accept the ways people write amounts', () => {
  for (const s of ['28800', '28,800', 'GHS 28,800', 'GH₵28,800.00', 'ghs28800', '28 800']) assert.ok(numberMatches(cleanMoney(s), 28800, { tol: 0.5 }), s);
  for (const s of ['(1,400)', '-1400', '−1,400', 'GHS (1,400)']) assert.ok(numberMatches(cleanMoney(s), -1400, { tol: 0.5 }), s);
  assert.ok(numberMatches(cleanMoney('67,000+25,000+4,000-22,000'), 74000, { tol: 0.5 }));
  assert.ok(!numberMatches(cleanMoney('2,880'), 28800, { tol: 0.5 }));
});

test('Mr Apino: the equation balances after every transaction, and matches the mission answers', () => {
  for (let k = 1; k <= APINO.length; k++) { const s = apino(k); assert.equal(s.A, s.L + s.E, `after ${k}`); }
  assert.deepEqual([apino(4).A, apino(5).L, apino(6).E, apino(7).A, apino(8).E], [8800, 4800, 3300, 8500, 1500]);
  assert.equal(apino(8).parts[3], 200, 'only 200 of shirts are left, so the slide\'s transaction 9 (cost 300) does not fit');
  const answers = ac.worlds[4].levels.find((l) => l.id === 'a5-3').steps.filter((s) => s.type === 'input').map((s) => s.num);
  assert.deepEqual(answers, [8800, 4800, 3300, 8500, 1500, 1450]);
});

test('Ama\'s month: the ledger balances and the mission answers are the computed balances', () => {
  const L = post(AMA), tb = trial(L), b = (k) => balance(L[k].dr, L[k].cr);
  assert.equal(tb.dr, 17000); assert.equal(tb.cr, 17000);
  const answers = ac.worlds[7].levels.find((l) => l.id === 'a8-3').steps.filter((s) => s.type === 'input').map((s) => s.num);
  assert.deepEqual(answers, [b('Bank').bal, b('Adwoa').bal, b('Kofi Wholesale').bal, b('Sales').bal, tb.dr]);
  assert.deepEqual(['Bank', 'Adwoa', 'Kofi Wholesale', 'Sales'].map((k) => b(k).side), ['Dr', 'Dr', 'Cr', 'Cr']);
  // the balances quoted in the last question
  assert.deepEqual(['Purchases', 'Returns inwards', 'Equipment', 'Rent', 'Drawings', 'Capital', 'Returns outwards'].map((k) => b(k).bal), [4000, 200, 2500, 600, 400, 10000, 500]);
});

test('slide figures are reproduced', () => {
  assert.equal(67000 + 25000 + 4000 - 22000, 74000); assert.equal(83000 - 2000 + 29000 - 15000, 95000);
  assert.equal(800000 - 500000 + 10000 - (120 + 10 + 30 + 15 + 30 + 40 + 20 + 3 + 2) * 1000, 40000);
  assert.equal(13417 + 440 - 250, 13607); assert.equal(13607 + 11575, 25182); assert.equal(15000 + 378 - 50, 15328);
  assert.equal(4000 + 6800 + 28000 - 10000 - 8000 - 10000, 10400 + 400);
});

test('double entries never debit and credit the same account', () => TX.forEach(([t, d, c]) => assert.notEqual(d, c, t)));

test('World 5 drills never use returns, which are taught in World 6', () => {
  const g = ac.worlds[4].drills[0];
  for (let k = 0; k < 400; k++) assert.ok(!/[Rr]eturn/.test(resolveStep(g, rand).q));
});

test('generated practice: 300 samples each, valid, explained, and wrong numbers are rejected', () => {
  const gens = ac.worlds.flatMap((w) => [...w.drills, ...w.levels.flatMap((l) => l.steps.filter((s) => s.type === 'gen'))]);
  for (const g of gens) for (let k = 0; k < 300; k++) {
    const s = resolveStep(g, rand), text = JSON.stringify(s);
    assert.ok(s.explain && !/undefined|NaN|\{a\}/.test(text), text);
    if (s.type === 'mcq') assert.ok(s.options.length >= 2 && new Set(s.options).size === s.options.length && s.options.every(Boolean), text);
    else if (s.type === 'sort') assert.ok(new Set(s.items.map((x) => x[1])).size === 2, text);
    else { assert.equal(s.type, 'input'); assert.ok(Number.isInteger(s.num) && s.num !== 12345, text); assert.ok(numberMatches(cleanMoney(s.show), s.num, { tol: s.tol }), `shown answer is accepted: ${s.show}`); if (Math.abs(s.num) >= 10) assert.ok(!numberMatches(String(s.num * 1.1), s.num, { tol: s.tol })); }
  }
});
