// 分子动能和分子势能模型（选择性必修第三册 1.4 节，图 1.4-2）。
// 用 Lennard-Jones 型相互作用势描述两个分子：以平衡距离 r0（合力为 0 处）为长度单位，
// x = r / r0 时 U(x) = ε(x^-12 − 2x^-6)，规定无穷远势能为 0，故 U(r0) = −ε 为最小值。
// 无量纲力 f(x) = −dU/dx = 12(x^-13 − x^-7)：x<1 斥力（f>0），x>1 引力（f<0），x=1 合力为 0。
// 分子平均平动动能 Ēk = (3/2)kT，温度是分子热运动平均动能的标志。

export const K_B = 1.380649e-23; // 玻尔兹曼常量 J/K

// 以 ε 为能量单位、r0 为长度单位的约化势能 U/ε，无穷远为 0
export function ljPotential(x) {
  if (!(x > 0)) return Infinity;
  const inv = 1 / x;
  const inv6 = inv ** 6;
  return inv6 * inv6 - 2 * inv6;
}

// 约化力 f = −d(U/ε)/dx = 12(x^-13 − x^-7)：负号表示引力方向（指向减小 x），正为斥力
export function ljForce(x) {
  if (!(x > 0)) return Infinity;
  const inv = 1 / x;
  const inv6 = inv ** 6;
  return 12 * inv6 * (inv6 * inv - 1); // 12(x^-13 − x^-7)
}

// 力的性质：斥力 / 引力 / 平衡
export function forceKind(x) {
  const f = ljForce(x);
  if (f > 1e-9) return 'repulsive';
  if (f < -1e-9) return 'attractive';
  return 'zero';
}

// 分子作用的有效范围（U 降到 −ε 的 1% 以内约在 x≈4.3）
export function isNegligible(x) {
  return Math.abs(ljPotential(x)) < 0.01 && Math.abs(ljForce(x)) < 0.01;
}

// 单原子分子平均平动动能 Ēk = (3/2)kT（J）
export function meanKineticEnergy(T) {
  return 1.5 * K_B * T;
}

// 方均根速率 v_rms = sqrt(3kT/m)，m 单位 kg
export function rmsSpeed(T, mKg) {
  return Math.sqrt(3 * K_B * T / mKg);
}

// 由平均动能反推等效温度 T = 2Ēk / (3k)
export function temperatureFromEnergy(ekJ) {
  return (2 * ekJ) / (3 * K_B);
}

// 采样 F–r 与 Ep–r 曲线，供绘图使用
export function curveSamples(xMin = 0.78, xMax = 4.5, count = 160) {
  const out = [];
  for (let i = 0; i <= count; i++) {
    const x = xMin + (xMax - xMin) * (i / count);
    out.push({ x, u: ljPotential(x), f: ljForce(x) });
  }
  return out;
}

// 能量从无穷远靠近到 x：分子力做的功 W = −U(x)（引力做正功使 Ep 减小）
export function workDoneFromInfinity(x) {
  return -ljPotential(x);
}
