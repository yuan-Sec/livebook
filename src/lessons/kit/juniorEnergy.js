// 九年级全一册补节的纯模型：能量转化、电能、用电安全、电磁波、光纤、链式反应与节能。
export const G = 9.8;
const positive = (value, name) => { if (!Number.isFinite(value) || value <= 0) throw new RangeError(`${name}必须为正数`); return value; };

export const mechanicalEnergy = (mass, height, g = G) => positive(mass, '质量') * g * positive(height, '高度');
export const bounceHeight = (height, restitution) => positive(height, '高度') * Math.min(1, Math.max(0, restitution)) ** 2;
export const collisionLoss = (mass, height, restitution, g = G) => mechanicalEnergy(mass, height, g) * (1 - Math.min(1, Math.max(0, restitution)) ** 2);

export function thermalEfficiency(useful, input) {
  positive(useful, '有用功'); positive(input, '输入能量');
  if (useful > input) throw new RangeError('有用功不能大于输入能量');
  return useful / input;
}

export function steamTurbine(heatInput, loss) {
  positive(heatInput, '输入热量');
  if (loss < 0 || loss >= heatInput) throw new RangeError('损失热量必须在允许范围内');
  const work = heatInput - loss;
  return { work, efficiency: thermalEfficiency(work, heatInput) };
}

export function electricalEnergyKWh(powerW, hours) {
  positive(powerW, '功率'); positive(hours, '时间');
  return powerW * hours / 1000;
}

export function meterRevolutions(powerW, hours, kWhPerRev = 1 / 1200) {
  positive(kWhPerRev, '每转电能');
  return electricalEnergyKWh(powerW, hours) / kWhPerRev;
}

export function energySavedKWh(oldPowerW, newPowerW, hours) {
  if (oldPowerW < newPowerW || newPowerW < 0) throw new RangeError('替换后的功率应不高于原功率');
  return electricalEnergyKWh(oldPowerW - newPowerW, hours);
}

export function bodyCurrent(voltage, resistance) {
  if (voltage < 0) throw new RangeError('电压不能为负');
  positive(resistance, '人体电阻');
  const current = voltage / resistance;
  return { current, mA: current * 1000, dangerous: current >= 0.03 };
}

export function criticalAngle(nCore = 1.5, nClad = 1.45) {
  positive(nCore, '纤芯折射率'); positive(nClad, '包层折射率');
  if (nClad >= nCore) return null;
  return Math.asin(nClad / nCore) * 180 / Math.PI;
}

export function fiberRay(angleDeg, nCore = 1.5, nClad = 1.45) {
  const critical = criticalAngle(nCore, nClad);
  if (angleDeg < 0 || angleDeg >= 90) throw new RangeError('入射角范围为 0° 到 90°');
  if (critical == null) return { critical: null, totalInternal: false, escaped: true };
  const totalInternal = angleDeg >= critical;
  const sinRefract = nCore * Math.sin(angleDeg * Math.PI / 180) / nClad;
  return { critical, totalInternal, escaped: !totalInternal, refractedDeg: totalInternal ? null : Math.asin(sinRefract) * 180 / Math.PI };
}

export const wavelength = (frequencyHz, speed = 3e8) => positive(speed, '波速') / positive(frequencyHz, '频率');
export const waveFrequency = (lambdaM, speed = 3e8) => positive(speed, '波速') / positive(lambdaM, '波长');

/** 每次裂变放出 k 个有效中子，计算前 generations 代累计裂变次数。 */
export function chainTotal(initial, generations, k = 2) {
  positive(initial, '初始中子'); positive(generations, '代数');
  if (!(k > 0) || k > 3) throw new RangeError('倍增系数范围应在 0 到 3');
  if (k === 1) return initial * generations;
  return initial * (k ** generations - 1) / (k - 1);
}

/** 直流电动机模型：换向器使线圈转过平衡位置后电流反向，磁场和电流同时反向时转向不变。 */
export function motorDirection(currentSign, fieldSign) {
  if (![-1, 0, 1].includes(currentSign) || ![-1, 0, 1].includes(fieldSign)) throw new RangeError('电流和磁场方向取 -1、0、1');
  return Math.sign(currentSign * fieldSign);
}

/** 家庭电路分支设计判断：开关必须控制火线，插座与用电器并联并接地。 */
export function wiringVerdict(variant) {
  const table = {
    correct: { safe: true, reason: '开关接在火线上，插座与照明灯并联，三孔插座接地。' },
    switchNeutral: { safe: false, reason: '开关接在零线上，断开开关后灯头仍可能带电。' },
    series: { safe: false, reason: '插座与照明灯串联，电流被限制，不能独立工作。' },
    noGround: { safe: false, reason: '三孔插座地线未接地，金属外壳漏电时不能保护人体。' },
  };
  return table[variant] || { safe: false, reason: '未知方案' };
}

/** 家庭节能方案的年节电量教学估算（kWh/年，不是地区实测值）。 */
export function planSaving(actions = {}) {
  const rates = { lighting: 180, insulation: 260, standby: 90, transport: 320, solar: 420 };
  const chosen = Object.keys(rates).filter((key) => actions[key] === true);
  return { total: chosen.reduce((sum, key) => sum + rates[key], 0), chosen };
}