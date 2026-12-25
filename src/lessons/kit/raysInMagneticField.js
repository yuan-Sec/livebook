// 三种射线在磁场中的偏转模型（选择性必修第三册 5.1 节，图 5.1-1 三种射线在磁场中的运动径迹不同）。
// α 射线是氦核流（+2e，质量约 4u），电离最强、穿透最弱；
// β 射线是电子流（−e，质量约 1/1836 u），电离较弱、穿透较强；
// γ 射线是高频电磁波（光子，不带电），电离最弱、穿透最强。
// 在垂直纸面向里的匀强磁场中，洛伦兹力 F = qv×B 使带电粒子做圆周运动，半径 r = mv/(|q|B)；
// 由左手定则：α 带正电向一侧偏、β 带负电向另一侧偏、γ 不带电不偏转。

export const E_CHARGE = 1.602176634e-19;
export const U_KG = 1.6605390666e-27;
export const M_E = 9.1093837015e-31;
export const C_LIGHT = 2.99792458e8;

export const RAYS = [
  { key: 'alpha', name: 'α 射线', particle: '氦核 ⁴He²⁺', q: +2 * E_CHARGE, m: 4 * U_KG, v: 0.1 * C_LIGHT, color: '#d9534f', ionize: '最强', penetrate: '最弱（一张纸挡住）' },
  { key: 'beta', name: 'β 射线', particle: '电子 e⁻', q: -E_CHARGE, m: M_E, v: 0.9 * C_LIGHT, color: '#3b82c4', ionize: '较弱', penetrate: '较强（穿透几毫米铝板）' },
  { key: 'gamma', name: 'γ 射线', particle: '光子', q: 0, m: 0, v: C_LIGHT, color: '#8b5cf6', ionize: '最弱', penetrate: '最强（穿透几厘米铅板）' },
];

// 圆周半径 r = mv/(|q|B)（m）；不带电返回 Infinity
export function lorentzRadius(mKg, qC, v, B) {
  if (qC === 0 || B === 0) return Infinity;
  return (mKg * v) / (Math.abs(qC) * B);
}

export function rayRadius(ray, B) {
  return lorentzRadius(ray.m, ray.q, ray.v, B);
}

// 偏转方向：+1 / −1 / 0（在速度沿 +x、磁场垂直纸面向里时，正电荷受力向 +y）
export function bendSign(qC) {
  return qC > 0 ? 1 : qC < 0 ? -1 : 0;
}

// 生成一条射线在磁场区的轨迹点（局部坐标，单位 m；x 沿初速方向，y 为偏转方向）
// 圆弧：x = r sin θ, y = sign·r(1−cos θ)，θ 从 0 到 θ_max（磁场区宽度 L 或半圆）
export function rayPath(ray, B, fieldWidthM = 0.06, steps = 60) {
  const r = rayRadius(ray, B);
  const sign = bendSign(ray.q);
  const pts = [];
  if (r === Infinity || sign === 0) {
    for (let i = 0; i <= steps; i++) pts.push({ x: (fieldWidthM * i) / steps, y: 0 });
    return pts;
  }
  // 若半径很大（α 粒子），在磁场宽度内偏角很小，用 θ = x/r 即可
  const thetaMax = Math.min(Math.PI * 0.95, fieldWidthM / r, 2.2);
  for (let i = 0; i <= steps; i++) {
    const th = (thetaMax * i) / steps;
    pts.push({ x: r * Math.sin(th), y: sign * r * (1 - Math.cos(th)) });
  }
  return pts;
}
