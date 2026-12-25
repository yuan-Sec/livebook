import test from 'node:test';
import assert from 'node:assert/strict';
import {
  G0, circularKinematics, centripetalAccel, centripetalForce,
  bridgeNormal, bridgeLoseContactSpeed, verticalLoopTopMinSpeed,
  bankedAngleDeg, circlePoint,
} from '../src/lessons/kit/circular.js';

const near = (a, b, eps = 1e-8) => Math.abs(a - b) <= eps;

test('匀速圆周运动 v=ωr、T=2πr/v、an=v²/r', () => {
  const k = circularKinematics(4, 2);
  assert.ok(near(k.omega, 0.5));
  assert.ok(near(k.T, (2 * Math.PI * 4) / 2));
  assert.ok(near(k.an, 1));
  assert.ok(near(centripetalAccel(2, 4), 1));
  assert.ok(near(centripetalForce(1000, 10, 50), 2000));
});

test('拱形桥与凹形路面的支持力、失重临界速度', () => {
  const m = 1000, v = 10, r = 50;
  assert.ok(near(bridgeNormal(m, v, r, G0, 'convex'), m * G0 - m * v * v / r));
  assert.ok(near(bridgeNormal(m, v, r, G0, 'concave'), m * G0 + m * v * v / r));
  const vc = bridgeLoseContactSpeed(r);
  assert.ok(near(bridgeNormal(m, vc, r, G0, 'convex'), 0, 1e-8));
  assert.ok(bridgeNormal(m, vc + 1, r, G0, 'convex') < 0); // 腾空
  assert.ok(near(verticalLoopTopMinSpeed(r), vc));
});

test('斜面转弯无摩擦倾角与圆周采样', () => {
  assert.ok(near(bankedAngleDeg(10, 50), (Math.atan(100 / 490) * 180) / Math.PI));
  const p = circlePoint(2, Math.PI / 2, 1);
  assert.ok(near(p.x, 0, 1e-9));
  assert.ok(near(p.y, 2));
});
