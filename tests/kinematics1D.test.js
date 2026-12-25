import test from 'node:test';
import assert from 'node:assert/strict';
import {
  displacement, pathLength, averageVelocity, averageSpeed, acceleration,
  vtSpeed, vtPosition, vtDisplacement, vtTrapezoidArea, vtSpeedAtX,
  vtSlope, stopTime, stopDistance, sampleUniform,
} from '../src/lessons/kit/kinematics1D.js';

const near = (a, b, eps = 1e-8) => Math.abs(a - b) <= eps;

test('位置、位移与路程：折返时路程大于位移大小', () => {
  assert.ok(near(displacement(5, 2), -3));
  assert.ok(near(pathLength([0, 10, 4, 12]), 24));
  assert.ok(near(displacement(0, 12), 12));
  assert.ok(near(averageVelocity(5, 2, 3), -1));
  assert.ok(near(averageSpeed(24, 4), 6));
});

test('加速度定义与 v-t 斜率一致，速度大不代表加速度大', () => {
  assert.ok(near(acceleration(0, 100 / 3.6, 10), 100 / 36)); // 小汽车 10 s 达 100 km/h
  assert.ok(near(acceleration(0, 100 / 3.6, 300), 100 / 1080)); // 火车 300 s 达同速度
  assert.ok(near(vtSlope(2, 1, 8, 4), 2));
  assert.ok(near(acceleration(0, 1000, 1), 1000));           // 速度=0 也可有大加速度
  assert.ok(near(acceleration(1000, 1000, 10), 0));          // 匀速飞行加速度为零
});

test('匀变速速度公式与课本例题（汽车加速 10 s 后刹车）', () => {
  assert.ok(near(vtSpeed(10, 0.6, 10), 16));                 // 10 m/s + 0.6×10 = 16 m/s
  assert.ok(near(stopTime(16, -6), 16 / 6));                 // 刹车 2.67 s
  assert.equal(stopDistance(100, 2), Infinity);              // 不会停
});

test('匀变速位移公式与 v-t 梯形面积严格相等', () => {
  for (const [v0, a, t] of [[0, 2, 3], [10, 0.6, 10], [16, -6, 2.6666666667], [-4, 3, 5]]) {
    const s = vtDisplacement(v0, a, t);
    const area = vtTrapezoidArea(v0, vtSpeed(v0, a, t), t);
    assert.ok(near(s, area, 1e-6), `${v0},${a},${t}`);
    assert.ok(near(vtPosition(7, v0, a, t) - 7, s, 1e-6));
  }
  // 课本舰载机弹射起飞：v0=10 m/s, a=80/2.4? 取 a=5 m/s², t=2.4 s -> 38.4 m
  assert.ok(near(vtDisplacement(10, 5, 2.4), 38.4));
});

test('速度与位移关系 v²-v0²=2ax 与采样一致', () => {
  assert.ok(near(vtSpeedAtX(10, 2, 11), 12));
  assert.ok(Number.isNaN(vtSpeedAtX(2, -1, 100)));
  const pts = sampleUniform(0, 2, -1, 4, 80);
  const last = pts[pts.length - 1];
  assert.ok(near(last.x, 0));                  // 4 s 末回到原点
  assert.ok(near(last.dx, 0));
  assert.ok(near(last.path, 4));               // 到 2 s 折返点 x=2，路程 4 m
  assert.ok(near(last.v, -2));
});
