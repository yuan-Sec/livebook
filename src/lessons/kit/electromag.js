// 必修第三册第十三章：直线电流的磁场、电磁波与能量量子化。
export const MU0 = 4 * Math.PI * 1e-7;
export const C_LIGHT = 3.0e8;
export const H_PLANCK = 6.62607015e-34;
export const E_CHARGE = 1.602176634e-19;

// 无限长直导线周围磁感应强度 B = μ0 I / (2π r)
export function wireField(I, r) {
  return (MU0 * I) / (2 * Math.PI * r);
}

// 俯视电流向上时，磁感线逆时针（从上方看）；向下时顺时针
export function wireFieldSense(currentUp) {
  return currentUp ? '逆时针（俯视）' : '顺时针（俯视）';
}

// 电磁波：c = λ f
export function wavelength(f, c = C_LIGHT) {
  return c / f;
}

export function frequency(lambda, c = C_LIGHT) {
  return c / lambda;
}

// 光子能量 E = hν（焦耳），并给出 eV
export function photonEnergy(f) {
  const J = H_PLANCK * f;
  return { J, eV: J / E_CHARGE };
}

// 氢原子能级 E_n = -13.6 / n² eV（n = 1,2,3…）
export function hydrogenLevel(n) {
  return -13.6 / (n * n);
}

// 从 m 能级跃迁到 n 能级放出的光子能量（m>n）与波长
export function hydrogenTransition(m, n) {
  const dE = hydrogenLevel(m) - hydrogenLevel(n); // >0，单位 eV
  const J = dE * E_CHARGE;
  return { dE, J, lambda: (H_PLANCK * C_LIGHT) / J, f: J / H_PLANCK };
}
