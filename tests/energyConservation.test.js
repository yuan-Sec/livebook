import test from 'node:test';
import assert from 'node:assert/strict';
import {
  G, gravitationalEnergy, electricEnergy, kineticEnergy, heatEnergy,
  energyBalance, efficiency, violatesConservation, DEVICES,
} from '../src/lessons/kit/energyConservation.js';

const near = (a, b, tol = 1e-6) => Math.abs(a - b) <= tol;

test('各种形式能量计算：mgh、UIt、½mv²、cmΔt', () => {
  assert.ok(near(gravitationalEnergy(100, 10), 100 * G * 10));
  assert.ok(near(electricEnergy(220, 5, 60), 220 * 5 * 60));
  assert.ok(near(kineticEnergy(2, 10), 100));
  assert.ok(near(heatEnergy(1, 4186, 10), 41860));
});

test('能量账本：有用能 + 耗散能 = 输入能，总量守恒', () => {
  for (const eta of [0, 0.05, 0.3, 0.85, 1]) {
    const b = energyBalance(1000, eta);
    assert.ok(b.conserved);
    assert.ok(near(b.useful + b.dissipated, 1000));
    assert.ok(near(b.useful / 1000, eta));
    assert.ok(near(efficiency(b.useful, b.Ein), eta));
  }
});

test('能量守恒判定：输出大于输入即违反守恒（永动机不可能）', () => {
  assert.equal(violatesConservation(1000, 1000), false);
  assert.equal(violatesConservation(1000, 900), false);
  assert.equal(violatesConservation(1000, 1001), true);
  assert.equal(efficiency(0, 0), 0);
});

test('常见装置效率在 0~1 之间且符合常识排序', () => {
  assert.equal(DEVICES.length, 5);
  assert.ok(DEVICES.every((d) => d.eta > 0 && d.eta <= 1));
  const byName = Object.fromEntries(DEVICES.map((d) => [d.name, d.eta]));
  assert.ok(byName['电热水器'] > byName['汽油机']);
  assert.ok(byName['水电站'] > byName['白炽灯']);
});
