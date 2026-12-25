import test from 'node:test';
import assert from 'node:assert/strict';
import {
  G0, inclineForces, criticalAngleDeg, knotEquilibrium, galileoIncline,
  newtonAccel, dim, dimMul, dimDiv, dimPow, dimEq, dimStr, DERIVED_UNITS,
  FORMULA_CHECKS, icePuck, puckState, inferFriction,
} from '../src/lessons/kit/mechanics1.js';

const near = (a, b, eps = 1e-8) => Math.abs(a - b) <= eps;

test('斜面共点力平衡：沿面分量与临界角', () => {
  const p = inclineForces(2, 30, 0.6);
  assert.ok(near(p.G, 2 * G0));
  assert.ok(near(p.gx, p.G * 0.5));
  assert.ok(near(p.N, p.G * Math.sqrt(3) / 2));
  assert.equal(p.balanced, true);
  assert.ok(near(p.f, p.gx));
  assert.ok(near(criticalAngleDeg(0.6), (Math.atan(0.6) * 180) / Math.PI));
  const q = inclineForces(2, 60, 0.5);
  assert.equal(q.balanced, false);
  assert.ok(q.a > 0);
});

test('三力结点平衡满足水平与竖直合力均为零', () => {
  const W = 100, a = 30, b = 45;
  const { T1, T2 } = knotEquilibrium(W, a, b);
  const rad = (d) => (d * Math.PI) / 180;
  assert.ok(near(T1 * Math.sin(rad(a)), T2 * Math.sin(rad(b))));
  assert.ok(near(T1 * Math.cos(rad(a)) + T2 * Math.cos(rad(b)), W));
  assert.equal(knotEquilibrium(100, 0, 0), null);
});

test('伽利略理想斜面：无摩擦等高，水平无摩擦时永不停止', () => {
  const ideal = galileoIncline(2, 30, 0);
  assert.ok(near(ideal.hUp, 2));
  assert.ok(near(ideal.s2, 4));
  const horiz = galileoIncline(2, 0, 0);
  assert.equal(horiz.forever, true);
  assert.equal(horiz.s2, Infinity);
  assert.ok(near(horiz.vBottom, Math.sqrt(2 * G0 * 2)));
  const friction = galileoIncline(2, 30, 0.1);
  assert.ok(friction.hUp < 2);
});

test('牛顿第二定律 a=F/m 与量纲体系自洽', () => {
  assert.ok(near(newtonAccel(12, 3), 4));
  assert.ok(near(newtonAccel(12, 6), 2));
  assert.ok(dimEq(dimMul(dim(0, 1, 0), dim(1, 0, -2)), dim(1, 1, -2)));
  assert.ok(dimEq(dimDiv(dim(1, 1, -2), dim(1, 0, -2)), dim(0, 1, 0)));
  assert.ok(dimEq(dimPow(dim(0, 0, 1), 2), dim(0, 0, 2)));
  assert.equal(dimStr(dim(1, 1, -2)), 'm·kg·s⁻²');
  for (const u of DERIVED_UNITS) assert.ok(u.d.L !== 0 || u.d.M !== 0 || u.d.T !== 0);
  for (const f of FORMULA_CHECKS) {
    const rhsOk = f.rhs2 ? dimEq(f.lhs, f.rhs) && dimEq(f.lhs, f.rhs2) : dimEq(f.lhs, f.rhs);
    assert.equal(rhsOk, f.ok, f.text);
  }
});

test('牛顿定律应用：冰壶减速与由滑行距离反推动摩擦因数', () => {
  const v0 = 4, mu = 0.02;
  const p = icePuck(v0, mu);
  assert.ok(near(p.a, -0.02 * G0));
  assert.ok(near(p.tStop, v0 / (mu * G0)));
  const mid = puckState(v0, mu, p.tStop / 2);
  assert.ok(near(mid.v, v0 / 2));
  assert.ok(near(mid.x, 0.75 * p.xStop));
  assert.ok(near(puckState(v0, mu, p.tStop * 2).x, p.xStop));
  assert.ok(near(inferFriction(v0, p.xStop), mu));
  assert.equal(icePuck(v0, 0).xStop, Infinity);
});
