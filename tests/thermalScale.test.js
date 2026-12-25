import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ABS_ZERO_C, KELVIN_OFFSET, celsiusToKelvin, kelvinToCelsius,
  equilibriumTempK, thermalStep, relaxationSeries, gasPressureK, extrapolateZeroC, FIXED_POINTS,
} from '../src/lessons/kit/thermalScale.js';

const near = (a, b, tol = 1e-6) => Math.abs(a - b) <= tol;

test('摄氏温标与热力学温标换算 T = t + 273.15，温差 1℃ = 1 K', () => {
  assert.ok(near(ABS_ZERO_C, -273.15));
  assert.ok(near(celsiusToKelvin(0), 273.15));
  assert.ok(near(celsiusToKelvin(100), 373.15));
  assert.ok(near(kelvinToCelsius(0), -273.15));
  assert.ok(near(celsiusToKelvin(37) - celsiusToKelvin(36), 1));
  assert.ok(near(kelvinToCelsius(celsiusToKelvin(-40)), -40));
});

test('热平衡：两系统接触后趋于共同温度，由热容加权决定', () => {
  const CA = 2, CB = 1, TA = 350, TB = 290;
  const teq = equilibriumTempK(TA, TB, CA, CB);
  assert.ok(near(teq, (2 * 350 + 1 * 290) / 3));
  // 热量守恒：CA(Teq−TA) + CB(Teq−TB) = 0
  assert.ok(near(CA * (teq - TA) + CB * (teq - TB), 0, 1e-9));
  // 热容大的系统平衡温度更靠近它的初温
  assert.ok(Math.abs(teq - TA) < Math.abs(teq - TB));
  // 等热容时平衡温度是算术平均
  assert.ok(near(equilibriumTempK(320, 280, 1, 1), 300));
});

test('传热演化：热量从高温流向低温，收敛到平衡温度且总能量守恒', () => {
  const CA = 3, CB = 2, TA = 400, TB = 280, k = 0.5;
  const teq = equilibriumTempK(TA, TB, CA, CB);
  let a = TA, b = TB;
  for (let i = 0; i < 2000; i++) {
    const s = thermalStep(a, b, CA, CB, k, 0.05);
    a = s.TA; b = s.TB;
    assert.ok(near(CA * a + CB * b, CA * TA + CB * TB, 1e-6), '总热容加权温度守恒');
  }
  assert.ok(Math.abs(a - teq) < 0.01 && Math.abs(b - teq) < 0.01);
});

test('弛豫序列单调趋近、首末点正确', () => {
  const s = relaxationSeries(360, 260, 1, 1, 1, 0.02);
  assert.equal(s[0].TA, 360);
  assert.equal(s[0].TB, 260);
  assert.ok(s[s.length - 1].TA < s[0].TA); // 高温系统降温
  assert.ok(s[s.length - 1].TB > s[0].TB); // 低温系统升温
  assert.ok(Math.abs(s[s.length - 1].TA - s[s.length - 1].TB) < 0.02);
  for (let i = 1; i < s.length; i++) {
    assert.ok(s[i].TA <= s[i - 1].TA && s[i].TB >= s[i - 1].TB);
  }
});

test('定容气体温度计 p∝T，外推 p=0 得绝对零度 −273.15 ℃', () => {
  const p0 = gasPressureK(273.15);
  const p100 = gasPressureK(373.15);
  assert.ok(p100 > p0);
  assert.ok(near(p100 / p0, 373.15 / 273.15, 1e-9));
  assert.ok(near(extrapolateZeroC(0, p0, 100, p100), -273.15, 1e-6));
  assert.equal(FIXED_POINTS.length, 4);
});
