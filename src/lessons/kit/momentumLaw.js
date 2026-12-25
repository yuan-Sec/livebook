// 选择性必修第一册第一章：动量、冲量、碰撞、反冲（与 kit/momentum.js 的气垫导轨模型区分）。
export function momentum(m, v) {
  return m * v;
}

export function impulse(F, t) {
  return F * t;
}

export function momentumChange(m, v1, v2) {
  return m * (v2 - v1);
}

export function averageForce(m, v1, v2, t) {
  return momentumChange(m, v1, v2) / t;
}

// 一维碰撞（恢复系数 e）：e=1 弹性，e=0 完全非弹性（粘在一起），0<e<1 一般非弹性
export function collisionFinal(m1, v1, m2, v2, e) {
  const M = m1 + m2;
  return {
    v1: ((m1 - e * m2) * v1 + (1 + e) * m2 * v2) / M,
    v2: ((m2 - e * m1) * v2 + (1 + e) * m1 * v1) / M,
  };
}

export function collisionEnergy(m1, v1, m2, v2, e) {
  const f = collisionFinal(m1, v1, m2, v2, e);
  const before = 0.5 * m1 * v1 * v1 + 0.5 * m2 * v2 * v2;
  const after = 0.5 * m1 * f.v1 * f.v1 + 0.5 * m2 * f.v2 * f.v2;
  return { before, after, loss: before - after, v1: f.v1, v2: f.v2 };
}

// 压缩弹簧释放：两车由静止分开，总动量为 0
export function springSplit(m1, m2, E) {
  const v1 = Math.sqrt((2 * E * m2) / (m1 * (m1 + m2)));
  const v2 = -Math.sqrt((2 * E * m1) / (m2 * (m1 + m2)));
  return { v1, v2, p1: m1 * v1, p2: m2 * v2 };
}

// 火箭喷气：静止总质量中喷出 Δm 燃气（相对喷气前火箭速度 u），火箭质量 m 获得 Δv
export function rocketDeltaV(fuelMass, rocketMass, exhaustSpeed) {
  return (fuelMass * exhaustSpeed) / rocketMass;
}
