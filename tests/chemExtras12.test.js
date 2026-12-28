import test from 'node:test';
import assert from 'node:assert/strict';
import { basicOps, waterPurify, extinguisher, acidConduct, glucoseTest, starchTest, proteinTest } from '../src/lessons/kit/chemModels12.js';

test('实验基本操作四项要点齐全', () => {
  assert.match(basicOps('solid').rule, /横放/);
  assert.match(basicOps('liquid').rule, /凹液面/);
  assert.match(basicOps('heat').rule, /1\/3/);
  assert.match(basicOps('wash').note, /既不聚成水滴/);
  assert.throws(() => basicOps('unknown'), RangeError);
});

test('净水步骤与净化程度可区分', () => {
  assert.match(waterPurify('alum').phenomenon, /沉降/);
  assert.match(waterPurify('filter').note, /一贴、二低、三靠/);
  assert.match(waterPurify('charcoal').note, /吸附/);
  assert.match(waterPurify('distill').stillNotPure, /净化程度较高/);
  assert.match(waterPurify('filter').stillNotPure, /混合物/);
  assert.throws(() => waterPurify('unknown'), RangeError);
});

test('简易灭火器反应与灭火原理正确', () => {
  assert.match(extinguisher('cover').principle, /隔绝氧气/);
  assert.match(extinguisher('reaction').principle, /CO₂/);
  assert.match(extinguisher('principles').principle, /着火点以下/);
  assert.throws(() => extinguisher('unknown'), RangeError);
});

test('酸溶液导电而蒸馏水几乎不导电', () => {
  assert.equal(acidConduct('hcl').bulb, true);
  assert.equal(acidConduct('h2so4').bulb, true);
  assert.equal(acidConduct('water').bulb, false);
  assert.throws(() => acidConduct('unknown'), RangeError);
});

test('葡萄糖、淀粉与蛋白质检验结果正确', () => {
  assert.match(glucoseTest('cuoh2').result, /砖红色/);
  assert.match(glucoseTest('silver').result, /银镜/);
  assert.match(starchTest('iodine').result, /变蓝/);
  assert.match(starchTest('hydrolyze').note, /中和硫酸/);
  assert.match(proteinTest('lead').result, /白色沉淀/);
  assert.match(proteinTest('nitric').result, /黄色/);
  assert.match(proteinTest('burn').result, /烧焦羽毛/);
  assert.throws(() => glucoseTest('unknown'), RangeError);
  assert.throws(() => starchTest('unknown'), RangeError);
  assert.throws(() => proteinTest('unknown'), RangeError);
});