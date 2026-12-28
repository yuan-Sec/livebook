import test from 'node:test';
import assert from 'node:assert/strict';
import { tyndall, flameColor, complexTest, bromoethane, proteinTest } from '../src/lessons/kit/chemModels3.js';
test('胶体丁达尔与焰色特征正确', () => {
  assert.equal(tyndall('feoh3').beam, true); assert.equal(tyndall('cuso4').beam, false); assert.equal(tyndall('mud').beam, false);
  assert.match(flameColor('na').note, /黄色/); assert.match(flameColor('k').note, /钴玻璃/); assert.equal(flameColor('cu').flame, '#4fae65');
});
test('配合物、卤代烃与蛋白质性质正确', () => {
  assert.match(complexTest('fescn').result, /红/); assert.match(complexTest('silverammonia').result, /溶解/);
  assert.match(bromoethane('hydrolysis').result, /乙醇/); assert.match(bromoethane('elimination').result, /褪色/); assert.match(bromoethane('agno3').result, /淡黄色/);
  assert.equal(proteinTest('salt').reversible, true); assert.equal(proteinTest('heat').reversible, false); assert.equal(proteinTest('nitric').reversible, false);
});