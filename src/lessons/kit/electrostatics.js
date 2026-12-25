// 必修第三册第九、十章共用模型：库仑定律、电场强度、电势能/电势、电势差、匀强电场、带电粒子偏转。
// 纯函数，零依赖。静电力常量 k = 8.9875517923e9 N·m²/C²（教材取 9.0e9）。

export const K_E = 8.9875517923e9;
export const K_TEXT = 9.0e9;
export const E_CHARGE = 1.602176634e-19;

/** 库仑定律：F = k·|q1·q2|/r²，同号斥、异号引 */
export function coulombForce(q1, q2, r, k = K_E) {
  return { F: (k * Math.abs(q1 * q2)) / (r * r), repulsive: q1 * q2 > 0 };
}

/** 点电荷场强 E = kQ/r²（带符号，Q>0 时沿径向向外） */
export function pointField(Q, r, k = K_E) {
  return (k * Q) / (r * r);
}

/** 试探电荷受力 F = qE，场强定义 E = F/q（与试探电荷无关） */
export function fieldForce(q, E) {
  return q * E;
}

/** 匀强电场中静电力做功 W = qEd（d 为沿电场方向位移），与路径无关 */
export function fieldWork(q, E, d) {
  return q * E * d;
}

/** 电势能 Ep = qφ，ΔEp = q(φB−φA) = −WAB */
export function electricPotentialEnergy(q, phi) {
  return q * phi;
}

/** 电势差 UAB = φA−φB = WAB/q */
export function potentialDifference(WAB, q) {
  return WAB / q;
}

/** 匀强电场 U = Ed，E = U/d */
export function uniformField(U, d) {
  return U / d;
}

/** 带电粒子在加速电压 U 下由静止获得的动能与速度 qU = ½mv² */
export function acceleratedSpeed(q, U, m) {
  return Math.sqrt(Math.max(0, (2 * Math.abs(q * U)) / m));
}

/**
 * 带电粒子垂直射入匀强电场后的类平抛偏转：
 * y = qUl²/(2mdv₀²)，tanθ = qUl/(mdv₀²)
 */
export function deflection(q, U, l, d, m, v0) {
  const E = U / d;
  const a = (q * E) / m;
  const t = l / v0;
  const y = 0.5 * a * t * t;
  const vy = a * t;
  return { y, vy, tanTheta: vy / v0, t };
}
