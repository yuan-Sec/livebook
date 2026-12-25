// 功、热和内能的改变模型（选择性必修第三册 3.1 节，图 3.1-1 焦耳实验装置、图 3.1-3 绝热压缩）。
// 焦耳实验：绝热容器中，重物下落带动叶片搅拌水（或电流热效应加热），
// 只要外界对系统做功 W 相同，水温升高 Δt 就相同——与做功方式无关，说明存在状态量“内能”，绝热过程中 ΔU = W。
// 绝热过程：系统不与外界交换热量（Q=0），外界做功 W 全部转化为内能增量 ΔU = W。
// 水升温：Δt = W / (c·M)，c = 4.186×10³ J/(kg·K)；理想气体绝热压缩：T₂ = T₁(V₁/V₂)^(γ−1)。

export const G = 9.8;
export const C_WATER = 4186; // J/(kg·K)

// 重物下落做功 W = mgh
export function mechanicalWork(mKg, hM, g = G) {
  return mKg * g * hM;
}

// 电流热效应做功 W = UIt
export function electricWork(voltage, current, tSec) {
  return voltage * current * tSec;
}

// 绝热过程中 water 质量的水吸热升温 Δt = W / (c·M)
export function waterTempRise(workJ, waterKg, c = C_WATER) {
  return workJ / (waterKg * c);
}

// 绝热过程内能变化 ΔU = Q + W；绝热 Q=0 时 ΔU = W
export function adiabaticDeltaU(workJ, heatJ = 0) {
  return workJ + heatJ;
}

// 理想气体绝热压缩后温度 T₂ = T₁ (V₁/V₂)^(γ−1)
export function gasAdiabaticTemp(T1K, V1, V2, gamma = 1.4) {
  return T1K * (V1 / V2) ** (gamma - 1);
}

// 理想气体绝热过程外界做功 W = n·Cv·(T₂−T₁)，取 Cv = R/(γ−1)
export function gasAdiabaticWork(nMol, T1K, T2K, gamma = 1.4, R = 8.314) {
  const cv = R / (gamma - 1);
  return nMol * cv * (T2K - T1K);
}
