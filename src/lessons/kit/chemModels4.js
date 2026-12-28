export function naAlcohol(surface) {
  if (surface === 'water') return { bubbling: '剧烈', phenolphthalein: '变红', note: '钠浮熔游响红，反应2Na+2H₂O→2NaOH+H₂↑' };
  if (surface === 'ethanol') return { bubbling: '平缓', phenolphthalein: '不变红（生成乙醇钠）', note: '2CH₃CH₂OH+2Na→2CH₃CH₂ONa+H₂↑，比水缓和' };
  throw new RangeError('未知反应物');
}
export function recrystallize(step) {
  const map = { dissolve: { temp: 90, note: '苯甲酸因温度升高溶解度显著增大，形成热饱和溶液' }, filter: { temp: 85, note: '趁热过滤除去不溶性杂质，防止苯甲酸提前结晶' }, cool: { temp: 20, note: '冷却后溶解度下降，苯甲酸晶体析出' }, wash: { temp: 20, note: '抽滤并用少量冷水洗涤，减少晶体溶解损失' } };
  if (!map[step]) throw new RangeError('未知重结晶步骤');
  return map[step];
}
export function benzeneReaction(sample, reagent) {
  const benzene = sample === 'benzene';
  if (reagent === 'kmno4') return { positive: !benzene, result: benzene ? '紫色不褪' : '紫色褪去', note: benzene ? '苯环稳定，不被酸性KMnO₄氧化' : '甲苯侧链甲基被氧化，说明苯环影响侧链' };
  if (reagent === 'bromine') return { positive: false, result: benzene ? '上层橙红，水层无色（萃取）' : '上层橙红，水层无色（萃取）', note: '未加铁催化剂时苯与甲苯只发生萃取，不发生取代反应' };
  throw new RangeError('未知试剂');
}
export function aldehydeTest(reagent) {
  if (reagent === 'cuoh2') return { positive: true, result: '加热后生成砖红色Cu₂O沉淀', note: '乙醛被氧化为乙酸根，Cu(OH)₂被还原；NaOH必须过量' };
  if (reagent === 'silver') return { positive: true, result: '水浴加热出现光亮银镜', note: '银氨配离子被乙醛还原为Ag，试管内壁洁净是成功关键' };
  throw new RangeError('未知醛试剂');
}
export function carboxylAcid(test) {
  const map = { carbonate: { bubbles: true, note: '乙酸与Na₂CO₃反应放出CO₂，酸性强于碳酸' }, bicarbonate: { bubbles: true, note: '乙酸与NaHCO₃放出CO₂，说明乙酸酸性强于碳酸' }, litmus: { color: '变红', note: '羧酸电离出H⁺使石蕊变红' }, magnesium: { bubbles: true, note: '活泼金属置换出H₂，体现酸性' } };
  if (!map[test]) throw new RangeError('未知酸性试验');
  return map[test];
}