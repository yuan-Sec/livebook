import test from 'node:test';
import assert from 'node:assert/strict';
import {
  E_CHARGE, RAYS, lorentzRadius, rayRadius, bendSign, rayPath,
} from '../src/lessons/kit/raysInMagneticField.js';

const near = (a, b, tol = 1e-6) => Math.abs(a - b) <= tol;

test('三种射线电荷与本质：α 正、β 负、γ 不带电', () => {
  const byKey = Object.fromEntries(RAYS.map((r) => [r.key, r]));
  assert.equal(bendSign(byKey.alpha.q), +1);
  assert.equal(bendSign(byKey.beta.q), -1);
  assert.equal(bendSign(byKey.gamma.q), 0);
  assert.ok(near(byKey.alpha.q, 2 * E_CHARGE));
  assert.ok(near(byKey.beta.q, -E_CHARGE));
  assert.equal(byKey.gamma.q, 0);
});

test('洛伦兹半径 r = mv/(|q|B)：β 远比 α 易偏转，γ 不偏转', () => {
  const B = 0.05;
  const byKey = Object.fromEntries(RAYS.map((r) => [r.key, r]));
  const rAlpha = rayRadius(byKey.alpha, B);
  const rBeta = rayRadius(byKey.beta, B);
  assert.ok(rAlpha > rBeta * 100, `α 半径应远大于 β：${rAlpha} vs ${rBeta}`);
  assert.equal(rayRadius(byKey.gamma, B), Infinity);
  assert.equal(lorentzRadius(1, 0, 1, B), Infinity);
  assert.equal(lorentzRadius(1, 1, 1, 0), Infinity);
  // B 增大半径减小
  assert.ok(rayRadius(byKey.alpha, 0.1) < rAlpha);
});

test('轨迹：α、β 向相反方向弯，γ 为直线', () => {
  const B = 0.05, W = 0.06;
  const byKey = Object.fromEntries(RAYS.map((r) => [r.key, r]));
  const pa = rayPath(byKey.alpha, B, W);
  const pb = rayPath(byKey.beta, B, W);
  const pg = rayPath(byKey.gamma, B, W);
  assert.ok(pa[pa.length - 1].y > 0, 'α 应向 +y 偏');
  assert.ok(pb[pb.length - 1].y < 0, 'β 应向 −y 偏');
  assert.ok(pg.every((p) => p.y === 0), 'γ 不偏转');
  assert.ok(pa.every((p, i) => i === 0 || p.y >= pa[i - 1].y));
});
