import test from 'node:test';
import assert from 'node:assert/strict';
import { makeChainState, stepChain, setRodDepth, chainRegime, coreBoundary, ENERGY_PER_FISSION_MEV } from '../src/lessons/kit/fission.js';

const runFor = (s, sec) => { for (let i = 0; i < Math.round(sec / 0.05); i++) stepChain(s, 0.05); return s; };

test('控制棒全插入（rodDepth=1）：镉吸收大量中子，反应堆处于次临界，功率远低于拔出状态', () => {
  let s = makeChainState({ seed: 42, gridRadius: 4, rodDepth: 1 });
  runFor(s, 20);
  assert.equal(chainRegime(s).regime, 'subcritical');
  assert.ok(s.absorbedRod > 150, `镉棒吸收数应很大，实测 ${s.absorbedRod}`);
  assert.ok(s.neutrons.length < 50 && s.power < 25, `全插控制棒后仍不应强链式反应：N=${s.neutrons.length}, P=${s.power}`);
});

test('控制棒全拔出（rodDepth=0）：链式反应超临界加速，中子数与功率远高于全插状态，且绝大多数裂变由慢中子引发', () => {
  let full = makeChainState({ seed: 42, gridRadius: 4, rodDepth: 1 });
  let out = makeChainState({ seed: 42, gridRadius: 4, rodDepth: 0 });
  runFor(full, 15); runFor(out, 15);
  assert.equal(chainRegime(out).regime, 'supercritical');
  assert.ok(out.fissions > full.fissions * 5, `拔出控制棒裂变次数应远大于全插：${out.fissions} vs ${full.fissions}`);
  assert.ok(out.slowFissions > out.fastFissions * 4, '慢中子应占裂变绝对多数（热中子反应堆）');
  assert.ok(Math.abs(out.energyJ - out.fissions * ENERGY_PER_FISSION_MEV * 1.602176634e-13) < 1e-10 * out.energyJ);
});

test('中间插入深度存在临界自持区（控制棒深度连续调节有效）', () => {
  let s = makeChainState({ seed: 42, gridRadius: 4, rodDepth: 0.58 });
  runFor(s, 20);
  const reg = chainRegime(s);
  assert.equal(reg.regime, 'critical', `期望临界自持，实测 ${reg.label} (N=${s.neutrons.length})`);
  assert.ok(s.neutrons.length > 20 && s.neutrons.length < 250);
});

test('临界体积：同样无外部中子源、初始放 4 颗中子，小堆芯（5×5）链式反应熄灭，大堆芯（9×9）自持增长', () => {
  let small = makeChainState({ seed: 7, gridRadius: 2, rodDepth: 0 });
  small.sourceOn = false; small.neutrons = [];
  for (let i = 0; i < 4; i++) small.neutrons.push({ id: 100 + i, x: 0.2 * i, z: -0.3, vx: 5.2, vz: 0, fast: true, age: 0, cool: 0 });

  let big = makeChainState({ seed: 7, gridRadius: 4, rodDepth: 0 });
  big.sourceOn = false; big.neutrons = [];
  for (let i = 0; i < 4; i++) big.neutrons.push({ id: 100 + i, x: 0.2 * i, z: -0.3, vx: 5.2, vz: 0, fast: true, age: 0, cool: 0 });

  runFor(small, 20); runFor(big, 15);
  assert.ok(coreBoundary(small) < coreBoundary(big));
  assert.equal(small.neutrons.length, 0, `小堆芯链式反应应熄灭，剩 ${small.neutrons.length} 个中子`);
  assert.ok(small.escaped / (small.fissions + 1) > big.escaped / (big.fissions + 1), '小堆芯逃逸占比应更高');
  assert.ok(big.neutrons.length > 200 && big.fissions > 300, `大堆芯应发生链式反应：N=${big.neutrons.length}`);
});

test('慢化剂作用：关掉慢化剂后快中子来不及减速就泄漏，链式反应无法自持', () => {
  let s = makeChainState({ seed: 42, gridRadius: 4, rodDepth: 0, moderatorOn: false });
  s.sourceOn = false; s.neutrons = [];
  for (let i = 0; i < 10; i++) s.neutrons.push({ id: 50 + i, x: 0, z: 0, vx: 5.2 * Math.cos(i), vz: 5.2 * Math.sin(i), fast: true, age: 0, cool: 0 });
  runFor(s, 10);
  assert.equal(s.slowFissions, 0);
  assert.ok(s.neutrons.length < 10 && s.fissions < 30, `无慢化剂不应发生强链式反应：N=${s.neutrons.length}, fiss=${s.fissions}`);
});

test('相同随机种子结果完全可复现；setRodDepth 夹在 [0,1] 并即时影响后续演化', () => {
  const a = runFor(makeChainState({ seed: 99, rodDepth: 0.5 }), 5);
  const b = runFor(makeChainState({ seed: 99, rodDepth: 0.5 }), 5);
  assert.equal(a.fissions, b.fissions);
  assert.equal(a.neutrons.length, b.neutrons.length);
  setRodDepth(a, 5); assert.equal(a.rodDepth, 1);
  setRodDepth(a, -2); assert.equal(a.rodDepth, 0);
});
