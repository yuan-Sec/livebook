import test from 'node:test';
import assert from 'node:assert/strict';
import { aluminumReaction, thermalReaction, hydrolysisSalt, ironHydrolysis, sacrificialProtection } from '../src/lessons/kit/chemModels8.js';

test('铝与酸、碱反应及氧化膜的影响正确', () => {
  assert.equal(aluminumReaction('acid').gas, 'H₂');
  assert.equal(aluminumReaction('acid').immediate, false);
  assert.equal(aluminumReaction('roughBase').immediate, true);
  assert.equal(aluminumReaction('rawBase').immediate, false);
  assert.match(aluminumReaction('rawBase').note, /Al₂O₃/);
  assert.throws(() => aluminumReaction('unknown'), RangeError);
});

test('氢氧化钡与氯化铵反应为吸热反应', () => {
  assert.equal(thermalReaction('barium').direction, '吸热');
  assert.equal(thermalReaction('barium').temp, '降低');
  assert.match(thermalReaction('barium').phenomenon, /结冰/);
  assert.equal(thermalReaction('exo').direction, '放热');
  assert.throws(() => thermalReaction('unknown'), RangeError);
});

test('六种盐溶液的盐类型与酸碱性正确', () => {
  assert.equal(hydrolysisSalt('NaCl').acidity, '中性');
  assert.equal(hydrolysisSalt('Na2CO3').acidity, '碱性');
  assert.equal(hydrolysisSalt('NH4Cl').acidity, '酸性');
  assert.equal(hydrolysisSalt('KNO3').acidity, '中性');
  assert.equal(hydrolysisSalt('CH3COONa').acidity, '碱性');
  assert.equal(hydrolysisSalt('(NH4)2SO4').acidity, '酸性');
  assert.equal(hydrolysisSalt('Na2CO3').type, '强碱弱酸盐');
  assert.throws(() => hydrolysisSalt('unknown'), RangeError);
});

test('温度、稀释和加酸对Fe³⁺水解平衡的影响正确', () => {
  assert.equal(ironHydrolysis('heat').hydrolysis, '增强');
  assert.equal(ironHydrolysis('heat').ph, '减小');
  assert.equal(ironHydrolysis('dilute').hydrolysis, '增强');
  assert.equal(ironHydrolysis('dilute').ph, '增大');
  assert.equal(ironHydrolysis('acid').hydrolysis, '减弱');
  assert.equal(ironHydrolysis('acid').ph, '减小');
  assert.ok(ironHydrolysis('heat').equation.includes('Fe³⁺+3H₂O'));
  assert.throws(() => ironHydrolysis('unknown'), RangeError);
});

test('Fe-Zn保护铁而Fe-Cu中Fe被腐蚀', () => {
  const fezn = sacrificialProtection('fezn');
  assert.equal(fezn.protectedMetal, 'Fe');
  assert.equal(fezn.corroding, 'Zn');
  assert.equal(fezn.blueTest, false);
  const fecu = sacrificialProtection('fecu');
  assert.equal(fecu.protectedMetal, null);
  assert.equal(fecu.corroding, 'Fe');
  assert.equal(fecu.blueTest, true);
  assert.match(fecu.note, /K₃\[Fe\(CN\)₆\]/);
  assert.throws(() => sacrificialProtection('unknown'), RangeError);
});