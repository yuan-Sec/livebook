import test from 'node:test';
import assert from 'node:assert/strict';
import { chlorideTest, iron3Test, halogenCompare, simpleBattery, etheneOxidize, rateFactors } from '../src/lessons/kit/chemModels10.js';

test('Cl⁻检验可排除CO₃²⁻干扰', () => {
  assert.equal(chlorideTest('hcl').chloride, true);
  assert.equal(chlorideTest('nacl').acid, '沉淀不溶解');
  assert.equal(chlorideTest('na2co3').chloride, false);
  assert.match(chlorideTest('na2co3').acid, /溶解/);
  assert.throws(() => chlorideTest('unknown'), RangeError);
});

test('KSCN检验Fe³⁺及Fe³⁺/Fe²⁺相互转化正确', () => {
  assert.equal(iron3Test('fecl3').red, true);
  assert.equal(iron3Test('fecl2').red, false);
  assert.equal(iron3Test('reduce').fe3, false);
  assert.equal(iron3Test('oxidize').fe3, true);
  assert.match(iron3Test('reduce').note, /Fe³⁺被还原/);
  assert.throws(() => iron3Test('unknown'), RangeError);
});

test('卤素置换顺序正确', () => {
  assert.equal(halogenCompare('cl_kbr').oxidized, 'Br₂');
  assert.equal(halogenCompare('br_ki').oxidized, 'I₂');
  assert.equal(halogenCompare('cl_ki').order, 'F₂ > Cl₂ > Br₂ > I₂');
  assert.throws(() => halogenCompare('unknown'), RangeError);
});

test('不同电极材料决定简易电池能否产生电流', () => {
  assert.equal(simpleBattery('fruit').current, true);
  assert.equal(simpleBattery('saltwater').current, true);
  assert.equal(simpleBattery('samecu').current, false);
  assert.throws(() => simpleBattery('unknown'), RangeError);
});

test('乙烯燃烧与酸性高锰酸钾氧化现象正确', () => {
  assert.match(etheneOxidize('burn').flame, /黑烟/);
  assert.equal(etheneOxidize('burn').product, 'CO₂和H₂O');
  assert.equal(etheneOxidize('kmno4').fade, true);
  assert.throws(() => etheneOxidize('unknown'), RangeError);
});

test('浓度、温度、催化剂均影响反应速率', () => {
  assert.match(rateFactors('concentration').observation, /浑浊更快/);
  assert.match(rateFactors('temperature').conclusion, /温度越高/);
  assert.match(rateFactors('catalyst').observation, /气泡更快/);
  assert.throws(() => rateFactors('unknown'), RangeError);
});