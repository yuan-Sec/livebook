// 批次十一数据：键参数、金属键电子气、晶胞均摊法与混合型晶体石墨。
import { bondParams, metalBond, unitCell, graphite } from './chemModels11.js';
const head = (g, t) => { g.fillStyle = '#26424c'; g.font = 'bold 30px "Microsoft YaHei",sans-serif'; g.textAlign = 'left'; g.fillText(t, 45, 56); };
const panel = (g, x, y, w, h, color, title, text) => { g.fillStyle = color; g.globalAlpha = .78; g.fillRect(x, y, w, h); g.globalAlpha = 1; g.fillStyle = '#263b44'; g.font = 'bold 27px "Microsoft YaHei"'; g.textAlign = 'center'; g.fillText(title, x + w / 2, y + 42); g.font = '23px "Microsoft YaHei"'; g.fillText(text, x + w / 2, y + 86); };
const footer = (g, text) => { g.fillStyle = '#546873'; g.font = '22px "Microsoft YaHei"'; g.textAlign = 'center'; g.fillText(text, 450, 552); };
const blend = (g, W, H, title, c1, p1, c2, p2, bTitle, bText, foot) => { head(g, title); panel(g, 70, 130, 350, 155, c1, p1[0], p1[1]); panel(g, 480, 130, 350, 155, c2, p2[0], p2[1]); panel(g, 70, 330, 760, 170, '#e8e0ca', bTitle, bText); footer(g, foot); };
export const CHEM_EXTRAS11 = {
  bondparams: {
    id: 'bondparams', title: '键参数：键能、键长与键角', bench: '切换键能、键长、键角，比较碳碳单键、双键、三键及CO₂、H₂O、CH₄的分子构型。',
    need: '用键能、键长和键角说明共价键强弱与分子空间结构', start: '先比较C—C、C=C、C≡C的键能。',
    modelNote: '键能、键长数据取自教材表2-1、表2-2；数值为平均值，键角为近似值。',
    initial: () => ({ kind: 'energy', seen: new Set(['energy']) }),
    actions: [{ key: 'energy', label: '键能' }, { key: 'length', label: '键长' }, { key: 'angle', label: '键角' }],
    reduce: (s, key) => { const r = bondParams(key); return { state: { kind: key, seen: new Set([...s.seen, key]) }, label: `观察${key === 'energy' ? '键能' : key === 'length' ? '键长' : '键角'}`, result: `${r.data}；${r.rule}`, status: `${r.data}。${r.rule}。${r.note}` }; },
    done: s => s.seen.size >= 3,
    status: s => { const r = bondParams(s.kind); return [r.data, r.rule, r.note]; },
    render: (g, W, H, s) => { const r = bondParams(s.kind); const t = s.kind === 'energy' ? '键能：键的强弱' : s.kind === 'length' ? '键长：键越短通常越强' : '键角：分子的空间构型'; blend(g, W, H, '共价键的键参数', '#b8d6e8', [t, r.data], '#c6d8bb', ['规律', r.rule], t, r.note, 'C—C→C=C→C≡C：键长缩短、键能增大'); },
    predict: { q: '碳碳键长从单键、双键到三键依次减小，键能应如何变化？', options: ['依次增大', '依次减小', '不变'], answer: 0, hint: '同种原子间键长越短，键能越大' },
    conclusion: { quote: '键能是指气态分子中1 mol化学键解离成气态原子所吸收的能量；键长和键角的数值可通过晶体的X射线衍射实验获得。', why: 'C—C、C=C、C≡C的键长依次为154 pm、133 pm、120 pm，键长逐渐减小；键能依次为347.7、615、812 kJ·mol⁻¹，逐渐增大，说明键长越短共价键越牢固。键能越大，化学键越难断裂，分子越稳定。键角是相邻共价键之间的夹角，决定分子空间构型：CO₂键角180°为直线形，H₂O键角105°为V形，CH₄键角109°28′为正四面体形。', src: '人教版高中化学选择性必修2 第二章第一节 共价键（教材第37～38页）' },
  },
  metalbond: {
    id: 'metalbond', title: '金属键与自由电子：延展性和导电性', bench: '依次观察电子气模型、金属原子层滑动和电场中自由电子定向移动，解释金属的延展性与导电性。',
    need: '用电子气理论解释金属键、延展性、导电性和温度对导电性的影响', start: '先观察金属晶体中的电子气模型。',
    modelNote: '电子气模型为教学示意，不表示自由电子的真实轨迹；金属键不是共价键或离子键。',
    initial: () => ({ step: 'sea', seen: new Set(['sea']) }),
    actions: [{ key: 'sea', label: '电子气模型' }, { key: 'ductility', label: '原子层滑动' }, { key: 'conduct', label: '导电与导热' }],
    reduce: (s, key) => { const r = metalBond(key); return { state: { step: key, seen: new Set([...s.seen, key]) }, label: '观察金属键模型', result: `${r.title}：${r.text}`, status: `${r.title}：${r.text}。${r.note}` }; },
    done: s => s.seen.size >= 3,
    status: s => { const r = metalBond(s.step); return [`${r.title}`, r.text, r.note]; },
    render: (g, W, H, s) => { const r = metalBond(s.step); blend(g, W, H, '金属键的电子气理论', '#c6d8bb', [r.title, s.step === 'sea' ? '阳离子+自由电子' : s.step === 'ductility' ? '原子层相对滑动' : '电子定向移动'], '#d8c6ba', ['现象/解释', s.step === 'sea' ? '电子被所有原子共用' : s.step === 'ductility' ? '仍保持金属键' : '导电、导热'], s.step === 'ductility' ? '为什么金属有延展性？' : s.step === 'conduct' ? '温度升高导电性下降' : '金属键的本质', r.note, '电子气像润滑剂，使金属具有延展性；自由电子定向移动形成电流'); },
    predict: { q: '金属受到外力时原子层发生相对滑动为什么不易断裂？', options: ['电子气仍能维系金属键', '原子之间形成共价键', '金属键完全消失'], answer: 0, hint: '弥漫在原子间的电子气起润滑作用' },
    conclusion: { quote: '该理论把金属键描述为金属原子脱落下来的价电子形成遍布整块晶体的“电子气”，被所有原子所共用，从而把所有的金属原子维系在一起。', why: '金属原子脱落的价电子形成自由电子，遍布整块晶体，与金属阳离子之间的强烈作用和电子气共同维系金属键。金属受外力作用时，各原子层相对滑动，但不会改变原来的排列方式，电子气起类似润滑剂的作用，所以金属有良好延展性。自由电子在电场中定向移动形成电流，因此金属导电；温度升高时自由电子与金属原子碰撞频繁，电导率随温度升高而降低。', src: '人教版高中化学选择性必修2 第三章第三节 金属晶体与离子晶体（教材第86～87页）' },
  },
  unitcell: {
    id: 'unitcell', title: '晶胞均摊法：微粒数怎么算', bench: '依次点击顶角、棱、面、体内以及Cu、NaCl、金刚石晶胞，计算一个晶胞平均占有的微粒数。',
    need: '掌握晶胞顶角1/8、棱1/4、面1/2、体内1的均摊规则并进行简单计算', start: '先观察晶胞顶角原子的均摊。',
    modelNote: '晶胞必须是能反映晶体结构的最小平行六面体重复单元；计算结果为平均值，不是视觉上看到的所有球都归一个晶胞。',
    initial: () => ({ item: 'corner', seen: new Set(['corner']) }),
    actions: [{ key: 'corner', label: '顶角1/8' }, { key: 'edge', label: '棱1/4' }, { key: 'face', label: '面1/2' }, { key: 'body', label: '体内1' }, { key: 'copper', label: 'Cu晶胞' }, { key: 'nacl', label: 'NaCl晶胞' }, { key: 'diamond', label: '金刚石晶胞' }],
    reduce: (s, key) => { const r = unitCell(key); return { state: { item: key, seen: new Set([...s.seen, key]) }, label: `计算${key}`, result: `${r.formula}；平均${r.share}`, status: `${r.formula}，平均${r.share}。${r.note}` }; },
    done: s => s.seen.size >= 7,
    status: s => { const r = unitCell(s.item); return [r.formula, `平均${r.share}`, r.note]; },
    render: (g, W, H, s) => { const r = unitCell(s.item); blend(g, W, H, '晶胞的均摊法', '#b8d6e8', [s.item === 'corner' ? '顶角' : s.item === 'edge' ? '棱上' : s.item === 'face' ? '面上' : s.item === 'body' ? '体内' : '晶胞', r.share], '#c6d8bb', ['计算', r.formula], '均摊规则：顶角1/8、棱1/4、面1/2、体内1', r.note, '一个晶胞平均占有的微粒数按共用情况均摊计算'); },
    predict: { q: '面心立方铜晶胞含8个顶角原子和6个面心原子，一个晶胞含几个Cu原子？', options: ['4个', '14个', '6个'], answer: 0, hint: '8×1/8 + 6×1/2' },
    conclusion: { quote: '晶胞的顶角原子是8个晶胞共用的，晶胞棱上的原子是4个晶胞共用的，晶胞面上的原子是两个晶胞共用的……金属铜的一个晶胞的原子数＝8×1/8＋6×1/2＝4。', why: '均摊法：顶角原子被8个晶胞共用，对本晶胞贡献1/8；棱上原子被4个晶胞共用，贡献1/4；面上原子被2个晶胞共用，贡献1/2；体内原子完全属于本晶胞，贡献1。铜面心立方晶胞含8个顶角、6个面心Cu原子，平均含8×1/8+6×1/2=4个Cu。NaCl晶胞中Na⁺与Cl⁻按各自位置均摊后各4个，含4个NaCl单元；金刚石晶胞平均含8个C原子。', src: '人教版高中化学选择性必修2 第三章第一节 物质的聚集状态与晶体的常识（教材第73～75页）' },
  },
  graphite: {
    id: 'graphite', title: '混合型晶体：石墨为什么能导电又质软？', bench: '依次观察石墨层内六元环、层间范德华力、未杂化p电子与混合型晶体特征。',
    need: '说明石墨层内sp²杂化、层间范德华力、自由电子导电及混合型晶体属性', start: '先观察石墨层内的平面六元并环结构。',
    modelNote: '层内与层间距离按教材图3-32标注（142 pm、335 pm）；图中不逐个绘制全部碳原子。',
    initial: () => ({ step: 'layer', seen: new Set(['layer']) }),
    actions: [{ key: 'layer', label: '层内六元环' }, { key: 'between', label: '层间作用力' }, { key: 'electron', label: '未杂化p电子' }, { key: 'mixed', label: '混合型晶体' }],
    reduce: (s, key) => { const r = graphite(key); return { state: { step: key, seen: new Set([...s.seen, key]) }, label: '观察石墨结构', result: r.text, status: `${r.text}。${r.note}` }; },
    done: s => s.seen.size >= 4,
    status: s => { const r = graphite(s.step); return [r.text, r.note]; },
    render: (g, W, H, s) => { const r = graphite(s.step); blend(g, W, H, '混合型晶体石墨', '#a8a8a8', ['层内', s.step === 'between' ? '层间335 pm' : s.step === 'electron' ? 'sp²+p电子' : '平面六元环'], '#c6d8bb', ['性质', s.step === 'between' ? '层间易滑动：质软' : s.step === 'electron' ? '沿层方向导电' : s.step === 'mixed' ? '混合型晶体' : '层内共价键142 pm'], '结构与性质', r.text, `${r.note} · 石墨介于共价晶体、分子晶体与金属晶体之间`); },
    predict: { q: '石墨能够沿着碳原子平面方向导电，主要因为？', options: ['层内未参与杂化的p电子可在平面内运动', '层间存在很强的共价键', '石墨是分子晶体'], answer: 0, hint: '层内每个C剩余一个p电子，p轨道相互平行重叠' },
    conclusion: { quote: '石墨不同于金刚石，它的碳原子不像金刚石中的碳原子那样呈sp³杂化，而是呈sp²杂化，形成平面六元并环结构……晶体的层内碳原子的核间距为142 pm，层间距离为335 pm，说明层间没有化学键相连，是靠范德华力维系的。', why: '石墨层内每个碳原子sp²杂化，与3个相邻碳形成共价键，构成平面六元并环结构，层内C—C距离142 pm，配位数为3。层间距离335 pm，层与层靠较弱的范德华力维系，受力时容易相对滑动，所以石墨质软、可作润滑剂。每个碳原子还有一个未参与杂化的2p电子，其p轨道垂直于碳平面并相互平行重叠，电子可在整个碳平面内运动，因此石墨沿层方向导电；层间电子不能自由跳跃，垂直方向不导电。石墨属于混合型晶体，不是单纯的共价晶体或分子晶体。', src: '人教版高中化学选择性必修2 第三章第三节 金属晶体与离子晶体 · 混合型晶体石墨（教材第90页）' },
  },
};