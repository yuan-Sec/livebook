import test from 'node:test';
import assert from 'node:assert/strict';
import { orbitalInfo, crystalInfo, copperAmmonia, alkyneTest, phenolTest } from '../src/lessons/kit/chemModels2.js';

test('原子轨道形状由角量子数决定，晶体模型配位数正确', () => {
  assert.equal(orbitalInfo('s').l, 0); assert.equal(orbitalInfo('p').orientation, 'px、py、pz互相垂直'); assert.equal(orbitalInfo('d').l, 2);
  assert.equal(crystalInfo('nacl').coordination, '6:6'); assert.equal(crystalInfo('cscl').coordination, '8:8'); assert.equal(crystalInfo('diamond').coordination, '4:4');
  assert.throws(() => orbitalInfo('f'), RangeError);
});

test('铜氨配离子颜色随步骤变化，乙炔和苯酚检验结果正确', () => {
  assert.equal(copperAmmonia('nh3').color, '#124b93'); assert.match(copperAmmonia('nh3').note, /过量/);
  assert.match(alkyneTest('br2').result, /褪色/); assert.match(alkyneTest('kmno4').result, /褪色/);
  assert.match(phenolTest('br2').result, /白色沉淀/); assert.match(phenolTest('fecl3').result, /紫色/); assert.match(phenolTest('naoh').result, /澄清/);
});