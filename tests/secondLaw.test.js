import test from 'node:test';
import assert from 'node:assert/strict';
import {
  K_B, heatEngine, carnotEfficiency, refrigerator, totalMicrostates,
  binomial, macrostate, returnProb, entropy, distribution, spontaneousHeatFlow,
} from '../src/lessons/kit/secondLaw.js';

const near = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol;

test('热机能流守恒 Qh = W + Qc，效率 η = W/Qh < 1', () => {
  const e = heatEngine(1000, 600);
  assert.ok(near(e.W, 400));
  assert.ok(near(e.eta, 0.4));
  assert.ok(e.eta < 1);
  // 不可能从单一热库吸热全变成功：Qc=0 时卡诺效率也要求 Tc=0
  assert.ok(near(heatEngine(1000, 0).eta, 1));
});

test('卡诺效率上限 η_C = 1 − Tc/Th，高温越高、低温越低效率越大', () => {
  assert.ok(near(carnotEfficiency(500, 300), 0.4));
  assert.ok(carnotEfficiency(600, 300) > carnotEfficiency(500, 300));
  assert.ok(carnotEfficiency(500, 200) > carnotEfficiency(500, 300));
  assert.ok(near(carnotEfficiency(300, 300), 0));
  assert.ok(carnotEfficiency(300, 400) === 0); // 非法输入
});

test('电冰箱必须外界做功：Qh = Qc + W > Qc，COP = Qc/W', () => {
  const f = refrigerator(200, 100);
  assert.ok(near(f.Qh, 300));
  assert.ok(near(f.cop, 2));
  assert.ok(f.Qh > f.Qc);
});

test('自由膨胀微观态：4 个分子共 16 种，概率归一，全回 A 为 1/16', () => {
  assert.equal(totalMicrostates(4), 16);
  assert.equal(binomial(4, 0), 1);
  assert.equal(binomial(4, 2), 6);
  assert.ok(near(returnProb(4), 1 / 16));
  const d = distribution(4);
  assert.equal(d.length, 5);
  assert.ok(near(d.reduce((s, x) => s + x.prob, 0), 1));
  assert.equal(d[2].k, 2);
  assert.equal(d[2].omega, 6); // 最概然：A、B 各 2 个
  assert.ok(d[2].prob > d[0].prob);
});

test('N 越大回复原状概率越小、熵越大（统计规律）', () => {
  assert.ok(returnProb(20) < returnProb(4));
  assert.ok(returnProb(40) < 1e-12);
  assert.ok(near(entropy(1), 0));
  assert.ok(near(entropy(16), K_B * Math.log(16)));
  assert.ok(entropy(binomial(20, 10)) > entropy(binomial(20, 0)));
});

test('克劳修斯方向性：热自发从高温到低温', () => {
  assert.equal(spontaneousHeatFlow(80, 20), 'hot-to-cold');
  assert.equal(spontaneousHeatFlow(20, 80), 'impossible');
  assert.equal(spontaneousHeatFlow(50, 50), 'equilibrium');
});
