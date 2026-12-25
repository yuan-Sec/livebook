import test from 'node:test';
import assert from 'node:assert/strict';
import {
  shmState, shmEnergy, pendulumPeriod, pendulumLength, pendulumAngle,
  waveY, waveSpeed, dopplerFreq, G0,
} from '../src/lessons/kit/vibrations.js';

const near = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) <= eps * Math.max(1, Math.abs(b)), `${a} ≉ ${b}`);

test('简谐运动位移速度加速度', () => {
  const s = shmState(2, 4, 1); // t=T/4 → x=A, v=0
  near(s.x, 2, 1e-9); near(s.v, 0, 1e-9);
  near(s.a, -2 * (Math.PI / 2) ** 2, 1e-9);
});

test('简谐运动能量守恒', () => {
  const k = 20, A = 0.1, m = 1;
  const e0 = shmEnergy(m, k, A, 0);
  const e1 = shmEnergy(m, k, A, A);
  near(e0.Ek, e0.E); near(e0.Ep, 0);
  near(e1.Ek, 0); near(e1.Ep, e0.E);
  near(e0.Ek + e0.Ep, e1.Ek + e1.Ep);
});

test('单摆周期 T=2π√(l/g)', () => {
  near(pendulumPeriod(1, 9.8), 2 * Math.PI * Math.sqrt(1 / 9.8));
  near(pendulumLength(pendulumPeriod(2.5, 9.8), 9.8), 2.5, 1e-9);
  near(pendulumAngle(1, 0.1, 0).theta, 0.1);
  near(pendulumAngle(1, 0.1, pendulumPeriod(1, G0) / 4).theta, 0, 1e-9);
});

test('波的描述 v=λf', () => {
  near(waveSpeed(2, 5), 10);
  near(waveY(0.1, 2, 4, 0.5, 0), 0.1, 1e-9);
  near(waveY(0.1, 2, 4, 0, 1), -0.1, 1e-9);
});

test('多普勒效应', () => {
  const v = 340;
  near(dopplerFreq(500, v, 0, 0), 500);
  assert.ok(dopplerFreq(500, v, 20, 0) > 500);
  assert.ok(dopplerFreq(500, v, 0, 20) > 500);
  assert.ok(dopplerFreq(500, v, -20, 0) < 500);
});
