// 4.4 氢原子玻尔模型纯模型：能级 E_n = E_1 / n²（课本取 E_1 = -13.6 eV），hν = E_n - E_m，hc = 1239.84 eV·nm。
export const E1 = -13.6;
export const HC = 1239.84;
export const MAX_N = 6;
export const ABSORB_TOL = 0.04;      // 吸收光子的能量匹配容差（eV，模拟谱线宽度）

export function energyEV(n) {
  return n === Infinity ? 0 : E1 / (n * n);
}

export const energyLabel = (n) => (n === Infinity ? '电离态 E∞=0' : `n=${n}  ${energyEV(n).toFixed(2)} eV`);

/** 波长 nm 对应谱线系名称（m 为终态量子数） */
export function seriesOf(m) {
  return { 1: '赖曼系', 2: '巴耳末系', 3: '帕邢系', 4: '布喇开系', 5: '普丰德系' }[m] || `终态 m=${m} 谱系`;
}

export function isVisible(nm) {
  return nm >= 380 && nm <= 780;
}

/** 从高能级 fromN 自发跃迁到较低能级 toN（toN < fromN），或电离态 Infinity 复合到 toN。返回 {from, to, dE, nm, series, visible, color} */
export function transition(fromN, toN) {
  if (toN === Infinity || fromN <= toN) return null;
  const dE = energyEV(fromN) - energyEV(toN);
  const nm = HC / dE;
  return { from: fromN, to: toN, dE, nm, series: seriesOf(toN), visible: isVisible(nm), color: wavelengthRGB(nm) };
}

/**
 * 能量 photonEV 的光子照在处于 currentN 的原子上：
 * - 恰等于到某一更高能级 n（currentN < n ≤ 6）的能量差（容差 ABSORB_TOL 内）→ 吸收，跃迁到该 n；
 * - 大于等于电离能（0 - E_currentN）→ 电离（电子脱离原子，多余能量变动能），返回 to: Infinity；
 * - 其余 → 不吸收，返回 null。
 */
export function absorbPhoton(currentN, photonEV) {
  if (photonEV <= 0) return null;
  for (let n = currentN + 1; n <= MAX_N; n++) {
    const need = energyEV(n) - energyEV(currentN);
    if (Math.abs(need - photonEV) <= ABSORB_TOL) {
      return { from: currentN, to: n, absorbedEV: need, givenEV: photonEV, ionized: false };
    }
  }
  const ionE = 0 - energyEV(currentN);
  if (photonEV >= ionE - ABSORB_TOL) {
    return { from: currentN, to: Infinity, absorbedEV: ionE, givenEV: photonEV, ionized: true };
  }
  return null;
}

/** 波长（nm）→ RGB（0–255），紫外用深紫、红外用暗红示意（不可见光在画面上加文字标明） */
export function wavelengthRGB(nm) {
  if (nm < 380) return [150, 90, 230];
  if (nm > 780) return [170, 45, 35];
  const w = nm;
  let r = 0, g = 0, b = 0;
  if (w < 440) { r = (440 - w) / 60; b = 1; }
  else if (w < 490) { g = (w - 440) / 50; b = 1; }
  else if (w < 510) { g = 1; b = (510 - w) / 20; }
  else if (w < 580) { r = (w - 510) / 70; g = 1; }
  else if (w < 645) { r = 1; g = (645 - w) / 65; }
  else { r = 1; }
  return [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255)];
}

export const rgbCss = (rgb) => `rgb(${rgb[0]},${rgb[1]},${rgb[2]})`;

/** 巴耳末系可见区四条谱线（终态 n=2，初态 3/4/5/6） */
export const BALMER_LINES = [3, 4, 5, 6].map((n) => transition(n, 2));
