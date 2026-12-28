// 高中化学第二批实验的纯模型：铁价态、硫价态、电镀、燃料电池、盐类水解、官能团、糖类。
export const FARADAY = 96485;

export function ironCycle(step) {
  step = { oxidize: 'fe2', reduce: 'fe3', acid: 'fe0' }[step] || step;
  const order = ['fe2', 'fe3', 'fe0'];
  if (!order.includes(step)) throw new RangeError('未知铁价态步骤');
  return step === 'fe2'
    ? { from: 'Fe²⁺', to: 'Fe³⁺', reagent: '氯水或过氧化氢', color: '#c98a49', note: 'Fe²⁺被氧化，溶液由浅绿变棕黄' }
    : step === 'fe3'
      ? { from: 'Fe³⁺', to: 'Fe²⁺', reagent: '铁粉', color: '#9db69b', note: 'Fe³⁺被还原，棕黄色变浅绿' }
      : { from: 'Fe', to: 'Fe²⁺', reagent: '稀盐酸', color: '#b7cda9', note: '铁与稀盐酸反应生成Fe²⁺和H₂' };
}

export function sulfurState(step) {
  const states = { s0: { valence: 0, color: '#e2c34f', note: '硫单质，化合价0' }, s4: { valence: 4, color: '#b8d8e8', note: 'SO₂中硫为+4价' }, s6: { valence: 6, color: '#d9d2c5', note: '硫酸根中硫为+6价' } };
  if (!states[step]) throw new RangeError('未知硫价态');
  return states[step];
}

export function electroplate({ currentA, seconds, molarMass = 63.54, electrons = 2, efficiency = 1 }) {
  if (!(currentA > 0) || !(seconds > 0) || !(electrons > 0)) throw new RangeError('电流、时间和电子数必须为正');
  if (!(efficiency > 0) || efficiency > 1) throw new RangeError('效率范围为0到1');
  const charge = currentA * seconds;
  const moles = charge * efficiency / (electrons * FARADAY);
  return { charge, moles, mass: moles * molarMass };
}

export function fuelCell({ seconds, currentA = 0.1, molesH2 = 0.01 }) {
  if (!(seconds > 0) || !(currentA > 0)) throw new RangeError('时间和电流必须为正');
  const electrons = currentA * seconds;
  return { electrons, waterMoles: electrons / (4 * FARADAY), consumedH2: electrons / (2 * FARADAY), remainingH2: Math.max(0, molesH2 - electrons / (2 * FARADAY)) };
}

export function saltHydrolysis(salt, condition) {
  const acid = salt === 'nh4cl';
  if (!['nh4cl', 'ch3coona'].includes(salt)) throw new RangeError('本实验只比较NH4Cl和CH3COONa');
  const temp = condition === 'hot' ? 1.35 : condition === 'dilute' ? 1.15 : 1;
  return { ion: acid ? 'NH₄⁺' : 'CH₃COO⁻', produced: acid ? 'H⁺' : 'OH⁻', ph: acid ? 5.2 / temp : 8.8 * Math.min(1.15, temp), note: acid ? 'NH₄⁺水解产生H⁺，溶液呈酸性' : 'CH₃COO⁻水解产生OH⁻，溶液呈碱性' };
}

export function functionalTest(group) {
  const tests = {
    alkene: { reagent: '溴的四氯化碳溶液', result: '橙色褪去', equation: 'C=C + Br₂ → 二溴代物' },
    aldehyde: { reagent: '新制Cu(OH)₂悬浊液并加热', result: '砖红色Cu₂O沉淀', equation: '醛基被氧化为羧酸根' },
    phenol: { reagent: '浓溴水', result: '白色沉淀', equation: '苯酚与溴发生取代' },
    carboxyl: { reagent: '紫色石蕊溶液', result: '变红', equation: '羧酸电离出H⁺' },
  };
  if (!tests[group]) throw new RangeError('未知官能团');
  return tests[group];
}

export function sugarTest(sugar, reagent) {
  const reducing = sugar === 'glucose' || sugar === 'maltose';
  if (reagent === 'cuoh2') return { positive: reducing, result: reducing ? '砖红色沉淀' : '无明显砖红色沉淀', note: reducing ? '葡萄糖含醛基，能还原新制Cu(OH)₂' : '蔗糖分子中无醛基' };
  if (reagent === 'iodine') { const starch = sugar === 'starch'; return { positive: starch, result: starch ? '变蓝' : '不变蓝', note: starch ? '淀粉遇碘变蓝' : '该糖不与碘显蓝色' }; }
  throw new RangeError('未知试剂');
}