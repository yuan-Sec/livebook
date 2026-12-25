import test from 'node:test';
import assert from 'node:assert/strict';
import {
  HALF_LIFE_DAYS,
  HALF_MARKS,
  MAX_DAYS,
  SAMPLE_COLS,
  SAMPLE_N,
  SAMPLE_ROWS,
  drawDecayTimes,
  fractionAt,
  halfLifeTable,
  remainingAt,
  samplePositions,
} from '../src/lessons/kit/halfLife.js';

// 可重复的伪随机数（mulberry32），只用于测试
function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

test('氡222 的半衰期是 3.8 d，四个半衰期整点的剩余比例是 1/2、1/4、1/8、1/16', () => {
  assert.equal(HALF_LIFE_DAYS, 3.8);
  assert.deepEqual(HALF_MARKS, [3.8, 7.6, 11.4, 15.2]);
  assert.equal(MAX_DAYS, 15.2);
  const table = halfLifeTable();
  [0.5, 0.25, 0.125, 0.0625].forEach((f, i) => assert.ok(Math.abs(table[i].fraction - f) < 1e-12));
  assert.ok(Math.abs(fractionAt(0) - 1) < 1e-12);
});

test('单个核的衰变时刻随机，但大量核的剩余比例按 2^(-t/T) 衰减', () => {
  const rand = seeded(20261225);
  const times = drawDecayTimes(6000, HALF_LIFE_DAYS, rand);
  for (const t of [HALF_LIFE_DAYS, 2 * HALF_LIFE_DAYS, 3 * HALF_LIFE_DAYS, 4 * HALF_LIFE_DAYS]) {
    const f = remainingAt(times, t) / times.length;
    assert.ok(Math.abs(f - fractionAt(t)) < 0.025, `t=${t}: ${f}`);
  }
  // 剩余数随 t 单调不增
  let prev = times.length;
  for (const t of [0, 1, 2, 3.8, 7.6, 11.4, 15.2, 30]) {
    const n = remainingAt(times, t);
    assert.ok(n <= prev);
    prev = n;
  }
  // 平均衰变时刻 = T / ln2
  const mean = times.reduce((s, v) => s + v, 0) / times.length;
  assert.ok(Math.abs(mean - HALF_LIFE_DAYS / Math.LN2) < 0.12, `mean=${mean}`);
  // 每个核的衰变时刻都为正，且分布有长尾（有核活过 4 个半衰期）
  assert.ok(times.every((v) => v > 0));
  assert.ok(times.some((v) => v > MAX_DAYS));
});

test('同一组随机数重复调用给出同样的衰变时刻，重来完全可复现', () => {
  const a = drawDecayTimes(SAMPLE_N, HALF_LIFE_DAYS, seeded(7));
  const b = drawDecayTimes(SAMPLE_N, HALF_LIFE_DAYS, seeded(7));
  assert.deepEqual([...a], [...b]);
  assert.equal(a.length, SAMPLE_N);
  // 不同种子给出不同的一组
  const c = drawDecayTimes(SAMPLE_N, HALF_LIFE_DAYS, seeded(8));
  assert.notDeepEqual([...a], [...c]);
});

test('240 个核的样品在 3.8 d 前后剩余数发生明显变化，且 t=0 时全部未衰变', () => {
  const times = drawDecayTimes(SAMPLE_N, HALF_LIFE_DAYS, seeded(11));
  assert.equal(remainingAt(times, 0), SAMPLE_N);
  const atT = remainingAt(times, HALF_LIFE_DAYS);
  assert.ok(atT > 70 && atT < 170, `atT=${atT}`);
  assert.ok(remainingAt(times, MAX_DAYS) < atT);
});

test('样品盘坐标 20×12 共 240 个，关于原点对称且不越出盘面', () => {
  const pos = samplePositions();
  assert.equal(pos.length, SAMPLE_COLS * SAMPLE_ROWS);
  assert.equal(pos.length, SAMPLE_N);
  const xs = pos.map((p) => p[0]), zs = pos.map((p) => p[1]);
  assert.ok(Math.abs(Math.max(...xs) + Math.min(...xs)) < 1e-12);
  assert.ok(Math.abs(Math.max(...zs) + Math.min(...zs)) < 1e-12);
  assert.ok(Math.max(...xs) < 0.16 && Math.max(...zs) < 0.10);
  assert.equal(new Set(pos.map((p) => p.join(','))).size, pos.length);
});
