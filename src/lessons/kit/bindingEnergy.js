// 原子核结合能与比结合能模型（第 5.3 节）。
// 数据：稳定与常见核素实测比结合能（MeV/核子），关键点核对 ¹u = 931.5 MeV/c²、
// 课本氘核例题（mp=1.6726e-27, mn=1.6749e-27, mD=3.3436e-27 kg → ΔE=3.51e-13 J=2.19 MeV，比结合能 1.10 MeV）
// 以及聚变 ²H+³H→⁴He+n（Q=17.6 MeV）、裂变 ²³⁵U+n→¹⁴⁴Ba+⁸⁹Kr+3n（瞬时 Q≈173 MeV，计入后续衰变按 200 MeV 估算）。

export const MP_KG = 1.6726e-27;
export const MN_KG = 1.6749e-27;
export const MD_KG = 3.3436e-27;
export const C_LIGHT = 2.99792458e8;
export const E_CHARGE = 1.602176634e-19;
export const U_KG = 1.6605390666e-27;

// 1 u 对应的能量（MeV）→ 931.494，约为 931.5
export function uEnergyMeV() {
  return (U_KG * C_LIGHT * C_LIGHT) / (E_CHARGE * 1e6);
}

// 原子质量单位 u 表示的核素原子质量（用于精确质量亏损计算）
export const ATOMIC_MASS_U = {
  n: 1.00866491606,
  H1: 1.00782503223, // 氢原子质量（含 1 电子，核反应两边电子数相消时可直接用）
  H2: 2.01410177812,
  H3: 3.01604928199,
  He3: 3.01602932265,
  He4: 4.00260325413,
  Li6: 6.0151228874,
  Li7: 7.0160034366,
  Be9: 9.012183065,
  B10: 10.01293695,
  C12: 12.0,
  C14: 14.0032419884,
  N14: 14.00307400443,
  O16: 15.99491461957,
  Ne20: 19.9924401762,
  Si28: 27.97692653465,
  S32: 31.9720711744,
  Fe56: 55.93493633,
  U235: 235.0439299,
  U238: 238.0507882,
  Ba144: 143.922953,
  Kr89: 88.917630,
  Sr90: 89.907738,
  Cs137: 136.907089,
  Xe139: 138.918793,
  Rb95: 94.912319,
};

export function nucleusBindingFromMassU(Z, A, atomMassU) {
  // 原子质量含 Z 个电子，故左边用 Z 个氢原子质量 − Z 个电子? 实际上 m_atom = Z·m_p + N·m_n − Z·m_e + B/c²（忽略电子结合能）
  // 所以核结合能对应的质量亏损 = Z·m_p + N·m_n − (m_atom − Z·m_e) = Z·m_H + N·m_n − m_atom
  const dM = Z * ATOMIC_MASS_U.H1 + (A - Z) * ATOMIC_MASS_U.n - atomMassU;
  return dM * uEnergyMeV();
}

// 核素实测数据：{ A, Z, label（展示名）, key, be（比结合能 MeV/核子） }
export const NUCLIDES = [
  { A: 2, Z: 1, key: 'H2', label: '²H', be: 1.112 },
  { A: 3, Z: 1, key: 'H3', label: '³H', be: 2.827 },
  { A: 3, Z: 2, key: 'He3', label: '³He', be: 2.573 },
  { A: 4, Z: 2, key: 'He4', label: '⁴He', be: 7.074 },
  { A: 6, Z: 3, key: 'Li6', label: '⁶Li', be: 5.332 },
  { A: 7, Z: 3, key: 'Li7', label: '⁷Li', be: 5.606 },
  { A: 9, Z: 4, key: 'Be9', label: '⁹Be', be: 6.463 },
  { A: 10, Z: 5, key: 'B10', label: '¹⁰B', be: 6.475 },
  { A: 12, Z: 6, key: 'C12', label: '¹²C', be: 7.680 },
  { A: 14, Z: 7, key: 'N14', label: '¹⁴N', be: 7.476 },
  { A: 14, Z: 6, key: 'C14', label: '¹⁴C', be: 7.520 },
  { A: 16, Z: 8, key: 'O16', label: '¹⁶O', be: 7.976 },
  { A: 20, Z: 10, key: 'Ne20', label: '²⁰Ne', be: 8.032 },
  { A: 24, Z: 12, key: 'Mg24', label: '²⁴Mg', be: 8.261 },
  { A: 28, Z: 14, key: 'Si28', label: '²⁸Si', be: 8.448 },
  { A: 40, Z: 20, key: 'Ca40', label: '⁴⁰Ca', be: 8.551 },
  { A: 56, Z: 26, key: 'Fe56', label: '⁵⁶Fe', be: 8.790 },
  { A: 58, Z: 26, key: 'Fe58', label: '⁵⁸Fe', be: 8.792 },
  { A: 62, Z: 28, key: 'Ni62', label: '⁶²Ni', be: 8.795 },
  { A: 63, Z: 29, key: 'Cu63', label: '⁶³Cu', be: 8.752 },
  { A: 90, Z: 40, key: 'Zr90', label: '⁹⁰Zr', be: 8.710 },
  { A: 107, Z: 47, key: 'Ag107', label: '¹⁰⁷Ag', be: 8.540 },
  { A: 140, Z: 58, key: 'Ce140', label: '¹⁴⁰Ce', be: 8.380 },
  { A: 197, Z: 79, key: 'Au197', label: '¹⁹⁷Au', be: 7.915 },
  { A: 235, Z: 92, key: 'U235', label: '²³⁵U', be: 7.591 },
  { A: 238, Z: 92, key: 'U238', label: '²³⁸U', be: 7.570 },
];

