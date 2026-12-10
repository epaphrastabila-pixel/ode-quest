// Verifies course content: every answer is accepted by the checker, wrong answers are rejected,
// and every "verify" solution truly solves its ODE and conditions (numerical differentiation).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { courses } from '../js/content/index.js';
const course = { worlds: courses.flatMap((c) => c.worlds) };
import { equivalent, numberMatches, compile, parse } from '../js/engine/expr.js';

const steps = course.worlds.flatMap((w) => w.levels.flatMap((l) => l.steps.map((s) => ({ ...s, where: `${l.id}` }))));

// every combination of slider positions (small grids), returns the first that passes check()
export function solveSliders(s) {
  const keys = Object.keys(s.controls);
  const walk = (i, p) => {
    if (i === keys.length) return s.check(p) ? p : null;
    const [min, max, inc] = s.controls[keys[i]];
    for (let k = 0; min + k * inc <= max + 1e-9; k++) { const r = walk(i + 1, { ...p, [keys[i]]: +(min + k * inc).toFixed(10) }); if (r) return r; }
    return null;
  };
  return walk(0, { ...s.params });
}

test('order steps: distinct items, at least 3', () => {
  for (const s of steps.filter((s) => s.type === 'order')) assert.ok(s.items.length >= 3 && new Set(s.items).size === s.items.length, s.where);
});

test('world and level ids are unique across all courses', () => {
  const ids = course.worlds.flatMap((w) => [w.id, ...w.levels.map((l) => l.id), ...w.flashcards.map((f) => f.id)]);
  assert.equal(new Set(ids).size, ids.length, ids.filter((x, i) => ids.indexOf(x) !== i).join());
});

test('every input step accepts its own answer', () => {
  for (const s of steps.filter((s) => s.type === 'input')) {
    if (s.expr) assert.ok(equivalent(s.expr, s.expr, s.vars || [], { ranges: s.ranges }), `${s.where}: ${s.expr}`);
    else if (s.set) s.set.forEach((n) => assert.ok(numberMatches(String(n), n, { tol: s.tol }), s.where));
    else if (s.nums) s.nums.forEach((n) => assert.ok(numberMatches(String(n), n, { tol: s.tol }), s.where));
    else assert.ok(numberMatches(String(s.num), s.num, { tol: s.tol }), `${s.where}: ${s.num}`);
  }
});

test('mcq answers and sort buckets are in range', () => {
  for (const s of steps) {
    if (s.type === 'mcq') assert.ok(s.answer >= 0 && s.answer < s.options.length, s.where);
    if (s.type === 'sort') s.items.forEach(([, b]) => assert.ok(b < s.buckets.length, s.where));
  }
});

test('sliders can actually reach the target (fit & sim)', () => {
  for (const s of steps.filter((s) => s.type === 'fit')) {
    const [min, max, inc] = s.C; let ok = false;
    for (let C = min; C <= max + 1e-9; C += inc) if (Math.abs(s.family(s.target[0], C) - s.target[1]) <= s.tol) ok = true;
    assert.ok(ok, `${s.where} fit unreachable`);
  }
  for (const s of steps.filter((s) => s.type === 'sim' || s.type === 'lab')) {
    assert.ok(solveSliders(s), `${s.where} sim unreachable`);
    assert.ok(!s.check(s.params), `${s.where} already solved before the student moves anything`);
  }
});

test('stored solutions satisfy their ODE and conditions', () => {
  const hh = 1e-4;
  for (const s of steps.filter((s) => s.verify)) {
    const v = s.verify.v || 'x', f = compile(s.expr, [v]); const y = (x) => f({ [v]: x });
    const d1 = (x) => (y(x + hh) - y(x - hh)) / (2 * hh);
    const d2 = (x) => (y(x + hh) - 2 * y(x) + y(x - hh)) / (hh * hh);
    for (const x of s.verify.at || [0.2, 0.7, 1.3, 2.1]) {
      const res = s.verify.de(x, y(x), d1(x), d2(x));
      assert.ok(Math.abs(res) < 1e-3 * Math.max(1, Math.abs(y(x))), `${s.where}: residual ${res} at x=${x}`);
    }
    for (const [x0, order, v] of s.verify.conds) assert.ok(Math.abs((order ? d1(x0) : y(x0)) - v) < 1e-4, `${s.where}: condition y${"'".repeat(order)}(${x0})=${v}`);
  }
});

