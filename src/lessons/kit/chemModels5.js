export function growCrystal(kind, step) {
  const base = kind === 'sulfur' ? { formula: 'S₈', note: '熔融硫缓慢冷却，S₈分子按规则排列形成晶体' } : { formula: 'KAl(SO₄)₂·12H₂O', note: '明矾是含结晶水的复盐，溶解度随温度降低明显下降' };
  const steps = { dissolve: '加热制成饱和溶液', cool: '缓慢冷却，晶核逐渐长大', seed: '放入晶种，规则外形更明显' };
  if (!['sulfur', 'alum'].includes(kind) || !steps[step]) throw new RangeError('未知晶体或步骤');
  return { ...base, stage: steps[step] };
}
export function polarity(molecule) {
  const map = { h2o: { polar: true, note: 'V形，极性键的偶极矩不能抵消，分子有极性' }, co2: { polar: false, note: '直线形对称，两个C=O偶极反向抵消' }, nh3: { polar: true, note: '三角锥形，N—H偶极不完全抵消' }, ch4: { polar: false, note: '正四面体对称，四个C—H键偶极矢量和为0' } };
  if (!map[molecule]) throw new RangeError('未知分子'); return map[molecule];
}