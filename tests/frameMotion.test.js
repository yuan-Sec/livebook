import test from 'node:test';
import assert from 'node:assert/strict';
import {
  groundPosition, relativePosition, relativeVelocity, relativeSpeed,
  meetTime, canTreatAsPoint, POINT_CASES, FRAME_SCENES, sampleRelative,
} from '../src/lessons/kit/frameMotion.js';

const near = (a, b, eps = 1e-9) => Math.abs(a - b) <= eps;

test('地面系与运动参考系之间的伽利略变换', () => {
  // 列车 A：x=-6+8t，行人 B：x=0 静止
  assert.ok(near(groundPosition(-6, 8, 2), 10));
  assert.ok(near(relativePosition(0, 0, 2, -6, 8), -10)); // 行人相对列车以 -8 m/s 后退
  assert.ok(near(relativeVelocity(0, 8), -8));
  assert.ok(near(relativeSpeed(0, 8), 8));
  assert.ok(near(relativeVelocity(10, 4), 6));
  // 变换不改变两物体间距离（伽利略不变性）
  for (const t of [0, 0.5, 1, 2]) {
    const dGround = groundPosition(0, 0, t) - groundPosition(-6, 8, t);
    const dTrain = relativePosition(0, 0, t, -6, 8) - relativePosition(-6, 8, t, -6, 8);
    assert.ok(near(dGround, dTrain));
  }
});

test('相遇时间：同向追赶与相向交会', () => {
  assert.ok(near(meetTime(-6, 10, 0, 4), 1));          // 快车 1 s 追上慢车
  assert.ok(near(meetTime(-8, 9, 8, -7), 1));          // 相向 1 s 交会
  assert.equal(meetTime(0, 3, 10, 3), Infinity);    // 同速不相遇
  assert.equal(meetTime(0, 2, 10, 5), Infinity);    // 越拉越远
});

test('质点判定：取决于研究问题而非物体绝对大小', () => {
  for (const c of POINT_CASES) {
    assert.equal(canTreatAsPoint(c.sizeM, c.travelM, c.rotation), c.answer, c.name);
  }
  assert.equal(canTreatAsPoint(0.22, 40, false), true);   // 足球看落点可视为质点
  assert.equal(canTreatAsPoint(0.22, 40, true), false);   // 研究香蕉球旋转不行
});

test('参考系切换的采样保持相对速度恒定', () => {
  for (const scene of FRAME_SCENES) {
    for (const f of [0, 1]) {
      const pts = sampleRelative(scene, f, 10);
      assert.equal(pts.length, 11);
      const relV = (pts[1].xB - pts[0].xB) / (pts[1].t - pts[0].t);
      for (let i = 1; i < pts.length; i++) {
        assert.ok(near((pts[i].xB - pts[i - 1].xB) / (pts[i].t - pts[i - 1].t), relV, 1e-6));
        if (f === 1) assert.ok(near(pts[i].xA, 0, 1e-9)); // 列车参考系中列车恒在原点
      }
    }
  }
});
