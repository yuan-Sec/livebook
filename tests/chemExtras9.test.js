import test from 'node:test';
import assert from 'node:assert/strict';
import { so2Dissolve, sulfateTest, ammoniumTest, acidCompare, mgDissolve } from '../src/lessons/kit/chemModels9.js';

test('SO₂易溶于水生成酸性亚硫酸且存在可逆反应', () => {
  assert.match(so2Dissolve('invert').level, /上升/);
  assert.match(so2Dissolve('ph').ph, /变红/);
  assert.match(so2Dissolve('reversible').formula, /⇌/);
  assert.throws(() => so2Dissolve('unknown'), RangeError);
});

test('SO₄²⁻检验可区分BaSO₄与BaCO₃', () => {
  assert.equal(sulfateTest('h2so4').sulfate, true);
  assert.equal(sulfateTest('na2so4').sulfate, true);
  assert.equal(sulfateTest('na2so4').afterAcid, '沉淀不溶解');
  assert.equal(sulfateTest('na2co3').sulfate, false);
  assert.equal(sulfateTest('na2co3').bubbles, true);
  assert.match(sulfateTest('na2co3').afterAcid, /溶解/);
  assert.throws(() => sulfateTest('unknown'), RangeError);
});

test('三种铵盐与强碱共热都放出NH₃并使红色石蕊变蓝', () => {
  for (const salt of ['NH4Cl', 'NH4NO3', '(NH4)2SO4']) {
    assert.equal(ammoniumTest(salt).gas, 'NH₃');
    assert.match(ammoniumTest(salt).litmus, /变蓝/);
  }
  assert.throws(() => ammoniumTest('Na2SO4'), RangeError);
});

test('醋酸与碳酸反应产生CO₂且醋酸酸性更强', () => {
  assert.equal(acidCompare('add').bubbles, true);
  assert.match(acidCompare('gas').test, /变浑浊/);
  assert.match(acidCompare('compare').order, /CH₃COOH > H₂CO₃/);
  assert.match(acidCompare('compare').ka, /Ka\(CH₃COOH\) > Ka1/);
  assert.throws(() => acidCompare('unknown'), RangeError);
});

test('Mg(OH)₂溶于盐酸并可转化为红褐色Fe(OH)₃', () => {
  assert.equal(mgDissolve('water').dissolved, false);
  assert.equal(mgDissolve('hcl').dissolved, true);
  assert.equal(mgDissolve('convert').color, '红褐色');
  assert.match(mgDissolve('convert').note, /Fe³⁺/);
  assert.throws(() => mgDissolve('unknown'), RangeError);
});