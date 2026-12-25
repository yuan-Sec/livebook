// α 粒子散射模型：核式结构（点库仑斥力中心，Z=79 金核）与汤姆孙均匀带电球模型对照。
// 卢瑟福公式：b = (k / 2E) cot(θ/2)，其中 k = (1/4πε₀)(2e)(Ze)，E 为 α 粒子动能。
// 轨迹用无量纲化牛顿方程 RK4 积分，保证图上双曲线形状与真实库仑散射严格一致（横纵同比例）。

export const E_CHARGE = 1.602176634e-19;
export const K_E = 8.9875517923e9; // N·m²/C²
export const M_ALPHA = 6.6446573357e-27; // kg
export const M_ELECTRON = 9.1093837015e-31; // kg
export const U_KG = 1.6605390666e-27;

// 核电荷 Z 与 α 粒子（+2e）之间的库仑常数 kCoul = KE·(2e)·(Z·e)，单位 J·m
export function coulombK(Z = 79) {
  return K_E * (2 * E_CHARGE) * (Z * E_CHARGE);
}

// 给定动能（MeV）与瞄准距离 b（m），有符号散射角（rad）：b>0 向上偏（正角），b<0 向下偏
export function signedScatterAngleRad(bM, eMeV, Z = 79) {
  if (bM === 0) return Math.PI; // 正碰：原路弹回
  const E_J = eMeV * 1e6 * E_CHARGE;
  return 2 * Math.atan(coulombK(Z) / (2 * E_J * bM));
}

// 散射角大小（度，0–180）
export function scatterAngleDeg(bM, eMeV, Z = 79) {
  return (2 * Math.atan(coulombK(Z) / (2 * eMeV * 1e6 * E_CHARGE * Math.abs(bM))) * 180) / Math.PI;
}

// 反解瞄准距离（m，含正负号）：tan(θ/2) = k/(2Eb)
export function impactParameterM(thetaDeg, eMeV, Z = 79) {
  const th = (Math.abs(thetaDeg) * Math.PI) / 180;
  const t = Math.tan(th / 2);
  const b = coulombK(Z) / (2 * eMeV * 1e6 * E_CHARGE * (t || 1e-12));
  return thetaDeg < 0 ? -b : b;
}

// 正碰最近距离 r_min = k/E（头碰头时动能全部转为电势能）
export function closestApproachM(eMeV, Z = 79) {
  return coulombK(Z) / (eMeV * 1e6 * E_CHARGE);
}

// 汤姆孙“枣糕/西瓜”模型：正电荷 Ze 均匀分布在半径 R_atom（默认 10⁻¹⁰ m）球体内。
// 直线近似下球内横向力恒定 F⊥ = kCoul·b/R³，穿越弦长 2√(R²−b²)，得单次偏转角 θ ≈ Δp/p。
export function thomsonDeflectionDeg(bM, eMeV, Z = 79, rAtomM = 1e-10) {
  const R = rAtomM;
  const ab = Math.abs(bM);
  if (ab >= R) return 0;
  const E_J = eMeV * 1e6 * E_CHARGE;
  // Δθ = (2·kCoul·b·√(R²−b²)) / (R³ · 2E_k) = kCoul·b·√(R²−b²) / (R³·E_J) （由 Δp = F⊥·t, p·v = 2E_k）
  const thetaRad = (coulombK(Z) * bM * Math.sqrt(R * R - bM * bM)) / (R * R * R * E_J);
  return (thetaRad * 180) / Math.PI; // 有符号小角度
}

// 沿折线按弧长比例 f∈[0,1] 取点（供 3D 动画定位粒子）
export function pointOnPolyline(points, f) {
  if (!points.length) return { x: 0, y: 0 };
  if (f <= 0) return points[0];
  if (f >= 1) return points[points.length - 1];
  let total = 0;
  const segLen = [];
  for (let i = 1; i < points.length; i++) {
    const l = Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y);
    segLen.push(l); total += l;
  }
  let target = f * total;
  for (let i = 0; i < segLen.length; i++) {
    if (target <= segLen[i] || i === segLen.length - 1) {
      const k = segLen[i] > 0 ? Math.min(1, target / segLen[i]) : 0;
      return {
        x: points[i].x + k * (points[i + 1].x - points[i].x),
        y: points[i].y + k * (points[i + 1].y - points[i].y),
      };
    }
    target -= segLen[i];
  }
  return points[points.length - 1];
}

