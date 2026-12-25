import test from 'node:test';
import assert from 'node:assert/strict';
import {
  K_B, ljPotential, ljForce, forceKind, isNegligible,
  meanKineticEnergy, rmsSpeed, temperatureFromEnergy, curveSamples, workDoneFromInfinity,
} from '../src/lessons/kit/molecularPotential.js';

const near = (a, b, tol = 1e-6) => Math.abs(a - b) <= tol;

test('平衡距离 r0 处合力为 0、势能为最小值 −ε', () => {
  assert.ok(near(ljForce(1), 0, 1e-9));
  assert.ok(near(ljPotential(1), -1, 1e-9));
  assert.equal(forceKind(1), 'zero');
  // 在 r0 附近取点，势能都高于 −ε
  for (const x of [0.85, 0.95, 0.99, 1.01, 1.05, 1.2, 2]) {
    assert.ok(ljPotential(x) > -1, `x=${x} 处势能应高于最小值`);
  }
});

test('r<r0 表现为斥力、r>r0 表现为引力，无穷远趋于 0', () => {
  assert.equal(forceKind(0.85), 'repulsive');
  assert.equal(forceKind(1.5), 'attractive');
  assert.ok(ljForce(0.85) > 0);
  assert.ok(ljForce(1.5) < 0);
  assert.ok(near(ljPotential(1e3), 0, 1e-12));
  assert.ok(isNegligible(5));
  assert.ok(!isNegligible(1.2));
});

test('从无穷远靠近：r>r0 分子力做正功使 Ep 减小，越过 r0 后 Ep 回升', () => {
  // 无穷远 Ep=0，到 r0 处 Ep=−ε，做功 +ε
  assert.ok(near(workDoneFromInfinity(1), 1, 1e-9));
  assert.ok(ljPotential(3) < ljPotential(6)); // 靠近时势能下降
  assert.ok(ljPotential(3) > ljPotential(1)); // 但仍高于最小值
  assert.ok(ljPotential(0.85) > ljPotential(1)); // 越过 r0 后势能上升
});

test('分子平均动能 Ēk=(3/2)kT 与温度成正比，方均根速率 ∝ sqrt(T)', () => {
  assert.ok(near(meanKineticEnergy(300) / meanKineticEnergy(600), 0.5, 1e-9));
  assert.ok(near(temperatureFromEnergy(meanKineticEnergy(273.15)), 273.15, 1e-9));
  // 氧气分子 32 u ≈ 5.31e-26 kg，300 K 下 v_rms ≈ 484 m/s
  const mO2 = 32 * 1.6605390666e-27;
  const v300 = rmsSpeed(300, mO2);
  assert.ok(v300 > 470 && v300 < 500, `氧气 300K 方均根速率异常：${v300}`);
  assert.ok(near(rmsSpeed(1200, mO2) / v300, 2, 1e-9));
  assert.ok(near(meanKineticEnergy(1), 1.5 * K_B, 1e-15));
});

test('曲线采样单调有界且经过 r0 最小值', () => {
  const s = curveSamples(0.78, 4.5, 160);
  assert.equal(s.length, 161);
  const min = s.reduce((a, b) => (b.u < a.u ? b : a));
  assert.ok(Math.abs(min.x - 1) < 0.03, `最小势能点应在 x≈1，实得 ${min.x}`);
  assert.ok(s.every((p) => Number.isFinite(p.u) && Number.isFinite(p.f)));
});
