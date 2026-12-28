// 高中化学剩余中高价值实验批次：铝的两性、吸热反应、盐溶液酸碱性、Fe3+水解条件、牺牲阳极法。
export function aluminumReaction(mode) {
  const map = {
    acid: { gas: 'H₂', immediate: false, phenomenon: '铝片先与表面氧化膜反应，随后铝与盐酸反应并放出气体', note: 'Al₂O₃+6HCl=2AlCl₃+3H₂O；2Al+6HCl=2AlCl₃+3H₂↑' },
    roughBase: { gas: 'H₂', immediate: true, phenomenon: '用砂纸打磨除去氧化膜后，铝片放入NaOH溶液立即产生气泡', note: '2Al+2NaOH+6H₂O=2Na[Al(OH)₄]+3H₂↑' },
    rawBase: { gas: 'H₂', immediate: false, phenomenon: '未打磨铝片放入NaOH溶液开始无气泡，一段时间后才产生气泡', note: 'Al₂O₃+2NaOH+3H₂O=2Na[Al(OH)₄]，氧化膜溶解后铝再与NaOH溶液反应放出H₂' },
  };
  if (!map[mode]) throw new RangeError('未知铝反应条件');
  return map[mode];
}

export function thermalReaction(kind) {
  const map = {
    barium: { direction: '吸热', temp: '降低', phenomenon: '木片上的水结冰，烧杯与木片粘在一起，闻到刺激性气味NH₃', note: 'Ba(OH)₂·8H₂O+2NH₄Cl=BaCl₂+2NH₃↑+10H₂O，反应吸收热量使环境降温' },
    exo: { direction: '放热', temp: '升高', phenomenon: '镁条、铝片与盐酸反应时试管发热', note: '放热反应中化学键形成释放的总能量大于断裂吸收的总能量，表现为向环境放热' },
  };
  if (!map[kind]) throw new RangeError('未知热效应实例');
  return map[kind];
}

export function hydrolysisSalt(salt) {
  const map = {
    NaCl: { type: '强酸强碱盐', acidity: '中性', ph: 'pH=7', note: 'Na⁺、Cl⁻均不水解，溶液中c(H⁺)=c(OH⁻)' },
    Na2CO3: { type: '强碱弱酸盐', acidity: '碱性', ph: 'pH>7', note: 'CO₃²⁻水解使c(OH⁻)>c(H⁺)' },
    NH4Cl: { type: '强酸弱碱盐', acidity: '酸性', ph: 'pH<7', note: 'NH₄⁺水解使c(H⁺)>c(OH⁻)' },
    KNO3: { type: '强酸强碱盐', acidity: '中性', ph: 'pH=7', note: 'K⁺、NO₃⁻均不水解，溶液呈中性' },
    CH3COONa: { type: '强碱弱酸盐', acidity: '碱性', ph: 'pH>7', note: 'CH₃COO⁻水解使c(OH⁻)>c(H⁺)' },
    '(NH4)2SO4': { type: '强酸弱碱盐', acidity: '酸性', ph: 'pH<7', note: 'NH₄⁺水解使c(H⁺)>c(OH⁻)' },
  };
  if (!map[salt]) throw new RangeError('未知盐溶液');
  return map[salt];
}

export function ironHydrolysis(condition) {
  const map = {
    heat: { hydrolysis: '增强', ph: '减小', color: '加深', note: '水解吸热，加热使Fe³⁺+3H₂O⇌Fe(OH)₃+3H⁺向正反应方向移动，水解程度增大，溶液酸性增强' },
    dilute: { hydrolysis: '增强', ph: '增大', color: '变浅', note: '加水稀释促进水解（越稀越水解），水解程度增大，但c(H⁺)减小，溶液酸性减弱' },
    acid: { hydrolysis: '减弱', ph: '减小', color: '变浅', note: '加入浓硫酸使c(H⁺)增大，水解平衡向逆反应方向移动，抑制Fe³⁺水解，但溶液酸性增强' },
  };
  if (!map[condition]) throw new RangeError('未知水解条件');
  return { ...map[condition], initial: 'Fe₂(SO₄)₃溶液因Fe³⁺水解呈酸性', equation: 'Fe³⁺+3H₂O⇌Fe(OH)₃+3H⁺' };
}

export function sacrificialProtection(kind) {
  const map = {
    fezn: { protectedMetal: 'Fe', corroding: 'Zn', current: true, blueTest: false, result: '铁电极区滴入K₃[Fe(CN)₆]无明显蓝色，Fe被保护；Zn块不断溶解', note: 'Zn比Fe活泼作负极（阳极）被腐蚀：Zn-2e⁻=Zn²⁺；Fe作正极（阴极）受保护，属于牺牲阳极法' },
    fecu: { protectedMetal: null, corroding: 'Fe', current: true, blueTest: true, result: '铁电极区滴入K₃[Fe(CN)₆]出现特征蓝色，说明有Fe²⁺生成，Fe被腐蚀', note: 'Fe比Cu活泼作负极（阳极），Fe-2e⁻=Fe²⁺，Fe²⁺与K₃[Fe(CN)₆]生成蓝色KFe[Fe(CN)₆]；Cu作正极不被腐蚀' },
  };
  if (!map[kind]) throw new RangeError('未知电化学保护组合');
  return map[kind];
}