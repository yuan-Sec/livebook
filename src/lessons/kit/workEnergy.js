// 必修第二册第八章「机械能守恒定律」共用模型：功与功率、重力势能、动能定理、机械能守恒。
// 纯函数，零依赖；G0 取 9.8 m/s²。

export const G0 = 9.8;

/** 恒力做功 W = F·l·cosα（α 为力与位移夹角，单位度） */
export function work(F, l, angleDeg) {
  return F * l * Math.cos((angleDeg * Math.PI) / 180);
}

/** 平均功率 P = W/t 与 P = F·v·cosα */
export function powerFromWork(W, t) {
  return t > 0 ? W / t : 0;
}
export function powerFromForce(F, v, angleDeg = 0) {
  return F * v * Math.cos((angleDeg * Math.PI) / 180);
}

/** 重力做功 WG = mg(h1 - h2)，与路径无关 */
export function gravityWork(m, h1, h2, g = G0) {
  return m * g * (h1 - h2);
}

/** 重力势能 Ep = mgh（相对所选参考平面） */
export function potentialEnergy(m, h, g = G0) {
  return m * g * h;
}

/** 动能 Ek = ½mv² */
export function kineticEnergy(m, v) {
  return 0.5 * m * v * v;
}

/** 动能定理核验：合力做功 = 末动能 - 初动能 */
export function kineticTheorem(m, v1, v2) {
  return { W: kineticEnergy(m, v2) - kineticEnergy(m, v1), dEk: kineticEnergy(m, v2) - kineticEnergy(m, v1) };
}

/** 光滑水平面受恒力 F 作用位移 l 后的末速度 v2 = sqrt(v1² + 2Fl/m) */
export function speedAfterWork(m, v1, W) {
  return Math.sqrt(Math.max(0, v1 * v1 + (2 * W) / m));
}

/** 光滑轨道上由高度 h1 静止下滑到 h2 的速度 v = sqrt(2g(h1-h2)) */
export function slideSpeed(h1, h2, g = G0) {
  return Math.sqrt(Math.max(0, 2 * g * (h1 - h2)));
}

/** 单摆从最大偏角 θ 摆至最低点的速度 v = sqrt(2gl(1-cosθ)) */
export function pendulumBottomSpeed(l, thetaDeg, g = G0) {
  return Math.sqrt(Math.max(0, 2 * g * l * (1 - Math.cos((thetaDeg * Math.PI) / 180))));
}

/**
 * 有摩擦下滑过程中的能量分配：
 * 初态 Ep1=mgh1，末态 Ek=Ep1-f·s，耗散 Q=f·s，末态 Ep2=mgh2
 */
export function slideWithFriction(m, h1, h2, s, f, g = G0) {
  const Ep1 = potentialEnergy(m, h1, g);
  const Ep2 = potentialEnergy(m, h2, g);
  const Q = Math.max(0, f * s);
  const Ek = Math.max(0, Ep1 - Ep2 - Q);
  return { Ep1, Ep2, Q, Ek, E: Ek + Ep2, conserved: Q < 1e-9 };
}
