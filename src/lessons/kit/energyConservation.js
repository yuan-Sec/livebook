// 能量守恒定律模型（选择性必修第三册 3.3 节，课本第 56 页能量守恒定律表述）。
// 能量既不会凭空产生，也不会凭空消失，只能从一种形式转化为其他形式，或从一个物体转移到别的物体，
// 在转化或转移的过程中能量的总量保持不变。效率 η = 有用能 / 输入能；其余转为内能等耗散掉。
// 永动机（输出能量大于输入能量）违反能量守恒，不可能制成。

export const G = 9.8;

// 重力势能 / 水力发电可用能 mgh
export function gravitationalEnergy(mKg, hM, g = G) {
  return mKg * g * hM;
}

// 电能 W = UIt
export function electricEnergy(voltage, current, tSec) {
  return voltage * current * tSec;
}

// 动能 Ek = ½mv²
export function kineticEnergy(mKg, v) {
  return 0.5 * mKg * v * v;
}

// 内能增量（热量）Q = cmΔt
export function heatEnergy(mKg, c, dT) {
  return mKg * c * dT;
}

// 能量账本：输入 Ein 分为有用能 η·Ein 与耗散能 (1−η)·Ein，总量守恒
export function energyBalance(Ein, eta) {
  const useful = Ein * eta;
  const dissipated = Ein * (1 - eta);
  return { Ein, useful, dissipated, total: useful + dissipated, conserved: Math.abs(useful + dissipated - Ein) < 1e-6 };
}

// 效率 η = 有用 / 总输入
export function efficiency(useful, total) {
  return total > 0 ? useful / total : 0;
}

// 判定是否违反能量守恒（永动机：声称输出 > 输入）
export function violatesConservation(Ein, claimedOut, tol = 1e-6) {
  return claimedOut > Ein + tol;
}

// 常见装置与典型效率（教学参考值）
export const DEVICES = [
  { name: '水电站', from: '重力势能', to: '电能', eta: 0.9 },
  { name: '电动机', from: '电能', to: '机械能', eta: 0.85 },
  { name: '汽油机', from: '化学能', to: '机械能', eta: 0.3 },
  { name: '电热水器', from: '电能', to: '内能', eta: 0.95 },
  { name: '白炽灯', from: '电能', to: '光能', eta: 0.05 },
];
