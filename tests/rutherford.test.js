import test from 'node:test';
import assert from 'node:assert/strict';
import {
  scatterAngleDeg, signedScatterAngleRad, impactParameterM, closestApproachM, scatterTrajectory,
  thomsonDeflectionDeg, thomsonRmsAfterFoil, M_ALPHA, M_ELECTRON, thinFoilFractionAbove, classifyScatter,
} from '../src/lessons/kit/rutherford.js';

test('卢瑟福公式 b = (k/2E)cot(θ/2)：正反变换自洽，正碰 b=0 反弹 180°，α 质量约是电子 7300 倍（课本 1/7300）', () => {
  assert.ok(Math.abs(M_ALPHA / M_ELECTRON - 7300) < 20);
  assert.equal(scatterAngleDeg(0, 5), 180);
  for (const deg of [10, 30, 60, 90, 120, 150, 175]) {
    const b = impactParameterM(deg, 7.7);
    assert.ok(Math.abs(scatterAngleDeg(b, 7.7) - deg) < 1e-9);
  }
  // b 越小偏转角越大（单调性），负 b 向相反侧偏转
  assert.ok(scatterAngleDeg(1e-14, 5) < scatterAngleDeg(4e-15, 5));
  assert.ok(signedScatterAngleRad(-1e-14, 5) < 0 && signedScatterAngleRad(1e-14, 5) > 0);
});

test('解析双曲线轨迹：入射方向严格水平、起点横向坐标等于 b，出射方向与卢瑟福公式一致（误差 < 1°）', () => {
  const span = 4e-13;
  for (const b of [1e-13, -1e-13, 3e-14, -3e-14, 1e-14, 4e-15]) {
    const tr = scatterTrajectory(b, 5, { spanM: span });
    const p0 = tr.points[0];
    assert.ok(Math.abs(p0.x + span) < span * 0.02, `起点未在左边界: ${p0.x}`);
    assert.ok(Math.abs(p0.y - b) < span * 0.06, `起点 y 与瞄准距离不符: ${p0.y} vs ${b}`);
    // 初始段水平：前若干点 y 基本不变（远离原子核时库仑力极小）
    const pA = tr.points[Math.min(15, tr.points.length - 1)];
    assert.ok(Math.abs(pA.y - b) / span < 0.02, '入射初段不水平');
    // 末端切线角与理论角对比（容差 1.5°，允许末点裁剪在边界上）
    const pn = tr.points.at(-1), pm = tr.points.at(-Math.min(25, tr.points.length));
    const endAng = (Math.atan2(pn.y - pm.y, pn.x - pm.x) * 180) / Math.PI;
    assert.ok(Math.abs(endAng - tr.exactAngleDeg) < 1.5, `末端角 ${endAng} 与理论 ${tr.exactAngleDeg} 偏差过大 (b=${b})`);
    assert.ok(Math.abs(tr.exactAngleDeg - Math.sign(b) * scatterAngleDeg(b, 5)) < 1e-9);
    assert.ok(tr.minDistM >= closestApproachM(5) * 0.99);
  }
});

test('汤姆孙模型：单次穿过原子最大偏转仅约 0.01° 量级，即使 1 μm 厚金箔多重散射 RMS 也远小于 90°', () => {
  const maxSingle = Math.abs(thomsonDeflectionDeg(1e-10 / Math.SQRT2, 5));
  assert.ok(maxSingle < 0.05, `单次最大偏转应很小，实测 ${maxSingle}°`);
  const rms = thomsonRmsAfterFoil(5, 1e-6);
  assert.ok(rms < 2, `汤姆孙模型金箔后偏转 RMS 应 < 2°，实测 ${rms}°`);
  // 轨迹模型下汤姆孙轨迹几乎直线，绝不产生大角度
  const tr = scatterTrajectory(1e-13, 5, { model: 'thomson' });
  assert.ok(Math.abs(tr.angleDeg) < 0.2);
});

test('课本现象量级核对与分类：薄金箔大角度散射比例约万分之一量级；分类函数区分直行/偏转/弹回', () => {
  const f90 = thinFoilFractionAbove(90, 5, 1e-6);
  assert.ok(f90 > 1e-5 && f90 < 1e-2, `θ>90° 比例应在万分之一量级附近，实测 ${f90}`);
  assert.equal(classifyScatter(1.5), 'straight');
  assert.equal(classifyScatter(35), 'deflect');
  assert.equal(classifyScatter(125), 'back');
});
