// 选必三 4.2 光电效应：课本表 4.2-1（钨、钙、钠、钾、铷的截止频率与逸出功）与爱因斯坦光电效应方程。
// 电压 U 取阳极 A 相对阴极 K 的电势（U < 0 为反向电压，使光电子减速）。
export const H_J = 6.62607015e-34;
export const E_CHARGE = 1.602176634e-19;
export const H_EV = H_J / E_CHARGE;                // 4.135667696e-15 eV·s

export const METALS = [
  { name: '钨', W0: 4.54, nuC: 10.95 },
  { name: '钙', W0: 3.20, nuC: 7.73 },
  { name: '钠', W0: 2.29, nuC: 5.53 },
  { name: '钾', W0: 2.25, nuC: 5.44 },
  { name: '铷', W0: 2.13, nuC: 5.15 },
];                                                 // 课本第 73 页表：截止频率单位 10^14 Hz，逸出功单位 eV

export const NU_MIN = 4.0, NU_MAX = 12.0;          // 入射光频率调节范围（×10^14 Hz）
export const U_MIN = -3, U_MAX = 3;                // 电压调节范围（V）
export const ISAT_REF = 8;                         // 100% 光强时的饱和电流（μA，模型约定）
export const APPROACH_V = 0.4;                     // I–U 曲线趋近饱和的特征电压（V，模型约定）

export function photonEnergyEV(nu14) { return H_EV * (nu14 * 1e14); }
export function cutoffNu14(W0) { return W0 / H_EV / 1e14; }
export function canEmit(W0, nu14) { return photonEnergyEV(nu14) > W0; }
export function maxKineticEV(W0, nu14) { return Math.max(0, photonEnergyEV(nu14) - W0); }
/** 遏止电压 Uc（V，正值）。不能发生光电效应时返回 null。 */
export function stoppingVoltage(W0, nu14) { return canEmit(W0, nu14) ? maxKineticEV(W0, nu14) : null; }

/** 光电流 I（μA）。反向电压 U <= -Uc 时为 0；正向增大趋于饱和，饱和电流与光强成正比。 */
export function photocurrentUA({ W0, nu14, intensity, U }) {
  if (!canEmit(W0, nu14) || intensity <= 0) return 0;
  const uc = maxKineticEV(W0, nu14);
  if (U <= -uc) return 0;
  const isat = (ISAT_REF * intensity) / 100;
  return Math.min(isat, isat * (1 - Math.exp(-(U + uc) / APPROACH_V)));
}

/** 由 Uc–ν 记录（ν 单位 10^14 Hz，Uc 单位 V）拟合直线 Uc = slope·ν + intercept，并算 h（J·s）。 */
export function fitUcLine(points) {
  const n = points.length;
  if (n < 2) return null;
  const mx = points.reduce((s, p) => s + p.nu14, 0) / n;
  const my = points.reduce((s, p) => s + p.uc, 0) / n;
  let sxy = 0, sxx = 0;
  for (const p of points) { sxy += (p.nu14 - mx) * (p.uc - my); sxx += (p.nu14 - mx) ** 2; }
  if (sxx < 1e-9) return null;
  const slope = sxy / sxx, intercept = my - slope * mx;
  const h = (slope * E_CHARGE) / 1e14;            // slope = (h/e)×10^14
  return { slope, intercept, h };
}

/** 波长（nm）到近似 RGB（0–255），紫外返回紫色提示色。 */
export function lightRGB(nu14) {
  const nm = 2.99792458e17 / (nu14 * 1e14);
  if (nm < 400) return { rgb: [168, 120, 255], name: '紫外线', nm };
  if (nm > 760) return { rgb: [180, 40, 30], name: '红外线', nm };
  const x = nm;
  let r = 0, g = 0, b = 0;
  if (x < 440) { r = -(x - 440) / 60; b = 1; }
  else if (x < 490) { g = (x - 440) / 50; b = 1; }
  else if (x < 510) { g = 1; b = -(x - 510) / 20; }
  else if (x < 580) { r = (x - 510) / 70; g = 1; }
  else if (x < 645) { r = 1; g = -(x - 645) / 65; }
  else { r = 1; }
  return { rgb: [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255)], name: '可见光', nm };
}
