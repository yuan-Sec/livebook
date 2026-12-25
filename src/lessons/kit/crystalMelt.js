// 2.4 固体：晶体与非晶体熔化纯模型（晶体用焓法处理熔化潜热平台，非晶体连续软化无恒温平台）。
export const ROOM_C = 20;
export const BOIL_C = 100;
export const SUBSTANCES = [
  { id: 'hypo', name: '海波', type: 'crystal', meltC: 48, soft0: 0, soft1: 1, note: '海波（晶体，熔点约 48 ℃）' },
  { id: 'naph', name: '萘', type: 'crystal', meltC: 80, soft0: 0, soft1: 1, note: '萘（晶体，熔点约 80 ℃）' },
  { id: 'rosin', name: '松香', type: 'amorph', meltC: null, soft0: 50, soft1: 92, note: '松香（非晶体，无确定熔点）' },
  { id: 'pitch', name: '沥青', type: 'amorph', meltC: null, soft0: 32, soft1: 68, note: '沥青（非晶体，无确定熔点）' },
];

export const CAP_C = 6.0;        // 样品固态热容参数（J/℃）
export const CAP_L = 6.6;        // 液态热容参数（J/℃）
export const LATENT = 450.0;     // 完全熔化潜热参数（J）：相当于固态升温 75 ℃ 的显热（真实晶体潜热远大于显热）
export const CONDUCT = 0.9;      // 水浴与样品间传热系数（J/(s·℃)）

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const smoothstep = (x, a, b) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

/** 初始样品状态（温度 20 ℃，固态） */
export function makeSample(subIdx) {
  const sub = SUBSTANCES[subIdx];
  if (sub.type === 'crystal') {
    // 焓 E 以熔点处全固态为零点：E = CAP_C*(T - meltC)（固） / L（平台） / CAP_L 液相项
    const E = CAP_C * (ROOM_C - sub.meltC);
    return { subIdx, E, tempC: ROOM_C, meltFrac: 0, fluid: 0, time: 0, waterT: ROOM_C };
  }
  return { subIdx, E: 0, tempC: ROOM_C, meltFrac: 0, fluid: 0, time: 0, waterT: ROOM_C };
}

function unpackCrystal(E, meltC) {
  if (E < 0) return { tempC: meltC + E / CAP_C, meltFrac: 0 };
  if (E <= LATENT) return { tempC: meltC, meltFrac: E / LATENT };
  return { tempC: meltC + (E - LATENT) / CAP_L, meltFrac: 1 };
}

/**
 * 推进一步：电炉功率 p（0–1），dtSim 实验内秒数。
 * 水浴为水，最高 100 ℃ 沸腾（封顶）；热量由水浴经试管传给样品。返回新状态（不可变更新）。
 */
export function stepThermal(s, p, dtSim) {
  if (dtSim <= 0) return s;
  if (dtSim > 0.25) {
    let cur = s, left = dtSim;
    while (left > 1e-9) { const h = Math.min(left, 0.2); cur = stepThermal(cur, p, h); left -= h; }
    return cur;
  }
  const dt = dtSim;
  let waterT = s.waterT + (2.2 * clamp(p, 0, 1) - 0.024 * (s.waterT - ROOM_C)) * dt;
  if (waterT > BOIL_C) waterT = BOIL_C;
  if (waterT < ROOM_C) waterT = ROOM_C;
  const sub = SUBSTANCES[s.subIdx];
  const Qin = CONDUCT * (waterT - s.tempC) * dt;
  if (sub.type === 'crystal') {
    const nextE = s.E + Qin;
    const { tempC, meltFrac } = unpackCrystal(nextE, sub.meltC);
    return { ...s, E: nextE, tempC, meltFrac, fluid: meltFrac, waterT, time: s.time + dt };
  }
  const nextT = s.tempC + Qin / CAP_C;
  return { ...s, tempC: nextT, meltFrac: 0, fluid: smoothstep(nextT, sub.soft0, sub.soft1), waterT, time: s.time + dt };
}

/** 当前所处阶段（面向学生的白话标签） */
export function phaseLabel(s) {
  const sub = SUBSTANCES[s.subIdx];
  if (sub.type === 'crystal') {
    if (s.meltFrac <= 0.001) return s.tempC >= sub.meltC - 0.05 ? '刚到熔点，即将熔化' : '固态升温（晶格振动加剧）';
    if (s.meltFrac < 0.999) return `正在熔化：固液共存，温度保持 ${sub.meltC} ℃ 不变`;
    return '已全部熔化为液体，继续升温';
  }
  if (s.fluid < 0.05) return '硬块状固态，逐渐受热';
  if (s.fluid < 0.98) return `逐渐软化变稠（软化程度约 ${Math.round(s.fluid * 100)}%）`;
  return '已软化成黏稠液体';
}
