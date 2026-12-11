import { test } from 'node:test';
import assert from 'node:assert/strict';
import { holeNode, simulate } from '../js/modes/breadboard.js';

test('strips and rails connect the right holes', () => {
  assert.equal(holeNode('a5'), holeNode('e5'));
  assert.notEqual(holeNode('e5'), holeNode('f5'));
  assert.notEqual(holeNode('a5'), holeNode('a6'));
  assert.equal(holeNode('T-3'), '0');
  assert.equal(holeNode('T+1'), holeNode('T+29'));
});

test('LED + 330 Ω built on the board lights at about 10 mA', () => {
  const parts = [
    { id: 'W1', type: 'W', holes: ['T+3', 'a3'] },
    { id: 'R1', type: 'R', holes: ['b3', 'b8'], R: 330 },
    { id: 'L1', type: 'LED', holes: ['c8', 'c12'], color: 'red' },
    { id: 'W2', type: 'W', holes: ['d12', 'T-11'] },
  ];
  const r = simulate(parts, 5);
  assert.ok(r.ok, r.error);
  assert.ok(Math.abs(r.parts.L1.i - 0.0097) < 0.0008, `LED current ${r.parts.L1.i}`);
  const backwards = simulate(parts.map((p) => (p.id === 'L1' ? { ...p, holes: ['c12', 'c8'] } : p)), 5);
  assert.ok(Math.abs(backwards.parts.L1.i) < 1e-6, 'reversed LED stays dark');
});

test('a part with both legs in one strip is shorted (no current through it)', () => {
  const r = simulate([{ id: 'W1', type: 'W', holes: ['T+3', 'a3'] }, { id: 'R1', type: 'R', holes: ['b3', 'c3'], R: 100 }], 5);
  assert.ok(r.ok); assert.ok(Math.abs(r.parts.R1.i) < 1e-12);
});
