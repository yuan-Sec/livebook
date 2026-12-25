// 2.3 气体的等压变化（盖-吕萨克定律）纯模型：一定质量气体在压强 p 不变时 V ∝ T（热力学温度）。
export const T0 = 273.15;                 // 0 ℃ 对应的热力学温度（K），V = 0 的理论绝对零度摄氏值 = -T0
export const P_ATM = 101.3;               // 大气压（kPa）
export const REF_V0 = 40.0;               // 101.3 kPa 时 0 ℃ 体积 40.0 mL
export const WEIGHTS_KPA = [0, 20, 40];   // 额外砝码压强（kPa）

/** 热力学温度 K → 摄氏温度 ℃ */
export const toCelsius = (T) => T - T0;
/** 摄氏温度 ℃ → 热力学温度 K */
export const toKelvin = (tC) => tC + T0;

/** 在压强 pKPa 下，0 ℃ 时的体积 V0（mL）：同一批气体 p·V0 在等温下不变（玻意耳定律换算初始态） */
export function volumeAtZeroC(pKPa, refV0 = REF_V0, refPKPa = P_ATM) {
  return (refV0 * refPKPa) / pKPa;
}

/** 等压条件下体积 V(t) = V0 · (t + 273.15) / 273.15（mL）。低于绝对零度返回 0。 */
export function volumeAtC(tC, pKPa) {
  const T = toKelvin(tC);
  if (T <= 0) return 0;
  return volumeAtZeroC(pKPa) * (T / T0);
}

/** 热力学温度 T（K）下的体积（mL），便于与 V–T 过原点直线核对 */
export function volumeAtK(T, pKPa) {
  if (T <= 0) return 0;
  return volumeAtZeroC(pKPa) * (T / T0);
}

/** 水浴温度趋近目标温度：一阶热惯性，tau 秒时间常数，返回 dt 秒后的温度（℃） */
export function bathTempNext(currentC, targetC, dt, tau = 1.6) {
  if (tau <= 0 || dt <= 0) return currentC;
  return targetC + (currentC - targetC) * Math.exp(-dt / tau);
}

/**
 * 对记录的 [{t, V}]（t 单位 ℃，V 单位 mL）作最小二乘直线拟合。
 * 返回 { slope, intercept, zeroC, count }：zeroC 是直线延长到 V = 0 时的摄氏温度；点数不足或斜率非正返回 null。
 */
export function fitVTLine(points) {
  const n = points.length;
  if (n < 2) return null;
  const mt = points.reduce((s, p) => s + p.t, 0) / n;
  const mV = points.reduce((s, p) => s + p.V, 0) / n;
  let stt = 0, stv = 0;
  for (const p of points) { stt += (p.t - mt) ** 2; stv += (p.t - mt) * (p.V - mV); }
  if (stt < 1e-9) return null;
  const slope = stv / stt;
  const intercept = mV - slope * mt;
  if (slope <= 0) return null;
  return { slope, intercept, zeroC: -intercept / slope, count: n };
}

/** 理论直线在 V–t 图上的斜率（mL/℃） */
export const theorySlope = (pKPa) => volumeAtZeroC(pKPa) / T0;