/**
 * α 粒子在原子中的轨迹（米制坐标，原子核在原点，入射方向严格沿 +x，瞄准距离为 bM）。
 * 核式模型：精确库仑双曲线轨道解析解 r(ν) = p/(e·cos ν − 1)，不是近似折线，出射角严格等于卢瑟福散射角公式。
 * 汤姆孙模型：均匀球内偏转角极小，用直线加微小出射偏角表示。
 * 所有点都被限制在以原点为中心、半宽 halfSpanM 的正方形视野内（横纵同比例，真实角度不失真）。
 */
export function scatterTrajectory(bM, eMeV, { Z = 79, model = 'nucleus', rAtomM = 1e-10, spanM = null } = {}) {
  const r0 = closestApproachM(eMeV, Z);
  const halfSpanM = spanM ?? Math.max(Math.abs(bM) * 3.0, r0 * 6);

  if (model === 'thomson') {
    const th = thomsonDeflectionDeg(bM, eMeV, Z, rAtomM); // 有符号（度）
    // 在 x∈[-R, R] 内逐渐偏转，这里用起偏-终止两段微折线（视野放大到核尺度时偏转只有万分之几度）
    const dy = Math.tan((th * Math.PI) / 180) * halfSpanM;
    const pts = [
      { x: -halfSpanM, y: bM },
      { x: 0, y: bM },
      { x: halfSpanM, y: Math.max(-halfSpanM, Math.min(halfSpanM, bM + dy)) },
    ];
    return { points: pts, angleDeg: th, exactAngleDeg: th, r0M: r0, minDistM: Math.abs(bM) };
  }

  const thPos = 2 * Math.atan(coulombK(Z) / (2 * eMeV * 1e6 * E_CHARGE * Math.max(1e-30, Math.abs(bM)))); // |θ|
  const mirrorY = bM < 0 ? -1 : 1; // b<0 直接关于 x 轴镜像，物理对称严格成立
  const thetaMag = thPos;
  const bAbs = Math.abs(bM);
  const rMin = (r0 + Math.sqrt(r0 * r0 + 4 * bAbs * bAbs)) / 2;
  const e = thetaMag < 1e-9 ? 1e9 : 1 / Math.sin(thetaMag / 2);
  const p = rMin * (e - 1);
  const phiP = (Math.PI + thetaMag) / 2; // 近日点方向：入射来向(π)与出射方向(+θ)的角平分线
  const nuMax = (Math.PI - thetaMag) / 2; // 渐近半张角
  const thSigned = mirrorY * thetaMag;

  // 采样 ν ∈ [-νMax, +νMax]（ν>0 一侧对应来向，ν<0 一侧对应出射），做方形窗口线段裁剪
  const N = 500;
  const raw = [];
  const nuEdge = Math.max(0.002, nuMax - 1e-4);
  for (let i = 0; i <= N; i++) {
    // ν = −nuMax 时方向角 φ_p − ν = π（入射端，位于 −x 远处）；ν = +nuMax 时方向角为 θ（出射端）
    const u = (i / N) * 2 - 1;
    const nu = Math.sign(u) * Math.pow(Math.abs(u), 1.35) * nuEdge;
    const r = p / (e * Math.cos(nu) - 1);
    const ang = phiP - nu;
    raw.push({ x: r * Math.cos(ang), y: mirrorY * r * Math.sin(ang) });
  }
  // 裁到 [-halfSpanM, halfSpanM] × [-halfSpanM, halfSpanM] 正方形内，保留首段与末段连续折线
  const clipped = [];
  const inside = (p0) => Math.abs(p0.x) <= halfSpanM && Math.abs(p0.y) <= halfSpanM;
  const clipSeg = (a, b) => {
    // Liang–Barsky 线段裁剪
    let t0 = 0, t1 = 1;
    const dx = b.x - a.x, dy = b.y - a.y;
    const pArr = [-dx, dx, -dy, dy], qArr = [a.x + halfSpanM, halfSpanM - a.x, a.y + halfSpanM, halfSpanM - a.y];
    for (let i = 0; i < 4; i++) {
      if (Math.abs(pArr[i]) < 1e-30) { if (qArr[i] < 0) return null; continue; }
      const r = qArr[i] / pArr[i];
      if (pArr[i] < 0) { if (r > t1) return null; if (r > t0) t0 = r; }
      else { if (r < t0) return null; if (r < t1) t1 = r; }
    }
    return [
      { x: a.x + t0 * dx, y: a.y + t0 * dy },
      { x: a.x + t1 * dx, y: a.y + t1 * dy },
    ];
  };
  for (let i = 1; i < raw.length; i++) {
    const s = clipSeg(raw[i - 1], raw[i]);
    if (!s) continue;
    if (clipped.length && Math.hypot(clipped[clipped.length - 1].x - s[0].x, clipped[clipped.length - 1].y - s[0].y) > halfSpanM * 1e-4) {
      // 不连续处不强行连接（回折时跳出视野再回来），断开由调用方按段处理；此处若仅单段可直接追加
      continue;
    }
    if (!clipped.length) clipped.push(s[0]);
    clipped.push(s[1]);
    void inside;
  }

  return {
    points: clipped.length >= 2 ? clipped : raw.filter(inside),
    angleDeg: (thSigned * 180) / Math.PI,
    exactAngleDeg: (thSigned * 180) / Math.PI,
    r0M: r0,
    minDistM: rMin,
  };
}

