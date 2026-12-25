import test from 'node:test';
import assert from 'node:assert/strict';
import {
  currentFromCharge, chargeFromCurrent, seriesResistance, parallelResistance,
  seriesDivider, parallelSplit, electricWork, electricPower, jouleHeat, joulePower,
  closedCurrent, terminalVoltage, closedCircuit, motorBalance,
} from '../src/lessons/kit/circuits.js';

const near = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) < eps, `${a} ≉ ${b}`);

test('电流定义 I=q/t', () => {
  near(currentFromCharge(6, 3), 2);
  near(chargeFromCurrent(2, 3), 6);
});

test('串联电阻与分压', () => {
  near(seriesResistance([2, 3, 5]), 10);
  const d = seriesDivider(2, 3, 10);
  near(d.I, 2); near(d.U1, 4); near(d.U2, 6);
});

test('并联电阻与分流', () => {
  near(parallelResistance([2, 3]), 1.2);
  near(parallelResistance([4, 4]), 2);
  const s = parallelSplit(2, 3, 5);
  near(s.U, 6); near(s.I1, 3); near(s.I2, 2);
});

test('电功、电功率与焦耳定律', () => {
  near(electricWork(10, 2, 5), 100);
  near(electricPower(10, 2), 20);
  near(jouleHeat(2, 3, 5), 60);
  near(joulePower(2, 3), 12);
});

test('闭合电路欧姆定律与路端电压', () => {
  near(closedCurrent(12, 5, 1), 2);
  near(terminalVoltage(12, 2, 1), 10);
  const c = closedCircuit(12, 5, 1);
  near(c.I, 2); near(c.U, 10);
  near(c.Ptotal, 24); near(c.Pout, 20); near(c.Pin, 4);
  near(c.eta, 20 / 24);
});

test('电动机能量平衡', () => {
  const m = motorBalance(10, 2, 1);
  near(m.Pin, 20); near(m.Pheat, 4); near(m.Pmech, 16);
});
