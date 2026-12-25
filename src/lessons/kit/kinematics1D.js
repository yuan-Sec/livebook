// 一维运动学：时刻/时间间隔、位置/位移/路程、速度、加速度、匀变速直线运动。
// 约定：位移 Δx = x2 - x1（带符号，矢量）；路程是轨迹长度（非负，标量）。

export function displacement(x1, x2) {
  return x2 - x1;
}

export function pathLength(waypoints) {
  let s = 0;
  for (let i = 1; i < waypoints.length; i++) s += Math.abs(waypoints[i] - waypoints[i - 1]);
  return s;
}

export function averageVelocity(x0, x1, dt) {
  return (x1 - x0) / dt;
}

export function averageSpeed(distM, dt) {
  return distM / dt;
}

export function acceleration(v0, v1, dt) {
  return (v1 - v0) / dt;
}

// 匀变速基本公式
export function vtSpeed(v0, a, t) {
  return v0 + a * t;
}

export function vtPosition(x0, v0, a, t) {
  return x0 + v0 * t + 0.5 * a * t * t;
}

export function vtDisplacement(v0, a, t) {
  return v0 * t + 0.5 * a * t * t;
}

// v-t 图像下的梯形面积 = 位移（可正可负）
export function vtTrapezoidArea(v0, v1, dt) {
  return 0.5 * (v0 + v1) * dt;
}

// v² - v0² = 2ax（根号内为负表示这一位移不可达，返回 NaN）
export function vtSpeedAtX(v0, a, dx) {
  const s = v0 * v0 + 2 * a * dx;
  return s < 0 ? NaN : Math.sqrt(s);
}

// v-t 图像两点斜率即加速度
export function vtSlope(v1, t1, v2, t2) {
  return (v2 - v1) / (t2 - t1);
}

// 匀减速到停止的时间与距离（a<0）
export function stopTime(v0, a) {
  if (a >= 0) return Infinity;
  return -v0 / a;
}

export function stopDistance(v0, a) {
  if (a >= 0) return Infinity;
  return -(v0 * v0) / (2 * a);
}

// 匀变速区间采样，含折返时自动计算路程与位移
export function sampleUniform(x0, v0, a, tEnd, n = 60) {
  const out = [];
  let path = 0;
  let prev = x0;
  let prevV = v0;
  for (let i = 0; i <= n; i++) {
    const t = (tEnd * i) / n;
    const v = vtSpeed(v0, a, t);
    const x = vtPosition(x0, v0, a, t);
    if (i > 0) path += Math.abs(x - prev);
    out.push({ t, x, v, dx: x - x0, path });
    prev = x; prevV = v;
  }
  return out;
}
