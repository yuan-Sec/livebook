// 高中地理核心模型批次：必修一、必修二、选必2 缺章主题的纯内容模型。
export function earthLayer(action) {
  const map = {
    pwave: { title: '纵波（P波）', text: '传播速度较快，能通过固体、液体和气体', note: '地震波波速随所通过物质性质而变化' },
    swave: { title: '横波（S波）', text: '传播速度较慢，只能通过固体传播', note: '古登堡界面以下横波完全消失，说明外核为液态' },
    moho: { title: '莫霍界面', text: '地面下平均约33千米，纵波和横波速度都明显增加', note: '莫霍界面以上是地壳，以下是地幔；大陆地壳厚、海洋地壳薄' },
    gutenberg: { title: '古登堡界面', text: '地下约2900千米，纵波速度突然下降，横波完全消失', note: '古登堡界面是地幔与地核的分界' },
    layers: { title: '地球内部圈层', text: '地壳、地幔、地核；上地幔上部有软流层，上地幔顶部与地壳合称岩石圈', note: '地核主要由铁、镍组成，分液态外核和固态内核' },
  };
  if (!map[action]) throw new RangeError('未知地球圈层内容');
  return map[action];
}

export function soilInfo(kind) {
  const map = {
    forest: { title: '森林土壤剖面', text: '有机层→腐殖质层→淋溶层→淀积层→母质层→母岩层', note: '有机层以分解/半分解有机质为主；淋溶层矿物质淋失颜色浅；淀积层物质积累、质地黏重' },
    sand: { title: '砂土', text: '砂粒占优势，大孔隙多，通气透水强，保水保肥弱，易耕作', note: '土壤质地由矿物质颗粒粒径比例决定，分为砂土、壤土、黏土' },
    loam: { title: '壤土', text: '砂粒、粉粒、黏粒比例较适中，通气透水与保水保肥性能较好', note: '壤土是农业生产较理想的土壤质地' },
    clay: { title: '黏土', text: '黏粒占优势，通气透水差，蓄水保水强，有机质分解慢', note: '黏土保肥性能强，但质地黏重、不易耕作' },
  };
  if (!map[kind]) throw new RangeError('未知土壤类型');
  return map[kind];
}

export function disasterInfo(type) {
  const map = {
    flood: { title: '洪涝灾害', text: '连续或短时强降水使江河泛滥、低洼积水，淹没农田聚落并破坏交通通信', note: '多发于季风气候区及沿河沿海地势低洼地区' },
    typhoon: { title: '台风灾害', text: '狂风、暴雨、风暴潮带来强风掀翻船只、破坏建筑，暴雨引发洪涝', note: '我国台风灾害主要分布在东南沿海地区' },
    earthquake: { title: '地震灾害', text: '地应力超过岩层承受限度，岩层断裂错位释放能量，以地震波向四周传播', note: '一次地震只有一个震级，但可有多个烈度；烈度与震级、震源深度等有关' },
    landslide: { title: '滑坡和泥石流', text: '滑坡是斜坡岩体或土体下滑；泥石流是山区沟谷中大量泥沙石块随洪水快速流动', note: '多发于山区，暴雨、陡坡、植被破坏是重要诱因' },
    gis: { title: '地理信息技术', text: '遥感（RS）监测灾害范围，全球卫星导航系统（GNSS）定位，地理信息系统（GIS）分析评估与制图', note: '地理信息技术用于灾害监测、预警、评估和救援决策' },
  };
  if (!map[type]) throw new RangeError('未知自然灾害或地理信息技术');
  return map[type];
}

export function populationInfo(step) {
  const map = {
    migration: { title: '人口迁移', text: '涉及人口居住地长期或永久改变的移动；分国际人口迁移和国内人口迁移', note: '探亲、旅游、春运等短期移动不属于人口迁移；人口机械增长率反映净迁入/迁出' },
    pushpull: { title: '推拉理论', text: '迁出地的不利因素形成推力，迁入地的有利因素形成拉力，共同驱动人口迁移', note: '经济、就业、收入往往是主要因素，战争、灾害、环境变化也会推动迁移' },
    impact: { title: '人口迁移的影响', text: '对迁出地缓解人地矛盾、增加收入但可能人才流失；对迁入地提供劳动力、促进经济但可能带来住房就业压力', note: '人口迁移改变区域人口数量与结构，也促进文化交流' },
  };
  if (!map[step]) throw new RangeError('未知人口迁移内容');
  return map[step];
}

export function urbanizationInfo(step) {
  const map = {
    meaning: { title: '城镇化含义', text: '乡村人口向城镇地区集聚，乡村地区转变为城镇地区的过程', note: '城镇化也称城市化，是工业化和社会经济发展的结果' },
    signs: { title: '城镇化三个标志', text: '城镇人口增加；城镇人口占区域总人口比例上升；城镇建设用地规模扩大', note: '衡量城镇化水平最重要的指标是城镇人口占总人口的比例' },
    process: { title: '城镇化进程', text: '初期水平低、发展慢；中期人口和产业快速向城镇集聚；后期水平高、速度趋缓并出现逆城市化现象', note: '城镇化要与资源环境承载力、产业发展和就业相适应' },
    issues: { title: '城镇化问题与对策', text: '交通拥堵、住房紧张、环境污染、热岛效应等；通过科学规划、完善基础设施、建设生态城市等措施解决', note: '以人为核心的新型城镇化强调集约、智能、绿色、低碳' },
  };
  if (!map[step]) throw new RangeError('未知城镇化内容');
  return map[step];
}

