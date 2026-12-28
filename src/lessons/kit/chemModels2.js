// 选必2结构模型与选必3典型实验纯模型。
export function orbitalInfo(type) {
  const data = {
    s: { l: 0, shape: '球形', orientation: '无方向性', node: '径向节面随能级增加' },
    p: { l: 1, shape: '哑铃形', orientation: 'px、py、pz互相垂直', node: '1个角向节面' },
    d: { l: 2, shape: '多数为四瓣形', orientation: 'dxy、dyz、dxz、dx²−y²、dz²', node: '2个角向节面' },
  };
  if (!data[type]) throw new RangeError('未知轨道类型');
  return data[type];
}

export function crystalInfo(type) {
  const data = {
    nacl: { formula: 'NaCl', coordination: '6:6', particle: 'Na⁺、Cl⁻', cell: '面心立方', note: '每个Na⁺周围最近6个Cl⁻，每个Cl⁻周围6个Na⁺；晶胞含4个NaCl' },
    cscl: { formula: 'CsCl', coordination: '8:8', particle: 'Cs⁺、Cl⁻', cell: '体心立方型', note: 'Cl⁻位于顶点，Cs⁺位于体心；每个离子周围8个异号离子；晶胞含1个CsCl' },
    diamond: { formula: 'C', coordination: '4:4', particle: '碳原子', cell: '金刚石型共价晶体', note: '每个碳原子与4个碳形成共价键，正四面体空间网状；晶胞含8个碳' },
  };
  if (!data[type]) throw new RangeError('未知晶体类型');
  return data[type];
}

export function copperAmmonia(stage) {
  const map = {
    cuso4: { color: '#5aa7e8', note: 'CuSO₄溶液中含水合铜离子，呈蓝色' },
    nh3: { color: '#124b93', note: '逐滴加氨水先生成蓝色沉淀，氨水过量生成深蓝色[Cu(NH₃)₄]²⁺' },
    ethanol: { color: '#4d76b8', note: '加入乙醇降低溶解度，析出深蓝色晶体[Cu(NH₃)₄]SO₄·H₂O' },
  };
  if (!map[stage]) throw new RangeError('未知配合物步骤');
  return map[stage];
}

export function alkyneTest(reagent) {
  if (reagent === 'br2') return { positive: true, result: '溴的四氯化碳溶液褪色', note: '乙炔与Br₂发生加成反应，碳碳三键逐步打开' };
  if (reagent === 'kmno4') return { positive: true, result: '酸性高锰酸钾溶液褪色', note: '乙炔被强氧化剂氧化，说明有不饱和键' };
  throw new RangeError('未知试剂');
}

export function phenolTest(step) {
  const map = {
    water: { result: '常温水中溶解度不大，加热后互溶', note: '苯酚含羟基，能与水形成氢键，但苯环较大' },
    naoh: { result: '浑浊液体逐渐变澄清', note: '苯酚显弱酸性，与NaOH生成可溶苯酚钠' },
    br2: { result: '生成白色沉淀', note: '苯酚与浓溴水发生取代反应生成2,4,6-三溴苯酚' },
    fecl3: { result: '溶液显紫色', note: '苯酚与Fe³⁺形成有色配合物，是酚类特征显色' },
  };
  if (!map[step]) throw new RangeError('未知苯酚性质');
  return map[step];
}