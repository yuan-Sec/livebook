// 选必2结构模型批次：σ/π键、杂化轨道、氢键、SiO2共价晶体与分子晶体堆积。
export function bondType(type) {
  const map = {
    ss: { bond: 'σ键', symmetry: '轴对称', overlap: 's-s 头碰头', example: 'H₂', note: '两个s轨道头碰头重叠，电子云沿键轴呈轴对称' },
    sp: { bond: 'σ键', symmetry: '轴对称', overlap: 's-p 头碰头', example: 'HCl', note: 'H的1s轨道与Cl的3p轨道头碰头重叠形成σ键' },
    ppsigma: { bond: 'σ键', symmetry: '轴对称', overlap: 'p-p 头碰头', example: 'Cl₂', note: '两个3p轨道沿键轴头碰头重叠形成p-p σ键' },
    ppi: { bond: 'π键', symmetry: '镜面对称', overlap: 'p-p 肩并肩', example: '乙烯C=C中的π键', note: 'p轨道肩并肩重叠，电子云分居键轴两侧，不能绕键轴旋转' },
    ethane: { bond: 'σ键', symmetry: '—', overlap: 'C—H、C—C单键', example: 'C₂H₆', note: '乙烷共7个σ键、0个π键' },
    ethene: { bond: 'σ键+π键', symmetry: '—', overlap: 'C—H、C—C', example: 'C₂H₄', note: '乙烯共5个σ键、1个π键，双键=1σ+1π' },
    ethyne: { bond: 'σ键+π键', symmetry: '—', overlap: 'C—H、C—C', example: 'C₂H₂', note: '乙炔共3个σ键、2个π键，三键=1σ+2π' },
  };
  if (!map[type]) throw new RangeError('未知共价键类型');
  return map[type];
}

export function hybridInfo(type) {
  const map = {
    sp: { count: 2, angle: '180°', geometry: '直线形', mix: '1个s轨道+1个p轨道', example: 'C₂H₂、CO₂', note: '两个sp杂化轨道夹角180°，用于形成σ键或容纳孤电子对' },
    sp2: { count: 3, angle: '120°', geometry: '平面三角形', mix: '1个s轨道+2个p轨道', example: 'C₂H₄、BF₃', note: '三个sp²杂化轨道位于同一平面，未参与杂化的p轨道可形成π键' },
    sp3: { count: 4, angle: '109°28′', geometry: '正四面体形', mix: '1个s轨道+3个p轨道', example: 'CH₄、H₂O、NH₃', note: '四个sp³杂化轨道指向正四面体四个顶点；H₂O、NH₃中有杂化轨道被孤电子对占据' },
  };
  if (!map[type]) throw new RangeError('未知杂化类型');
  return map[type];
}

export function hydrogenBond(type) {
  const map = {
    water: { motif: 'O—H…O', example: '冰中的水分子', neighbors: '4个相邻水分子', note: '每个水分子通过4个有方向性的氢键与相邻水分子相连，形成空隙较大的结构，冰的密度比水小' },
    hf: { motif: 'F—H…F', example: 'HF分子间', neighbors: '链状缔合', note: 'F—H…F氢键较强，使HF沸点反常升高' },
    nh3: { motif: 'N—H…N', example: 'NH₃分子间', neighbors: '分子间缔合', note: 'NH₃分子间存在氢键，沸点高于同族PH₃' },
    ethanol: { motif: 'O—H…O', example: '乙醇与水', neighbors: '互溶', note: '乙醇羟基与水分子之间形成氢键，因此乙醇与水可以互溶' },
  };
  if (!map[type]) throw new RangeError('未知氢键实例');
  return { ...map[type], strength: '比共价键弱，强于范德华力，不属于化学键' };
}

export function silicaStep(step) {
  const map = {
    tetra: { ratio: '四面体内1个Si与4个O相连', note: '每个Si采取sp³杂化，与4个O形成共价键，构成SiO₄四面体' },
    bridge: { ratio: 'Si:O=1:2', note: '每个O连接2个Si，作为桥氧把相邻硅氧四面体连接起来' },
    network: { ratio: 'Si:O=1:2，整块为三维网络', note: '硅氧四面体共顶连接成三维共价网络，晶体中不存在单个SiO₂分子' },
    property: { ratio: 'Si:O=1:2', note: '三维共价键使石英熔点约1710℃、硬度较大，SiO₂可用于制造光导纤维' },
  };
  if (!map[step]) throw new RangeError('未知SiO₂结构步骤');
  return map[step];
}

export function molecularCrystal(kind) {
  const map = {
    ice: { formula: 'H₂O', nearest: 4, force: '氢键（并有范德华力）', packing: '四面体开放结构', density: '密度比液态水小', note: '氢键有方向性，冰中每个水分子周围只有4个紧邻水分子，体系留有空隙' },
    dryice: { formula: 'CO₂', nearest: 12, force: '范德华力', packing: '分子密堆积', density: '密度比冰大', note: '干冰中每个CO₂分子周围有12个紧邻分子，常压下极易升华' },
  };
  if (!map[kind]) throw new RangeError('未知分子晶体');
  return map[kind];
}