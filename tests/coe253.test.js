// COE 253 content checks: the facts the game teaches are numerically true.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { courses, findLevel } from '../js/content/index.js';
import { duelPool, mixId } from '../js/net/online.js';

const d1 = courses.find((c) => c.id === 'coe253').worlds[0];
const step = (lvl, pred) => findLevel(lvl).level.steps.find(pred);
const lnFact = (n) => { let s = 0; for (let k = 2; k <= n; k++) s += Math.log(k); return s; };

test('growth ladder order is correct (log-space at n = 1000)', () => {
  const n = 1000, L = Math.log;
  const vals = [0, L(L(n)), 0.5 * L(n), L(n), L(n) + L(L(n)), 2 * L(n), 3 * L(n), n * L(2)]; // 1, log n, √n, n, n log n, n², n³, 2ⁿ
  for (let i = 1; i < vals.length; i++) assert.ok(vals[i] > vals[i - 1], `rung ${i}`);
  const top = [n * L(2), n * L(3), lnFact(n), n * L(n)]; // 2ⁿ, 3ⁿ, n!, nⁿ
  for (let i = 1; i < top.length; i++) assert.ok(top[i] > top[i - 1], `top rung ${i}`);
  assert.ok(lnFact(6) < 6 * L(3) && lnFact(7) > 7 * L(3), 'n! passes 3^n at n = 7');
});

test('Big O lab: slide pairs pass, c ≤ 2 never does', () => {
  const s = step('d9-2', (x) => x.type === 'lab');
  for (const [c, n0] of [[10, 1], [5, 1], [3, 3], [4, 2]]) assert.ok(s.check({ c, n0 }), `c=${c}, n0=${n0}`);
  for (const [c, n0] of [[4, 1], [3, 2], [2, 10], [1, 10]]) assert.ok(!s.check({ c, n0 }), `c=${c}, n0=${n0} should fail`);
});

test('Theta lab: c1 ≤ 2 and c2 ≥ 9 exactly', () => {
  const s = step('d9-6', (x) => x.type === 'lab');
  assert.ok(s.check({ c1: 1, c2: 9, n0: 1 }) && s.check({ c1: 2, c2: 12, n0: 1 }));
  assert.ok(!s.check({ c1: 2.5, c2: 9, n0: 1 }) && !s.check({ c1: 1, c2: 8, n0: 1 }));
});

test('numbers in the mission and boss', () => {
  assert.equal(Math.ceil(Math.log2(1e6)), 20);
  assert.equal(Math.log2(1024), 10);
  assert.equal(1e10 / 1e8, 100);
  for (let n = 1; n < 100; n++) assert.ok(3 * n + 4 <= 7 * n); assert.ok(3 + 4 > 6 * 1);
  for (let n = 2; n < 500; n++) assert.ok(n * n * Math.log2(n) + n <= 10 * n * n * Math.log2(n), 'n² log n + n ≤ 10 n² log n from n0 = 2');
  assert.ok(1 + 0 > 10 * 0, 'and it fails at n = 1');
});

test('COE 253 duels have their own pools; MATH 251 "mix" is unchanged', () => {
  assert.ok(duelPool('d9').length >= 8);
  const coe = courses.find((c) => c.id === 'coe253');
  assert.equal(duelPool(mixId(coe)).length, coe.worlds.reduce((n, w) => n + duelPool(w.id).length, 0));
  for (const w of coe.worlds) assert.ok(duelPool(w.id).length >= 5, `${w.id} duel pool too small`);
  assert.ok(mixId(courses[1]).length <= 16);
  assert.ok(duelPool('mix').every((q) => q.world.id.startsWith('w')));
});

// ---------------- generators & discrete engine ----------------
import { rng } from '../js/net/online.js';
import { numberMatches, equivalent } from '../js/engine/expr.js';
import { properties, randIntFunction, rows, evalF, varsOf, classify, column, IMP, AND, OR, NOT, V, equivalentF } from '../js/engine/discrete.js';

