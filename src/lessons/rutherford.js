// 选择性必修第三册第 80–82 页，图 4.3-4 α 粒子散射图景（装置对应图 4.3-3）。
// 圆形转台上的卢瑟福散射仪：铅块放射源 R 从左侧射出 α 粒子束 → 中央金箔 F → 可拖动的显微镜 M（荧光屏 S）绕金箔旋转计数。
// 卢瑟福核式模型：轨迹用精确库仑双曲线解析解；切换汤姆孙模型：正电荷均匀球内偏转极小，几乎全直线穿过。
// 注意诚实标注：画面把瞄准距离较小的粒子比例放大画出以便看清大角度偏转，面板同时给出薄金箔真实统计估算（θ>90° 约 1/8000）。

import * as THREE from 'three';
import { paint, inked } from '../live/ink.js';
import {
  scatterTrajectory, pointOnPolyline, thinFoilFractionAbove, thomsonDeflectionDeg,
  M_ALPHA, M_ELECTRON,
} from './kit/rutherford.js';
import { clamp, draggable } from './kit/interact.js';
import { buttons, seg, slider, readout, table, note } from './kit/ui.js';
import { qaFlow } from './kit/chemlesson.js';

const CX = 0, CZ = 0, R_DISC = 0.165, Y_BEAM = 0.078;
const R_MICRO = 0.118, R_HANDLE = 0.19, Y_HANDLE = 0.056;
const X_SPAN_SCENE = 0.142; // 视野半宽映射到场景的米数（横纵同比例）
const B_SPAN_DEFAULT = 3.6e-13; // 轨迹裁切窗口半宽（物理米）
const OBS_ANGLES = [0, 30, 60, 120, 150];
const FOIL_T_M = 1.3e-6; // 估算用薄金箔厚度（对应 θ>90° 比例约 1/8000）
const B_MC = 1.5e-11;    // 蒙特卡洛统计束流抽样半宽（m）：覆盖 θ→0 所需的大 b 区间
const N_MC = 1000000;    // 每次计数统计的虚拟 α 粒子总数（固定随机种子，结果可复现）

function makeRng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// 物理角 θ（度，向上偏为正）→ 场景方向 (cos θ, 0, -sin θ)，θ>0 向 -z 偏
function scenePosFromPhysics(xM, yM, spanM = B_SPAN_DEFAULT) {
  const s = X_SPAN_SCENE / spanM;
  return new THREE.Vector3(CX + xM * s, Y_BEAM, CZ - yM * s);
}
function microAnglePos(deg, radius = R_HANDLE, y = Y_HANDLE) {
  const a = (deg * Math.PI) / 180;
  return new THREE.Vector3(CX + radius * Math.cos(a), y, CZ - radius * Math.sin(a));
}

