import test from 'node:test';
import assert from 'node:assert/strict';
import {
  K_E, K_TEXT, coulombForce, pointField, fieldForce, fieldWork,
  electricPotentialEnergy, potentialDifference, uniformField,
  acceleratedSpeed, deflection,
} from '../src/lessons/kit/electrostatics.js';

const near = (a, b, rel = 1e-9) => assert.ok(Math.abs(a - b) <= Math.max(1e-12, Math.abs(b) * rel), `${a} != ${b}`);

test('库仑定律：距离加倍力为1/4，同种斥异种引', () => {
  const q1 = 2e-6, q2 = 3e-6, r = 0.1;
  const a = coulombForce(q1, q2, r);
  const b = coulombForce(q1, q2, 2 * r);
  near(a.F / b.F, 4);
  near(a.F, K_TEXT * 6e-12 / 0.01, 0.002);
  assert.equal(a.repulsive, true);
  assert.equal(coulombForce(q1, -q2, r).repulsive, false);
});

test('电场强度与试探电荷无关，E=F/q=kQ/r²', () => {
  const Q = 1e-6, r = 0.2;
  const E = pointField(Q, r);
  near(E, K_E * Q / (r * r));
  near(fieldForce(1e-9, E) / 1e-9, E);
  near(fieldForce(3e-9, E) / 3e-9, E);
});

test('静电力做功与路径无关，W=qEd=qUAB=−ΔEp', () => {
  const q = 2e-9, E = 100, d = 0.05;
  const W = fieldWork(q, E, d);
  const U = uniformField(E * d, d);
  near(U, E);
  near(potentialDifference(W, q), E * d);
  near(electricPotentialEnergy(q, 0) - electricPotentialEnergy(q, -E * d), W);
  // 折线路径（先沿场方向 d，再垂直方向）做功相同
  near(fieldWork(q, E, d) + fieldWork(q, E, 0), W);
});

test('带电粒子加速与偏转：qU=½mv²，类平抛 y=qUl²/(2mdv₀²)', () => {
  const q = 1.602176634e-19, U = 200, m = 9.1093837e-31;
  const v = acceleratedSpeed(q, U, m);
  near(0.5 * m * v * v, Math.abs(q * U));
  // 教材例题2：l=6 cm, d=2 cm, U=200 V, v0=3e7 m/s, 电子 y≈0.35 cm
  const p = deflection(q, U, 0.06, 0.02, m, 3e7);
  near(p.y, 0.0035, 0.02);
  near(p.tanTheta, 0.1167, 0.03);
});