test('differential-form answers: M/(-N) equals f', () => {
  // the shown answers, as M and N
  const known = { 'y^2/(t+y)': ['y^2', '-(t+y)'], '(sin(t)+2*y)/y^3': ['sin(t)+2*y', '-y^3'], 't^2/y': ['t^2', '-y'] };
  for (const s of steps.filter((s) => s.type === 'mn')) {
    const [M, N] = known[s.f];
    assert.ok(equivalent(`(${M})/(-(${N}))`, s.f, s.vars), s.where);
    assert.ok(equivalent(`(-(${M}))/(-(-(${N})))`, s.f, s.vars), `${s.where} (scaled by -1)`);
  }
});

test('checker accepts student-style forms and rejects wrong ones', () => {
  const ok = [
    ['5/4e^(-x) + 7/4e^(3x)', '1.25*exp(-x)+1.75*exp(3*x)', ['x']],
    ['10sin2x - 2cos 2x', '10*sin(2*x)-2*cos(2*x)', ['x']],
    ['e^-t sin t - e^t y', 'exp(-t)*sin(t)-exp(t)*y', ['t', 'y']],
    ['(y - t)/y²', 'y/y^2 - t/y^2', ['t', 'y']],
    ['10 − Q/20', '10-Q/20', ['Q']],
  ];
  ok.forEach(([a, b, v]) => assert.ok(equivalent(a, b, v), a));
  const bad = [['5/4e^x + 7/4e^(3x)', '1.25*exp(-x)+1.75*exp(3*x)', ['x']], ['e^(2)x', 'exp(2*x)', ['x']], ['(t-y)/y^2', '(y-t)/y^2', ['t', 'y']]];
  bad.forEach(([a, b, v]) => assert.ok(!equivalent(a, b, v), a));
  assert.throws(() => parse('2z', ['x']));
});

test('slide worked example: c1 = 5/4, c2 = 7/4', () => {
  const c2 = (3 + 4) / 4, c1 = 3 - c2;
  assert.equal(c1, 5 / 4); assert.equal(c2, 7 / 4);
});

// ---- Lecture One claims, checked numerically ----
const H = 1e-4;
const D = (y) => ({ d1: (x) => (y(x + H) - y(x - H)) / (2 * H), d2: (x) => (y(x + H) - 2 * y(x) + y(x - H)) / (H * H) });
const solves = (y, de, xs = [0.3, 0.8, 1.4]) => xs.every((x) => { const { d1, d2 } = D(y); return Math.abs(de(x, y(x), d1(x), d2(x))) < 1e-3 * Math.max(1, Math.abs(y(x))); });

test('World 1: "is it a solution?" answers are mathematically correct', () => {
  assert.ok(solves((x) => Math.exp(-x) + Math.sin(x), (x, y, d1, d2) => d2 + y - 2 * Math.exp(-x)));
  assert.ok(solves((x) => Math.PI * Math.exp(-Math.cos(x)), (x, y, d1) => d1 - y * Math.sin(x)));
  assert.ok(solves((x) => Math.exp(3 * x) - Math.exp(x) / 2, (x, y, d1) => d1 - 3 * y - Math.exp(x)));
  assert.ok(solves((x) => Math.exp(x) + Math.sin(x) / 2 - Math.cos(x) / 2, (x, y, d1) => d1 - Math.cos(x) - y));
  assert.ok(!solves((x) => Math.exp(2 * x), (x, y, d1, d2) => d2 - y));
  assert.ok(solves((t) => t ** -2, (t, y, d1, d2) => t * t * d2 + 5 * t * d1 + 4 * y, [0.5, 1, 2]));
  assert.ok(solves((x) => 1 / (x * x - 1), (x, y, d1) => d1 + 2 * x * y * y, [-0.5, 0, 0.6]));
});

test('World 1: eliminating constants gives the stated DEs (random constants)', () => {
  for (const [c1, c2] of [[1.3, -0.7], [-2, 0.4]]) {
    assert.ok(solves((x) => c1 * Math.exp(-2 * x) + c2 * Math.exp(3 * x), (x, y, d1, d2) => d2 - d1 - 6 * y));
    assert.ok(solves((x) => c1 * Math.exp(x) + c2 * Math.exp(-x) + 2 * x, (x, y, d1, d2) => d2 - y + 2 * x));
    assert.ok(solves((x) => c1 * Math.exp(x) + c2 * Math.exp(2 * x), (x, y, d1, d2) => d2 - 3 * d1 + 2 * y));
    const w = 1.7; assert.ok(solves((t) => c1 * Math.cos(w * t + c2), (t, x, d1, d2) => d2 + w * w * x));
  }
  // circles through the origin: (x-c)^2 + y^2 = c^2 → y' = (y^2 - x^2)/(2xy)
  const c = 2, y = (x) => Math.sqrt(c * c - (x - c) ** 2);
  assert.ok(solves(y, (x, yy, d1) => d1 - (yy * yy - x * x) / (2 * x * yy), [0.5, 1, 1.5]));
});

