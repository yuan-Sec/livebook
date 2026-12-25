// 热力学第二定律模型（选择性必修第三册 3.4 节）。
// 方向性：热自发从高温传向低温；不可能从单一热库吸热使之完全变成功而不产生其他影响（开尔文表述）；
// 热量不能自发从低温传到高温（克劳修斯表述）。
// 热机：从高温热库吸热 Qh，对外做功 W，向低温热库放热 Qc，能量守恒 Qh = W + Qc，
// 效率 η = W/Qh = 1 − Qc/Qh < 1；理想卡诺热机 η_C = 1 − Tc/Th（温度用 K）。
// 熵增加原理（拓展学习）：N 个分子在 A、B 两室，微观态总数 2^N，
// A 室 k 个的微观态数 C(N,k)，概率 C(N,k)/2^N；全回到 A 室概率 1/2^N；玻尔兹曼熵 S = k ln Ω。

export const K_B = 1.380649e-23;

// 热机能流：给定吸热 Qh、放热 Qc，返回做功与效率
export function heatEngine(Qh, Qc) {
  const W = Qh - Qc;
  return { Qh, Qc, W, eta: Qh > 0 ? W / Qh : 0 };
}

// 卡诺效率上限 η_C = 1 − Tc/Th（K），Th > Tc
export function carnotEfficiency(ThK, TcK) {
  if (!(ThK > 0 && TcK >= 0 && ThK > TcK)) return 0;
  return 1 - TcK / ThK;
}

// 电冰箱（制冷机）：从低温吸热 Qc，外界做功 W，向高温放热 Qh = Qc + W；制冷系数 COP = Qc/W
export function refrigerator(Qc, W) {
  return { Qc, W, Qh: Qc + W, cop: W > 0 ? Qc / W : Infinity };
}

// 自由膨胀的微观态总数 2^N
export function totalMicrostates(N) {
  return 2 ** N;
}

// 组合数 C(N,k)
export function binomial(N, k) {
  if (k < 0 || k > N) return 0;
  let r = 1;
  for (let i = 1; i <= Math.min(k, N - k); i++) r = (r * (N - i + 1)) / i;
  return r;
}

// A 室 k 个、B 室 N−k 个这一宏观态的微观态数与概率
export function macrostate(N, k) {
  const omega = binomial(N, k);
  return { k, omega, prob: omega / totalMicrostates(N) };
}

// 自发膨胀后全部分子回到 A 室的概率 1/2^N
export function returnProb(N) {
  return 1 / totalMicrostates(N);
}

// 玻尔兹曼熵 S = k ln Ω（J/K）
export function entropy(omega) {
  return K_B * Math.log(Math.max(1, omega));
}

// 各宏观态分布列表，供绘图
export function distribution(N) {
  const out = [];
  for (let k = 0; k <= N; k++) out.push(macrostate(N, k));
  return out;
}

// 判定一个假想的热过程是否可能自发发生（克劳修斯：热不能自发低温→高温）
export function spontaneousHeatFlow(tHotC, tColdC) {
  if (tHotC === tColdC) return 'equilibrium';
  return tHotC > tColdC ? 'hot-to-cold' : 'impossible';
}
