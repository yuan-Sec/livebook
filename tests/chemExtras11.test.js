import test from 'node:test';
import assert from 'node:assert/strict';
import { bondParams, metalBond, unitCell, graphite } from '../src/lessons/kit/chemModels11.js';

test('键参数规律与教材数据正确', () => {
  assert.match(bondParams('energy').data, /347\.7/);
  assert.match(bondParams('length').rule, /键长越短/);
  assert.match(bondParams('angle').data, /109°28′/);
  assert.throws(() => bondParams('unknown'), RangeError);
});

test('电子气理论解释金属延展性与导电性', () => {
  assert.match(metalBond('sea').text, /电子气/);
  assert.match(metalBond('ductility').text, /相对滑动/);
  assert.match(metalBond('conduct').text, /定向移动/);
  assert.throws(() => metalBond('unknown'), RangeError);
});

test('晶胞均摊规则及Cu/NaCl/金刚石计数正确', () => {
  assert.equal(unitCell('corner').share, '1/8');
  assert.equal(unitCell('edge').share, '1/4');
  assert.equal(unitCell('face').share, '1/2');
  assert.equal(unitCell('body').share, '1');
  assert.match(unitCell('copper').formula, /8×1\/8\+6×1\/2=4/);
  assert.match(unitCell('nacl').share, /4个Na/);
  assert.match(unitCell('diamond').share, /8个C/);
  assert.throws(() => unitCell('unknown'), RangeError);
});

test('石墨层内sp2、层间范德华力与混合型晶体正确', () => {
  assert.match(graphite('layer').text, /sp²/);
  assert.match(graphite('between').text, /范德华力/);
  assert.match(graphite('electron').note, /导电/);
  assert.match(graphite('mixed').text, /混合型晶体/);
  assert.throws(() => graphite('unknown'), RangeError);
});