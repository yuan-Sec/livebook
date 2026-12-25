import test from 'node:test';
import assert from 'node:assert/strict';
import {
  E1, HC, energyEV, transition, absorbPhoton, BALMER_LINES, isVisible, seriesOf,
} from '../src/lessons/kit/bohr.js';

const near = (a, b, eps) => assert.ok(Math.abs(a - b) < eps, `${a} != ${b} (eps=${eps})`);

test('能级值与课本图 4.4-6 一致（-13.6 / -3.40 / -1.51 / -0.85 / -0.54 / 0 eV）', () => {
  const labels = [1, 2, 3, 4, 5].map((n) => Number(energyEV(n).toFixed(2)));
  assert.deepEqual(labels, [-13.6, -3.4, -1.51, -0.85, -0.54]);
  assert.equal(energyEV(Infinity), 0);
  assert.equal(E1, -13.6);
});

test('巴耳末系 n→2 波长与公认氢光谱可见线吻合，且满足 hν = hc/λ = ΔE', () => {
  const expected = [656.3, 486.1, 434.0, 410.2];
  BALMER_LINES.forEach((t, i) => {
    near(t.nm, expected[i], 0.5);
    assert.ok(t.visible);
    assert.equal(t.series, '巴耳末系');
    near((HC / t.nm), t.dE, 1e-9);
  });
  const lyman = transition(2, 1);
  near(lyman.nm, 121.5, 1.0);           // 赖曼 α 约 121.6 nm（紫外）
  assert.ok(!lyman.visible);
  assert.equal(lyman.series, '赖曼系');
  assert.equal(seriesOf(3), '帕邢系');
});

test('吸收严格服从频率条件：差多少都不吸收（不积累），差值刚好才跃迁，超过电离能则电离', () => {
  const e12 = energyEV(2) - energyEV(1);       // 10.2 eV
  assert.equal(absorbPhoton(1, 9.8), null);
  assert.equal(absorbPhoton(1, 10.0), null);
  assert.equal(absorbPhoton(1, 10.6), null);   // 大于 E2-E1 但不够 E3-E1=12.09，也不电离
  const ok = absorbPhoton(1, e12 + 0.01);
  assert.ok(ok && ok.to === 2 && !ok.ionized);
  // 电离能 13.6 eV
  assert.equal(absorbPhoton(1, 13.0), null);   // 13.0 < 13.6 且不匹配 E6-E1=13.22（差 0.22）
  const ion = absorbPhoton(1, 14.0);
  assert.ok(ion && ion.ionized && ion.to === Infinity);
  assert.equal(transition(1, 2), null);        // 低往高不会自发发光
  assert.ok(isVisible(550) && !isVisible(121));
});
