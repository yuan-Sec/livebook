import test from 'node:test';
import assert from 'node:assert/strict';
import { ironCycle, sulfurState, electroplate, fuelCell, saltHydrolysis, functionalTest, sugarTest, FARADAY } from '../src/lessons/kit/chemExtras.js';

test('铁价态可氧化还原循环，硫价态逐级变化', () => {
  assert.equal(ironCycle('oxidize').to, 'Fe³⁺');
  assert.equal(ironCycle('reduce').to, 'Fe²⁺');
  assert.equal(ironCycle('acid').to, 'Fe²⁺');
  assert.equal(sulfurState('s0').valence, 0);
  assert.equal(sulfurState('s4').valence, 4);
  assert.equal(sulfurState('s6').valence, 6);
});

test('电镀质量按法拉第定律与电流和时间成正比', () => {
  const a = electroplate({ currentA: 1, seconds: 100 });
  const b = electroplate({ currentA: 2, seconds: 100 });
  assert.equal(a.charge, 100);
  assert.ok(Math.abs(b.mass - 2 * a.mass) < 1e-12);
  assert.ok(Math.abs(a.moles - 100 / (2 * FARADAY)) < 1e-12);
  assert.throws(() => electroplate({ currentA: 0, seconds: 10 }), RangeError);
});

test('燃料电池电子数与水生成量满足化学计量', () => {
  const r = fuelCell({ seconds: 100, currentA: 0.2, molesH2: 0.1 });
  assert.equal(r.electrons, 20);
  assert.ok(Math.abs(r.waterMoles - 20 / (4 * FARADAY)) < 1e-12);
  assert.ok(Math.abs(r.consumedH2 - 20 / (2 * FARADAY)) < 1e-12);
});

test('盐类水解 NH4Cl 呈酸性、CH3COONa 呈碱性，条件改变影响 pH', () => {
  const acid = saltHydrolysis('nh4cl', 'normal'), base = saltHydrolysis('ch3coona', 'normal');
  assert.ok(acid.ph < 7); assert.ok(base.ph > 7);
  assert.ok(saltHydrolysis('nh4cl', 'hot').ph < acid.ph);
  assert.throws(() => saltHydrolysis('nacl', 'normal'), RangeError);
});

test('官能团检验与糖类检验结果可区分', () => {
  assert.match(functionalTest('alkene').result, /褪/);
  assert.match(functionalTest('aldehyde').result, /砖红/);
  assert.match(functionalTest('phenol').result, /白色/);
  assert.match(functionalTest('carboxyl').result, /红/);
  assert.equal(sugarTest('glucose', 'cuoh2').positive, true);
  assert.equal(sugarTest('sucrose', 'cuoh2').positive, false);
  assert.equal(sugarTest('starch', 'iodine').positive, true);
  assert.equal(sugarTest('glucose', 'iodine').positive, false);
});