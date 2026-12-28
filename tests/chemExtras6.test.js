import test from 'node:test';
import assert from 'node:assert/strict';
import { eliminationBromobutane, dichromate, esterHydrolysis, reducingSugar, glucoseStarch } from '../src/lessons/kit/chemModels6.js';

test('1-溴丁烷在两类条件下分别水解与消去', () => {
  const water = eliminationBromobutane('aqueous');
  const alcohol = eliminationBromobutane('alcoholic');
  assert.equal(water.product, '丁醇');
  assert.equal(water.gas, false);
  assert.equal(alcohol.product, '1-丁烯');
  assert.equal(alcohol.gas, true);
  assert.throws(() => eliminationBromobutane('unknown'), RangeError);
});

test('乙醇使酸性重铬酸钾由橙色变绿色', () => {
  assert.equal(dichromate('ethanol').color, '#e68a2f');
  assert.equal(dichromate('react').color, '#4d8b5b');
  assert.match(dichromate('react').note, /乙酸/);
  assert.throws(() => dichromate('unknown'), RangeError);
});

test('乙酸乙酯水解速率和完全程度随条件变化', () => {
  assert.equal(esterHydrolysis('water').rate, 5);
  assert.equal(esterHydrolysis('acid').rate, 35);
  assert.equal(esterHydrolysis('base').rate, 90);
  assert.equal(esterHydrolysis('acid').complete, false);
  assert.equal(esterHydrolysis('base').complete, true);
  assert.throws(() => esterHydrolysis('unknown'), RangeError);
});

test('蔗糖不是还原糖而麦芽糖是还原糖', () => {
  assert.equal(reducingSugar('sucrose').reducing, false);
  assert.equal(reducingSugar('maltose').reducing, true);
  assert.throws(() => reducingSugar('lactose'), RangeError);
});

test('葡萄糖、淀粉与淀粉水解产物检验结果可区分', () => {
  assert.equal(glucoseStarch('glucoseCu').color, '#b95842');
  assert.match(glucoseStarch('iodine').note, /变蓝/);
  assert.match(glucoseStarch('hydrolysis').note, /葡萄糖/);
  assert.throws(() => glucoseStarch('unknown'), RangeError);
});