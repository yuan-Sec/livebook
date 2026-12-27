import test from 'node:test';
import assert from 'node:assert/strict';
import { density, identifyMetal, readingAfterSample, readingChoices } from '../src/lessons/kit/densityIdentify.js';

test('密度等于质量除以体积，并拒绝非正数', () => {
  assert.equal(density(63, 6), 10.5);
  assert.ok(Math.abs(density(52.8, 6) - 8.8) < 1e-12);
  assert.throws(() => density(0, 6), RangeError);
  assert.throws(() => density(63, 0), RangeError);
});

test('典型金属按密度范围判断，纯银只给可能结论', () => {
  assert.equal(identifyMetal(10.5).key, 'silver');
  assert.match(identifyMetal(10.5).certain, /可能/);
  assert.equal(identifyMetal(8.8).key, 'copper');
  assert.equal(identifyMetal(2.7).key, 'aluminum');
  assert.equal(identifyMetal(5.2).key, 'unknown');
});

test('排水法末读数由实际质量和密度计算，选项包含正确值', () => {
  const sample = { mass: 63, rho: 10.5 };
  assert.equal(readingAfterSample(40, sample.mass, sample.rho), 46);
  const choices = readingChoices(40, sample);
  assert.equal(choices.length, 3);
  assert.ok(choices.some((value) => Math.abs(value - 46) < 1e-9));
});