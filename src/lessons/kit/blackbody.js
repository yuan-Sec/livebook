// 普朗克黑体辐射模型：光谱辐射出射度 B(λ, T) = 2hc² / λ⁵ · 1/(exp(hc/(λkT)) − 1)
// 维恩位移定律 λ_max·T = 2.897771955×10⁻³ m·K；斯特藩–玻尔兹曼定律 M(T) = σT⁴。
// 瑞利–金斯公式 M_RJ = 2ckT/λ⁴ 在长波区趋近普朗克公式、短波区发散（“紫外灾难”）。

export const H_PLANCK = 6.62607015e-34;
export const C_LIGHT = 2.99792458e8;
export const K_B = 1.380649e-23;
export const SIGMA_SB = 5.670374419e-8;
export const WIEN_B = 2.897771955e-3; // m·K
export const TEXTBOOK_TEMPS = [1100, 1300, 1500, 1700]; // 图4.1-2 的四条曲线温度 / K
export const T_MIN = 800, T_MAX = 2400;

// 波长（m）与温度（K）下的光谱辐射出射度（W·m⁻³·sr⁻¹）
export function spectralRadiance(lamM, T) {
  if (!(lamM > 0) || !(T > 0)) return 0;
  const x = (H_PLANCK * C_LIGHT) / (lamM * K_B * T);
  if (x > 700) return 0;
  return (2 * H_PLANCK * C_LIGHT * C_LIGHT) / (lamM ** 5 * Math.expm1(x));
}

// 瑞利–金斯经典公式（1900 年），λ 单位 m
export function rayleighJeans(lamM, T) {
  if (!(lamM > 0) || !(T > 0)) return 0;
  return (2 * C_LIGHT * K_B * T) / (lamM ** 4);
}

// 维恩近似公式（1896 年）：短波符合、长波偏离，可在课本背景下作对照
export function wienApprox(lamM, T) {
  if (!(lamM > 0) || !(T > 0)) return 0;
  const x = (H_PLANCK * C_LIGHT) / (lamM * K_B * T);
  if (x > 700) return 0;
  return (2 * H_PLANCK * C_LIGHT * C_LIGHT) / (lamM ** 5) * Math.exp(-x);
}

// 维恩位移定律：峰值波长（m）
export function peakWavelengthM(T) {
  if (!(T > 0)) throw new Error('温度必须为正热力学温度');
  return WIEN_B / T;
}

export function peakWavelengthUm(T) {
  return peakWavelengthM(T) * 1e6;
}

// 峰值处光谱辐射强度 ∝ T⁵
export function peakRadiance(T) {
  return spectralRadiance(peakWavelengthM(T), T);
}

// 总辐射出射度 σT⁴（W/m²）
export function totalEmissivePower(T) {
  return SIGMA_SB * T ** 4;
}

// 给定波长区间上的辐射功率占比（把 0 到 λ_maxInt 积分近似为 1 用总量 σT⁴ 作分母）
export function bandFraction(T, lamMinM, lamMaxM, steps = 400) {
  if (!(lamMaxM > lamMinM)) return 0;
  const d = (lamMaxM - lamMinM) / steps;
  let sum = 0;
  for (let i = 0; i < steps; i++) {
    const l = lamMinM + (i + 0.5) * d; // 中点法
    sum += spectralRadiance(l, T);
  }
  return (sum * d) / totalEmissivePower(T);
}

// 可见光（380–780 nm）能量占总辐射的比例
export function visibleFraction(T) {
  return bandFraction(T, 380e-9, 780e-9, 800);
}

// 曲线采样：lamMinUm..lamMaxUm 均匀取 count 个点，返回 { lamUm, lamM, B } 与峰值 maxB
export function curveSamples(T, { minUm = 0.2, maxUm = 8, count = 200, formula = 'planck' } = {}) {
  const fn = formula === 'rj' ? rayleighJeans : formula === 'wien' ? wienApprox : spectralRadiance;
  const pts = [];
  let maxB = 0;
  for (let i = 0; i < count; i++) {
    const lamUm = minUm + ((maxUm - minUm) * i) / (count - 1);
    const lamM = lamUm * 1e-6;
    const B = fn(lamM, T);
    if (B > maxB) maxB = B;
    pts.push({ lamUm, lamM, B });
  }
  return { points: pts, maxB, peakUm: formula === 'planck' ? peakWavelengthUm(T) : null };
}

// 把黑体温度映射成可见发光颜色（按可见光谱段功率加权的近似色温色）
// 色温越低越偏红，越高越偏白偏蓝；同时返回相对视觉亮度（用于黑体炉口亮度）。
export function blackbodyColor(T) {
  // Tanner Helland 色温拟合（T 单位 K，适合 1000–40000 K）
  const t = Math.min(40000, Math.max(1000, T)) / 100;
  let r, g, b;
  if (t <= 66) {
    r = 255;
    g = 99.4708025861 * Math.log(t) - 161.1195681661;
  } else {
    r = 329.698727446 * Math.exp(-0.1332047592 * (t - 60));
    g = 288.1221695283 * Math.exp(-0.0755148492 * (t - 60));
  }
  if (t >= 66) b = 255;
  else if (t <= 19) b = 0;
  else b = 138.5177312231 * Math.log(t - 10) - 305.0447927307;
  const clamp255 = (v) => Math.max(0, Math.min(255, Math.round(v)));
  return { r: clamp255(r), g: clamp255(g), b: clamp255(b) };
}

// 用数值极大化验证 λ_max：返回采样曲线最大值对应的波长（μm）
export function numericPeakUm(T, { minUm = 0.3, maxUm = 8, count = 2000 } = {}) {
  let best = 0, bestLam = 0;
  for (let i = 1; i <= count; i++) {
    const l = minUm + ((maxUm - minUm) * i) / count;
    const b = spectralRadiance(l * 1e-6, T);
    if (b > best) { best = b; bestLam = l; }
  }
  return bestLam;
}

// 瑞利–金斯在长波极限与普朗克之比：RJ/B = x/(1−e⁻ˣ) 的倒数关系：B/RJ = x/(eˣ−1)
export function rjToPlanckRatio(lamM, T) {
  const x = (H_PLANCK * C_LIGHT) / (lamM * K_B * T);
  if (x > 700) return 0;
  return (x / Math.expm1(x)) / 1; // B/RJ = x/(eˣ−1)
}
