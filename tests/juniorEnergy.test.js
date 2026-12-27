import test from 'node:test';
import assert from 'node:assert/strict';
import {
  mechanicalEnergy, bounceHeight, collisionLoss, thermalEfficiency, steamTurbine,
  electricalEnergyKWh, meterRevolutions, energySavedKWh, bodyCurrent, criticalAngle,
  fiberRay, wavelength, waveFrequency, chainTotal, motorDirection, wiringVerdict, planSaving,
} from '../src/lessons/kit/juniorEnergy.js';

test('小球反弹高度与碰撞损失符合恢复系数', () => {
  assert.ok(Math.abs(bounceHeight(1, 0.9) - 0.81) < 1e-12);
  assert.ok(Math.abs(collisionLoss(0.2, 1, 0.9) - 0.2 * 9.8 * (1 - 0.81)) < 1e-12);
  assert.ok(collisionLoss(0.2, 1, 0.3) > collisionLoss(0.2, 1, 0.9));
});

test('热机效率不超过 1，输入减损失等于有用功', () => {
  assert.equal(thermalEfficiency(300, 1000), 0.3);
  assert.deepEqual(steamTurbine(1000, 350), { work: 650, efficiency: 0.65 });
  assert.throws(() => thermalEfficiency(1100, 1000), RangeError);
  assert.throws(() => steamTurbine(1000, 1000), RangeError);
});

test('电能 W=Pt，电能表转数与节电量计算一致', () => {
  assert.equal(electricalEnergyKWh(1000, 1), 1);
  assert.equal(electricalEnergyKWh(2000, 0.1), 0.2);
  assert.equal(meterRevolutions(1000, 1), 1200);
  assert.equal(energySavedKWh(100, 20, 4), 0.32);
  assert.throws(() => energySavedKWh(20, 100, 1), RangeError);
});

test('人体电流越大越危险，湿皮肤电阻降低会增大电流', () => {
  const dry = bodyCurrent(36, 2000), wet = bodyCurrent(220, 1000);
  assert.equal(dry.mA, 18); assert.equal(dry.dangerous, false);
  assert.equal(wet.mA, 220); assert.equal(wet.dangerous, true);
});

test('光纤临界角与全反射判断满足折射定律边界', () => {
  const c = criticalAngle(1.5, 1.45);
  assert.ok(Math.abs(c - Math.asin(1.45 / 1.5) * 180 / Math.PI) < 1e-9);
  assert.equal(fiberRay(c - 5).totalInternal, false);
  assert.equal(fiberRay(c + 2).totalInternal, true);
  assert.equal(criticalAngle(1.4, 1.5), null);
});

test('电磁波 c=λf 与链式反应累计次数', () => {
  assert.equal(wavelength(1e8), 3);
  assert.ok(Math.abs(waveFrequency(300) - 1e6) < 1e-6);
  assert.equal(chainTotal(1, 5, 2), 31);
  assert.equal(chainTotal(1, 3, 1), 3);
  assert.throws(() => chainTotal(1, 3, 4), RangeError);
});

test('电动机换向规律和家庭电路方案判断', () => {
  assert.equal(motorDirection(1, 1), 1);
  assert.equal(motorDirection(-1, 1), -1);
  assert.equal(motorDirection(1, -1), -1);
  assert.equal(motorDirection(-1, -1), 1);
  assert.equal(motorDirection(0, 1), 0);
  assert.equal(wiringVerdict('correct').safe, true);
  for (const variant of ['switchNeutral', 'series', 'noGround']) assert.equal(wiringVerdict(variant).safe, false);
});

test('节能方案累计选择的三项措施', () => {
  assert.equal(planSaving({ lighting: true, standby: true }).total, 270);
  assert.equal(planSaving({ lighting: true, standby: true, solar: true }).total, 690);
  assert.deepEqual(planSaving({ lighting: false }).chosen, []);
});