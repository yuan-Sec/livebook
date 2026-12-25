// 选择性必修第二册：洛伦兹力、质谱仪、涡流、交变电流、输电、电磁波、调制、电磁波谱、传感器。
export const C0 = 3.0e8;

// 洛伦兹力（θ 为 v 与 B 的夹角）
export function lorentzForce(q, v, B, theta = Math.PI / 2) {
  return Math.abs(q) * v * B * Math.sin(theta);
}
export function cyclotronRadius(m, v, q, B) {
  return (m * v) / (Math.abs(q) * B);
}
export function cyclotronPeriod(m, q, B) {
  return (2 * Math.PI * m) / (Math.abs(q) * B);
}
export function speedSelector(E, B) {
  return E / B;
}

// 质谱仪：加速电场 U，磁感应强度 B
export function massSpecSpeed(q, U, m) {
  return Math.sqrt((2 * q * U) / m);
}
export function massSpecRadius(m, q, U, B) {
  return Math.sqrt((2 * m * U) / q) / B;
}
export function massSpecMass(q, B, r, U) {
  return (q * B * B * r * r) / (2 * U);
}

// 涡流（定性模型：损耗 ∝ B²f²；叠成 n 片后涡流路径受限，损耗约降为 1/n²）
export function eddyPower(B, f, k = 1) {
  return k * B * B * f * f;
}
export function laminationFactor(n) {
  return 1 / (n * n);
}

// 交变电流
export function acRms(peak) {
  return peak / Math.SQRT2;
}
export function acPeak(rms) {
  return rms * Math.SQRT2;
}
export function acInstant(peak, f, t) {
  return peak * Math.sin(2 * Math.PI * f * t);
}
export function acOmega(f) {
  return 2 * Math.PI * f;
}
export function acHeat(rms, R, t = 1) {
  return rms * rms * R * t;
}

// 远距离输电：输送功率 P、输电电压 U、线路总电阻 r
export function lineCurrent(P, U) {
  return P / U;
}
export function lineLoss(P, U, r) {
  const I = P / U;
  return I * I * r;
}
export function lineEfficiency(P, U, r) {
  return 1 - lineLoss(P, U, r) / P;
}
export function lineVoltageDrop(P, U, r) {
  return (P / U) * r;
}

// 电磁波：E 与 B 同相、互相垂直，均垂直于传播方向
export function emWaveE(E0, f, z, t) {
  return E0 * Math.sin(2 * Math.PI * (f * t - z * f / C0));
}
export function emWaveB(E0, f, z, t) {
  return emWaveE(E0, f, z, t) / C0;
}
export function emWavelength(f) {
  return C0 / f;
}
export function emFrequency(lambda) {
  return C0 / lambda;
}

// 调制
export function amWave(Ac, fc, m, fm, t) {
  return Ac * (1 + m * Math.sin(2 * Math.PI * fm * t)) * Math.sin(2 * Math.PI * fc * t);
}
export function fmWave(Ac, fc, df, fm, t) {
  return Ac * Math.sin(2 * Math.PI * fc * t + (df / fm) * Math.sin(2 * Math.PI * fm * t));
}
export function modulationIndex(Am, Ac) {
  return Am / Ac;
}

// 电磁波谱（按波长分类，单位 m）
export function spectrumBand(lambda) {
  if (lambda >= 1e-4) return '无线电波';
  if (lambda >= 760e-9) return '红外线';
  if (lambda >= 400e-9) return '可见光';
  if (lambda >= 10e-9) return '紫外线';
  if (lambda >= 1e-11) return 'X射线';
  return 'γ射线';
}
export function irRadiance(T) {
  return Math.pow(T / 300, 4);
}
export function wienPeak(T) {
  return 2.898e-3 / T;
}

// 传感器：干簧管处磁感应强度随距离衰减（d 为磁体到干簧管距离，单位 m）
export function reedField(d, B0 = 0.02, d0 = 0.02) {
  const x = Math.max(0, d) / d0;
  return B0 / (1 + x * x * x);
}
export function reedClosed(B, Bth = 0.004) {
  return B >= Bth;
}
export function voltageDivider(Rs, Rf, Vcc) {
  return (Rs / (Rs + Rf)) * Vcc;
}
export function sensorLinear(x, k, b = 0) {
  return k * x + b;
}
