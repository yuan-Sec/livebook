// 选必3地理核心内容模型：自然环境服务、资源安全、环境安全、保障国家安全的战略与行动。
export function ecoService(step) {
  const map = {
    supply: { title: '供给服务', text: '自然环境为人类提供食物、淡水、木材、矿产等自然资源', note: '供给服务为人类生存和发展提供物质基础' },
    regulating: { title: '调节服务', text: '自然环境调节气候、涵养水源、净化水质、减弱洪涝、固定二氧化碳等', note: '调节服务维持环境相对稳定，减少自然灾害' },
    cultural: { title: '文化服务', text: '自然环境的美学、休闲娱乐、精神体验和科研教育价值', note: '文化服务满足人类精神文化和审美需求' },
    supporting: { title: '支撑服务', text: '光合作用、土壤形成、养分循环、生物多样性维持等生命支持过程', note: '支撑服务是供给、调节、文化服务得以持续的基础' },
    environment: { title: '自然资源与环境问题', text: '自然资源具有有限性、地域性、多用性；环境问题本质是发展方式与资源环境承载力不协调', note: '人类活动超过环境自净和资源再生能力就会产生资源枯竭、环境污染和生态破坏' },
  };
  if (!map[step]) throw new RangeError('未知自然环境服务功能');
  return map[step];
}
export function resourceSecurity(step) {
  const map = {
    concept: { title: '资源安全', text: '一个国家或地区可以持续、稳定、及时、足量地获取所需自然资源的状态', note: '资源安全是国家安全的重要组成部分，关系经济社会持续发展' },
    energy: { title: '能源安全', text: '保障煤炭、石油、天然气等供应稳定；推动能源结构清洁低碳转型，发展新能源', note: '中国能源资源总量丰富但人均不足，消费结构以煤炭为主，需提高能效和多元进口保障' },
    food: { title: '耕地与粮食安全', text: '严格保护耕地、提高耕地质量；依靠农业科技提高单产，保障粮食自给', note: '耕地是粮食生产的基础，要坚持最严格耕地保护制度、守住耕地红线' },
    ocean: { title: '海洋空间资源', text: '科学开发海域空间、海洋生物、油气、矿产等资源，维护海洋权益', note: '海洋空间资源开发要兼顾生态保护、防灾减灾、维护海洋权益和国家安全' },
  };
  if (!map[step]) throw new RangeError('未知资源安全内容');
  return map[step];
}
export function environmentSecurity(step) {
  const map = {
    pollution: { title: '环境污染与国家安全', text: '污染物跨境迁移、突发环境事件会影响区域生态和公众健康', note: '要建立环境风险预警、应急响应和污染治理体系' },
    ecology: { title: '生态保护与国家安全', text: '划定生态保护红线，建设自然保护区、生态安全屏障，防治荒漠化和水土流失', note: '生态系统退化会削弱生态服务功能，威胁国家生态安全' },
    climate: { title: '全球气候变化', text: '全球变暖导致冰川融化、海平面上升、极端天气增多，威胁粮食、水资源和生态安全', note: '通过节能减排、发展清洁能源、增加碳汇和适应气候变化减缓风险' },
    risk: { title: '环境安全风险', text: '环境问题可能危害人群健康、破坏基础设施，甚至引发社会不稳定', note: '环境安全是国家安全的重要组成部分，需要预防为主、系统治理' },
  };
  if (!map[step]) throw new RangeError('未知环境安全内容');
  return map[step];
}
export function greenStrategy(step) {
  const map = {
    ecology: { title: '走向生态文明', text: '坚持人与自然和谐共生，走生产发展、生活富裕、生态良好的文明发展道路', note: '绿水青山就是金山银山；发展要尊重自然、顺应自然、保护自然' },
    policy: { title: '国家战略与政策', text: '实施可持续发展战略、生态保护红线、资源节约和环境保护法律法规与规划', note: '通过制度、法律、规划、技术等措施保障资源环境安全' },
    cooperation: { title: '国际合作', text: '全球性环境问题需要各国共同应对，坚持共同但有区别的责任原则', note: '坚持共同但有区别的责任原则，加强全球气候治理、生物多样性保护、污染治理等领域国际合作' },
    action: { title: '公众参与', text: '绿色消费、垃圾分类、节约资源、低碳生活，形成社会共治', note: '保障国家资源环境安全需要政府、企业、社会组织和公众共同参与' },
  };
  if (!map[step]) throw new RangeError('未知战略与行动内容');
  return map[step];
}