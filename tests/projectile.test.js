import test from 'node:test';
import assert from 'node:assert/strict';
import {
  G0, projectileState, flightTime, maxHeight, range, trajectoryY, horizontalThrow,
} from '../src/lessons/kit/projectile.js';

const near = (a, b, eps = 1e-8) => Math.abs(a - b) <= eps;

test('平抛运动：水平匀速、竖直自由落体、落地速度夹角', () => {
  const h = 20, v0 = 2;
  const p = horizontalThrow(v0, h);
  assert.ok(near(p.t, Math.sqrt((2 * h) / G0)));
  assert.ok(near(p.x, v0 * p.t));
  assert.ok(near(p.vy, G0 * p.t));
  assert.ok(near(p.v, Math.hypot(v0, p.vy)));
  const s = projectileState(v0, 0, p.t, G0, h);
  assert.ok(near(s.y, 0));
  assert.ok(near(s.x, p.x));
});

test('斜抛：飞行时间、最大高度、射程与轨迹方程一致', () => {
  for (const [v0, th] of [[20, 30], [20, 45], [30, 60]]) {
    const T = flightTime(v0, th);
    const sT = projectileState(v0, th, T);
    assert.ok(near(sT.y, 0, 1e-8), `${v0},${th}`);
    const R = range(v0, th);
    assert.ok(near(sT.x, R));
    assert.ok(near(trajectoryY(R, v0, th), 0, 1e-8));
    const tMid = (v0 * Math.sin((th * Math.PI) / 180)) / G0;
    assert.ok(near(projectileState(v0, th, tMid).y, maxHeight(v0, th)));
  }
  assert.ok(range(20, 45) > range(20, 30));
  assert.ok(near(range(20, 30), range(20, 60))); // 互余角射程相同
});

test('抛体运动速度分量与方向随时间变化', () => {
  const s0 = projectileState(20, 45, 0);
  assert.ok(near(s0.vx, 20 / Math.SQRT2));
  assert.ok(near(s0.vy, 20 / Math.SQRT2));
  assert.ok(near(s0.angle, 45));
  const s1 = projectileState(20, 45, 2);
  assert.ok(near(s1.vx, s0.vx));
  assert.ok(near(s1.vy, s0.vy - 2 * G0));
  assert.ok(s1.angle < 0);
});
