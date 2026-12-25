import test from 'node:test';
import assert from 'node:assert/strict';
import {
  lorentzForce, cyclotronRadius, cyclotronPeriod, speedSelector,
  massSpecSpeed, massSpecRadius, massSpecMass,
  eddyPower, laminationFactor,
  acRms, acPeak, acInstant, acOmega, acHeat,
  lineCurrent, lineLoss, lineEfficiency, lineVoltageDrop,
  emWaveE, emWaveB, emWavelength, emFrequency,
  amWave, fmWave, modulationIndex,
  spectrumBand, irRadiance, wienPeak,
  reedField, reedClosed, voltageDivider, sensorLinear,
} from '../src/lessons/kit/em2.js';

const near = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) <= eps * Math.max(1, Math.abs(b)), `${a} ≉ ${b}`);

test('洛伦兹力与圆周运动', () => {
  const q = 1.6e-19, m = 9.11e-31, v = 2e6, B = 0.2;
  near(lorentzForce(q, v, B), q * v * B);
  near(lorentzForce(q, v, B, 0), 0, 1e-12);
  const r = cyclotronRadius(m, v, q, B);
  near(r, (m * v) / (q * B));
  near((2 * Math.PI * r) / v, cyclotronPeriod(m, q, B), 1e-9);
  near(speedSelector(300, 0.15), 2000);
});

test('质谱仪半径与质量互推', () => {
  const q = 1.6e-19, U = 1000, B = 0.15;
  const m = 20 * 1.66053906660e-27;
  const r = massSpecRadius(m, q, U, B);
  near(r, 0.136, 2e-3);
  near(massSpecSpeed(q, U, m), Math.sqrt(2 * q * U / m));
  near(massSpecMass(q, B, r, U), m, 1e-9);
  assert.ok(massSpecRadius(22 * 1.66053906660e-27, q, U, B) > r);
});

test('涡流损耗与叠片', () => {
  near(eddyPower(1, 2), 4);
  near(eddyPower(1, 2) / eddyPower(1, 1), 4);
  near(laminationFactor(4), 1 / 16);
  assert.ok(laminationFactor(4) < laminationFactor(2));
});

test('交变电流有效值与瞬时值', () => {
  near(acRms(311), 311 / Math.SQRT2, 1e-9);
  near(acRms(220 * Math.SQRT2), 220, 1e-9);
  near(acPeak(220), 220 * Math.SQRT2);
  near(acInstant(10, 50, 0), 0, 1e-12);
  near(acInstant(10, 50, 0.005), 10, 1e-9);
  near(acOmega(50), 100 * Math.PI);
  near(acHeat(2, 10, 1), 40);
});

test('远距离输电损耗', () => {
  near(lineCurrent(1e8, 1e5), 1000);
  near(lineLoss(1e8, 1e5, 10), 1e7);
  near(lineLoss(1e8, 5e5, 10), 4e5);
  near(lineEfficiency(1e8, 5e5, 10), 0.996);
  near(lineVoltageDrop(1e8, 1e5, 10), 1e4);
});

test('电磁波 E、B 同相且垂直', () => {
  near(emWavelength(1e8), 3.0);
  near(emFrequency(3.0), 1e8);
  near(emWaveB(100, 1e8, -0.75, 0), 100 / 3e8, 1e-12);
  near(emWaveE(100, 1e8, 0.75, 0), -100, 1e-9);
});

test('调幅与调频', () => {
  near(amWave(1, 10, 0.5, 2, 0), 0, 1e-12);
  near(amWave(1, 10, 0.5, 2, 0.125), 1.5, 1e-9); // fm 峰顶、载波峰顶
  near(fmWave(1, 10, 4, 2, 0), 0, 1e-12);
  near(modulationIndex(0.5, 1), 0.5);
});

test('电磁波谱与红外辐射', () => {
  assert.equal(spectrumBand(1), '无线电波');
  assert.equal(spectrumBand(1e-5), '红外线');
  assert.equal(spectrumBand(600e-9), '可见光');
  assert.equal(spectrumBand(300e-9), '紫外线');
  assert.equal(spectrumBand(1e-10), 'X射线');
  assert.equal(spectrumBand(1e-13), 'γ射线');
  near(irRadiance(600), 16);
  near(wienPeak(600), 4.83e-6, 1e-3);
});

test('干簧管与传感器分压', () => {
  near(reedField(0), 0.02);
  assert.ok(reedClosed(reedField(0)));
  assert.ok(!reedClosed(reedField(0.06)));
  near(voltageDivider(10, 10, 5), 2.5);
  near(sensorLinear(2, 3, 1), 7);
});