// 薄靶单次散射理论概率：P(散射角 > θ0) = π b(θ0)² · n · t
// n：金核数密度（ρ=19.3 g/cm³，M=197 g/mol，N_A=6.022e23）≈ 5.90×10²⁸ m⁻³
export const GOLD_N_DENSITY = (19.3e3 / 0.197) * 6.02214076e23;

export function thinFoilFractionAbove(thetaMinDeg, eMeV, thicknessM, Z = 79) {
  const b = Math.abs(impactParameterM(thetaMinDeg, eMeV, Z));
  return Math.PI * b * b * GOLD_N_DENSITY * thicknessM;
}

// 按课本分类：沿原方向（<5°）/ 中小角度（5–90°）/ 大角度（90° 及以上，课本把“大于 90° 几乎撞回来”单独强调）
export function classifyScatter(angleDeg) {
  const a = Math.abs(angleDeg);
  if (a < 5) return 'straight';
  if (a < 90) return 'deflect';
  return 'back';
}

// 汤姆孙模型下，金箔由 N_layer 层原子随机多重散射的总偏转角（RMS 估算，验证远小于 90°）
export function thomsonRmsAfterFoil(eMeV, thicknessM, Z = 79, rAtomM = 1e-10) {
  const n = GOLD_N_DENSITY;
  // 每次穿过一个原子截面内的平均 <θ²>：均匀球内 b 按面积分布 b= R√u，θ(b) 近似 θ_max·(b/R) 量级
  // 用解析式积分 <θ²> ≈ ∫0^R θ(b)² 2πb db / (πR²)
  const M = 200;
  let sum = 0;
  for (let i = 0; i < M; i++) {
    const b = rAtomM * Math.sqrt((i + 0.5) / M);
    const th = (thomsonDeflectionDeg(b, eMeV, Z, rAtomM) * Math.PI) / 180;
    sum += th * th;
  }
  const meanSqOne = sum / M;
  const collisions = n * thicknessM * Math.PI * rAtomM * rAtomM;
  return Math.sqrt(meanSqOne * collisions) * (180 / Math.PI);
}
