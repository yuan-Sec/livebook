// 选必三 1.3 分子运动速率分布规律：氧气分子在 0 ℃ 和 100 ℃ 下的速率分布（麦克斯韦速率分布）。
// 课本表 1.3-1 的百分比就是这套分布按 100 m/s 分档的积分；模型用来核对表格与图 1.3-2。
export const O2_MOLAR = 0.032;              // 氧气摩尔质量 kg/mol
export const R_GAS = 8.314462618;
export const SPEED_BINS = [0, 100, 200, 300, 400, 500, 600, 700, 800, 900, 1000];   // 最后一档是 900 以上
export const TEMPS = [273.15, 373.15];      // 0 ℃、100 ℃（K）

/** 麦克斯韦速率分布 f(v)（单位：s/m），∫f dv = 1。 */
export function maxwellPdf(v, T, M = O2_MOLAR) {
  if (v < 0) return 0;
  const a = M / (2 * R_GAS * T);
  return 4 * Math.PI * Math.pow(a / Math.PI, 1.5) * v * v * Math.exp(-a * v * v);
}

/** 三个方向的速率分量：方差 σ² = RT/M（即 kT/m）。 */
export function sampleVelocities(n, T, rand = Math.random, M = O2_MOLAR) {
  const sigma = Math.sqrt(R_GAS * T / M), out = new Float32Array(n * 3);
  const gauss = () => {           // Box–Muller：标准正态
    const u1 = Math.max(1e-12, rand()), u2 = rand();
    return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  };
  for (let i = 0; i < n; i++) {
    out[3 * i] = sigma * gauss();
    out[3 * i + 1] = sigma * gauss();
    out[3 * i + 2] = sigma * gauss();
  }
  return out;
}

export function speedsOf(vel) {
  const n = vel.length / 3, out = new Float32Array(n);
  for (let i = 0; i < n; i++) out[i] = Math.hypot(vel[3 * i], vel[3 * i + 1], vel[3 * i + 2]);
  return out;
}

/** 按课本的 10 档统计各档占比（%）。 */
export function binPercents(speeds, bins = SPEED_BINS) {
  const counts = new Array(bins.length - 1).fill(0);
  for (let i = 0; i < speeds.length; i++) {
    const v = speeds[i];
    let k = Math.floor(v / 100);
    if (k >= counts.length) k = counts.length - 1;
    if (k < 0) k = 0;
    counts[k]++;
  }
  return counts.map((c) => (c / speeds.length) * 100);
}

/** 理论分档占比（%）：对 f(v) 在每档内按 1 m/s 数值积分。 */
export function theoryBinPercents(T, bins = SPEED_BINS, M = O2_MOLAR) {
  const out = [];
  for (let i = 0; i < bins.length - 1; i++) {
    const lo = bins[i], hi = i === bins.length - 2 ? 4000 : bins[i + 1];      // 最后一档 900 以上积到 4000 m/s
    let s = 0;
    for (let v = lo + 0.5; v < hi; v += 1) s += maxwellPdf(v, T, M);
    out.push(s * 100);
  }
  return out;
}

export function theoryPeakBin(T, bins = SPEED_BINS) {
  const p = theoryBinPercents(T, bins);
  return p.indexOf(Math.max(...p));
}

export function meanSpeed(T, M = O2_MOLAR) { return Math.sqrt(8 * R_GAS * T / (Math.PI * M)); }
export function rmsSpeed(T, M = O2_MOLAR) { return Math.sqrt(3 * R_GAS * T / M); }
export function mostProbableSpeed(T, M = O2_MOLAR) { return Math.sqrt(2 * R_GAS * T / M); }

/** 速率大于 v0 的理论占比（%）。 */
export function fractionAbove(v0, T, M = O2_MOLAR) {
  let s = 0;
  for (let v = v0 + 0.5; v < 4000; v += 1) s += maxwellPdf(v, T, M);
  return s * 100;
}

export function fractionAboveSample(speeds, v0) {
  let n = 0;
  for (let i = 0; i < speeds.length; i++) if (speeds[i] > v0) n++;
  return (n / speeds.length) * 100;
}
