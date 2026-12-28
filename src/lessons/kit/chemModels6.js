// 选必3有机性质批次：卤代烃消去、醇氧化、酯水解、还原糖、淀粉检验。
export function eliminationBromobutane(condition) {
  if (condition === 'aqueous') return { product: '丁醇', gas: false, note: 'NaOH水溶液加热以取代为主，生成丁醇，不能使溴水褪色' };
  if (condition === 'alcoholic') return { product: '1-丁烯', gas: true, note: 'NaOH乙醇溶液加热发生消去，β-H与Br脱去形成C=C；气体使溴水/酸性KMnO₄褪色' };
  throw new RangeError('未知反应条件');
}
export function dichromate(step) {
  const map = { ethanol: { color: '#e68a2f', note: '酸性重铬酸钾橙色，含Cr₂O₇²⁻' }, react: { color: '#4d8b5b', note: '乙醇被氧化为乙酸，Cr(Ⅵ)还原为Cr³⁺，橙色变绿色' } };
  if (!map[step]) throw new RangeError('未知步骤'); return map[step];
}
export function esterHydrolysis(condition) {
  const rates = { water: 5, acid: 35, base: 90 };
  if (!(condition in rates)) throw new RangeError('未知水解条件');
  const complete = condition === 'base';
  return { rate: rates[condition], complete, note: condition === 'water' ? '中性水水解很慢，几乎看不到分层消失' : condition === 'acid' ? '稀硫酸催化可逆水解，速率中等' : 'NaOH中和生成的酸，促进水解趋于完全，酯层消失' };
}
export function reducingSugar(sugar) {
  const map = { sucrose: { reducing: false, note: '蔗糖本身无醛基，属于非还原糖；水解后生成葡萄糖和果糖才显还原性' }, maltose: { reducing: true, note: '麦芽糖含游离醛基，属于还原糖，能与新制Cu(OH)₂生成砖红色沉淀' } };
  if (!map[sugar]) throw new RangeError('未知二糖'); return map[sugar];
}
export function glucoseStarch(step) {
  const map = { glucoseCu: { color: '#b95842', note: '葡萄糖含醛基，与新制Cu(OH)₂共热生成砖红色Cu₂O' }, iodine: { color: '#294c91', note: '淀粉遇碘变蓝，是淀粉的特征检验' }, hydrolysis: { color: '#d8b48a', note: '淀粉在酸催化下水解，最终产物为葡萄糖；水解液中和后可与新制Cu(OH)₂显砖红色' } };
  if (!map[step]) throw new RangeError('未知检验'); return map[step];
}