export const NUCLIDE_BY_KEY = Object.fromEntries(NUCLIDES.map((n) => [n.key, n]));

// 课本图 5.3-4 上标出名字的核素
export const TEXTBOOK_LABELS = ['²H', '⁴He', '⁶Li', '⁹Be', '¹²C', '¹⁴C', '¹⁶O', '²³⁵U'];

// 比结合能插值（MeV/核子）；A ≤ 1（自由核子）比结合能为 0
export function specificBE(A) {
  if (A <= 1) return 0;
  if (A <= NUCLIDES[0].A) return NUCLIDES[0].be;
  for (let i = 0; i < NUCLIDES.length - 1; i++) {
    const a = NUCLIDES[i], b = NUCLIDES[i + 1];
    if (A >= a.A && A <= b.A) {
      const k = (A - a.A) / (b.A - a.A);
      return a.be + k * (b.be - a.be);
    }
  }
  return NUCLIDES[NUCLIDES.length - 1].be;
}

// 核的总结合能（MeV）：精确已知值优先，否则用 A × 比结合能
export function totalBE(nuc) {
  if (!nuc || nuc.A <= 1) return 0; // 中子或单个质子结合能为 0
  if (nuc.key && ATOMIC_MASS_U[nuc.key] !== undefined) {
    return nucleusBindingFromMassU(nuc.Z, nuc.A, ATOMIC_MASS_U[nuc.key]);
  }
  return nuc.A * (nuc.be ?? specificBE(nuc.A));
}

export function makeNuc(A, Z, label, key = null, be = null) {
  return { A, Z, label: label ?? `A=${A}`, key, be: be ?? specificBE(A) };
}

// 课本氘核例题精确复现
export function deuteriumExample() {
  const mSumKg = MP_KG + MN_KG;                    // 3.3475e-27 kg
  const dmKg = mSumKg - MD_KG;                     // 3.90e-30 kg
  const dE_J = dmKg * C_LIGHT * C_LIGHT;           // ≈ 3.505e-13 J → 3.51e-13 J
  const dE_MeV = dE_J / (E_CHARGE * 1e6);          // ≈ 2.188 MeV → 2.19 MeV
  return {
    mSumKg, mDKg: MD_KG, dmKg, dE_J, dE_MeV,
    perNucleonMeV: dE_MeV / 2,                     // ≈ 1.094 → 1.10 MeV（若用 c=3.00e8 与 1.60e-19 恰为 2.19/2=1.095）
    textbookDE_J: 3.51e-13, textbookMeV: 2.19, textbookPerN: 1.10,
  };
}

// 预设核反应：所有粒子都列出 Z、A（中子 A=1,Z=0；质子 A=1,Z=1）
const H2 = makeNuc(2, 1, '²H', 'H2');
const H3 = makeNuc(3, 1, '³H', 'H3');
const HE4 = makeNuc(4, 2, '⁴He', 'He4');
const NEUTRON = { A: 1, Z: 0, label: '¹n', key: 'n' };
const PROTON = { A: 1, Z: 1, label: '¹H(p)', key: 'H1' };
const U235 = makeNuc(235, 92, '²³⁵U', 'U235');
const BA144 = makeNuc(144, 56, '¹⁴⁴Ba', 'Ba144');
const KR89 = makeNuc(89, 36, '⁸⁹Kr', 'Kr89');
const FE56 = makeNuc(56, 26, '⁵⁶Fe', 'Fe56');
const SI28 = makeNuc(28, 14, '²⁸Si', 'Si28');

