import test from 'node:test';
import assert from 'node:assert/strict';
import { pumpDischarge, pumpValves, dynamicPressure, liftCoefficient, liftForce, work, power, craneLift } from '../src/lessons/kit/juniorMechanics.js';

test('活塞抽水机每冲程排水量等于活塞面积乘行程，阀门交替开闭', () => {
  assert.equal(pumpDischarge(40, 20), 800);
  assert.deepEqual([pumpValves('lift').lower, pumpValves('lift').upper], [true, false]);
  assert.deepEqual([pumpValves('press').lower, pumpValves('press').upper], [false, true]);
  assert.throws(() => pumpDischarge(0, 20), RangeError);
});

test('风速加倍动压变为四倍，升力随风速、面积和迎角变化', () => {
  assert.equal(dynamicPressure(10), 4 * dynamicPressure(5));
  assert.ok(liftCoefficient(8) > liftCoefficient(4) && liftCoefficient(8) > 0);
  assert.ok(liftForce({ speed: 20, angleDeg: 8 }) > liftForce({ speed: 10, angleDeg: 8 }));
  assert.ok(liftForce({ speed: 15, angleDeg: 8 }) > liftForce({ speed: 15, angleDeg: 0 }));
  assert.ok(liftCoefficient(20) < liftCoefficient(12));
  assert.throws(() => liftCoefficient(30), RangeError);
});

test('功等于力乘力方向上的位移，垂直力不做功', () => {
  assert.equal(work(5, 2), 10);
  assert.ok(Math.abs(work(5, 2, 90)) < 1e-12);
  assert.ok(Math.abs(work(5, 2, 60) - 5) < 1e-12);
  assert.throws(() => work(NaN, 1), RangeError);
});

test('功率是功与时间之比，起重机模型满足 P=mgv 且高度不改变功率', () => {
  assert.equal(power(120, 6), 20);
  assert.throws(() => power(120, 0), RangeError);
  const low = craneLift({ mass: 8, height: 1, speed: 1 });
  const high = craneLift({ mass: 8, height: 2, speed: 1 });
  assert.equal(low.powerW, high.powerW);
  assert.equal(high.workJ, 2 * low.workJ);
  assert.equal(high.timeS, 2 * low.timeS);
  assert.ok(Math.abs(low.powerW - 8 * 9.8 * 1) < 1e-9);
});