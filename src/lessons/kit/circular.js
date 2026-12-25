// 圆周运动：线速度、角速度、周期、向心加速度与向心力；拱形/凹形桥与竖直圆周临界。

export const G0 = 9.8;

export function circularKinematics(r, v) {
  const omega = v / r;
  return { r, v, omega, T: (2 * Math.PI) / omega, f: omega / (2 * Math.PI), an: (v * v) / r };
}

export function centripetalAccel(v, r) {
  return (v * v) / r;
}

export function centripetalForce(m, v, r) {
  return (m * v * v) / r;
}

// 拱形桥（凸）最高点：mg - N = mv²/r；凹形路面最低点：N - mg = mv²/r
export function bridgeNormal(m, v, r, g = G0, shape = 'convex') {
  const Fc = (m * v * v) / r;
  return shape === 'convex' ? m * g - Fc : m * g + Fc;
}

export function bridgeLoseContactSpeed(r, g = G0) {
  return Math.sqrt(g * r);
}

// 轻绳/内轨道竖直圆周恰好过最高点：mg = mv²/r
export function verticalLoopTopMinSpeed(r, g = G0) {
  return Math.sqrt(g * r);
}

// 无侧向摩擦的斜面转弯：tanθ = v²/(gr)
export function bankedAngleDeg(v, r, g = G0) {
  return (Math.atan((v * v) / (r * g)) * 180) / Math.PI;
}

// 圆周采样点
export function circlePoint(r, omega, t, cx = 0, cy = 0) {
  const a = omega * t;
  return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a), a };
}
