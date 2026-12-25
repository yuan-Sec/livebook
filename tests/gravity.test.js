import test from 'node:test';
import assert from 'node:assert/strict';
import {
  G_UNIV, C_LIGHT, M_EARTH, R_EARTH, M_SUN, AU, DAY_SIDEREAL,
  orbitalPeriod, semiMajorAxis, keplerRatio, ellipseRadius,
  gravitationalForce, surfaceGravity, centralMassFromOrbit,
  circularOrbitSpeed, cosmicVelocities, synchronousAltitude,
  lorentzFactor, timeDilation, lengthContraction,
} from '../src/lessons/kit/gravity.js';

const near = (a, b, rel = 1e-6) => Math.abs(a - b) <= Math.max(1e-9, Math.abs(b) * rel);

test('开普勒第三定律：a³/T² 为常量，正反变换自洽', () => {
  const T = orbitalPeriod(AU);
  assert.ok(near(T, 365.256 * 86400, 1e-3));
  assert.ok(near(semiMajorAxis(T), AU, 1e-3));
  const a2 = 4 * AU;
  assert.ok(near(keplerRatio(a2, orbitalPeriod(a2)), keplerRatio(AU, T), 1e-8));
  assert.equal(ellipseRadius(1, 0, 0), 1);
  assert.ok(near(ellipseRadius(1, 0.5, 0), 0.5));
  assert.ok(near(ellipseRadius(1, 0.5, Math.PI), 1.5));
});

test('万有引力与地表重力、由环绕轨道测中心质量', () => {
  assert.ok(near(surfaceGravity(M_EARTH, R_EARTH), 9.82, 0.01));
  assert.ok(near(gravitationalForce(M_EARTH, 1, R_EARTH), M_EARTH * G_UNIV / (R_EARTH * R_EARTH)));
  const Tmoon = 27.32 * 86400, rMoon = 3.844e8;
  assert.ok(near(centralMassFromOrbit(rMoon, Tmoon), M_EARTH, 0.02));
  const Mfit = centralMassFromOrbit(rMoon, Tmoon);
  assert.ok(near(circularOrbitSpeed(Mfit, rMoon), (2 * Math.PI * rMoon) / Tmoon, 1e-8));
});

test('三种宇宙速度与地球同步卫星高度', () => {
  const cv = cosmicVelocities();
  assert.ok(near(cv.v1, 7.91e3, 0.01));
  assert.ok(near(cv.v2, Math.SQRT2 * cv.v1, 1e-9));
  assert.ok(cv.v3 > cv.v2);
  const syn = synchronousAltitude();
  assert.ok(Math.abs(syn.h - 3.6e7) < 1.5e6); // 约 36 000 km
});

test('狭义相对论：钟慢尺缩与低速极限', () => {
  assert.ok(near(lorentzFactor(0), 1));
  assert.ok(near(lorentzFactor(0.6 * C_LIGHT), 1.25, 1e-9));
  assert.ok(near(lorentzFactor(0.8 * C_LIGHT), 5 / 3, 1e-9));
  assert.equal(lorentzFactor(C_LIGHT), Infinity);
  assert.ok(near(timeDilation(1, 0.8 * C_LIGHT), 5 / 3, 1e-9));
  assert.ok(near(lengthContraction(10, 0.8 * C_LIGHT), 6, 1e-9));
  assert.ok(near(lengthContraction(10, 1000), 10, 1e-12)); // 日常速度近似不变
});
