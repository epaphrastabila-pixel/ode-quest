import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as S from '../js/engine/semi.js';
const rel = (a, b, r, m) => assert.ok(Math.abs(a - b) <= Math.abs(b) * r, `${m}: ${a} vs ${b}`);

test('silicon carrier physics', () => {
  rel(S.ni(300), 1.5e10, 0.1, 'ni(300 K) ≈ 1.5e10');
  assert.ok(S.ni(400) > 100 * S.ni(300), 'ni grows fast with T');
  rel(S.minority(1e16), 2.25e4, 1e-9, 'p0 = ni²/Nd');
  rel(S.sigma(1e16, 0), 1.602e-19 * 1350 * 1e16, 1e-12, 'σ');
  rel(S.builtIn(1e16, 1e16), 0.026 * Math.log(1e32 / 2.25e20), 1e-12, 'V0'); assert.ok(S.builtIn(1e16, 1e16) > 0.6 && S.builtIn(1e16, 1e16) < 0.8);
});
test('diodes', () => {
  const v = S.diodeV(1e-3, 1e-14); rel(S.diodeI(v, 1e-14), 1e-3, 1e-9, 'inverse'); assert.ok(v > 0.6 && v < 0.75);
  rel(S.rd(1e-3), 26, 1e-9, 'rd = 26 Ω at 1 mA');
  rel(S.ripple(10, 50, 1000, 1e-3), 0.2, 1e-9, 'half-wave ripple'); rel(S.ripple(10, 50, 1000, 1e-3, true), 0.1, 1e-9, 'full-wave halves it');
  const z = S.zener({ Vin: 12, Vz: 5.1, R: 330, IL: 0.01 }); rel(z.IZ, (12 - 5.1) / 330 - 0.01, 1e-9, 'Zener current');
});
test('BJT', () => {
  rel(S.alpha(99), 0.99, 1e-12, 'α'); rel(S.betaOf(0.99), 99, 1e-9, 'β');
  rel(S.gm(1e-3), 1 / 26, 1e-9, 'gm'); rel(S.rpi(100, S.gm(1e-3)), 2600, 1e-9, 'rπ');
  const b = S.fixedBias({ VCC: 12, RB: 470e3, RC: 2.2e3, beta: 100 }); rel(b.IC, 100 * 11.3 / 470e3, 1e-9, 'IC'); assert.ok(b.VCE > 0);
  const d = S.dividerBias({ VCC: 12, R1: 47e3, R2: 10e3, RC: 3.3e3, RE: 1e3 }); rel(d.VB, 12 * 10 / 57, 1e-9, 'VB');
  rel(S.ceGain(S.gm(1e-3), 2000), -2000 / 26, 1e-9, 'CE gain'); assert.ok(Math.abs(S.ceGain(S.gm(1e-3), 2000, 500)) < 4);
});
test('FETs, op-amps, two-terminal devices, UJT', () => {
  rel(S.jfetID(-2, 10e-3, -4), 2.5e-3, 1e-9, 'JFET'); assert.equal(S.jfetID(-5, 10e-3, -4), 0);
  rel(S.mosID(4, 2, 0.5e-3), 2e-3, 1e-9, 'MOS'); rel(S.mosGm(2e-3, 4, 2), 2e-3, 1e-9, 'gm');
  rel(S.nonInverting(9e3, 1e3), 10, 1e-12, 'non-inv'); rel(S.inverting(10e3, 1e3), -10, 1e-12, 'inv'); rel(S.finiteGain(10, 1e5), 10 / (1 + 1e-4), 1e-12, 'finite A0');
  rel(S.adder(10e3, [[1, 10e3], [2, 10e3]]), -3, 1e-12, 'adder');
  rel(S.cutoffUm(1.1), 1.127, 0.01, 'Si cut-off'); rel(S.reflectance(1, 3.5), 0.31, 0.01, '31 % reflection (Lecture 9)');
  rel(S.airMass(60), 2, 1e-9, 'AM2'); rel(S.ujtVp(S.eta(6e3, 4e3), 10), 6.7, 1e-9, 'UJT');
});
