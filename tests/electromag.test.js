import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MU0, C_LIGHT, wireField, wavelength, frequency, photonEnergy,
  hydrogenLevel, hydrogenTransition,
} from '../src/lessons/kit/electromag.js';

const near = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) <= eps * Math.max(1, Math.abs(b)), `${a} ≉ ${b}`);

test('直线电流磁场 B=μ0I/(2πr)', () => {
  near(wireField(2, 0.05), (MU0 * 2) / (2 * Math.PI * 0.05));
  near(wireField(2, 0.05) * 1e6, 8, 1e-9);
  near(wireField(4, 0.05) / wireField(2, 0.05), 2);
  near(wireField(2, 0.10) / wireField(2, 0.05), 0.5);
});

test('电磁波 c=λf', () => {
  near(wavelength(1e8), 3.0);
  near(frequency(3.0), 1e8);
  near(wavelength(1e8) * 1e8, C_LIGHT);
});

test('光子能量 E=hν', () => {
  const p = photonEnergy(5e14);
  near(p.J, 6.62607015e-34 * 5e14);
  near(p.eV, 2.0678, 1e-3);
});

test('氢原子能级与跃迁', () => {
  near(hydrogenLevel(1), -13.6);
  near(hydrogenLevel(2), -3.4);
  const t = hydrogenTransition(2, 1);
  near(t.dE, 10.2);
  near(t.lambda, 1.216e-7, 2e-3);
});
