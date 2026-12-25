// 温度和温标模型（选择性必修第三册 2.1 节，图 2.1-1 两个系统的热平衡过程、图 2.1-2 气体温度计）。
// 热平衡定律（热力学第零定律）：若 A、B 分别与 C 热平衡，则 A、B 彼此热平衡；
// 达到热平衡的系统具有相同的温度。两系统接触传热，热量守恒给出共同平衡温度
//   T_eq = (C_A·T_A + C_B·T_B) / (C_A + C_B)，其中 C 为热容（J/K）。
// 温标关系：T(K) = t(℃) + 273.15，温差 1 K = 1 ℃。
// 定容气体温度计（查理定律）：p ∝ T，把 p–t 直线外推到 p=0 得绝对零度 t = −273.15 ℃。

export const ABS_ZERO_C = -273.15;
export const KELVIN_OFFSET = 273.15;

export function celsiusToKelvin(t) {
  return t + KELVIN_OFFSET;
}
export function kelvinToCelsius(T) {
  return T - KELVIN_OFFSET;
}

// 两系统（热容 CA、CB，初温 TA、TB，单位 K）接触后的共同平衡温度（K）
export function equilibriumTempK(TA, TB, CA, CB) {
  return (CA * TA + CB * TB) / (CA + CB);
}

// 牛顿传热式的一步演化：温度差驱动热量从高温流向低温，总热量守恒
// dTA = −k·(TA−TB)/CA · dt, dTB = +k·(TA−TB)/CB · dt
export function thermalStep(TA, TB, CA, CB, k, dt) {
  const dT = TA - TB;
  const dQA = -k * dT * dt; // A 放出的热量
  return { TA: TA + dQA / CA, TB: TB - dQA / CB };
}

// 从初态演化到 |TA−TB| < eps 的时间序列，供绘图
export function relaxationSeries(TA, TB, CA, CB, k = 1, eps = 0.02, maxSteps = 4000, dt = 0.05) {
  const out = [{ t: 0, TA, TB }];
  let a = TA, b = TB;
  for (let i = 1; i <= maxSteps; i++) {
    const s = thermalStep(a, b, CA, CB, k, dt);
    a = s.TA; b = s.TB;
    out.push({ t: i * dt, TA: a, TB: b });
    if (Math.abs(a - b) < eps) break;
  }
  return out;
}

// 定容气体温度计：以水三相点 T_tr=273.16 K 时压强 p_tr 定标，p = p_tr·T/T_tr
export function gasPressureK(TK, pTr = 1.0, TTr = 273.16) {
  return pTr * (TK / TTr);
}

// 把 p–t 直线上两点 (t1,p1)、(t2,p2) 外推到 p=0 得到的摄氏温度（绝对零度）
export function extrapolateZeroC(t1, p1, t2, p2) {
  const slope = (p2 - p1) / (t2 - t1);
  return t1 - p1 / slope;
}

// 常见定点温度（℃），用于温度计定标对照
export const FIXED_POINTS = [
  { name: '绝对零度', t: -273.15 },
  { name: '冰水混合物（标准大气压）', t: 0 },
  { name: '人体正常体温（约）', t: 37 },
  { name: '水沸腾（标准大气压）', t: 100 },
];
