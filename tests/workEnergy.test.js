import test from 'node:test';
import assert from 'node:assert/strict';
import {
  G0, work, powerFromWork, powerFromForce, gravityWork, potentialEnergy,
  kineticEnergy, kineticTheorem, speedAfterWork, slideSpeed,
  pendulumBottomSpeed, slideWithFriction,
} from '../src/lessons/kit/workEnergy.js';

const near = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) < eps, `${a} != ${b}`);

test('功：W=Flcosα，垂直不做功、反向做负功，P=W/t=Fv', () => {
  near(work(500, 5, 37), 500 * 5 * Math.cos((37 * Math.PI) / 180));
  near(work(10, 2, 90), 0);
  near(work(100, 5, 180), -500);
  near(powerFromWork(1500, 3), 500);
  near(powerFromForce(1800, 33.3333333333), 60000, 1e-6);
});

test('重力做功与路径无关，WG=Ep1-Ep2', () => {
  const m = 2, h1 = 5, h2 = 1;
  near(gravityWork(m, h1, h2), 2 * G0 * 4);
  near(gravityWork(m, h1, h2), potentialEnergy(m, h1) - potentialEnergy(m, h2));
  // 参考平面整体平移 Δh，重力做功与势能差不变
  const shift = 3;
  near(gravityWork(m, h1 + shift, h2 + shift), gravityWork(m, h1, h2));
  near(potentialEnergy(m, h1 + shift) - potentialEnergy(m, h2 + shift), potentialEnergy(m, h1) - potentialEnergy(m, h2));
});

test('动能定理：合力做功等于动能变化，速度由功决定', () => {
  const W = work(10, 4, 0);
  const v2 = speedAfterWork(2, 1, W);
  const res = kineticTheorem(2, 1, v2);
  near(res.W, W);
  near(res.dEk, W);
  near(kineticEnergy(2, 2), 4);
});

test('机械能守恒：光滑轨道、单摆与有摩擦的能量分配', () => {
  const v = slideSpeed(5, 1);
  near(0.5 * v * v, G0 * 4);
  const vb = pendulumBottomSpeed(2, 60);
  near(0.5 * vb * vb, G0 * 2 * (1 - 0.5));
  const smooth = slideWithFriction(2, 5, 1, 6, 0);
  near(smooth.E, smooth.Ep1);
  assert.equal(smooth.conserved, true);
  const rough = slideWithFriction(2, 5, 1, 6, 2);
  near(rough.E + rough.Q, rough.Ep1);
  assert.equal(rough.conserved, false);
});
