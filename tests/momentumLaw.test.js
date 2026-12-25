import test from 'node:test';
import assert from 'node:assert/strict';
import {
  momentum, impulse, momentumChange, averageForce, collisionFinal,
  collisionEnergy, springSplit, rocketDeltaV,
} from '../src/lessons/kit/momentumLaw.js';

const near = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) <= eps * Math.max(1, Math.abs(b)), `${a} ≉ ${b}`);

test('动量与冲量', () => {
  near(momentum(2, 3), 6);
  near(impulse(10, 0.2), 2);
  near(momentumChange(0.1, 6, -6), -1.2);
  near(averageForce(0.1, 6, -6, 0.1), -12);
});

test('一维弹性碰撞', () => {
  const f = collisionFinal(1, 4, 1, 0, 1);
  near(f.v1, 0); near(f.v2, 4);
  const g = collisionFinal(2, 3, 1, 0, 1);
  near(g.v1, 1); near(g.v2, 4);
  const e = collisionEnergy(2, 3, 1, 0, 1);
  near(e.loss, 0, 1e-9);
});

test('完全非弹性碰撞', () => {
  const f = collisionFinal(1, 6, 2, 0, 0);
  near(f.v1, 2); near(f.v2, 2);
  const e = collisionEnergy(1, 6, 2, 0, 0);
  near(e.after, 6); near(e.loss, 12);
});

test('弹簧分开两车动量守恒', () => {
  const s = springSplit(1, 2, 6);
  near(s.p1 + s.p2, 0, 1e-9);
  near(0.5 * 1 * s.v1 * s.v1 + 0.5 * 2 * s.v2 * s.v2, 6, 1e-9);
});

test('火箭喷气 Δv=Δm·u/m', () => {
  near(rocketDeltaV(0.2, 1.8, 500), 0.2 * 500 / 1.8);
});
