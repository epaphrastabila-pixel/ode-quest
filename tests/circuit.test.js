import { test } from 'node:test';
import assert from 'node:assert/strict';
import { solve, diodeModel, VT } from '../js/engine/circuit.js';

const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, want ${b} ± ${tol}`);

test('voltage divider: 12 V across 1k + 2k', () => {
  const r = solve([{ id: 'V1', type: 'V', pins: { p: 'a', n: '0' }, V: 12 }, { id: 'R1', type: 'R', pins: { a: 'a', b: 'm' }, R: 1000 }, { id: 'R2', type: 'R', pins: { a: 'm', b: '0' }, R: 2000 }]);
  assert.ok(r.ok); near(r.v.m, 8, 1e-6, 'midpoint'); near(r.parts.R1.i, 0.004, 1e-9, 'current'); near(r.parts.V1.i, 0.004, 1e-9, 'source current'); near(r.parts.V1.p, 0.048, 1e-9, 'power');
});

test('silicon diode + 1k on 5 V: drop ≈ 0.68 V, I ≈ 4.3 mA and Shockley holds', () => {
  const r = solve([{ id: 'V1', type: 'V', pins: { p: 'a', n: '0' }, V: 5 }, { id: 'R1', type: 'R', pins: { a: 'a', b: 'd' }, R: 1000 }, { id: 'D1', type: 'D', pins: { a: 'd', k: '0' }, model: 'si' }]);
  assert.ok(r.ok, r.error);
  const vd = r.v.d, i = (5 - vd) / 1000;
  near(vd, 0.67, 0.03, 'diode drop'); near(r.parts.D1.i, i, 1e-7, 'KCL');
  near(i, 1e-14 * (Math.exp(vd / VT) - 1), 1e-7, 'Shockley');
});

test('reverse-biased diode blocks', () => {
  const r = solve([{ id: 'V1', type: 'V', pins: { p: 'a', n: '0' }, V: 5 }, { id: 'R1', type: 'R', pins: { a: 'a', b: 'd' }, R: 1000 }, { id: 'D1', type: 'D', pins: { a: '0', k: 'd' }, model: 'si' }]);
  assert.ok(r.ok); near(r.v.d, 5, 1e-3, 'no drop across R'); assert.ok(Math.abs(r.parts.D1.i) < 1e-9);
});

test('red LED with 330 Ω on 5 V: about 9–10 mA and ~1.8 V', () => {
  const r = solve([{ id: 'V1', type: 'V', pins: { p: 'a', n: '0' }, V: 5 }, { id: 'R1', type: 'R', pins: { a: 'a', b: 'd' }, R: 330 }, { id: 'L1', type: 'D', pins: { a: 'd', k: '0' }, model: 'led-red' }]);
  assert.ok(r.ok, r.error); near(r.parts.L1.i, 0.0097, 0.0006, 'LED current'); near(r.v.d, 1.79, 0.06, 'LED drop');
  const m = diodeModel('led-blue'); near(m.Is * (Math.exp(3.0 / (m.n * VT)) - 1), 0.01, 1e-6, 'blue fitted at 10 mA');
});

test('switch open vs closed', () => {
  const ckt = (closed) => solve([{ id: 'V1', type: 'V', pins: { p: 'a', n: '0' }, V: 9 }, { id: 'S1', type: 'SW', pins: { a: 'a', b: 'x' }, closed }, { id: 'R1', type: 'R', pins: { a: 'x', b: '0' }, R: 900 }]);
  near(ckt(true).parts.R1.i, 0.01, 1e-5, 'closed'); near(ckt(false).parts.R1.i, 0, 1e-9, 'open');
});

test('potentiometer as divider', () => {
  const r = solve([{ id: 'V1', type: 'V', pins: { p: 'a', n: '0' }, V: 10 }, { id: 'P1', type: 'POT', pins: { a: 'a', w: 'w', b: '0' }, R: 10000, pos: 0.25 }]);
  near(r.v.w, 7.5, 1e-6, 'wiper');
});

test('NPN common emitter: active region, Ic ≈ β·Ib', () => {
  // Vcc 12 V, Rc 1k, Rb 100k from 5 V: Ib ≈ (5-0.65)/100k ≈ 43 µA, Ic ≈ 4.3 mA, Vce ≈ 7.7 V
  const r = solve([{ id: 'Vcc', type: 'V', pins: { p: 'cc', n: '0' }, V: 12 }, { id: 'Vb', type: 'V', pins: { p: 'bb', n: '0' }, V: 5 }, { id: 'Rb', type: 'R', pins: { a: 'bb', b: 'b' }, R: 100000 }, { id: 'Rc', type: 'R', pins: { a: 'cc', b: 'c' }, R: 1000 }, { id: 'Q1', type: 'NPN', pins: { c: 'c', b: 'b', e: '0' }, beta: 100 }]);
  assert.ok(r.ok, r.error);
  const q = r.parts.Q1; assert.equal(q.region, 'active');
  near(q.ib, (5 - r.v.b) / 100000, 1e-9, 'base KCL'); near(q.ic / q.ib, 100, 1.5, 'beta'); near(r.v.c, 12 - q.ic * 1000, 1e-6, 'collector KCL');
  near(q.ic, 0.0043, 0.0003, 'Ic');
});

test('NPN saturation and cut-off', () => {
  const ckt = (vb) => solve([{ id: 'Vcc', type: 'V', pins: { p: 'cc', n: '0' }, V: 5 }, { id: 'Vb', type: 'V', pins: { p: 'bb', n: '0' }, V: vb }, { id: 'Rb', type: 'R', pins: { a: 'bb', b: 'b' }, R: 1000 }, { id: 'Rc', type: 'R', pins: { a: 'cc', b: 'c' }, R: 1000 }, { id: 'Q1', type: 'NPN', pins: { c: 'c', b: 'b', e: '0' }, beta: 100 }]);
  const sat = ckt(5); assert.ok(sat.ok, sat.error); assert.equal(sat.parts.Q1.region, 'saturation'); assert.ok(sat.v.c < 0.2);
  const off = ckt(0); assert.ok(off.ok); assert.equal(off.parts.Q1.region, 'cut-off'); near(off.v.c, 5, 1e-3, 'Vc at cut-off');
});

test('short across a source is reported, floating parts are fine', () => {
  const r = solve([{ id: 'V1', type: 'V', pins: { p: 'a', n: '0' }, V: 5 }, { id: 'V2', type: 'V', pins: { p: 'a', n: '0' }, V: 3 }]);
  assert.equal(r.ok, false);
  const f = solve([{ id: 'V1', type: 'V', pins: { p: 'a', n: '0' }, V: 5 }, { id: 'R9', type: 'R', pins: { a: 'x', b: 'y' }, R: 100 }]);
  assert.ok(f.ok); near(f.parts.R9.i, 0, 1e-12, 'floating');
});

test('blue LED (tiny Is) still conducts properly: 5 V, 100 Ω → about 18 mA', () => {
  const r = solve([{ id: 'V1', type: 'V', pins: { p: 'a', n: '0' }, V: 5 }, { id: 'R1', type: 'R', pins: { a: 'a', b: 'd' }, R: 100 }, { id: 'L1', type: 'D', pins: { a: 'd', k: '0' }, model: 'led-blue' }]);
  assert.ok(r.ok, r.error); near(r.parts.L1.i, (5 - r.v.d) / 100, 1e-7, 'KCL'); assert.ok(r.v.d > 2.9 && r.v.d < 3.2, `Vf ${r.v.d}`);
});