// ---- Lecture Three: implicit solutions F(x,y)=c satisfy M dx + N dy = 0 (slope from implicit differentiation) ----
function implicitOK(F, M, N, pts) {
  const h = 1e-6;
  return pts.every(([x, y]) => {
    const Fx = (F(x + h, y) - F(x - h, y)) / (2 * h), Fy = (F(x, y + h) - F(x, y - h)) / (2 * h);
    const slope = -Fx / Fy; // y' along the level curve through (x, y)
    return Math.abs(M(x, y) + N(x, y) * slope) < 1e-5 * Math.max(1, Math.abs(M(x, y)));
  });
}
const PTS = [[1.3, 0.4], [2.2, 0.9], [0.8, -0.3], [3.1, 1.7]];

test('World 4: slide Example 4, 6, 7 implicit solutions are correct', () => {
  // Ex 4: x^2 - y^2 = cx  ⇔  (x^2 - y^2)/x = c
  assert.ok(implicitOK((x, y) => (x * x - y * y) / x, (x, y) => x * x + y * y, (x, y) => -2 * x * y, PTS));
  // Ex 6: 7x + z^2 - z = c, z = x + 2y
  assert.ok(implicitOK((x, y) => { const z = x + 2 * y; return 7 * x + z * z - z; }, (x, y) => x + 2 * y + 3, (x, y) => 2 * x + 4 * y - 1, PTS));
  // Ex 7: (x - y - 1)/(x + 3y - 9)^5 = c
  assert.ok(implicitOK((x, y) => (x - y - 1) / (x + 3 * y - 9) ** 5, (x, y) => x - 2 * y + 1, (x, y) => 4 * x - 3 * y - 6, PTS));
  // Ex 7 shift point really is (3, 2) with -6 (and NOT with the -5 typo)
  assert.equal(4 * 3 - 3 * 2 - 6, 0); assert.notEqual(4 * 3 - 3 * 2 - 5, 0); assert.equal(3 - 2 * 2 + 1, 0);
});

test('World 4: Example 5 answer y = x sin(ln x + c) is right and the slide typo x sin(x + c) is wrong', () => {
  const de = (x, y, d1) => x * d1 - y - Math.sqrt(x * x - y * y);
  assert.ok(solves((x) => x * Math.sin(Math.log(x) + 0.3), de, [0.6, 1, 1.3]));
  assert.ok(!solves((x) => x * Math.sin(x + 0.3), de, [0.6, 1, 1.3]));
});

test('World 4: homogeneity degrees', () => {
  const deg = (f, x = 1.3, y = 0.7, l = 2.5) => Math.log(f(l * x, l * y) / f(x, y)) / Math.log(l);
  assert.ok(Math.abs(deg((x, y) => (2 * x + y) / (x * x * y * y)) + 3) < 1e-9);
  assert.ok(Math.abs(deg((x, y) => x ** 3 + 4 * x * y * y) - 3) < 1e-9);
  assert.ok(Math.abs(deg((x, y) => Math.sqrt(x * x + y * y)) - 1) < 1e-9);
  assert.ok(Math.abs(deg((x, y) => Math.exp(y / x) + Math.tan(y / x))) < 1e-9);
  assert.ok(Math.abs(deg((x, y) => (x * x + y * y) / (x + y)) - 1) < 1e-9);
});

test('World 5/6: Lecture 4–5 implicit and integrating-factor claims', () => {
  // Lecture 5 Ex 1, Ex 2, Ex 3 implicit solutions
  assert.ok(implicitOK((x, y) => y * y + (x * x + 1) * y - 3 * x ** 3, (x, y) => 2 * x * y - 9 * x * x, (x, y) => 2 * y + x * x + 1, PTS));
  assert.ok(implicitOK((x, y) => x * x * y * y - 6 * y + 4 * x, (x, y) => 2 * x * y * y + 4, (x, y) => 2 * x * x * y - 6, PTS));
  assert.ok(implicitOK((x, y) => x ** 3 * y + (x * x * y * y) / 2, (x, y) => 3 * x * y + y * y, (x, y) => x * x + x * y, PTS));
  // constants from the initial conditions
  assert.equal((-3) ** 2 + (0 + 1) * (-3) - 0, 6);
  assert.equal(1 * 64 - 48 - 4, 12);
  // Lecture 4 Example 4 family: y^3 = t^3/(3 sin t + c)
  for (const c of [1.7, 4]) assert.ok(solves((t) => Math.cbrt(t ** 3 / (3 * Math.sin(t) + c)), (t, y, d1) => t * t * y - t ** 3 * d1 - y ** 4 * Math.cos(t), [0.5, 1, 1.5]));
  // the slide's first line (sin t + c, without the 3) is NOT a solution
  assert.ok(!solves((t) => Math.cbrt(t ** 3 / (Math.sin(t) + 1.7)), (t, y, d1) => t * t * y - t ** 3 * d1 - y ** 4 * Math.cos(t), [0.5, 1, 1.5]));
  // Lecture 5 boss: mu = x^-2 makes y dx + (x^2 y - x) dy exact
  const h = 1e-6, M = (x, y) => y / (x * x), N = (x, y) => (x * x * y - x) / (x * x);
  for (const [x, y] of PTS) assert.ok(Math.abs((M(x, y + h) - M(x, y - h)) / (2 * h) - (N(x + h, y) - N(x - h, y)) / (2 * h)) < 1e-5);
});

