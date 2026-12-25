import test from 'node:test';
import assert from 'node:assert/strict';
import {
  G, C_WATER, mechanicalWork, electricWork, waterTempRise,
  adiabaticDeltaU, gasAdiabaticTemp, gasAdiabaticWork,
} from '../src/lessons/kit/joule.js';

const near = (a, b, tol = 1e-6) => Math.abs(a - b) <= tol;

test('重物下落做功 W = mgh，与路径无关', () => {
  assert.ok(near(mechanicalWork(10, 2), 10 * G * 2));
  assert.ok(near(mechanicalWork(5, 4), mechanicalWork(10, 2))); // 同样 196 J
  assert.ok(near(mechanicalWork(1, 1), 9.8));
});

test('焦耳实验：搅拌做功与电功相等时水升温相同（与做功方式无关）', () => {
  const W1 = mechanicalWork(10, 5);   // 490 J
  const W2 = electricWork(10, 2, 24.5); // 490 J
  assert.ok(near(W1, W2));
  const M = 0.2; // 0.2 kg 水
  assert.ok(near(waterTempRise(W1, M), waterTempRise(W2, M)));
  assert.ok(near(waterTempRise(W1, M), W1 / (C_WATER * M)));
  assert.ok(waterTempRise(490, 0.2) > 0.5); // 约 0.585 ℃
});

test('绝热过程 Q=0：ΔU = W，外界做功内能增、系统对外做功内能减', () => {
  assert.ok(near(adiabaticDeltaU(300, 0), 300));
  assert.ok(near(adiabaticDeltaU(-300, 0), -300));
  assert.ok(near(adiabaticDeltaU(300, 100), 400));
});

test('理想气体绝热压缩：体积减小温度升高，外界做功为正', () => {
  const T2 = gasAdiabaticTemp(300, 1, 0.5, 1.4);
  assert.ok(T2 > 300 && T2 < 500, `绝热压缩温度应升高到约 396 K，实得 ${T2}`);
  assert.ok(gasAdiabaticTemp(300, 1, 2, 1.4) < 300); // 膨胀降温
  const W = gasAdiabaticWork(1, 300, T2);
  assert.ok(W > 0);
  assert.ok(near(gasAdiabaticWork(1, 300, 300), 0));
});
