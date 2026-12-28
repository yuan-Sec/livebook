// 选必2结构模型批次十一：键参数、金属键、晶胞均摊法、混合型晶体石墨。
export function bondParams(kind) {
  const map = {
    energy: { data: 'C—C 347.7、C=C 615、C≡C 812 kJ·mol⁻¹', rule: '键能越大，共价键越牢固，分子越稳定', note: '键能是气态分子中断开1 mol化学键生成气态原子所吸收的能量' },
    length: { data: 'C—C 154、C=C 133、C≡C 120 pm', rule: '同种原子间键长越短，键能越大，共价键越牢固', note: '键长和键角可通过晶体X射线衍射实验测定' },
    angle: { data: 'CO₂ 180°、H₂O 105°、CH₄ 109°28′', rule: '键角决定分子的空间构型，体现共价键的方向性', note: 'CO₂为直线形，H₂O为V形，CH₄为正四面体形' },
  };
  if (!map[kind]) throw new RangeError('未知键参数');
  return map[kind];
}

export function metalBond(step) {
  const map = {
    sea: { title: '电子气理论', text: '金属原子脱落的价电子形成遍布整块晶体的“电子气”，被所有原子共用', note: '金属键本质是金属阳离子与自由电子之间的强烈相互作用' },
    ductility: { title: '延展性', text: '金属受外力时原子层相对滑动，电子气仍能维系金属键', note: '电子头像轴承滚珠般润滑，使金属不易断裂，具有良好延展性' },
    conduct: { title: '导电与导热', text: '自由电子在电场中定向移动形成电流；受热后电子运动加剧、碰撞频繁', note: '金属导电性良好，温度升高时电导率下降' },
  };
  if (!map[step]) throw new RangeError('未知金属键内容');
  return map[step];
}

export function unitCell(item) {
  const map = {
    corner: { share: '1/8', formula: '顶角原子被8个晶胞共用', note: '晶胞顶角上的原子对本晶胞贡献1/8' },
    edge: { share: '1/4', formula: '棱上原子被4个晶胞共用', note: '晶胞棱上的原子对本晶胞贡献1/4' },
    face: { share: '1/2', formula: '面上原子被2个晶胞共用', note: '晶胞面上的原子对本晶胞贡献1/2' },
    body: { share: '1', formula: '晶胞内部原子完全属于本晶胞', note: '晶胞内部原子贡献1' },
    copper: { share: '4个', formula: '8×1/8+6×1/2=4', note: '金属铜面心立方晶胞含4个铜原子' },
    nacl: { share: '4个Na⁺、4个Cl⁻', formula: '每个晶胞含4个NaCl单元', note: 'NaCl晶胞中Na⁺、Cl⁻均按面心与棱/顶角位置均摊，比例1:1' },
    diamond: { share: '8个C', formula: '顶角8×1/8+面心6×1/2+体内4=8', note: '金刚石晶胞中每个C与4个C成键，晶胞平均含8个C原子' },
  };
  if (!map[item]) throw new RangeError('未知晶胞均摊项目');
  return map[item];
}

export function graphite(step) {
  const map = {
    layer: { text: '石墨层内碳原子sp²杂化，形成平面六元并环结构，C—C核间距142 pm', note: '每个碳原子与3个相邻碳成键，配位数为3，键角约120°' },
    between: { text: '层间距离335 pm，层与层之间靠范德华力维系，容易相对滑动', note: '层间作用弱，所以石墨质软、可作润滑剂和铅笔芯' },
    electron: { text: '每个C有一个未参与杂化的2p电子，p轨道垂直碳平面并相互重叠', note: '电子可在整个碳原子平面内运动，石墨沿平面方向导电' },
    mixed: { text: '石墨既有共价键二维平面，又有层间范德华力，属于混合型晶体', note: '石墨不是单纯共价晶体或分子晶体，是过渡型/混合型晶体' },
  };
  if (!map[step]) throw new RangeError('未知石墨结构步骤');
  return map[step];
}