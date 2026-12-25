// 选择性必修第一册第二、三章：简谐运动、单摆、波的描述、多普勒效应。
export const G0 = 9.8;

// 简谐运动：x = A sin(2πt/T + φ)
export function shmState(A, T, t, phi0 = 0) {
  const w = (2 * Math.PI) / T;
  const ph = w * t + phi0;
  return { x: A * Math.sin(ph), v: A * w * Math.cos(ph), a: -A * w * w * Math.sin(ph), omega: w };
}

// 弹簧振子能量：Ek=½mv²，Ep=½kx²，E=½kA²；k 由 ω²=k/m 给出
export function shmEnergy(m, k, A, x) {
  const Ep = 0.5 * k * x * x;
  const E = 0.5 * k * A * A;
  const Ek = Math.max(0, E - Ep);
  return { Ek, Ep, E };
}

// 单摆（小角度）：T = 2π√(l/g)
export function pendulumPeriod(l, g = G0) {
  return 2 * Math.PI * Math.sqrt(l / g);
}

export function pendulumLength(T, g = G0) {
  return (g * T * T) / (4 * Math.PI * Math.PI);
}

// 单摆位移角（小角度近似）：θ = θ0 cos(ωt)
export function pendulumAngle(l, theta0, t, g = G0) {
  const w = Math.sqrt(g / l);
  return { theta: theta0 * Math.cos(w * t), omega: w };
}

// 简谐横波：y = A sin(2π(x/λ − t/T))
export function waveY(A, lambda, T, x, t) {
  return A * Math.sin(2 * Math.PI * (x / lambda - t / T));
}

export function waveSpeed(lambda, f) {
  return lambda * f;
}

// 多普勒效应：声速 v，观察者速度 vObs（朝向波源为正），波源速度 vSrc（朝向观察者为正）
export function dopplerFreq(f0, vSound, vObs, vSrc) {
  return (f0 * (vSound + vObs)) / (vSound - vSrc);
}
