// 3.2 热力学第一定律纯模型：以汽缸内气体为系统，ΔU = Q + W。
// 状态由 (V, U) 演化：U += dW + dQ；温度 T = U / CV，压强 p = nRT/V = (γ-1)·U/V，严格自洽。
export const GAMMA = 1.4;                 // 空气（双原子分子）比热比，Cv = nR/(γ-1)
export const P0 = 200e3;                  // 初始压强 200 kPa（Pa）
export const V0 = 2.0e-3;                 // 初始体积 2.0 L（m³）
export const T0 = 300;                    // 初始热力学温度 300 K
export const AREA = 0.01;                 // 活塞面积 100 cm²（m²）
export const L_MIN = 0.07, L_MAX = 0.35;  // 活塞位置范围（m）：V = AREA·l ∈ [0.7, 3.5] L
export const HEAT_RATE = 80;              // 电热炉贴近缸底时的传热功率（J/s，Q > 0）
export const COOL_RATE = 80;              // 冰袋贴近缸底时的吸热功率绝对值（J/s，Q < 0）
export const CV = (P0 * V0 / T0) / (GAMMA - 1);   // 等容热容（J/K），初始 U0 = CV·T0 = 1000 J

export function makeGas() {
  const U0 = P0 * V0 / (GAMMA - 1);
  return { l: V0 / AREA, V: V0, U: U0, T: T0, p: P0 };
}

/** 由体积 V（m³）与内能 U（J）推状态参量 */
export function stateAt(V, U) {
  const T = (GAMMA - 1) * U / (P0 * V0 / T0);   // U = CV·T，CV = nR/(γ-1)
  const p = (GAMMA - 1) * U / V;
  return { l: V / AREA, V, U, T, p };
}

/**
 * 推进一步：活塞移到 lNew，外热源功率 heatPower（J/s，正为气体吸热，负为放热），绝热套 adiabatic 套上时热流为 0。
 * 做功用梯形中点压强：dW = -p_mid·dV（外界对气体做功为正）。返回新气体对象与本步 {dW, dQ}。
 */
export function stepGas(gas, lNew, heatPower, adiabatic, dt) {
  const l = Math.min(L_MAX, Math.max(L_MIN, lNew));
  const V = l * AREA;
  const dV = V - gas.V;
  const U1guess = gas.U;
  const pOld = gas.p;
  // 先用旧压强估算，再用中点压强修正一次（两步预估-校正，压缩较大时也很准）
  let Utmp = gas.U - pOld * dV;
  let pMid = (pOld + (GAMMA - 1) * Utmp / V) / 2;
  let dW = -pMid * dV;
  const dQ = adiabatic ? 0 : heatPower * dt;
  const U = gas.U + dW + dQ;
  if (!Number.isFinite(Utmp) || U <= 0) return { gas, dW: 0, dQ: 0 };
  return { gas: stateAt(V, U), dW, dQ };
}

/** 汇总一组过程记录 [{W, Q}] 的净内能变化 */
export function totalDeltaU(records) {
  return records.reduce((s, r) => s + r.W + r.Q, 0);
}
