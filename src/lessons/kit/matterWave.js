// 粒子的波动性与量子力学的建立模型（选择性必修第三册 4.5 节，图 4.5-1 电子衍射、图 4.5-2 电子干涉条纹）。
// 德布罗意关系：ε = hν，p = h/λ，即 λ = h/p。
// 电子经电压 U 加速（非相对论）：eU = p²/(2m) → p = √(2meU)，λ = h/√(2meU) ≈ 1.226/√U (nm)。
// 课本例题：100 V 加速的电子 λ ≈ 0.12 nm；0.01 kg、300 m/s 的子弹 λ ≈ 2.2×10⁻³⁴ m（根本观测不到波动性）。
// 双缝干涉：条纹间距 Δx = Lλ/d；相对强度 I(x) ∝ cos²(π d x/(L λ))。

export const H_PLANCK = 6.62607015e-34; // J·s
export const M_E = 9.1093837015e-31;    // 电子质量 kg
export const M_P = 1.67262192369e-27;   // 质子质量 kg
export const E_CHARGE = 1.602176634e-19; // C

// 由动量求德布罗意波长 λ = h/p（m）
export function deBroglieLambda(p) {
  return p > 0 ? H_PLANCK / p : Infinity;
}

// 经电压 U（V）加速的电子动量（非相对论）与波长（m）
export function electronMomentum(U) {
  return Math.sqrt(2 * M_E * E_CHARGE * Math.max(0, U));
}
export function electronLambda(U) {
  return deBroglieLambda(electronMomentum(U));
}
export function electronLambdaNm(U) {
  return electronLambda(U) * 1e9;
}

// 相对论修正（高电压时更准）：λ = h / sqrt(2 m e U (1 + eU/(2 m c²)))
export function electronLambdaRelativistic(U, c = 2.99792458e8) {
  const eU = E_CHARGE * Math.max(0, U);
  const p = Math.sqrt(2 * M_E * eU * (1 + eU / (2 * M_E * c * c)));
  return deBroglieLambda(p);
}

// 任意质量 m（kg）、速度 v（m/s）的德布罗意波长（m）
export function particleLambda(mKg, v) {
  return deBroglieLambda(mKg * v);
}

// 双缝条纹间距 Δx = Lλ/d（单位与 L、λ 一致，d 同单位）
export function fringeSpacing(L, d, lambda) {
  return (L * lambda) / d;
}

// 归一化双缝干涉强度 I(x) ∈ [0,1]，x 为屏上横向坐标（与 L、d、λ 同单位制）
export function interferenceIntensity(x, L, d, lambda) {
  const phase = (Math.PI * d * x) / (L * lambda);
  return Math.cos(phase) ** 2;
}

// 课本对照数据
export const TEXTBOOK_CASES = [
  { name: '子弹（0.01 kg, 300 m/s）', lambdaM: particleLambda(0.01, 300), visible: false },
  { name: '电子（100 V 加速）', lambdaM: electronLambda(100), visible: true },
];