// ---- Worlds 7–11 (applications lecture, Lectures 6, 7, 8, 14–15) ----
const near = (a, b, tol = 1e-6) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
// numeric check that x(t) = [f1, f2] solves x' = A x + g(t)
function solvesSystem(A, g, f1, f2, ts = [0, 0.3, 0.7, 1.2]) {
  const h = 1e-5;
  return ts.every((t) => {
    const x = [f1(t), f2(t)], d = [(f1(t + h) - f1(t - h)) / (2 * h), (f2(t + h) - f2(t - h)) / (2 * h)], G = g(t);
    return [0, 1].every((i) => Math.abs(d[i] - (A[i][0] * x[0] + A[i][1] * x[1] + G[i])) < 1e-4 * Math.max(1, Math.abs(d[i])));
  });
}
const E = Math.exp, Z = () => [0, 0];

test('Applications lecture: worked examples', () => {
  assert.ok(near(-Math.log(0.8) / 5, 0.0446, 1e-3));
  assert.ok(near(Math.log(2) / (-Math.log(0.8) / 5), 15.53, 1e-3));
  assert.ok(near(100 - 50 * 0.8 ** 4, 79.52, 1e-4));
  assert.ok(near(20 + 180 * E(-1), 86.22, 1e-4));
  // RL lab target reachable value R = 5 ln 10
  assert.ok(near(1 - E((-5 * Math.log(10) * 0.1) / 0.5), 0.9));
});

test('Lecture 6 exercise: y\'\'\' + y\' = 0 → y = 2 − 2cos t + sin t', () => {
  const y = (t) => 2 - 2 * Math.cos(t) + Math.sin(t), h = 1e-3;
  const d1 = (t) => (y(t + h) - y(t - h)) / (2 * h), d3 = (t) => (y(t + 2 * h) - 2 * y(t + h) + 2 * y(t - h) - y(t - 2 * h)) / (2 * h ** 3);
  for (const t of [0.3, 1, 2]) assert.ok(Math.abs(d3(t) + d1(t)) < 1e-4);
  assert.ok(near(y(0), 0) && near(d1(0), 1, 1e-5));
});

test('Lecture 7 Example 3: A = −5 is right, the slide\'s 5/4 is not', () => {
  const L = (f, t, h = 1e-4) => (f(t + h) - 2 * f(t) + f(t - h)) / h ** 2 - 5 * (f(t + h) - f(t - h)) / (2 * h) + 6 * f(t);
  assert.ok(Math.abs(L((t) => -5 * t * E(2 * t), 0.5) - 5 * E(1)) < 1e-3);
  assert.ok(Math.abs(L((t) => 1.25 * t * E(2 * t), 0.5) - 5 * E(1)) > 1);
});

