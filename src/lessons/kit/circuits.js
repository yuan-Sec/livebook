// 必修第三册第十一、十二章电路模型：电流、串并联、电功电热、闭合电路欧姆定律。
// 公式均为课本原文对应关系，单位用 SI（A、V、Ω、W、J、s）。

export function currentFromCharge(q, t) {
  return q / t;
}

export function chargeFromCurrent(I, t) {
  return I * t;
}

export function seriesResistance(rs) {
  return rs.reduce((a, b) => a + b, 0);
}

export function parallelResistance(rs) {
  return 1 / rs.reduce((a, b) => a + 1 / b, 0);
}

// 串联分压：总电压 U 按电阻比例分配
export function seriesDivider(R1, R2, U) {
  const I = U / (R1 + R2);
  return { I, U1: I * R1, U2: I * R2 };
}

// 并联分流：总电流 I 按电导比例分配
export function parallelSplit(R1, R2, I) {
  const U = I / (1 / R1 + 1 / R2);
  return { U, I1: U / R1, I2: U / R2 };
}

export function electricWork(U, I, t) {
  return U * I * t;
}

export function electricPower(U, I) {
  return U * I;
}

export function jouleHeat(I, R, t) {
  return I * I * R * t;
}

export function joulePower(I, R) {
  return I * I * R;
}

export function closedCurrent(E, R, r) {
  return E / (R + r);
}

export function terminalVoltage(E, I, r) {
  return E - I * r;
}

export function closedCircuit(E, R, r) {
  const I = closedCurrent(E, R, r);
  const U = terminalVoltage(E, I, r);
  const Ptotal = E * I;
  const Pout = U * I;
  const Pin = I * I * r;
  return { I, U, Ptotal, Pout, Pin, eta: Pout / Ptotal };
}

// 非纯电阻（电动机）模型：输入电功率 UI，其中一部分 I²R 发热，其余转为机械功率。
export function motorBalance(U, I, R) {
  const Pin = U * I;
  const Pheat = I * I * R;
  return { Pin, Pheat, Pmech: Pin - Pheat };
}
