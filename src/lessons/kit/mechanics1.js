// 必修第一册力学综合模型：共点力平衡、伽利略理想斜面、牛顿第二定律、力学量纲、牛顿定律应用。
// 所有函数均为纯物理计算，供活页与单元测试共用。

export const G0 = 9.8;
const rad = (deg) => (deg * Math.PI) / 180;

// ---------- 3.5 共点力的平衡 ----------
export function inclineForces(m, thetaDeg, muS = 0.5, g = G0) {
  const th = rad(thetaDeg);
  const G = m * g;
  const gx = G * Math.sin(th);       // 沿斜面向下
  const gy = G * Math.cos(th);       // 垂直斜面
  const N = gy;
  const fMax = muS * N;
  const balanced = gx <= fMax + 1e-9;
  const f = balanced ? gx : fMax;
  const a = balanced ? 0 : (gx - fMax) / m;
  return { G, gx, gy, N, fMax, f, balanced, a };
}

export function criticalAngleDeg(muS) {
  return (Math.atan(muS) * 180) / Math.PI;
}

// 三力结点平衡：两绳与竖直夹角 alpha、beta，悬吊重力 W
export function knotEquilibrium(W, alphaDeg, betaDeg) {
  const a = rad(alphaDeg), b = rad(betaDeg);
  const denom = Math.sin(a + b);
  if (Math.abs(denom) < 1e-9) return null;
  return { T1: (W * Math.sin(b)) / denom, T2: (W * Math.sin(a)) / denom };
}

// ---------- 4.1 伽利略理想斜面 ----------
// 左斜面固定 alphaDeg、摩擦系数 mu；右斜面 thetaDeg、同 mu。
// 由能量守恒与摩擦做功：底部动能占比 1-μcotα，右斜面上升 s2 = h0·k/(sinθ+μcosθ)。
export function galileoIncline(h0, thetaDeg, mu, alphaDeg = 45, g = G0) {
  const alpha = rad(alphaDeg), theta = rad(thetaDeg);
  const kFrac = Math.max(0, 1 - mu / Math.tan(alpha));
  const denom = Math.sin(theta) + mu * Math.cos(theta);
  const s2 = denom > 1e-12 ? (h0 * kFrac) / denom : Infinity;
  const hUp = Number.isFinite(s2) ? s2 * Math.sin(theta) : 0;
  const forever = mu === 0 && thetaDeg === 0;
  return { h0, hUp, s2, kFrac, forever, vBottom: Math.sqrt(Math.max(0, 2 * g * h0 * kFrac)) };
}

// ---------- 4.3 牛顿第二定律 ----------
export function newtonAccel(F, m) {
  return F / m;
}

// ---------- 4.4 力学单位制（量纲向量 [L, M, T]）----------
export const dim = (L = 0, M = 0, T = 0) => ({ L, M, T });
export function dimMul(...ds) {
  return ds.reduce((a, d) => dim(a.L + d.L, a.M + d.M, a.T + d.T), dim());
}
export function dimDiv(a, b) {
  return dim(a.L - b.L, a.M - b.M, a.T - b.T);
}
export function dimPow(d, n) {
  return dim(d.L * n, d.M * n, d.T * n);
}
export function dimEq(a, b) {
  return a.L === b.L && a.M === b.M && a.T === b.T;
}
const sup = { '-3': '⁻³', '-2': '⁻²', '-1': '⁻¹', 0: '', 1: '', 2: '²', 3: '³' };
export function dimStr(d) {
  const put = (e, s) => (e === 0 ? '' : s + (sup[e] ?? `^${e}`));
  return [put(d.L, 'm'), put(d.M, 'kg'), put(d.T, 's')].filter(Boolean).join('·') || '1';
}
export const BASE_DIMS = { length: dim(1, 0, 0), mass: dim(0, 1, 0), time: dim(0, 0, 1) };
export const DERIVED_UNITS = [
  { name: '速度 v', unit: 'm/s', d: dim(1, 0, -1), expr: 'm·s⁻¹' },
  { name: '加速度 a', unit: 'm/s²', d: dim(1, 0, -2), expr: 'm·s⁻²' },
  { name: '力 F', unit: 'N', d: dim(1, 1, -2), expr: 'kg·m·s⁻²' },
  { name: '功 / 能 E', unit: 'J', d: dim(2, 1, -2), expr: 'N·m' },
  { name: '功率 P', unit: 'W', d: dim(2, 1, -3), expr: 'J/s' },
  { name: '压强 p', unit: 'Pa', d: dim(-1, 1, -2), expr: 'N/m²' },
  { name: '动量 p', unit: 'N·s', d: dim(1, 1, -1), expr: 'kg·m·s⁻¹' },
];
export const FORMULA_CHECKS = [
  { text: 'x = v₀t + ½at²', lhs: dim(1), rhs: dimMul(dim(1, 0, -1), dim(0, 0, 1)), rhs2: dimMul(dim(1, 0, -2), dimPow(dim(0, 0, 1), 2)), ok: true },
  { text: 'v² - v₀² = 2ax', lhs: dim(2, 0, -2), rhs: dimMul(dim(1, 0, -2), dim(1)), ok: true },
  { text: 'F = ma', lhs: dim(1, 1, -2), rhs: dimMul(dim(0, 1, 0), dim(1, 0, -2)), ok: true },
  { text: 'x = vt + ½at³（错误示例）', lhs: dim(1), rhs: dimMul(dim(1, 0, -2), dimPow(dim(0, 0, 1), 3)), ok: false },
  { text: 's = ½at²', lhs: dim(1), rhs: dimMul(dim(1, 0, -2), dimPow(dim(0, 0, 1), 2)), ok: true },
];

// ---------- 4.5 牛顿运动定律的应用（冰壶滑行）----------
export function icePuck(v0, mu, g = G0) {
  const a = -mu * g;
  if (mu <= 0) return { a: 0, tStop: Infinity, xStop: Infinity };
  return { a, tStop: v0 / (mu * g), xStop: (v0 * v0) / (2 * mu * g) };
}
export function puckState(v0, mu, t, g = G0) {
  const { a, tStop, xStop } = icePuck(v0, mu, g);
  const tc = Math.min(t, Number.isFinite(tStop) ? tStop : Infinity);
  return { t: tc, v: Math.max(0, v0 + a * tc), x: v0 * tc + 0.5 * a * tc * tc, a, tStop, xStop };
}
export function inferFriction(v0, xStop, g = G0) {
  return (v0 * v0) / (2 * g * xStop);
}
