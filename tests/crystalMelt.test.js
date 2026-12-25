import test from 'node:test';
import assert from 'node:assert/strict';
import { makeSample, stepThermal, SUBSTANCES } from '../src/lessons/kit/crystalMelt.js';

const near = (a, b, eps) => assert.ok(Math.abs(a - b) < eps, `${a} != ${b} (eps=${eps})`);

test('晶体（海波）升温到 48 ℃ 后出现长时间恒温熔化平台，期间固液共存比例上升，熔完再升温', () => {
  let s = makeSample(0);
  const hist = [];
  for (let i = 0; i < 6000; i++) { s = stepThermal(s, 1, 0.05); hist.push(s); }
  const plat = hist.filter((x) => x.meltFrac > 0.02 && x.meltFrac < 0.98);
  assert.ok(plat.length * 0.05 > 10, `平台持续不足 10 秒: ${(plat.length * 0.05).toFixed(1)} s`);
  for (const x of plat) near(x.tempC, 48, 1e-9);
  assert.ok(s.meltFrac === 1 && s.tempC > 85);
  assert.ok(s.waterT <= 100.0001);
});

test('两种晶体熔点不同：海波在 48 ℃ 平台，萘在约 80 ℃ 才进入平台', () => {
  let n = makeSample(1);
  for (let i = 0; i < 6000; i++) {
    n = stepThermal(n, 1, 0.1);
    if (n.meltFrac > 0.05) break;
  }
  near(n.tempC, 80, 1e-6);
  assert.ok(n.meltFrac > 0 && n.meltFrac < 1);
});

test('非晶体（松香、沥青）连续升温软化，没有任何超过 8 秒的恒温段', () => {
  for (const idx of [2, 3]) {
    let s = makeSample(idx);
    const temps = [];
    const midRise = [];
    for (let i = 0; i < 6000; i++) {
      const prevT = s.tempC;
      s = stepThermal(s, 1, 0.05);
      if (s.tempC > 40 && s.tempC < 90) midRise.push(s.tempC - prevT);
    }
    assert.ok(midRise.length > 200 && midRise.every((d) => d > 0.0005), '非晶体升温段出现了恒温平台');
    assert.ok(s.fluid > 0.98 && s.meltFrac === 0);
  }
});

test('晶体熔化成液体后若水浴冷却，会在同一熔点放热凝固回到固态（焓法自洽可逆）', () => {
  let s = makeSample(0);
  for (let i = 0; i < 5000; i++) s = stepThermal(s, 1, 0.05);   // 熔完
  assert.equal(s.meltFrac, 1);
  for (let i = 0; i < 20000; i++) s = stepThermal(s, 0, 0.05);  // 关火冷却
  assert.ok(s.meltFrac < 0.05);
  assert.ok(s.tempC < SUBSTANCES[0].meltC);
});