test('Lecture 8: eigen systems (distinct, repeated, complex) solve x\' = Ax', () => {
  assert.ok(solvesSystem([[4, 2], [3, -1]], Z, (t) => E(-2 * t) + 2 * E(5 * t), (t) => -3 * E(-2 * t) + E(5 * t)));
  const A1 = -8 / 5, B1 = -4 / 5;
  assert.ok(solvesSystem([[1, 2], [3, 2]], Z, (t) => -A1 * E(-t) + 2 * B1 * E(4 * t), (t) => A1 * E(-t) + 3 * B1 * E(4 * t)));
  assert.ok(near(-A1 * 1 + 2 * B1, 0) && near(A1 + 3 * B1, -4));
  assert.ok(solvesSystem([[-3, 1], [-1, -1]], Z, (t) => t * E(-2 * t), (t) => (t + 1) * E(-2 * t)));
  assert.ok(solvesSystem([[7, 1], [-4, 3]], Z, (t) => 2 * E(5 * t) - t * E(5 * t), (t) => -4 * E(5 * t) - (1 - 2 * t) * E(5 * t)));
  assert.ok(solvesSystem([[-1, 4], [-2, 3]], Z, (t) => E(t) * 2 * Math.cos(2 * t), (t) => E(t) * (Math.cos(2 * t) - Math.sin(2 * t))));
  assert.ok(solvesSystem([[-1, 4], [-2, 3]], Z, (t) => E(t) * 2 * Math.sin(2 * t), (t) => E(t) * (Math.cos(2 * t) + Math.sin(2 * t))));
  const w = 3 * Math.sqrt(3), s3 = Math.sqrt(3), A = 2 / 3, B = 14 / (3 * s3);
  const re1 = (t) => 3 * Math.cos(w * t), re2 = (t) => Math.cos(w * t) + s3 * Math.sin(w * t);
  const im1 = (t) => 3 * Math.sin(w * t), im2 = (t) => Math.sin(w * t) - s3 * Math.cos(w * t);
  assert.ok(solvesSystem([[3, -9], [4, -3]], Z, re1, re2) && solvesSystem([[3, -9], [4, -3]], Z, im1, im2));
  assert.ok(!solvesSystem([[3, -9], [4, -3]], Z, re1, (t) => Math.cos(w * t) - s3 * Math.sin(w * t)), 'slide real part should fail');
  assert.ok(near(A * re1(0) + B * im1(0), 2) && near(A * re2(0) + B * im2(0), -4));
  // reduction of order: 2y'' - 5y' + y = 0 → x2' = -x1/2 + 5x2/2
  const m = (5 + Math.sqrt(17)) / 4, y = (t) => E(m * t);
  assert.ok(near(2 * m * m - 5 * m + 1, 0, 1e-9));
  assert.ok(solvesSystem([[0, 1], [-0.5, 2.5]], Z, y, (t) => m * E(m * t)));
});

test('Lectures 14–15: particular solutions of non-homogeneous systems', () => {
  assert.ok(solvesSystem([[4, 2], [3, -1]], (t) => [-8 * t, 2 * t + 3], (t) => 0.4 * t + 0.08, (t) => 3.2 * t + 0.04));
  assert.ok(solvesSystem([[4, 2], [3, 2]], (t) => [2 * t, -4 * t], (t) => -6 * t - 17, (t) => 11 * t + 31));
  // correct complementary solution of [4 2; 3 2] is (2, λ−4) e^{λt}, λ = 3 ± √7
  for (const l of [3 + Math.sqrt(7), 3 - Math.sqrt(7)]) assert.ok(solvesSystem([[4, 2], [3, 2]], Z, (t) => 2 * E(l * t), (t) => (l - 4) * E(l * t)));
  assert.ok(!solvesSystem([[4, 2], [3, 2]], Z, (t) => -E(-t), (t) => E(-t)), 'slide x_c should fail for [4 2; 3 2]');
  assert.ok(solvesSystem([[-5, 1], [4, -2]], (t) => [6 * E(2 * t), -E(2 * t)], (t) => (23 / 24) * E(2 * t), (t) => (17 / 24) * E(2 * t)));
  assert.ok(solvesSystem([[4, -1], [5, -2]], (t) => [E(-t), 2 * E(-t)], (t) => E(-t) * (-3 / 16 + t / 4), (t) => E(-t) * (-3 / 16 + (5 * t) / 4)));
  assert.ok(!solvesSystem([[4, -1], [5, -2]], (t) => [E(-t), 2 * E(-t)], (t) => E(-t) * (-7 / 16 + t / 4), (t) => E(-t) * (-7 / 16 + (5 * t) / 4)), 'slide x_p should fail');
});

test('Wronskian exercise answers', () => {
  const W = (f, g, t, h = 1e-5) => f(t) * (g(t + h) - g(t - h)) / (2 * h) - g(t) * (f(t + h) - f(t - h)) / (2 * h);
  for (const t of [0.2, 1.1]) {
    assert.ok(near(W((s) => E(2 * s), (s) => E(-1.5 * s), t), -3.5 * E(t / 2), 1e-5));
    assert.ok(near(W((s) => E(s) * Math.sin(s), (s) => E(s) * Math.cos(s), t), -E(2 * t), 1e-5));
    assert.ok(near(W((s) => s, (s) => s * E(s), t), t * t * E(t), 1e-5));
    assert.ok(Math.abs(W((s) => Math.cos(s) ** 2, (s) => 1 + Math.cos(2 * s), t)) < 1e-6);
  }
});
