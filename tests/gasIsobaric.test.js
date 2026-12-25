import test from 'node:test';
import assert from 'node:assert/strict';
import {
  T0, P_ATM, volumeAtZeroC, volumeAtC, volumeAtK, bathTempNext, fitVTLine, theorySlope, toKelvin,
} from '../src/lessons/kit/gasIsobaric.js';

const near = (a, b, eps) => assert.ok(Math.abs(a - b) < eps, `${a} != ${b} (eps=${eps})`);

test('等压体积与热力学温度成正比，0 ℃ 体积随压强增大而减小', () => {
  near(volumeAtC(0, P_ATM), 40.0, 1e-9);
  near(volumeAtC(100, P_ATM), 40.0 * (373.15 / 273.15), 1e-9);
  near(toKelvin(-273.15), 0, 1e-9);
  near(volumeAtC(-273.15, P_ATM), 0, 1e-12);
  near(volumeAtK(273.15, P_ATM), 40.0, 1e-9);
  assert.ok(volumeAtZeroC(121.3) < volumeAtZeroC(101.3));
  assert.ok(volumeAtZeroC(141.3) < volumeAtZeroC(121.3));
});

test('三组不同压强的等压线最小二乘外推均收敛到 -273.15 ℃ 附近，斜率与理论一致', () => {
  for (const p of [101.3, 121.3, 141.3]) {
    const pts = [0, 20, 40, 60, 80, 100].map((t) => ({ t, V: volumeAtC(t, p) }));
    const f = fitVTLine(pts);
    near(f.slope, theorySlope(p), 1e-9);
    near(f.zeroC, -T0, 1e-6);
  }
});

test('拟合在点数不足或斜率非正时拒绝给出外推温度，水浴按指数规律趋近目标温度', () => {
  assert.equal(fitVTLine([{ t: 0, V: 40 }]), null);
  assert.equal(fitVTLine([{ t: 0, V: 40 }, { t: 10, V: 39 }]), null);
  let t = 0;
  for (let i = 0; i < 200; i++) t = bathTempNext(t, 80, 0.1, 1.6);
  assert.ok(Math.abs(t - 80) < 0.05);
  assert.equal(bathTempNext(20, 80, 0, 1.6), 20);
});
