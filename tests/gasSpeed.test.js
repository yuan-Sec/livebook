import test from 'node:test';
import assert from 'node:assert/strict';
import {
  O2_MOLAR,
  SPEED_BINS,
  TEMPS,
  binPercents,
  fractionAbove,
  fractionAboveSample,
  maxwellPdf,
  meanSpeed,
  mostProbableSpeed,
  rmsSpeed,
  sampleVelocities,
  speedsOf,
  theoryBinPercents,
  theoryPeakBin,
} from '../src/lessons/kit/gasSpeed.js';

function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const TEXTBOOK = {
  273.15: [1.4, 8.1, 17.0, 21.4, 20.4, 15.1, 9.2, 4.5, 2.0, 0.9],      // 课本表：0 ℃
  373.15: [0.7, 5.4, 11.9, 17.4, 18.6, 16.7, 12.9, 7.9, 4.6, 3.9],      // 课本表：100 ℃
};

test('麦克斯韦速率分布归一化，0 ℃、100 ℃ 的氧气平均速率与方均根速率符合课本量级', () => {
  for (const T of TEMPS) {
    let s = 0;
    for (let v = 0.5; v < 4000; v += 1) s += maxwellPdf(v, T);
    assert.ok(Math.abs(s - 1) < 1e-3, `∫f=${s}`);
  }
  assert.ok(Math.abs(meanSpeed(273.15) - 425.1) < 0.5);
  assert.ok(Math.abs(meanSpeed(373.15) - 496.9) < 0.5);
  assert.ok(Math.abs(rmsSpeed(273.15) - 461.4) < 0.5);
  assert.ok(Math.abs(mostProbableSpeed(273.15) - 376.8) < 0.5);
  assert.ok(rmsSpeed(373.15) > rmsSpeed(273.15));
  // 0 ℃ 时平均速率约为最概然速率的 2/√π 倍
  assert.ok(Math.abs(meanSpeed(273.15) / mostProbableSpeed(273.15) - 2 / Math.sqrt(Math.PI)) < 1e-9);
});

test('按 100 m/s 分档的理论占比与课本表格一致，峰值区间随温度右移', () => {
  for (const T of TEMPS) {
    const got = theoryBinPercents(T);
    assert.equal(got.length, 10);
    assert.ok(Math.abs(got.reduce((a, b) => a + b, 0) - 100) < 0.2);
    got.forEach((x, i) => assert.ok(Math.abs(x - TEXTBOOK[T][i]) < 0.6, `T=${T} bin${i}: ${x} vs ${TEXTBOOK[T][i]}`));
  }
  assert.equal(theoryPeakBin(273.15), 3);      // 300~400 m/s
  assert.equal(theoryPeakBin(373.15), 4);      // 400~500 m/s
  // “中间多、两头少”：两端档占比都低于峰值档
  const p = theoryBinPercents(273.15);
  assert.ok(p[3] > p[0] && p[3] > p[9]);
});

test('温度升高，平均速率和高速分子占比都增大', () => {
  assert.ok(meanSpeed(373.15) > meanSpeed(273.15) + 60);
  assert.ok(fractionAbove(500, 373.15) > fractionAbove(500, 273.15) + 10);
  assert.ok(Math.abs(fractionAbove(500, 273.15) - 31.8) < 0.5);
  assert.ok(Math.abs(fractionAbove(500, 373.15) - 46.1) < 0.5);
});

test('随机抽取的分子速率分布逼近麦克斯韦分布（固定种子可复现）', () => {
  const rand = seeded(20261225);
  for (const T of TEMPS) {
    const vel = sampleVelocities(20000, T, rand);
    const sp = speedsOf(vel);
    const mean = sp.reduce((a, b) => a + b, 0) / sp.length;
    assert.ok(Math.abs(mean - meanSpeed(T)) < meanSpeed(T) * 0.02, `mean=${mean}`);
    const got = binPercents(sp);
    const want = theoryBinPercents(T);
    got.forEach((x, i) => assert.ok(Math.abs(x - want[i]) < 1.6, `T=${T} bin${i}: ${x} vs ${want[i]}`));
    assert.ok(Math.abs(fractionAboveSample(sp, 500) - fractionAbove(500, T)) < 2);
  }
  // 同一组随机数结果一致
  const a = sampleVelocities(10, 273.15, seeded(5));
  const b = sampleVelocities(10, 273.15, seeded(5));
  assert.deepEqual([...a], [...b]);
});

test('分档边界：恰好 900 m/s 及以上的都落进最后一档', () => {
  const p = binPercents([50, 150, 950, 1200, 3000]);
  assert.equal(p.length, SPEED_BINS.length - 1);
  assert.equal(p[0], 20);
  assert.equal(p[1], 20);
  assert.equal(p[9], 60);
  assert.equal(O2_MOLAR, 0.032);
});
