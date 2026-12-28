// 高中化学中价值实验批次九：SO2溶于水、SO4^2-检验、铵盐与NH4+检验、醋酸-碳酸酸性比较、Mg(OH)2溶解与转化。
export function so2Dissolve(step) {
  const map = {
    invert: { level: '液面迅速上升', note: 'SO₂极易溶于水，通常1体积水约溶解40体积SO₂，试管内液面明显上升' },
    ph: { ph: 'pH试纸变红', acidity: '酸性', note: 'SO₂溶于水生成亚硫酸：SO₂+H₂O⇌H₂SO₃，溶液显酸性' },
    reversible: { formula: 'SO₂+H₂O⇌H₂SO₃', note: '同一条件下正、逆反应都能进行，属于可逆反应；亚硫酸不稳定，易分解' },
  };
  if (!map[step]) throw new RangeError('未知SO₂溶于水步骤');
  return map[step];
}

export function sulfateTest(sample) {
  const map = {
    h2so4: { name: '稀硫酸', sulfate: true, first: '产生白色沉淀', afterAcid: '沉淀不溶解', bubbles: false, note: 'Ba²⁺+SO₄²⁻=BaSO₄↓，BaSO₄难溶于稀盐酸' },
    na2so4: { name: 'Na₂SO₄溶液', sulfate: true, first: '产生白色沉淀', afterAcid: '沉淀不溶解', bubbles: false, note: 'Ba²⁺+SO₄²⁻=BaSO₄↓，稀盐酸中不溶解，证明含SO₄²⁻' },
    na2co3: { name: 'Na₂CO₃溶液', sulfate: false, first: '产生白色沉淀', afterAcid: '沉淀溶解并放出气体', bubbles: true, note: '白色BaCO₃溶于稀盐酸并产生CO₂，说明仅凭白色沉淀不能断定有SO₄²⁻' },
  };
  if (!map[sample]) throw new RangeError('未知硫酸根检验样品');
  return map[sample];
}

export function ammoniumTest(salt) {
  const map = {
    NH4Cl: { gas: 'NH₃', litmus: '湿润红色石蕊试纸变蓝', note: 'NH₄⁺与OH⁻加热生成NH₃：NH₄⁺+OH⁻△=NH₃↑+H₂O' },
    NH4NO3: { gas: 'NH₃', litmus: '湿润红色石蕊试纸变蓝', note: 'NH₄NO₃与NaOH加热放出NH₃，湿润红色石蕊试纸变蓝' },
    '(NH4)2SO4': { gas: 'NH₃', litmus: '湿润红色石蕊试纸变蓝', note: '(NH₄)₂SO₄与NaOH加热放出NH₃，湿润红色石蕊试纸变蓝' },
  };
  if (!map[salt]) throw new RangeError('未知铵盐');
  return map[salt];
}

export function acidCompare(step) {
  const map = {
    add: { bubbles: true, gas: 'CO₂', note: '向Na₂CO₃溶液中滴加醋酸产生无色气泡，说明醋酸酸性强于碳酸' },
    gas: { test: '澄清石灰水变浑浊', note: '生成的气体为CO₂：2CH₃COOH+Na₂CO₃=2CH₃COONa+H₂O+CO₂↑' },
    compare: { order: 'CH₃COOH > H₂CO₃', ka: 'Ka(CH₃COOH) > Ka1(H₂CO₃)', note: '25℃时Ka(CH₃COOH)=1.75×10⁻⁵，H₂CO₃的Ka1=4.5×10⁻⁷' },
  };
  if (!map[step]) throw new RangeError('未知酸性比较步骤');
  return map[step];
}

export function mgDissolve(step) {
  const map = {
    water: { dissolved: false, phenomenon: 'Mg(OH)₂白色固体在蒸馏水中不溶解', note: 'Mg(OH)₂难溶于水，白色沉淀基本不变' },
    hcl: { dissolved: true, phenomenon: 'Mg(OH)₂白色固体逐渐溶解，溶液变澄清，无气泡', note: 'Mg(OH)₂+2HCl=MgCl₂+2H₂O；H⁺不断消耗OH⁻使溶解平衡正向移动' },
    convert: { dissolved: false, color: '红褐色', phenomenon: 'MgCl₂溶液中滴NaOH生成白色Mg(OH)₂沉淀；滴加FeCl₃静置后逐渐变为红褐色Fe(OH)₃', note: 'Mg(OH)₂(s)转化为更难溶的Fe(OH)₃(s)：3Mg(OH)₂+2Fe³⁺=2Fe(OH)₃+3Mg²⁺' },
  };
  if (!map[step]) throw new RangeError('未知Mg(OH)₂实验步骤');
  return map[step];
}