export default {
  id: 'rutherford',
  fig: '图4.3-4',
  title: 'α粒子散射图景',
  stampText: '模拟',
  predict: {
    q: '用 α 粒子束轰击极薄的金箔，统计向各个方向散射的 α 粒子，实验实际观察到的是什么现象？',
    options: [
      '绝大多数 α 粒子沿原方向前进，少数发生大角度偏转，极少数（约八千分之一量级）偏转超过 90° 几乎被撞回来',
      '绝大多数 α 粒子被挡回来，因为金箔里有密密麻麻的正电荷',
      '所有 α 粒子均匀地向四面八方散射，说明正电荷分布非常分散',
    ],
    answer: 0,
  },
  conclusion: {
    page: 86,
    rect: [218, 183, 534, 370],
    quote: '原子中带正电部分的体积很小，但几乎占有全部质量，电子在正电体的外面运动。……只有极少数α粒子在穿过时距离正电体很近，因此受到很强的库仑斥力，发生大角度散射。',
    why: '卢瑟福散射公式 tan(θ/2) = k/(2E·b)：瞄准距离 b 越小，库仑斥力越强，偏转角 θ 越大；b→0 时 θ→180°。正电荷若像汤姆孙模型那样均匀摊在半径 10⁻¹⁰ m 的球里，单个 α 粒子穿过一次只偏转约 0.01°，多重散射累计也远到不了 90°，只有正电荷集中在极小的原子核里才能解释大角度散射。',
    src: '课本第 82 页 · 第四章 第3节 原子的核式结构模型',
  },

  create(ctx) {
    const group = new THREE.Group();
    const root = new THREE.Group();
    group.add(root);

    // 圆盘底座（转台）
    const disc = inked(new THREE.Mesh(new THREE.CylinderGeometry(R_DISC, R_DISC + 0.005, 0.009, 64), paint(0xd9dfe6)), { width: 0.55 });
    disc.position.set(CX, 0.005, CZ); root.add(disc);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(R_DISC + 0.003, 0.0025, 10, 80), paint(0x8894a2));
    rim.rotation.x = Math.PI / 2; rim.position.set(CX, 0.0095, CZ); root.add(rim);
    // 外圈显微镜导轨环（半径 R_HANDLE）
    const outerRail = new THREE.Mesh(new THREE.TorusGeometry(R_HANDLE, 0.0016, 8, 96), new THREE.MeshBasicMaterial({ color: 0x7a8896 }));
    outerRail.rotation.x = Math.PI / 2; outerRail.position.set(CX, 0.011, CZ); root.add(outerRail);
    // 角度刻度短线（每 30°，0° 在 +x 方向）
    for (let a = -150; a <= 180; a += 30) {
      const p1 = microAnglePos(a, R_HANDLE - 0.007, 0.011), p2 = microAnglePos(a, R_HANDLE + 0.007, 0.011);
      const geo = new THREE.BufferGeometry().setFromPoints([p1, p2]);
      root.add(new THREE.Line(geo, new THREE.LineBasicMaterial({ color: 0x4b5a68 })));
    }

    // 放射源 R：铅块包围源，细孔向右出 α 束（可点：发射一束）
    const srcBlock = inked(new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.048, 0.036), paint(0x6f7b89)), { width: 0.5 });
    srcBlock.position.set(-0.132, Y_BEAM, CZ); root.add(srcBlock);
    const srcCap = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.01, 16).rotateZ(Math.PI / 2), paint(0x2f3944));
    srcCap.position.set(-0.112, Y_BEAM, CZ); root.add(srcCap);
    const srcPost = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.005, Y_BEAM - 0.024 - 0.01, 12), paint(0x7e8a97));
    srcPost.position.set(-0.132, 0.01 + (Y_BEAM - 0.034) / 2, CZ); root.add(srcPost);
    // 放射源到金箔的细光束虚线
    const beamLineGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-0.11, Y_BEAM, CZ), new THREE.Vector3(0.02, Y_BEAM, CZ),
    ]);
    root.add(new THREE.Line(beamLineGeo, new THREE.LineDashedMaterial({ color: 0xd9a441, dashSize: 0.006, gapSize: 0.004 })));
    root.children[root.children.length - 1].computeLineDistances();

    // 金箔 F（薄金片，法线沿 x）
    const foil = inked(new THREE.Mesh(new THREE.BoxGeometry(0.0022, 0.066, 0.062), new THREE.MeshStandardMaterial({ color: 0xf2b735, metalness: 0.55, roughness: 0.3 })), { width: 0.4 });
    foil.position.set(CX, Y_BEAM + 0.002, CZ); root.add(foil);
    const foilPost = new THREE.Mesh(new THREE.CylinderGeometry(0.0018, 0.0022, Y_BEAM - 0.033 - 0.01, 10), paint(0x8d99a6));
    foilPost.position.set(CX, 0.01 + (Y_BEAM - 0.043) / 2, CZ - 0.031); root.add(foilPost);
    // 中心金原子核模型球（核式模式可见）
    const nucMesh = inked(new THREE.Mesh(new THREE.SphereGeometry(0.0055, 24, 18), new THREE.MeshStandardMaterial({ color: 0xff5a36, emissive: 0xaa2200, emissiveIntensity: 0.5, roughness: 0.3 })), { width: 0.4 });
    nucMesh.position.set(CX, Y_BEAM, CZ); root.add(nucMesh);

    // 汤姆孙模型：正电荷均匀分布大球 + 内嵌电子（汤姆孙模式可见；球体为示意放大）
    const thomGroup = new THREE.Group();
    const pudMat = new THREE.MeshBasicMaterial({ color: 0xf6a9c0, transparent: true, opacity: 0.24, depthWrite: false });
    const pud = new THREE.Mesh(new THREE.SphereGeometry(0.102, 40, 30), pudMat);
    pud.position.set(CX, Y_BEAM + 0.028, CZ); thomGroup.add(pud);
    const pudWire = new THREE.Mesh(new THREE.SphereGeometry(0.102, 20, 12), new THREE.MeshBasicMaterial({ color: 0xd96c92, wireframe: true, transparent: true, opacity: 0.18, depthWrite: false }));
    pudWire.position.copy(pud.position); thomGroup.add(pudWire);
    const elGeo = new THREE.SphereGeometry(0.0038, 12, 10), elMat = new THREE.MeshBasicMaterial({ color: 0x2c7be5 });
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2, r = 0.055 + (i % 3) * 0.014;
      const e = new THREE.Mesh(elGeo, elMat);
      e.position.set(CX + Math.cos(a) * r, Y_BEAM + 0.028 + ((i % 4) - 1.5) * 0.022, CZ + Math.sin(a) * r);
      thomGroup.add(e);
    }
    thomGroup.visible = false; root.add(thomGroup);

    // 显微镜 M（带荧光屏 S）：绕原点 pivot 旋转
    const microPivot = new THREE.Group();
    microPivot.position.set(CX, 0, CZ); root.add(microPivot);
    // 在 microPivot 局部坐标里，显微镜放在 +x 方向（旋转 y 角 = +θ 对应 -z 方向？Three 绕 +y 旋转 θ 会把 +x 转到 -z：y 旋转矩阵 x'=x cosθ + z sinθ, z' = -x sinθ + z cosθ → 对 (r,0,0) 得 (r cosθ, 0, -r sinθ)）正好与物理 θ 一致！
    const barrel = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.016, 0.052, 24).rotateZ(Math.PI / 2), paint(0x5c6f84)), { width: 0.45 });
    barrel.position.set(R_MICRO, Y_BEAM, 0); microPivot.add(barrel);
    const eyeCap = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.012, 0.014, 20).rotateZ(Math.PI / 2), paint(0x3a4856));
    eyeCap.position.set(R_MICRO + 0.03, Y_BEAM, 0); microPivot.add(eyeCap);
    const screenDiscMat = new THREE.MeshStandardMaterial({ color: 0x8cf0b0, emissive: 0x36d977, emissiveIntensity: 0.25, roughness: 0.4 });
    const screenDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.0145, 0.0145, 0.003, 24).rotateZ(Math.PI / 2), screenDiscMat);
    screenDisc.position.set(R_MICRO - 0.026, Y_BEAM, 0); microPivot.add(screenDisc);
    // 支架立柱与底脚
    const mStand = new THREE.Mesh(new THREE.CylinderGeometry(0.0032, 0.004, Y_BEAM - 0.011, 12), paint(0x707f8e));
    mStand.position.set(R_MICRO, 0.011 + (Y_BEAM - 0.011) / 2, 0); microPivot.add(mStand);
    const mFoot = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.004, 0.028), paint(0x707f8e));
    mFoot.position.set(R_MICRO, 0.012, 0); microPivot.add(mFoot);
    // 外圈可拖手柄（连接杆 + 橙色把手球柱）——obj 用橙色把手 Mesh，中心恰在 plane z/y 映射上
    const armBar = new THREE.Mesh(new THREE.BoxGeometry(R_HANDLE - R_MICRO - 0.02, 0.003, 0.003), paint(0x8794a3));
    armBar.position.set((R_HANDLE + R_MICRO + 0.02) / 2, Y_HANDLE - 0.008, 0); microPivot.add(armBar);
    const handle = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.026, 20), new THREE.MeshStandardMaterial({ color: 0xff8c2e, emissive: 0x9c4300, emissiveIntensity: 0.3, roughness: 0.35 })), { width: 0.45 });
    handle.position.set(R_HANDLE, Y_HANDLE, 0); microPivot.add(handle);
    const handleNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.0025, 0.0025, 0.018, 10), paint(0x8794a3));
    handleNeck.position.set(0, -0.016, 0); handle.add(handleNeck);

    // 粒子与轨迹对象池
    const MAX_LIVE = 130, MAX_TRAIL = 30;
    const alphaGeo = new THREE.SphereGeometry(0.0034, 12, 10);
    const alphaMat = new THREE.MeshBasicMaterial({ color: 0xffd447 });
    const alphaPool = [];
    for (let i = 0; i < MAX_LIVE; i++) {
      const m = new THREE.Mesh(alphaGeo, alphaMat); m.visible = false; root.add(m); alphaPool.push(m);
    }
    const trails = []; // 最近保留的散射轨迹线（THREE.Line）
    const liveShots = []; // { path: Vector3[], t, dur, thetaDeg, mesh, counted, done, trail }

    // 观察角方向指示扇形（荧光屏 ±3° 接收范围示意）
    const fanGeo = new THREE.BufferGeometry();
    fanGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3));
    const fanMesh = new THREE.Mesh(fanGeo, new THREE.MeshBasicMaterial({ color: 0x36d977, transparent: true, opacity: 0.14, side: THREE.DoubleSide, depthWrite: false }));
    root.add(fanMesh);
    function updateFan() {
      const a0 = ((obsAngleDeg - 3) * Math.PI) / 180, a1 = ((obsAngleDeg + 3) * Math.PI) / 180;
      const p0 = new THREE.Vector3(CX, Y_BEAM, CZ);
      const p1 = new THREE.Vector3(CX + (R_MICRO - 0.024) * Math.cos(a0), Y_BEAM, CZ - (R_MICRO - 0.024) * Math.sin(a0));
      const p2 = new THREE.Vector3(CX + (R_MICRO - 0.024) * Math.cos(a1), Y_BEAM, CZ - (R_MICRO - 0.024) * Math.sin(a1));
      fanGeo.setFromPoints([p0, p1, p2]); fanGeo.computeVertexNormals();
    }

    // 状态变量（全部在 return 前声明）
    let ui = null, model = 'nucleus', obsAngleDeg = 0, eMeV = 5, done = false;
    let modelSeg, obsSeg, energySlider, readoutApi, rows;
    let launchQueue = [], launchTimer = 0, fireBatchStats = null, screenFlash = 0, statusMsg = '';
    const measured = []; // { modelLabel, angle, hits, total }
    const lastStatsByMode = { nucleus: null, thomson: null };

    function updateFanAndMicro() {
      microPivot.rotation.y = (obsAngleDeg * Math.PI) / 180;
      updateFan();
      refreshReadout();
    }

    // 为一个瞄准距离 b 生成三维轨迹与出射方向角（度）
    function makePathForB(b, spanM = B_SPAN_DEFAULT) {
      const tr = scatterTrajectory(b, eMeV, { model, spanM });
      const pts = tr.points.map((p) => scenePosFromPhysics(p.x, p.y, spanM));
      // 方向角：用理论出射角（保证与显微镜 ±3° 判定严格一致）
      const thetaDeg = tr.exactAngleDeg;
      return { pts, thetaDeg };
    }

    // 画面上的典型轨迹抽样：覆盖直行/小角度、中大角度、弹回等区间，摆出课本图 4.3-4 的扇形图景（教学选取）
    function visualBForIndex(i) {
      if (model === 'thomson') return (((i * 0.618034) % 1) * 2 - 1) * B_SPAN_DEFAULT * 0.88;
      // 三组区间循环分配
      const grp = i % 5, u = ((i * 37) % 53) / 53; // 确定性分散
      let r;
      if (grp < 2) r = 0.62 + 0.30 * u;          // 较大 |b|：偏角约 5–12° 的小角度偏转与近直线
      else if (grp < 4) r = 0.10 + 0.42 * u;     // 中等偏角（20–70°）
      else r = 0.004 + 0.08 * u;                 // 很小瞄准距离：>90° 大角度或弹回
      const sign = ((i * 7) % 2 === 0) ? 1 : -1;
      return sign * r * B_SPAN_DEFAULT;
    }

    // 蒙特卡洛大样本角度缓存：同一模型与能量下，全部角度共用同一批 N_MC 个粒子的模拟结果
    const mcCache = { key: '', angles: null, straight: 0, deflect: 0, back: 0 };
    function ensureMC() {
      const key = `${model}_${eMeV.toFixed(3)}`;
      if (mcCache.key === key && mcCache.angles) return mcCache;
      const arr = new Float32Array(N_MC);
      const rnd = makeRng(202611);
      const c = (8.9875517923e9 * 2 * 79 * 1.602176634e-19 ** 2) / (2 * eMeV * 1e6 * 1.602176634e-19); // k/(2E)，单位 m
      let st = 0, df = 0, bk = 0;
      for (let i = 0; i < N_MC; i++) {
        const sgn = rnd() < 0.5 ? -1 : 1;
        const b = sgn * (0.00005 + 0.99995 * rnd()) * B_MC;
        let th;
        if (model === 'nucleus') {
          th = (2 * Math.atan(c / b) * 180) / Math.PI; // b<0 → th<0，正碰极限自动趋 ±180°
        } else {
          th = thomsonDeflectionDeg(b, eMeV, 79, 1e-10); // 汤姆孙模型：小角度有符号偏转（度）
        }
        arr[i] = th;
        const a = Math.abs(th);
        if (a < 5) st++; else if (a < 90) df++; else bk++;
      }
      mcCache.key = key; mcCache.angles = arr; mcCache.straight = st; mcCache.deflect = df; mcCache.back = bk;
      return mcCache;
    }

    function mcHitsAt(thetaObs) {
      const mc = ensureMC();
      let c = 0;
      for (let i = 0; i < N_MC; i++) if (Math.abs(mc.angles[i] - thetaObs) <= 3) c++;
      return c;
    }

    function fireBurst(forceCount = 100) {
      if (launchQueue.length > 0) { statusMsg = '上一批 α 粒子的演示轨迹还在飞行中，等轨迹飞完再发下一束。'; guide(); return false; }
      const visCount = Math.min(forceCount, 48);
      // 同步计算大样本蒙特卡洛探测器计数（N_MC 个粒子）
      const mc = ensureMC();
      const hits = mcHitsAt(obsAngleDeg);
      const pct = (hits / N_MC) * 100;
      fireBatchStats = {
        model, total: N_MC, visCount, hitsAtObs: hits, pct,
        straight: mc.straight, deflect: mc.deflect, back: mc.back, finished: false,
      };
      for (let i = 0; i < visCount; i++) {
        launchQueue.push({ delay: (i / visCount) * 2.4, b: visualBForIndex(i) });
      }
      launchTimer = 0;
      statusMsg = `发射完成统计：共模拟 ${(N_MC / 10000).toFixed(0)} 万个 α 粒子，荧光屏在 θ=${obsAngleDeg}°（±3°）收到 ${hits.toLocaleString()} 个（占 ${pct < 0.01 && hits > 0 ? pct.toFixed(4) : pct.toFixed(2)}%）。画面飞出的是 ${visCount} 条代表性轨迹供你看清偏转形状。`;
      guide();
      return true;
    }

    let simT = 0;

    function spawnOne(b) {
      const { pts, thetaDeg } = makePathForB(b);
      if (pts.length < 2) return;
      const mesh = alphaPool.find((m) => !m.visible) || null;
      if (!mesh) return;
      mesh.visible = true; mesh.position.copy(pts[0]);
      // 轨迹线（先画成细暗线，粒子飞过时整条线逐渐亮起：为简洁直接建静态线并设初始透明度低）
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      const isNuc = model === 'nucleus';
      const col = !isNuc ? 0x6aa9e9 : Math.abs(thetaDeg) < 5 ? 0xe6b422 : Math.abs(thetaDeg) > 90 ? 0xe04335 : 0x2e9e68;
      const line = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: 0.55 }));
      root.add(line);
      trails.push(line);
      if (trails.length > MAX_TRAIL) {
        const old = trails.shift();
        root.remove(old); old.geometry.dispose(); old.material.dispose();
      }
      liveShots.push({ pts, t: 0, dur: 1.15, thetaDeg, mesh, counted: false, b });
    }

    function onShotArrive(s) {
      s.mesh.visible = false;
      // 视觉粒子飞行反馈：若方向恰好在观察角附近，荧光屏也闪一下
      let dAng = Math.abs(((s.thetaDeg - obsAngleDeg + 540) % 360) - 180);
      if (dAng <= 3) screenFlash = Math.min(1, screenFlash + 0.35);
    }

    function finishBatchIfDone() {
      if (!fireBatchStats || fireBatchStats.finished) return;
      if (launchQueue.length === 0 && liveShots.length === 0) {
        fireBatchStats.finished = true;
        const st = fireBatchStats;
        const pStraight = (st.straight / st.total * 100).toFixed(1);
        const pBack = (st.back / st.total * 100).toFixed(2);
        lastStatsByMode[model] = { hitsAtObs: st.hitsAtObs, total: st.total, pct: st.pct, straightPct: pStraight, backPct: pBack };
        measured.push({ modelLabel: model === 'nucleus' ? '核式模型' : '汤姆孙模型', modelKey: model, angle: obsAngleDeg, hits: st.hitsAtObs, total: st.total, pct: st.pct });
        rows?.add([
          model === 'nucleus' ? '核式模型' : '汤姆孙模型',
          `θ = ${obsAngleDeg}°`,
          `${st.hitsAtObs.toLocaleString()} / 100万`,
          `θ±3° 占 ${st.pct < 0.01 && st.hitsAtObs > 0 ? st.pct.toFixed(4) : st.pct.toFixed(2)}%`,
        ]);
        const backTheo = thinFoilFractionAbove(90, eMeV, FOIL_T_M);
        statusMsg = `${model === 'nucleus' ? '核式模型' : '汤姆孙模型'} θ=${obsAngleDeg}° 统计（100 万个粒子模拟）：荧光屏收到 ${st.hitsAtObs.toLocaleString()} 个（占 ${st.pct.toFixed(4)}%）。束中 <5° 占 ${pStraight}%，≥90° 占 ${pBack}%。` +
          (model === 'nucleus' ? `薄金箔理论对照：按 ${FOIL_T_M * 1e6} μm 厚金箔用薄靶截面公式估算 θ>90° 概率约为 1/${Math.round(1 / backTheo).toLocaleString()}（课本约 1/8000）。` : '汤姆孙均匀正电荷球对 α 粒子的总偏转不到千分之几度，所以在 120° 等大角度方向一个粒子也收不到！');
        guide(); refreshReadout(); checkDone();
      }
    }

    function checkDone() {
      if (done) return;
      const nuc0 = measured.find((m) => m.modelKey === 'nucleus' && m.angle === 0);
      const nucHigh = measured.filter((m) => m.modelKey === 'nucleus' && Math.abs(m.angle) >= 90).sort((a, b) => b.hits - a.hits)[0];
      const thomHigh = measured.filter((m) => m.modelKey === 'thomson' && Math.abs(m.angle) >= 90).sort((a, b) => a.hits - b.hits)[0];
      if (nuc0 && nucHigh && nuc0.hits > nuc0.total * 0.3 && nucHigh.hits >= 1 && thomHigh && thomHigh.hits < nucHigh.hits) {
        done = true;
        ui?.unlock();
        ui?.observePrediction(`大样本统计（每组 100 万粒子）：核式模型 θ=0° 收到 ${nuc0.hits.toLocaleString()} 个，θ=${nucHigh.angle}° 收到 ${nucHigh.hits.toLocaleString()} 个（大角度散射确实存在）；换成汤姆孙均匀正电荷球模型，同样 θ=${thomHigh.angle}° 只收到 ${thomHigh.hits.toLocaleString()} 个。正电荷均匀摊开无法解释大角度散射，必须集中在极小的原子核里。`);
      }
    }

    function clearField(keepMeasured = true) {
      for (const s of liveShots) s.mesh.visible = false;
      liveShots.length = 0; launchQueue.length = 0; fireBatchStats = null;
      for (const l of trails) { root.remove(l); l.geometry.dispose(); l.material.dispose(); }
      trails.length = 0;
      if (!keepMeasured) { measured.length = 0; rows?.clear(); }
      screenFlash = 0;
      refreshReadout(); guide();
    }

    function reset() {
      clearField(false);
      model = 'nucleus'; obsAngleDeg = 0; eMeV = 5; done = false;
      modelSeg?.set(0, false); energySlider?.set(5, false);
      lastStatsByMode.nucleus = null; lastStatsByMode.thomson = null;
      applyModelLook(); obsSeg?.set(0, false); updateFanAndMicro();
      ui?.relock();
      statusMsg = ''; guide();
    }

    function applyModelLook() {
      const isNuc = model === 'nucleus';
      foil.visible = isNuc; nucMesh.visible = isNuc; thomGroup.visible = !isNuc;
      // 核式与汤姆孙下的轨迹数据尺度：汤姆孙偏转太小，给它的轨迹视野半宽放大显示原子的相对大小？保持横纵同比例（B_SPAN_DEFAULT），汤姆孙全为直线
    }

    function setModel(m) {
      model = m === 'thomson' ? 'thomson' : 'nucleus';
      modelSeg?.set(model === 'nucleus' ? 0 : 1, false);
      clearField(true);
      applyModelLook();
      statusMsg = model === 'nucleus'
        ? '已切到卢瑟福核式结构模型：带 +Ze 正电的核只占极小体积，金箔薄片中央红点表示金原子核（核半径已放大示意，否则在原子尺度上肉眼看不见）。'
        : '已切到汤姆孙模型：正电荷均匀分布在整个原子球体内（粉色半透明大球为示意放大），α 粒子穿球时两侧斥力抵消，只会受到极小偏转。';
      guide(); refreshReadout();
    }

    function setObsAngle(a) {
      obsAngleDeg = clamp(Math.round(a), -170, 170);
      obsSeg?.set(OBS_ANGLES.indexOf(obsAngleDeg), false);
      updateFanAndMicro();
    }

    function refreshReadout() {
      if (!readoutApi) return;
      const st = lastStatsByMode[model];
      readoutApi.set('obs', `${obsAngleDeg}°`);
      readoutApi.set('lastHits', st ? `${st.hitsAtObs.toLocaleString()} 颗（${st.pct.toFixed(2)}%）` : '—');
      const lastM = [...measured].reverse().find((m) => m.modelKey === model && m.angle === obsAngleDeg);
      readoutApi.set('curHits', lastM ? `${lastM.hits} 颗` : '本角度还没测');
      const p90 = thinFoilFractionAbove(90, eMeV, FOIL_T_M);
      readoutApi.set('theo', `约 1 / ${Math.round(1 / p90).toLocaleString()}`);
    }

    function guide() {
      if (!ui) return;
      ui.status(statusMsg || `目标：转动显微镜测量不同方向的粒子数，并对比“核式模型”与“汤姆孙模型”。步骤建议：①核式模型下在 θ=0° 发射一束；②拖到 θ≥90°（如 120°）再发一束；③切到汤姆孙模型，仍在 θ≥90° 发一束对比。α 粒子质量约是电子的 ${Math.round(M_ALPHA / M_ELECTRON)} 倍（课本记作约 7300 倍），电子碰撞影响可忽略。`);
    }

    const tip = ctx.tag('', 'pill');
    const handleTargetForAngle = (deg) => microAnglePos(deg, R_HANDLE, Y_HANDLE);

    const pointer = draggable(root, [
      {
        obj: handle, plane: 'xz', offset: Y_HANDLE,
        hint: () => `绕着金箔转：调显微镜观察角（当前 ${obsAngleDeg}°）`,
        onDrag(p) {
          const deg = (Math.atan2(-(p.z - CZ), p.x - CX) * 180) / Math.PI;
          setObsAngle(deg);
          statusMsg = `显微镜观察角调到 θ = ${obsAngleDeg}°，点放射源 R 可发射一束 α 粒子。`;
          guide();
        },
      },
    ], {
      tip,
      taps: [
        { obj: srcBlock, hint: '点一下：从放射源发射一束（100 个）α 粒子', onTap: () => fireBurst(100) },
      ],
    });
    const canvas = document.getElementById('c');
    const hideTip = () => tip.loc(root, 0, -9, 0);
    canvas.addEventListener('pointerleave', hideTip);
    applyModelLook(); updateFanAndMicro();

    return {
      group, card: false, toggles: [], reset,
      size: { w: 0.44, d: 0.44, h: 0.20 },
      view: { elev: 34, azim: -6, margin: 1.06 },
      pointer: {
        items: () => pointer.items(),
        down(ray, e) { const ok = pointer.down(ray, e); if (ok && ui?.step === 0) ui.go(1); return ok; },
        move: (ray, e) => pointer.move(ray, e),
        up: (ray, e) => pointer.up(ray, e),
      },
      mount(panel) {
        ui = panel;
        modelSeg = seg('原子结构模型对照', ['卢瑟福核式结构', '汤姆孙均匀正电荷球'], (_v, i) => setModel(i === 0 ? 'nucleus' : 'thomson'), { value: 0 });
        obsSeg = seg('显微镜转到指定观察角（也可直接拖橙色手柄）', OBS_ANGLES.map((a) => `${a}°`), (_v, i) => setObsAngle(OBS_ANGLES[i]), { value: 0 });
        energySlider = slider('α 粒子动能 E_k', { min: 2, max: 10, step: 0.1, value: 5, fmt: (v) => `${v.toFixed(1)} MeV`, onInput(v) { eMeV = v; refreshReadout(); } });
        const btnRow = buttons([
          { text: '发射一束 α 粒子（100 个）', onClick: () => fireBurst(100) },
          { text: '只清轨迹计数重测', ghost: true, onClick() { clearField(true); statusMsg = '已清空画面轨迹（保留已记入表格的历史测量），可直接发射新一束。'; guide(); } },
          { text: '全部重做', ghost: true, onClick: reset },
        ]);
        panel.controls.append(modelSeg.el, obsSeg.el, energySlider.el, btnRow.el);
        panel.notes.append(note('怎么看这幅图？<b>绝大多数</b> α 粒子离原子核很远，几乎直线穿过金箔；<b>瞄准距离 b 很小</b>的极少数粒子受到强库仑斥力而偏转很大角度，甚至 >90° 弹回。<b>诚实说明</b>：真实金箔里 θ>90° 的比例约为八千分之一（用薄靶公式 b=(k/2E)cot(θ/2)、金核数密度 5.9×10²⁸ m⁻³、箔厚约 1.3 μm 算得 P(>90°) ≈ 1.2×10⁻⁴ ≈ 1/8000，见右下读数），若按比例均匀抽样画 100 个几乎全是一条直线。所以画面里有意多取了一些小瞄准距离的粒子，让图景像课本图 4.3-4 那样能看清弯曲轨迹。荧光屏计数是按<b>固定随机种子蒙特卡洛模拟 100 万个 α 粒子</b>（瞄准距离 b 在 ±1.5×10⁻¹¹ m 内均匀抽样，同样的样本依次统计各个观察角，可重复对照）得到的真实落入 θ±3° 内的粒子数；画面里飞的 48 条只是挑出来展示各种偏转角度的典型轨迹，所以荧光屏读数与肉眼看到的条数不同，这是刻意的。'));
        readoutApi = readout([
          { key: 'obs', label: '显微镜角度' },
          { key: 'curHits', label: '当前角已测到' },
          { key: 'lastHits', label: '该模型最近一束', span: true },
          { key: 'theo', label: '薄金箔 θ>90° 理论估算', span: true },
        ]);
        rows = table(['模型', '观察角', '荧光屏计数', '本束散射分布']);
        panel.data.append(readoutApi.el, rows.el);
        const srcEl = panel.el.querySelector('.answer .src'); if (srcEl) { srcEl.style.minHeight = '64px'; srcEl.style.paddingRight = '76px'; }
        guide(); refreshReadout();
      },
      update(dt) {
        pointer.update(dt);
        const scale = window.__lbTimeScale || 1;
        const dts = Math.min(dt * scale, 0.6);
        simT += dts;
        // 发射队列
        if (launchQueue.length) {
          launchTimer += dts;
          while (launchQueue.length && launchQueue[0].delay <= launchTimer) {
            const item = launchQueue.shift();
            spawnOne(item.b);
          }
        }
        // 飞行粒子
        for (let i = liveShots.length - 1; i >= 0; i--) {
          const s = liveShots[i];
          s.t += dts;
          const f = s.t / s.dur;
          if (f >= 1) {
            const endP = s.pts[s.pts.length - 1];
            s.mesh.position.copy(endP);
            onShotArrive(s);
            liveShots.splice(i, 1);
          } else {
            // 按弧长比例插值；把弧长映射在双曲线路径上匀速走（示意时间步）
            const p = pointOnPolyline(s.pts, f);
            s.mesh.position.set(p.x, Y_BEAM, p.z);
          }
        }
        finishBatchIfDone();
        if (screenFlash > 0) {
          screenFlash = Math.max(0, screenFlash - dts * 3);
          screenDiscMat.emissiveIntensity = 0.25 + screenFlash * 2.2;
        }
      },
      debug: {
        get state() { return { model, obsAngleDeg, eMeV, done, measuredCount: measured.length, live: liveShots.length, queued: launchQueue.length, lastStats: lastStatsByMode[model] || null }; },
        qa: qaFlow(pointer, [
          { name: '核式模型下确认显微镜在 θ=0°', run() { setObsAngle(0); } },
          { name: '真鼠标点放射源发射第一束（θ=0°）', tap: srcBlock, wait: 14 },
          { name: '检查 θ=0° 已记录且荧光屏收到大多数直行粒子', run() { const m = measured.find((x) => x.modelKey === 'nucleus' && x.angle === 0); if (!m) throw Error('θ=0° 没有生成测量记录'); if (m.hits <= 0) throw Error('θ=0° 荧光屏一颗粒子也没收到'); } },
          { name: '真鼠标拖动显微镜橙色手柄到 120°', drag: handle, to: () => handleTargetForAngle(120), wait: 1 },
          { name: '确认观察角已接近 120° 并发射第二束', run() { if (Math.abs(obsAngleDeg - 120) > 4) throw Error(`拖手柄后角度不对：${obsAngleDeg}`); setObsAngle(120); fireBurst(100); }, wait: 14 },
          { name: '检查核式 120° 有大角度粒子到达', run() { const m = measured.find((x) => x.modelKey === 'nucleus' && x.angle === 120); if (!m || m.hits < 1) throw Error(`核式 120° 计数异常：${JSON.stringify(m)}`); } },
          { name: '切到汤姆孙模型，保持观察角 120°', run() { setModel('thomson'); setObsAngle(120); } },
          { name: '真鼠标点放射源发射汤姆孙模型的一束', tap: srcBlock, wait: 14 },
          { name: '检查汤姆孙 120° 计数少于核式并已解锁', run() { const tn = measured.filter((x) => x.modelKey === 'thomson' && x.angle === 120).at(-1); const nn = measured.find((x) => x.modelKey === 'nucleus' && x.angle === 120); if (!tn || tn.hits >= nn.hits || !done) throw Error(`汤姆孙对照未达标：tn=${JSON.stringify(tn)} done=${done}`); } },
          { name: '掀开课本结论', run() { ui.go(2); ui.el.querySelector('.flap-front').click(); if (!ui.el.querySelector('.flap.open')) throw Error('结论未打开'); } },
        ]),
      },
      dispose() {
        canvas.removeEventListener('pointerleave', hideTip);
        pointer.dispose();
        for (const l of trails) { root.remove(l); l.geometry.dispose(); l.material.dispose(); }
      },
    };
  },
};
