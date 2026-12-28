// 化学第三批：胶体丁达尔、焰色、Fe3+/Ag+配合物、溴乙烷水解、蛋白质性质。
export function tyndall(type) {
  const map = {
    cuso4: { beam: false, note: 'CuSO₄是溶液，分散质粒子小于1 nm，看不到明显光路' },
    feoh3: { beam: true, note: 'Fe(OH)₃胶体粒子1–100 nm，光束通过出现明亮“通路”' },
    mud: { beam: false, note: '泥水是悬浊液，粒子大于100 nm，静置易沉降，光路不清' },
  };
  if (!map[type]) throw new RangeError('未知分散系');
  return map[type];
}

export function flameColor(metal) {
  const map = { na: { flame: '#f2cc45', note: '钠：黄色火焰，观察钾时需透过蓝色钴玻璃滤去黄光' }, k: { flame: '#8a65bd', note: '钾：紫色火焰（透过蓝色钴玻璃观察）' }, cu: { flame: '#4fae65', note: '铜：绿色火焰' }, ca: { flame: '#d9694d', note: '钙：砖红色火焰' } };
  if (!map[metal]) throw new RangeError('未知金属元素');
  return map[metal];
}

export function complexTest(type) {
  const map = {
    fescn: { result: '溶液变红', note: 'Fe³⁺与SCN⁻形成红色配合物，常用于检验Fe³⁺' },
    silverammonia: { result: '先生成白色沉淀，氨水过量后沉淀溶解', note: 'Ag⁺与过量NH₃形成可溶性[Ag(NH₃)₂]⁺，用于银镜反应配制银氨溶液' },
  };
  if (!map[type]) throw new RangeError('未知配合物检验');
  return map[type];
}

export function bromoethane(stage) {
  const map = {
    hydrolysis: { result: '加热后溶液不分层，生成乙醇和NaBr', note: 'NaOH水溶液加热：CH₃CH₂Br+NaOH→CH₃CH₂OH+NaBr（取代/水解）' },
    elimination: { result: '生成气体，通入溴水或酸性KMnO₄使其褪色', note: 'NaOH乙醇溶液加热：发生消去反应生成乙烯' },
    agno3: { result: '酸化后滴AgNO₃生成淡黄色AgBr沉淀', note: '检验Br⁻需先加稀硝酸中和过量NaOH，再滴AgNO₃' },
  };
  if (!map[stage]) throw new RangeError('未知溴乙烷实验步骤');
  return map[stage];
}

export function proteinTest(type) {
  const map = {
    salt: { precipitate: true, reversible: true, note: '饱和(NH₄)₂SO₄等轻金属盐使蛋白质盐析，加水可重新溶解，不改性' },
    heat: { precipitate: true, reversible: false, note: '加热使蛋白质变性凝固，不可逆' },
    heavy: { precipitate: true, reversible: false, note: 'CuSO₄、Pb²⁺等重金属盐使蛋白质变性，不可逆且有毒' },
    nitric: { precipitate: false, reversible: false, note: '含苯环蛋白质遇浓硝酸变黄（颜色反应）' },
  };
  if (!map[type]) throw new RangeError('未知蛋白质实验');
  return map[type];
}