import test from 'node:test';
import assert from 'node:assert/strict';
import { bondType, hybridInfo, hydrogenBond, silicaStep, molecularCrystal } from '../src/lessons/kit/chemModels7.js';

test('σ键与π键的重叠方式、对称性和烃中键数正确', () => {
  assert.equal(bondType('ss').bond, 'σ键');
  assert.equal(bondType('ss').symmetry, '轴对称');
  assert.equal(bondType('ppi').bond, 'π键');
  assert.equal(bondType('ppi').symmetry, '镜面对称');
  assert.match(bondType('ethane').note, /7个σ键、0个π键/);
  assert.match(bondType('ethene').note, /5个σ键、1个π键/);
  assert.match(bondType('ethyne').note, /3个σ键、2个π键/);
  assert.throws(() => bondType('unknown'), RangeError);
});

test('sp、sp²、sp³杂化轨道数与空间构型正确', () => {
  assert.equal(hybridInfo('sp').count, 2);
  assert.equal(hybridInfo('sp').angle, '180°');
  assert.equal(hybridInfo('sp2').geometry, '平面三角形');
  assert.equal(hybridInfo('sp2').angle, '120°');
  assert.equal(hybridInfo('sp3').count, 4);
  assert.equal(hybridInfo('sp3').angle, '109°28′');
  assert.match(hybridInfo('sp3').note, /孤电子对/);
  assert.throws(() => hybridInfo('sp4'), RangeError);
});

test('氢键方向、实例和冰中紧邻数正确', () => {
  assert.equal(hydrogenBond('water').motif, 'O—H…O');
  assert.match(hydrogenBond('water').neighbors, /4个/);
  assert.equal(hydrogenBond('hf').motif, 'F—H…F');
  assert.equal(hydrogenBond('nh3').motif, 'N—H…N');
  assert.match(hydrogenBond('ethanol').note, /互溶/);
  assert.match(hydrogenBond('water').strength, /不属于化学键/);
  assert.throws(() => hydrogenBond('unknown'), RangeError);
});

test('SiO₂中Si与O成键数和1:2组成正确', () => {
  assert.match(silicaStep('tetra').note, /4个O/);
  assert.equal(silicaStep('bridge').ratio, 'Si:O=1:2');
  assert.match(silicaStep('network').note, /三维共价网络/);
  assert.match(silicaStep('property').note, /1710℃/);
  assert.throws(() => silicaStep('unknown'), RangeError);
});

test('冰与干冰的紧邻分子数和分子间作用力可区分', () => {
  assert.equal(molecularCrystal('ice').nearest, 4);
  assert.match(molecularCrystal('ice').force, /氢键/);
  assert.equal(molecularCrystal('dryice').nearest, 12);
  assert.equal(molecularCrystal('dryice').force, '范德华力');
  assert.throws(() => molecularCrystal('unknown'), RangeError);
});