export function transportInfo(step) {
  const map = {
    demand: { title: '交通运输需求', text: '需求量较小时交通线标准较低；需求量大则需要高等级交通线、大型场站和多条平行线路', note: '区域发展产生更多运输需求，推动交通布局不断完善优化' },
    node: { title: '城市成为交通节点', text: '城市是区域客货集散中心，主要交通线尽可能连接沿线主要城市', note: '相邻重要城市之间可能需要多条平行交通线满足庞大需求' },
    terrain: { title: '自然条件影响', text: '山区线路尽量沿等高线或河谷延伸，减少坡度；需要时可修桥隧', note: '交通运输布局还受资金、技术、生态保护等因素影响' },
    mode: { title: '运输方式选择', text: '铁路运量大、中长距离；公路灵活、短途及“最后一公里”；水运运量大成本低但速度慢；航空快但运费高', note: '综合交通运输网强调不同方式衔接，发挥各自优势' },
  };
  if (!map[step]) throw new RangeError('未知交通运输内容');
  return map[step];
}

export function sustainInfo(step) {
  const map = {
    meaning: { title: '可持续发展内涵', text: '既满足当代人的需求，又不损害后代人满足其需求能力的发展', note: '包括生态持续发展、经济持续发展和社会持续发展，生态是基础、经济是条件、社会是目的' },
    principles: { title: '基本原则', text: '公平性原则、持续性原则、共同性原则', note: '公平性包括同代人之间、代际之间以及人类与其他物种之间的公平' },
    circular: { title: '循环经济与清洁生产', text: '减量化（Reduce）、再利用（Reuse）、再循环（Recycle），减少资源消耗和污染物排放', note: '清洁生产从源头削减污染，提高资源利用效率' },
    action: { title: '公众参与', text: '绿色消费、垃圾分类、节约用水用电、低碳出行', note: '可持续发展需要政府、企业和公众共同参与' },
  };
  if (!map[step]) throw new RangeError('未知可持续发展内容');
  return map[step];
}

export function regionInfo(step) {
  const map = {
    integrity: { title: '区域整体性', text: '区域自然要素（地质、地貌、气候、水文、生物、土壤等）与人文要素（人口、文化、经济等）相互联系、相互影响', note: '一个要素变化可能引起其他要素变化，体现区域的整体性' },
    difference: { title: '区域差异性', text: '不同区域自然条件、社会经济条件和发展水平存在差异', note: '因地制宜是区域发展的基本要求' },
    connection: { title: '区域关联性', text: '区域之间通过人口迁移、产业转移、资源调配、商贸、信息和文化交流等发生联系', note: '区域不是孤立的，开放合作能促进区域共同发展' },
    example: { title: '区域协调发展', text: '发挥各区域比较优势，加强区域间分工协作和互联互通', note: '区域协调发展有利于缩小区域发展差距、提高整体效益' },
  };
  if (!map[step]) throw new RangeError('未知区域发展内容');
  return map[step];
}

export function resourceCity(step) {
  const map = {
    cycle: { title: '生命周期', text: '兴起期→繁荣期→衰退期；转型成功可实现持续发展', note: '资源型城市以资源开采和加工业为主导产业' },
    cause: { title: '衰退原因', text: '资源开采殆尽、市场需求下降、产业结构单一、生态环境破坏', note: '资源枯竭型城市发展趋于缓慢，需要因地制宜转型' },
    path: { title: '转型路径', text: '延长产业链、发展替代产业、培育新兴产业、治理生态环境、完善基础设施', note: '转型要立足本地基础，不能盲目照搬其他城市模式' },
  };
  if (!map[step]) throw new RangeError('未知资源型城市内容');
  return map[step];
}

export function cityRadiation(step) {
  const map = {
    function: { title: '城市功能', text: '生产、服务、管理、集散、创新等功能', note: '城市是区域政治、经济、文化中心，为周围地区提供工业产品和各种服务' },
    scope: { title: '辐射范围', text: '城市等级越高、综合实力越强，辐射功能越强、辐射范围越广', note: '交通运输和信息网络改善会扩大城市辐射范围' },
    flow: { title: '城乡要素流动', text: '城市向区域提供工业产品、服务和创新；区域向城市提供农产品、劳动力、商品市场和土地资源', note: '城市与区域相互依存、相互促进' },
  };
  if (!map[step]) throw new RangeError('未知城市辐射内容');
  return map[step];
}

export function industryTransfer(step) {
  const map = {
    cause: { title: '产业转移原因', text: '企业为降低生产成本、获得更多利润，把产品生产的部分或全部转移到其他地区', note: '劳动力、市场和政策是主要影响因素；劳动力价格、市场规模、优惠政策等影响企业选址' },
    direction: { title: '转移方向', text: '通常由相对发达区域向欠发达区域转移；分国内产业转移和国际产业转移', note: '转出区一般为产业升级腾出空间，承接区获得产业和就业' },
    impact: { title: '产业转移影响', text: '转出区促进产业结构升级但可能短期就业减少；承接区增加就业、促进工业化但需防范污染转移', note: '承接产业转移要注重生态环境保护，避免低水平重复建设' },
  };
  if (!map[step]) throw new RangeError('未知产业转移内容');
  return map[step];
}