function bindOf(list) { return list.reduce((s, x) => s + totalBE(x), 0); }
function massNumOf(list) { return list.reduce((s, x) => s + x.A, 0); }

export const REACTIONS = [
  {
    id: 'dform', kind: 'bind', title: '质子和中子结合成氘核（课本例题）',
    eq: '¹H + ¹n → ²H',
    reactants: [PROTON, NEUTRON], products: [H2],
    note: '自由核子结合成氘核要放出能量；按课本例题质量数据算 ΔE ≈ 2.19 MeV，比结合能约 1.10 MeV。',
  },
  {
    id: 'dt', kind: 'fusion', title: '氘核与氚核聚变（热核反应）',
    eq: '²H + ³H → ⁴He + ¹n',
    reactants: [H2, H3], products: [HE4, NEUTRON],
    note: '聚变生成 ⁴He（比结合能 7.07 MeV，尖峰），放出的能量约 17.6 MeV。',
  },
  {
    id: 'u235', kind: 'fission', title: '铀 235 裂变（钡 144 + 氪 89）',
    eq: '²³⁵U + n → ¹⁴⁴Ba + ⁸⁹Kr + 3n',
    reactants: [U235, NEUTRON], products: [BA144, KR89, NEUTRON, NEUTRON, NEUTRON],
    note: '反应物平均比结合能约 7.59 MeV，产物升到 8.26–8.61 MeV，质量数大，总释放能量巨大。',
  },
  {
    id: 'fe2si', kind: 'endothermic', title: '反例：把铁 56 拆成两个硅 28',
    eq: '⁵⁶Fe → 2 ²⁸Si',
    reactants: [FE56], products: [SI28, SI28],
    note: '⁵⁶Fe 已在比结合能峰值附近（8.79 MeV），再拆成比结合能较小的 ²⁸Si（8.45 MeV）不但不放能，反而要吸收能量。',
  },
  {
    id: 'hesplit', kind: 'endothermic', title: '反例：把氦 4 拆成 4 个自由核子',
    eq: '⁴He → 2¹H + 2¹n',
    reactants: [HE4], products: [PROTON, PROTON, NEUTRON, NEUTRON],
    note: '⁴He 结合牢固，拆成自由核子比结合能变成 0，必须外界提供约 28.3 MeV 能量。',
  },
];

export function reactionQ(reaction) {
  // 若两边电子数或特殊例题需要与课本完全一致：dform 用课本质量差；其余用原子质量亏损精确计算
  if (reaction.id === 'dform') {
    const ex = deuteriumExample();
    const b0 = 0, b1 = ex.dE_MeV;
    return { QmeV: b1, beBeforeSum: b0, beAfterSum: b1, nBefore: massNumOf(reaction.reactants), nAfter: massNumOf(reaction.products), ex };
  }
  // 用原子质量亏损（含电子质量自洽）：Σ m_atom(reactants) − Σ m_atom(products)（注意轻核反应中质子数守恒故电子数也守恒）
  const sumMassU = (list) => list.reduce((s, x) => s + (x.key === 'n' ? ATOMIC_MASS_U.n : ATOMIC_MASS_U[x.key]), 0);
  let QmeV;
  const allHaveMass = [...reaction.reactants, ...reaction.products].every((x) => x.key === 'n' || ATOMIC_MASS_U[x.key] !== undefined);
  if (allHaveMass) QmeV = (sumMassU(reaction.reactants) - sumMassU(reaction.products)) * uEnergyMeV();
  else QmeV = bindOf(reaction.products) - bindOf(reaction.reactants);
  // 各粒子平均结合能之和（用于柱状图）：自由质子/中子总结合能 0
  const bBefore = bindOf(reaction.reactants), bAfter = bindOf(reaction.products);
  return {
    QmeV,
    beBeforeSum: bBefore,
    beAfterSum: bAfter,
    avgBEBefore: bBefore / Math.max(1, massNumOf(reaction.reactants)),
    avgBEAfter: bAfter / Math.max(1, massNumOf(reaction.products)),
    nBefore: massNumOf(reaction.reactants),
    nAfter: massNumOf(reaction.products),
  };
}

// 平均到每个核子的能量变化（MeV/核子）与总放能（MeV）
export function reactionSummary(reaction) {
  const r = reactionQ(reaction);
  const n = r.nBefore;
  const beforePer = r.beBeforeSum / n, afterPer = r.beAfterSum / n;
  return { ...r, beforePer, afterPer, deltaPer: afterPer - beforePer };
}
