// 批次十二：初中4个中价值场景 + 必修2跨册单列3个糖类/蛋白质实验。
export function basicOps(op) {
  const map = {
    solid: { rule: '块状固体：容器横放，放口后缓慢竖立；粉末：药匙或纸槽送试管底部后竖立', note: '固体取用遵循节约原则，剩余试剂不能放回原瓶，应放指定容器' },
    liquid: { rule: '倾倒时瓶塞倒放、标签向手心、瓶口紧挨试管口；量筒读数视线与凹液面最低处相平', note: '胶头滴管取液后橡胶帽在上，不平放、不倒置' },
    heat: { rule: '用酒精灯外焰加热；试管夹从底部套上；先均匀预热；液体不超过试管容积1/3', note: '试管口不对着人；加热后的试管不能立即接触冷水' },
    wash: { rule: '倒净废液后振荡水洗，难洗物质用试管刷轻刷', note: '玻璃仪器内壁附着的水既不聚成水滴也不成股流下，表示已洗净' },
  };
  if (!map[op]) throw new RangeError('未知实验基本操作');
  return map[op];
}

export function waterPurify(step) {
  const map = {
    alum: { phenomenon: '加入明矾搅拌后静置，悬浮杂质较快沉降，水逐渐澄清', note: '明矾溶于水形成的胶状物吸附悬浮杂质而沉降' },
    filter: { phenomenon: '滤纸紧贴漏斗、无气泡；漏斗下端紧靠烧杯内壁；玻璃棒引流，液面低于滤纸边缘', note: '过滤除去难溶性固体，遵循“一贴、二低、三靠”' },
    charcoal: { phenomenon: '活性炭吸附部分可溶性杂质和异味，水变得更澄清', note: '吸附主要除去色素和异味，不能除去所有可溶性杂质' },
    distill: { phenomenon: '蒸馏得到净化程度较高的水', note: '蒸馏可除去难溶性及多数可溶性杂质，但天然水净化后仍需检验' },
  };
  if (!map[step]) throw new RangeError('未知净水步骤');
  return { ...map[step], stillNotPure: step !== 'distill' ? '沉降、过滤、吸附后的水仍是混合物' : '蒸馏水净化程度较高' };
}

export function extinguisher(step) {
  const map = {
    cover: { phenomenon: '用烧杯罩住蜡烛，火焰逐渐熄灭', principle: '隔绝氧气（空气）' },
    reaction: { phenomenon: '向放有蜡烛的烧杯中加入Na₂CO₃溶液和盐酸，产生大量CO₂，蜡烛熄灭', principle: 'Na₂CO₃+2HCl=2NaCl+H₂O+CO₂↑，CO₂不燃烧也不支持燃烧且密度较大，隔绝氧气' },
    principles: { phenomenon: '灭火只需破坏燃烧条件之一', principle: '清除或隔离可燃物、隔绝氧气、使温度降到着火点以下' },
  };
  if (!map[step]) throw new RangeError('未知灭火器步骤');
  return map[step];
}

export function acidConduct(kind) {
  const map = {
    hcl: { bulb: true, ions: 'H⁺、Cl⁻', note: '稀盐酸中存在自由移动的H⁺和Cl⁻，能导电，灯泡发光' },
    h2so4: { bulb: true, ions: 'H⁺、SO₄²⁻', note: '稀硫酸中存在自由移动的H⁺和SO₄²⁻，能导电，灯泡发光' },
    water: { bulb: false, ions: '极少', note: '蒸馏水中自由移动离子极少，几乎不导电，灯泡不亮' },
  };
  if (!map[kind]) throw new RangeError('未知导电实验样品');
  return map[kind];
}

export function glucoseTest(mode) {
  const map = {
    cuoh2: { positive: true, result: '加热后生成砖红色Cu₂O沉淀', note: '葡萄糖含醛基，被新制Cu(OH)₂氧化；NaOH必须过量，现配现用并加热' },
    silver: { positive: true, result: '水浴加热后试管内壁出现光亮银镜', note: '葡萄糖被银氨溶液氧化，产生银镜，可用于检验葡萄糖' },
  };
  if (!map[mode]) throw new RangeError('未知葡萄糖检验方法');
  return map[mode];
}

export function starchTest(step) {
  const map = {
    iodine: { positive: true, result: '淀粉遇碘变蓝', note: '碘溶液滴到馒头或土豆上变蓝，可用于检验淀粉' },
    hydrolyze: { positive: true, result: '淀粉加稀硫酸加热水解，冷却并用NaOH中和至碱性后，加新制Cu(OH)₂加热生成砖红色沉淀', note: '淀粉水解最终生成葡萄糖，检验前必须先中和硫酸，使溶液呈碱性' },
  };
  if (!map[step]) throw new RangeError('未知淀粉实验步骤');
  return map[step];
}

export function proteinTest(kind) {
  const map = {
    lead: { result: '鸡蛋清溶液加醋酸铅溶液生成白色沉淀', note: 'Pb²⁺等重金属盐使蛋白质变性，溶解度下降并失去生理活性' },
    nitric: { result: '鸡蛋清溶液加浓硝酸加热后变黄色', note: '蛋白质与浓硝酸发生显色反应呈黄色，可用于检验蛋白质' },
    burn: { result: '灼烧头发、丝织品产生烧焦羽毛的特殊气味', note: '蛋白质灼烧有烧焦羽毛气味，可用于区分蛋白质纤维与合成纤维' },
  };
  if (!map[kind]) throw new RangeError('未知蛋白质实验');
  return map[kind];
}