const coe = courses.find((c) => c.id === 'coe253');
const allGens = coe.worlds.flatMap((w) => [...w.levels.flatMap((l) => l.steps.map((s) => ({ s, where: l.id }))), ...(w.drills || []).map((s) => ({ s, where: `${w.id}-drill` }))]).filter((x) => x.s.type === 'gen');

test('every generator produces valid, answerable questions (300 seeds each)', () => {
  assert.ok(allGens.length > 60, `only ${allGens.length} generators`);
  for (const { s, where } of allGens) for (let seed = 1; seed <= 300; seed++) {
    const q = s.make(rng(seed * 7919 + where.length)), tag = `${where} seed ${seed}`;
    assert.ok(q.q || q.type === 'tt', `${tag}: no question text`);
    if (q.type === 'mcq') {
      assert.ok(q.options.length >= 2, `${tag}: <2 options`);
      assert.equal(new Set(q.options).size, q.options.length, `${tag}: duplicate options ${q.options}`);
      assert.ok(q.answer >= 0 && q.answer < q.options.length, `${tag}: answer out of range`);
    } else if (q.type === 'input') {
      if (q.set) { assert.ok(q.set.length > 0, `${tag}: empty set answer`); q.set.forEach((n) => assert.ok(Number.isFinite(n), tag)); }
      else if (q.expr) assert.ok(equivalent(q.expr, q.expr, q.vars || ['x']), tag);
      else { assert.ok(Number.isFinite(q.num), `${tag}: num ${q.num}`); assert.ok(numberMatches(String(q.num), q.num, {}), `${tag}: own answer rejected`); }
    } else if (q.type === 'sort') q.items.forEach(([, b]) => assert.ok(b >= 0 && b < q.buckets.length, tag));
    else if (q.type === 'tt') assert.ok(varsOf(q.f).every((v) => q.vars.includes(v)), `${tag}: tt vars`);
    else assert.fail(`${tag}: unexpected type ${q.type}`);
  }
});

test('the same seed gives the same question (duels stay fair)', () => {
  for (const { s } of allGens) assert.equal(JSON.stringify(s.make(rng(42)).q), JSON.stringify(s.make(rng(42)).q));
});

test('integer-function families: one-to-one / onto claims verified by brute force', () => {
  for (let seed = 1; seed <= 400; seed++) {
    const f = randIntFunction(rng(seed));
    // rebuild f numerically from its TeX (small parser for the shapes we generate)
    const t = f.tex.replace(/^f\((n|x)\) = /, '');
    const fn = (n) => Function('n', 'x', `return ${t.replace(/\\lfloor (.+?) \\rfloor/g, 'Math.floor($1)').replace(/\\lceil (.+?) \\rceil/g, 'Math.ceil($1)').replace(/\|n\|/g, 'Math.abs(n)').replace(/(\d)(n|x|Math)/g, '$1*$2').replace(/\^2/g, '**2').replace(/\^3/g, '**3').replace(/\\/g, '')}`)(n, n);
    const dom = f.dom === 'N' ? [...Array(60).keys()] : f.dom === 'R' ? Array.from({ length: 2001 }, (_, i) => -50 + i * 0.05) : Array.from({ length: 121 }, (_, i) => i - 60);
    const outs = dom.map(fn);
    const one = new Set(outs.map((v) => Math.round(v * 1e9))).size === outs.length;
    const target = f.cod === 'N' ? [...Array(20).keys()] : Array.from({ length: 21 }, (_, i) => i - 10);
    const onto = target.every((y) => outs.some((v) => Math.abs(v - y) < 1e-9));
    assert.equal(one, f.one, `${f.tex} one-to-one should be ${f.one}`);
    assert.equal(onto, f.onto, `${f.tex} onto should be ${f.onto}`);
  }
});

