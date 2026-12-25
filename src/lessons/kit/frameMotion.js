// 质点与参考系：一维匀速直线运动的伽利略坐标变换。
// 地面系中 x(t)=x0+v·t；换到以 xF(t)=xF0+vF·t 运动的参考系 F，
// 则 x'(t)=x(t)-xF(t)=(x0-xF0)+(v-vF)·t，相对速度 v'=v-vF。

export function groundPosition(x0, v, t) {
  return x0 + v * t;
}

export function relativePosition(x0, v, t, frameX0, frameV) {
  return (x0 - frameX0) + (v - frameV) * t;
}

export function relativeVelocity(v, frameV) {
  return v - frameV;
}

export function relativeSpeed(v, frameV) {
  return Math.abs(v - frameV);
}

// 两物体同向/相向匀速运动时相遇的时刻（t>=0 才有效，永不相遇返回 Infinity）
export function meetTime(xA0, vA, xB0, vB) {
  const dv = vA - vB;
  if (Math.abs(dv) < 1e-12) return Infinity;
  const t = (xB0 - xA0) / dv;
  return t >= 0 ? t : Infinity;
}

// 质点判定：物体线度相对所研究尺度可忽略，且不研究转动/姿态/形变
export function canTreatAsPoint(sizeM, travelM, studiesRotation = false) {
  if (studiesRotation) return false;
  return sizeM > 0 && travelM > 0 && sizeM / travelM <= 0.05;
}

// 典型情境：同一物体在不同问题中是否可视为质点
export const POINT_CASES = [
  { name: '研究地球绕太阳公转的轨道', sizeM: 1.274e7, travelM: 9.4e11, rotation: false, answer: true },
  { name: '研究地球自转与昼夜交替', sizeM: 1.274e7, travelM: 4.0e7, rotation: true, answer: false },
  { name: '研究足球“香蕉球”的旋转成因', sizeM: 0.22, travelM: 25, rotation: true, answer: false },
  { name: '研究足球从球门飞向看台的落点', sizeM: 0.22, travelM: 40, rotation: false, answer: true },
  { name: '研究列车从北京到上海的运行时间', sizeM: 200, travelM: 1.3e6, rotation: false, answer: true },
  { name: '研究列车通过一座 100 m 桥的时间', sizeM: 200, travelM: 100, rotation: false, answer: false },
];

// 教学场景：列车与站台上行人；相对运动随参考系选取而变
export const FRAME_SCENES = [
  { name: '列车进站，旅客静坐', xA0: -6, vA: 8, xB0: 0, vB: 0, T: 2.0 },
  { name: '两车同向，快车追慢车', xA0: -6, vA: 10, xB0: 0, vB: 4, T: 2.0 },
  { name: '两车相向，交会而过', xA0: -8, vA: 9, xB0: 8, vB: -7, T: 2.0 },
];

export function sampleRelative(scene, frameIdx, samples = 60) {
  const A = { x0: scene.xA0, v: scene.vA }, B = { x0: scene.xB0, v: scene.vB };
  const F = frameIdx === 0 ? { x0: 0, v: 0 } : { x0: A.x0, v: A.v };
  const out = [];
  for (let i = 0; i <= samples; i++) {
    const t = (scene.T * i) / samples;
    out.push({
      t,
      xA: relativePosition(A.x0, A.v, t, F.x0, F.v),
      xB: relativePosition(B.x0, B.v, t, F.x0, F.v),
    });
  }
  return out;
}
