// 万有引力与相对论：开普勒定律、万有引力、天体质量测定、宇宙速度、同步卫星、狭义相对论效应。

export const G_UNIV = 6.67430e-11;
export const C_LIGHT = 2.99792458e8;
export const M_EARTH = 5.972e24;
export const R_EARTH = 6.371e6;
export const M_SUN = 1.989e30;
export const AU = 1.496e11;
export const DAY_SIDEREAL = 86164;

export function orbitalPeriod(a, GM = G_UNIV * M_SUN) {
  return 2 * Math.PI * Math.sqrt((a * a * a) / GM);
}

export function semiMajorAxis(T, GM = G_UNIV * M_SUN) {
  return Math.cbrt((GM * T * T) / (4 * Math.PI * Math.PI));
}

export function keplerRatio(a, T) {
  return (a * a * a) / (T * T);
}

// 椭圆轨道上真近点角 nu 处的日心距
export function ellipseRadius(a, e, nu) {
  return (a * (1 - e * e)) / (1 + e * Math.cos(nu));
}

export function gravitationalForce(m1, m2, r) {
  return (G_UNIV * m1 * m2) / (r * r);
}

export function surfaceGravity(M, R) {
  return (G_UNIV * M) / (R * R);
}

// 由环绕天体的轨道半径和周期求中心天体质量
export function centralMassFromOrbit(r, T) {
  return (4 * Math.PI * Math.PI * r * r * r) / (G_UNIV * T * T);
}

export function circularOrbitSpeed(M, r) {
  return Math.sqrt((G_UNIV * M) / r);
}

export function cosmicVelocities(M = M_EARTH, R = R_EARTH) {
  const v1 = Math.sqrt((G_UNIV * M) / R);
  return { v1, v2: Math.SQRT2 * v1, v3: 16.7e3 };
}

export function synchronousAltitude(T = DAY_SIDEREAL, M = M_EARTH, R = R_EARTH) {
  const r = semiMajorAxis(T, G_UNIV * M);
  return { r, h: r - R };
}

export function lorentzFactor(v, c = C_LIGHT) {
  const b = v / c;
  if (Math.abs(b) >= 1) return Infinity;
  return 1 / Math.sqrt(1 - b * b);
}

export function timeDilation(dt0, v, c = C_LIGHT) {
  return lorentzFactor(v, c) * dt0;
}

export function lengthContraction(l0, v, c = C_LIGHT) {
  return l0 / lorentzFactor(v, c);
}