test('past paper Q6 and slide Example 4: relation properties match the engine', () => {
  const A = [1, 2, 3];
  const Q6 = { R1: [[1, 1], [1, 3], [2, 2], [3, 1]], R2: [[1, 1], [2, 2], [3, 1], [3, 3]], R3: [[1, 2], [2, 1], [3, 3]], R4: [[1, 3], [2, 3]] };
  const want = { reflexive: ['R2'], symmetric: ['R1', 'R3'], antisymmetric: ['R2', 'R4'], transitive: ['R2', 'R4'] };
  for (const [prop, list] of Object.entries(want)) assert.deepEqual(Object.keys(Q6).filter((k) => properties(Q6[k], A)[prop]), list, prop);
  // the game's own sort answers for Q6 agree with the engine
  const lvl = findLevel('d6-3').level;
  ['reflexive', 'symmetric', 'antisymmetric', 'transitive'].forEach((prop, i) => lvl.steps[i].items.forEach(([lab, b], k) => assert.equal(b === 0, properties(Q6[`R${k + 1}`], A)[prop], `${prop} ${lab}`)));
  const B = [1, 2, 3, 4];
  const E4 = { R1: [[1, 1], [1, 2], [2, 1], [2, 2], [3, 4], [4, 1], [4, 4]], R2: [[1, 1], [1, 2], [2, 1]], R3: [[1, 1], [1, 2], [1, 4], [2, 1], [2, 2], [3, 3], [4, 1], [4, 4]], R4: [[2, 1], [3, 1], [3, 2], [4, 1], [4, 2], [4, 3]], R5: [[1, 1], [1, 2], [1, 3], [1, 4], [2, 2], [2, 3], [2, 4], [3, 3], [3, 4], [4, 4]], R6: [[3, 4]] };
  const slide = { reflexive: ['R3', 'R5'], symmetric: ['R2', 'R3'], antisymmetric: ['R4', 'R5', 'R6'], transitive: ['R4', 'R5', 'R6'] };
  for (const [prop, list] of Object.entries(slide)) assert.deepEqual(Object.keys(E4).filter((k) => properties(E4[k], B)[prop]), list, `slide ${prop}`);
});

test('logic facts used in World 1/2', () => {
  const p = V('p'), q = V('q'), r = V('r');
  assert.equal(classify(IMP(IMP(AND(p, q), r), IMP(p, IMP(q, r)))), 'tautology');
  assert.ok(equivalentF(NOT(OR(p, NOT(q))), AND(q, NOT(p))), 'past paper Q11');
  assert.ok(!equivalentF(IMP(p, IMP(q, r)), IMP(IMP(p, q), r)));
  assert.ok(equivalentF(AND(IMP(p, q), IMP(NOT(p), q)), q));
  // past paper Q5 argument: (r→g) ∧ (¬h→¬g) ∧ (¬h→r) → (¬h→h) is a tautology
  const g = V('g'), h = V('h');
  assert.equal(classify(IMP(AND(AND(IMP(r, g), IMP(NOT(h), NOT(g))), IMP(NOT(h), r)), IMP(NOT(h), h))), 'tautology');
  assert.deepEqual(column(AND(IMP(p, r), OR(q, NOT(r))), ['p', 'q', 'r']).map((b) => (b ? 'T' : 'F')).join(''), 'TFFFTTFT');
});

test('past paper Q9 sets and Q12 facts', () => {
  const S = [[1, 2, 3], [1, 2, 4], [1, 3, 4]], I = (a, b) => a.filter((x) => b.includes(x));
  for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) assert.equal(I(S[i], S[j]).length, 2);
  assert.equal(I(I(S[0], S[1]), S[2]).length, 1);
  for (let n = 0; n < 20; n++) { let s = 0; for (let i = 0; i <= n; i++) s += 2 ** i; assert.equal(s, 2 ** (n + 1) - 1); }
  const fact = (n) => (n <= 1 ? 1 : n * fact(n - 1));
  for (let n = 1; n < 4; n++) assert.ok(2 ** n >= fact(n)); for (let n = 4; n < 15; n++) assert.ok(2 ** n < fact(n));
});
