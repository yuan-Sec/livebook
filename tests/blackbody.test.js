import test from 'node:test';
import assert from 'node:assert/strict';
import {
  WIEN_B, TEXTBOOK_TEMPS, spectralRadiance, rayleighJeans, peakWavelengthUm, numericPeakUm,
  peakRadiance, totalEmissivePower, curveSamples, visibleFraction, blackbodyColor, rjToPlanckRatio,
} from '../src/lessons/kit/blackbody.js';

test('普朗克曲线数值峰值与维恩位移定律 λ_max·T = 2.898×10⁻³ m·K 一致，课本四个温度峰值向短波移动', () => {
  let prev = Infinity;
  for (const T of TEXTBOOK_TEMPS) {
    const analytic = peakWavelengthUm(T);
    const num = numericPeakUm(T);
    assert.ok(Math.abs(analytic - num) / analytic < 0.01, `数值峰值 ${num} 与解析 ${analytic} 偏差过大`);
    assert.ok(Math.abs(analytic * T * 1e-6 - WIEN_B) < 1e-7);
    assert.ok(analytic < prev, `温度升高峰位未蓝移：${analytic} 不小于 ${prev}`);
    prev = analytic;
  }
  // 核对课本图 4.1-2：1100 K 峰约 2.6 μm，1700 K 峰约 1.7 μm
  assert.ok(peakWavelengthUm(1100) > 2.5 && peakWavelengthUm(1100) < 2.7);
  assert.ok(peakWavelengthUm(1700) > 1.65 && peakWavelengthUm(1700) < 1.75);
});

test('随温度升高，各种波长辐射强度都增加（单调性），峰值强度 ∝ T⁵、总功率 ∝ T⁴', () => {
  const T1 = 1300, T2 = 1500;
  for (const lamUm of [0.5, 1, 1.9, 2.5, 4, 8, 20]) {
    const l = lamUm * 1e-6;
    assert.ok(spectralRadiance(l, T2) > spectralRadiance(l, T1), `波长 ${lamUm} μm 处强度未随温度升高而增加`);
  }
  const ratio5 = peakRadiance(1700) / peakRadiance(1100);
  assert.ok(Math.abs(ratio5 - (1700 / 1100) ** 5) / ratio5 < 1e-12);
  const ratio4 = totalEmissivePower(1700) / totalEmissivePower(1100);
  assert.ok(Math.abs(ratio4 - (1700 / 1100) ** 4) / ratio4 < 1e-12);
});

test('瑞利–金斯公式长波极限与普朗克一致、短波严重偏离（紫外灾难）', () => {
  const T = 1500;
  // 长波极限 λ=100 μm（x=hc/λkT≈0.096）：比值趋于 1；λ=20 μm 也只在 22% 偏差内（同一数量级，课本“长波区基本一致”）
  assert.ok(rjToPlanckRatio(100e-6, T) > 0.95);
  assert.ok(rjToPlanckRatio(20e-6, T) > 0.75);
  // 短波 λ=0.5 μm：瑞利公式比实验大好几个数量级
  assert.ok(rjToPlanckRatio(0.5e-6, T) < 1e-6);
  assert.ok(rayleighJeans(0.5e-6, T) / spectralRadiance(0.5e-6, T) > 1e6);
});

test('曲线采样归一化与可见光占比：1100–1700 K 主要辐射在红外，可见光占比极小且随温度上升', () => {
  const c = curveSamples(1700, { minUm: 0.2, maxUm: 8, count: 300 });
  assert.equal(c.points.length, 300);
  assert.ok(c.maxB > 0 && c.points.every((p) => p.B >= 0 && p.B <= c.maxB));
  const v1 = visibleFraction(1100), v2 = visibleFraction(1700);
  assert.ok(v1 < 1e-4 && v2 < 0.01 && v2 > v1);
  const col = blackbodyColor(1500);
  assert.ok(col.r === 255 && col.g > 80 && col.b < 40); // 暖橙红色
});
