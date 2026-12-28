// 高中独立中价值实验批次十：Cl-检验、Fe3+检验、卤素氧化性、简易电池、乙烯氧化、速率影响因素。
export function chlorideTest(sample) {
  const map = {
    hcl: { chloride: true, first: '白色沉淀AgCl', acid: '沉淀不溶解', note: '稀盐酸含Cl⁻：Ag⁺+Cl⁻=AgCl↓，AgCl难溶于稀硝酸' },
    nacl: { chloride: true, first: '白色沉淀AgCl', acid: '沉淀不溶解', note: 'NaCl溶液含Cl⁻：Ag⁺+Cl⁻=AgCl↓，AgCl不溶于稀硝酸' },
    na2co3: { chloride: false, first: '白色沉淀Ag₂CO₃', acid: '沉淀溶解并产生气泡', note: 'CO₃²⁻干扰Cl⁻检验：2Ag⁺+CO₃²⁻=Ag₂CO₃↓，Ag₂CO₃溶于稀硝酸放出CO₂' },
  };
  if (!map[sample]) throw new RangeError('未知氯离子检验样品');
  return map[sample];
}

export function iron3Test(mode) {
  const map = {
    fecl3: { red: true, fe3: true, result: 'FeCl₃溶液遇KSCN变血红色', note: 'Fe³⁺+3SCN⁻→Fe(SCN)₃（红色），可检验Fe³⁺' },
    fecl2: { red: false, fe3: false, result: 'FeCl₂溶液遇KSCN不变红', note: 'Fe²⁺与KSCN不产生红色，说明Fe²⁺溶液中无明显Fe³⁺' },
    reduce: { red: false, fe3: false, result: 'FeCl₃加过量铁粉后，KSCN红色褪去', note: '2Fe³⁺+Fe=3Fe²⁺，Fe³⁺被还原为Fe²⁺，溶液变浅绿色' },
    oxidize: { red: true, fe3: true, result: 'FeCl₂加氯水后再加KSCN变红', note: '2Fe²⁺+Cl₂=2Fe³⁺+2Cl⁻，Fe²⁺被氧化为Fe³⁺，遇KSCN变红' },
  };
  if (!map[mode]) throw new RangeError('未知铁离子检验步骤');
  return map[mode];
}

export function halogenCompare(reaction) {
  const map = {
    cl_kbr: { oxidized: 'Br₂', color: '溶液变橙黄色', stronger: 'Cl₂>Br₂', note: 'Cl₂+2KBr=2KCl+Br₂，Cl₂把Br⁻氧化为Br₂' },
    cl_ki: { oxidized: 'I₂', color: '溶液变棕黄色', stronger: 'Cl₂>I₂', note: 'Cl₂+2KI=2KCl+I₂，Cl₂把I⁻氧化为I₂' },
    br_ki: { oxidized: 'I₂', color: '溶液变棕黄色', stronger: 'Br₂>I₂', note: 'Br₂+2KI=2KBr+I₂，Br₂把I⁻氧化为I₂' },
  };
  if (!map[reaction]) throw new RangeError('未知卤素置换反应');
  return { ...map[reaction], order: 'F₂ > Cl₂ > Br₂ > I₂' };
}

export function simpleBattery(config) {
  const map = {
    fruit: { current: true, electrodes: 'Zn、Cu', note: '水果中的果汁作电解质溶液，Zn作负极、Cu作正极，构成水果电池，化学能转化为电能' },
    saltwater: { current: true, electrodes: 'Zn、Cu', note: '食盐水作电解质，Zn、Cu作不同活泼性电极，闭合回路产生电流' },
    samecu: { current: false, electrodes: 'Cu、Cu', note: '两个电极材料相同，没有自发氧化还原反应形成稳定电势差，电流表几乎不偏转' },
  };
  if (!map[config]) throw new RangeError('未知简易电池配置');
  return map[config];
}

export function etheneOxidize(mode) {
  const map = {
    burn: { flame: '火焰明亮并伴有黑烟', product: 'CO₂和H₂O', note: 'C₂H₄+3O₂点燃=2CO₂+2H₂O，放出大量热；含碳量较高燃烧不充分产生黑烟' },
    kmno4: { fade: true, note: '乙烯使酸性KMnO₄溶液褪色，说明乙烯能被强氧化剂氧化' },
  };
  if (!map[mode]) throw new RangeError('未知乙烯氧化实验');
  return map[mode];
}

export function rateFactors(factor) {
  const map = {
    concentration: { observation: '增大H₂SO₄浓度，出现浑浊更快', conclusion: '其他条件相同时，反应物浓度越大，化学反应速率越大', note: 'Na₂S₂O₃+H₂SO₄=Na₂SO₄+S↓+SO₂↑+H₂O，以出现浑浊快慢比较速率' },
    temperature: { observation: '升高温度，出现浑浊更快', conclusion: '其他条件相同时，温度越高，化学反应速率越大', note: '通常温度每升高10℃，反应速率增大为原来的2～4倍' },
    catalyst: { observation: '加入FeCl₃后H₂O₂分解产生气泡更快', conclusion: '催化剂可以改变反应速率，降低反应所需活化能', note: '催化剂参与反应但反应前后质量和化学性质不变' },
  };
  if (!map[factor]) throw new RangeError('未知速率影响因素');
  return map[factor];
}