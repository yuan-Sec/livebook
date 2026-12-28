// 选必3地理核心模型数据。
import { ecoService, resourceSecurity, environmentSecurity, greenStrategy } from './geoModelsXb3.js';
const head = (g, t) => { g.fillStyle = '#22454d'; g.font = 'bold 29px "Microsoft YaHei",sans-serif'; g.textAlign = 'left'; g.fillText(t, 42, 54); };
const wrapText = (g, text, x, y, maxW, lineH, maxLines = 3) => { let line = '', lines = []; for (const ch of text) { if (g.measureText(line + ch).width > maxW) { lines.push(line); line = ch; if (lines.length >= maxLines) break; } else line += ch; } if (line && lines.length < maxLines) lines.push(line); lines.forEach((l, i) => g.fillText(l, x, y + i * lineH)); };
const draw = (g, title, r, color) => { head(g, title); g.fillStyle = color; g.globalAlpha = .76; g.fillRect(65, 120, 770, 90); g.globalAlpha = 1; g.fillStyle = '#1f343b'; g.font = 'bold 27px "Microsoft YaHei"'; g.textAlign = 'left'; g.fillText(r.title, 95, 177); g.fillStyle = '#e9e0c9'; g.globalAlpha = .9; g.fillRect(65, 235, 770, 185); g.globalAlpha = 1; g.fillStyle = '#263b44'; g.font = '24px "Microsoft YaHei"'; wrapText(g, r.text, 95, 285, 700, 38, 3); g.fillStyle = '#f3eee0'; g.globalAlpha = .85; g.fillRect(65, 445, 770, 110); g.globalAlpha = 1; g.fillStyle = '#40535b'; g.font = '21px "Microsoft YaHei"'; wrapText(g, r.note, 95, 491, 700, 32, 3); };
const card = (spec) => ({
  id: spec.id, title: spec.title, fig: spec.fig, bench: `选择主题按钮，观察并归纳：${spec.need}`, need: spec.need, start: spec.start,
  modelNote: '选必3地理核心概念模型卡；要点依据人教版教材与学科共识整理。',
  initial: () => ({ step: spec.actions[0][0], seen: new Set([spec.actions[0][0]]) }),
  actions: spec.actions.map(([key, label]) => ({ key, label })),
  reduce: (s, key) => { const r = spec.fn(key); return { state: { step: key, seen: new Set([...s.seen, key]) }, label: `观察：${r.title}`, result: r.text, status: `${r.title}：${r.text}。${r.note}` }; },
  done: s => s.seen.size >= spec.actions.length, status: s => { const r = spec.fn(s.step); return [`当前：${r.title}`, r.text, r.note]; },
  render: (g, W, H, s) => draw(g, spec.title, spec.fn(s.step), spec.color), predict: spec.predict,
  conclusion: { quote: spec.quote, why: spec.why, src: spec.src },
});
export const GEO_XB3 = {
  ecoservice: card({ id: 'ecoservice', title: '自然环境的服务功能', fig: '第一章', color: '#c5d7c4', start: '先看自然环境为人类提供食物、淡水等资源的供给服务。',
    need: '区分供给、调节、文化、支撑服务，并理解自然资源属性与环境问题成因',
    actions: [['supply', '供给服务'], ['regulating', '调节服务'], ['cultural', '文化服务'], ['supporting', '支撑服务'], ['environment', '资源与环境问题']], fn: ecoService,
    predict: { q: '森林涵养水源、净化水质属于自然环境的哪种服务？', options: ['调节服务', '供给服务', '文化服务'], answer: 0, hint: '调节气候、涵养水源、净化水质属于调节功能' },
    quote: '自然环境是人类生存和发展的基础，为人类提供供给服务、调节服务、文化服务和支撑服务。',
    why: '供给服务提供食物、淡水、木材、矿产等资源；调节服务调节气候、涵养水源、净化水质、减弱洪涝等；文化服务提供美学、休闲、精神体验和科研教育价值；支撑服务包括光合作用、土壤形成、养分循环和生物多样性维持，是其他服务的基础。自然资源具有有限性、地域性和多用性，人类活动超过环境承载与自净能力会造成资源枯竭、环境污染和生态破坏。',
    src: '人教版高中地理选择性必修3 第一章 自然环境与人类社会（教材第2～14页）' }),
  resourcesecurity: card({ id: 'resourcesecurity', title: '资源安全与国家安全', fig: '第二章', color: '#b9d3d8', start: '先理解资源安全对国家安全的含义。',
    need: '说明资源安全含义、中国能源安全、耕地粮食安全和海洋空间资源开发',
    actions: [['concept', '资源安全'], ['energy', '能源安全'], ['food', '耕地与粮食安全'], ['ocean', '海洋空间资源']], fn: resourceSecurity,
    predict: { q: '保障我国粮食安全的基础是？', options: ['严格保护耕地、提高耕地质量', '大量开垦草原和湿地', '完全依赖进口粮食'], answer: 0, hint: '耕地是粮食生产的基础' },
    quote: '资源安全是指一个国家或地区可以持续、稳定、及时、足量地获取所需自然资源的状态。',
    why: '资源安全是国家安全的重要组成部分。中国能源资源总量丰富但人均不足、消费结构以煤炭为主，要保障供应并推动清洁低碳转型；耕地是粮食生产基础，要严格保护耕地、守住耕地红线，依靠科技提高单产；海洋空间资源开发要科学规划、保护生态、维护海洋权益。资源安全关系经济社会可持续发展。',
    src: '人教版高中地理选择性必修3 第二章 资源安全与国家安全（教材第22～54页）' }),
  environmentsecurity: card({ id: 'environmentsecurity', title: '环境安全与国家安全', fig: '第三章', color: '#d7c2b4', start: '先看环境污染与突发环境事件的影响。',
    need: '说明环境污染、生态保护、全球气候变化与环境安全的关系及应对',
    actions: [['pollution', '环境污染'], ['ecology', '生态保护'], ['climate', '全球气候变化'], ['risk', '环境安全风险']], fn: environmentSecurity,
    predict: { q: '全球变暖对国家安全的主要风险不包括？', options: ['海平面下降使沿海平原扩大', '极端天气增多', '冰川融化、水资源变化'], answer: 0, hint: '全球变暖使冰川融化和海平面上升' },
    quote: '环境安全是国家安全的重要组成部分，关系人民健康、经济社会可持续发展和国家长治久安。',
    why: '环境污染和突发环境事件可能损害人体健康、破坏生态系统；生态退化会削弱生态服务功能，威胁生态安全。全球变暖导致冰川融化、海平面上升、极端天气增多，影响粮食、水资源和生态安全。应对要划定生态保护红线、建设自然保护地和生态屏障，节能减排、发展清洁能源、增加碳汇，并提高环境风险预警和应急处置能力。',
    src: '人教版高中地理选择性必修3 第三章 环境安全与国家安全（教材第58～90页）' }),
  greenstrategy: card({ id: 'greenstrategy', title: '保障国家安全的资源环境战略与行动', fig: '第四章', color: '#d5c6ac', start: '先理解走向生态文明的核心要求。',
    need: '说出生态文明内涵、国家战略与政策、国际合作原则和公众参与方式',
    actions: [['ecology', '走向生态文明'], ['policy', '国家战略与政策'], ['cooperation', '国际合作'], ['action', '公众参与']], fn: greenStrategy,
    predict: { q: '应对全球气候变化等全球性环境问题，应坚持的原则是？', options: ['共同但有区别的责任原则', '各国只考虑本国利益', '发展中国家不参与减排'], answer: 0, hint: '发达国家与发展中国家承担共同但有区别的责任' },
    quote: '坚持人与自然和谐共生，走生产发展、生活富裕、生态良好的文明发展道路。',
    why: '走向生态文明要尊重自然、顺应自然、保护自然，坚持绿水青山就是金山银山。国家通过可持续发展战略、生态保护红线、资源环境法律法规与规划等保障资源环境安全。全球性环境问题需要国际合作，坚持共同但有区别的责任原则。公众通过绿色消费、垃圾分类、节约资源和低碳生活参与，形成政府、企业、社会组织和公众共同参与的治理格局。',
    src: '人教版高中地理选择性必修3 第四章 保障国家安全的资源、环境战略与行动（教材第94～108页）' }),
};