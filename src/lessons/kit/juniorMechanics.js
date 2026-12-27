// 八年级下册四个补节的纯物理模型：活塞抽水机、升力、功、功率。
export function pumpDischarge(areaCm2, strokeCm) {
  if (!(areaCm2 > 0) || !(strokeCm > 0)) throw new RangeError('面积和行程必须为正数');
  return areaCm2 * strokeCm;
}

export function pumpValves(phase) {
  if (phase === 'lift') return { lower: true, upper: false, path: '井水在大气压作用下推开下方阀门进入泵体' };
  if (phase === 'press') return { lower: false, upper: true, path: '下方阀门关闭，水推开上方阀门从出水口流出' };
  return { lower: false, upper: false, path: '阀门关闭，活塞尚未移动' };
}

/** 理想不可压流体动压 ½ρv²。 */
export const dynamicPressure = (speed, density = 1.225) => 0.5 * density * speed * speed;

/** 教学用升力系数：小迎角近似线性，超过 12° 后逐步失速下降。 */
export function liftCoefficient(angleDeg) {
  if (angleDeg < 0 || angleDeg > 24) throw new RangeError('迎角超出教学模型范围');
  if (angleDeg <= 12) return 2 * Math.PI * Math.sin(angleDeg * Math.PI / 180);
  return Math.max(0.35, 1.18 - 0.085 * (angleDeg - 12));
}

export function liftForce({ speed, area = 0.4, angleDeg = 8, density = 1.225 }) {
  if (!(speed >= 0) || !(area > 0)) throw new RangeError('速度和面积必须有效');
  return dynamicPressure(speed, density) * area * liftCoefficient(angleDeg);
}

/** 恒力做功；angleDeg 为力与位移的夹角。 */
export function work(force, distance, angleDeg = 0) {
  if (!Number.isFinite(force) || !Number.isFinite(distance)) throw new RangeError('力和距离必须是数值');
  return force * distance * Math.cos(angleDeg * Math.PI / 180);
}

export function power(workJ, timeS) {
  if (!(timeS > 0)) throw new RangeError('时间必须为正数');
  return workJ / timeS;
}

export function craneLift({ mass, height, speed, g = 9.8 }) {
  if (!(mass > 0) || !(height > 0) || !(speed > 0)) throw new RangeError('质量、高度、速度必须为正数');
  const force = mass * g;
  const workJ = force * height;
  const timeS = height / speed;
  return { force, workJ, timeS, powerW: workJ / timeS };
}