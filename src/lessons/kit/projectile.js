// 抛体运动规律：水平与竖直方向独立分解，加速度恒为 -g。
// x = v₀cosθ·t，y = y₀+v₀sinθ·t-½gt²，vx 恒定，vy = v₀sinθ-gt。

export const G0 = 9.8;
const rad = (deg) => (deg * Math.PI) / 180;

export function projectileState(v0, angleDeg, t, g = G0, y0 = 0) {
  const a = rad(angleDeg);
  const vx = v0 * Math.cos(a), vy0 = v0 * Math.sin(a);
  const x = vx * t;
  const y = y0 + vy0 * t - 0.5 * g * t * t;
  const vy = vy0 - g * t;
  return { x, y, vx, vy, v: Math.hypot(vx, vy), angle: (Math.atan2(vy, vx) * 180) / Math.PI, t };
}

// y0 + vy0·t - ½gt² = 0 的正根
export function flightTime(v0, angleDeg, g = G0, y0 = 0) {
  const vy0 = v0 * Math.sin(rad(angleDeg));
  const disc = vy0 * vy0 + 2 * g * y0;
  return (vy0 + Math.sqrt(Math.max(0, disc))) / g;
}

export function maxHeight(v0, angleDeg, g = G0, y0 = 0) {
  const vy0 = v0 * Math.sin(rad(angleDeg));
  return y0 + (vy0 * vy0) / (2 * g);
}

export function range(v0, angleDeg, g = G0, y0 = 0) {
  return v0 * Math.cos(rad(angleDeg)) * flightTime(v0, angleDeg, g, y0);
}

export function trajectoryY(x, v0, angleDeg, g = G0, y0 = 0) {
  const a = rad(angleDeg);
  if (Math.abs(Math.cos(a)) < 1e-9) return NaN;
  return y0 + x * Math.tan(a) - (g * x * x) / (2 * v0 * v0 * Math.cos(a) * Math.cos(a));
}

// 平抛（θ=0）下落 h 的时间与水平距离
export function horizontalThrow(v0, h, g = G0) {
  const t = Math.sqrt((2 * h) / g);
  return { t, x: v0 * t, vy: g * t, v: Math.hypot(v0, g * t) };
}
