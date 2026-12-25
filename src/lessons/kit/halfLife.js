// 选必三 5.2 放射性元素的衰变（氡222，半衰期 3.8 d）：单个核的衰变时刻是随机的，
// 大量核剩下多少只由 t/T 决定：N/N0 = 2^(-t/T)。模型只描述统计规律，不描述某个核“为什么这时衰变”。
export const HALF_LIFE_DAYS = 3.8;
export const MAX_DAYS = 15.2;          // 4 个半衰期
export const SAMPLE_N = 240;           // 20 × 12
export const SAMPLE_COLS = 20;
export const SAMPLE_ROWS = 12;
export const HALF_MARKS = [1, 2, 3, 4].map((k) => +(HALF_LIFE_DAYS * k).toFixed(1));          // 3.8 / 7.6 / 11.4 / 15.2

/** 240 个核各自的衰变时刻（天）。指数分布：P(T > t) = 2^(-t/T½)。rand 可注入，测试用。 */
export function drawDecayTimes(n = SAMPLE_N, halfLife = HALF_LIFE_DAYS, rand = Math.random) {
  const out = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const u = 1 - rand();               // (0, 1]，避免 log(0)
    out[i] = (-halfLife / Math.LN2) * Math.log(u);
  }
  return out;
}

/** t 时刻还没有衰变的核数。 */
export function remainingAt(times, t) {
  let n = 0;
  for (let i = 0; i < times.length; i++) if (times[i] > t) n++;
  return n;
}

/** 大量核的剩余比例（理论值）。 */
export function fractionAt(t, halfLife = HALF_LIFE_DAYS) {
  return Math.pow(0.5, t / halfLife);
}

/** 样品盘里 240 个核的平面坐标（x, z），按 20 列 12 行排开。 */
export function samplePositions(cols = SAMPLE_COLS, rows = SAMPLE_ROWS, dx = 0.016, dz = 0.017) {
  const out = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    out.push([(c - (cols - 1) / 2) * dx, (r - (rows - 1) / 2) * dz]);
  }
  return out;
}

/** 四个半衰期整点的剩余比例（供对照）。 */
export function halfLifeTable(halfLife = HALF_LIFE_DAYS) {
  return HALF_MARKS.map((t) => ({ t, fraction: fractionAt(t, halfLife) }));
}
