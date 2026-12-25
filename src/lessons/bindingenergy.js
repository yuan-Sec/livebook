// 选择性必修第三册第 116–118 页，图 5.3-4 原子核的比结合能。
// 左侧：立在台面上的比结合能 3D 曲线（26 种实测核素点 + 插值光滑管状曲线），前面有沿质量数 A 滑动的游标手柄；
// 右侧：核反应沙盘，用红球（质子）、蓝球（中子）真实摆出反应物与产物核团，两根能量柱按“平均每个核子的比结合能”升起，
//       释放能量时金色能量球飞出（Q>0 放能），吸能时蓝色光球倒灌（Q<0 需要外界供能）。
// 数据严格对齐课本例题：氘核 Δm = 3.90×10⁻³⁰ kg → ΔE ≈ 2.19 MeV（比结合能约 1.10 MeV），1 u ≈ 931.5 MeV。

import * as THREE from 'three';
import { paint, inked } from '../live/ink.js';
import {
  NUCLIDES, specificBE, REACTIONS, reactionSummary, deuteriumExample, uEnergyMeV,
} from './kit/bindingEnergy.js';
import { clamp, draggable } from './kit/interact.js';
import { buttons, seg, slider, readout, table, note } from './kit/ui.js';
import { qaFlow } from './kit/chemlesson.js';

const CX0 = -0.305, CX1 = 0.015; // 曲线 x 范围（A=2..238）
const Z_CURVE = -0.082, Y_BASE = 0.02, H_BE = 0.16, BE_MAX = 9.5;
const Z_HRAIL = 0.118, Y_HKNOB = 0.025;
const RX = 0.19, RZ = 0.018, Y_PED_TOP = 0.034;
const RE_SHORT = ['氘核结合', '氘氚聚变', '铀235裂变', '铁56拆硅', '氦4拆核子'];

const xForA = (A) => CX0 + (clamp(A, 2, 238) - 2) / 236 * (CX1 - CX0);
const aForX = (x) => 2 + (clamp(x, CX0, CX1) - CX0) / (CX1 - CX0) * 236;
const yForBE = (be) => Y_BASE + clamp(be, 0, BE_MAX) / BE_MAX * H_BE;

// 生成球团内 N 个核子的局部三维坐标（均匀密堆近似，按 A^(1/3) 缩放半径）
function clusterOffsets(n) {
  const out = [];
  if (n === 1) return [{ x: 0, y: 0, z: 0, r: 0 }];
  if (n <= 4) {
    // 氘、氦等小团按紧凑几何摆
    const pos = [
      [0, 0, 0],
      [0.0068, 0, 0],
      [0.0034, 0.0058, 0.002],
      [0.0034, -0.0025, 0.0056],
    ];
    for (let i = 0; i < n; i++) out.push({ x: pos[i][0], y: pos[i][1], z: pos[i][2] });
    return out;
  }
  const R = clRadius(n);
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const rr = R * 0.86 * Math.cbrt((i + 0.5) / n);
    const y = 1 - (2 * (i + 0.5)) / n;
    const rad = Math.sqrt(Math.max(0, 1 - y * y));
    const th = golden * i;
    out.push({ x: rr * rad * Math.cos(th), y: rr * y, z: rr * rad * Math.sin(th) });
  }
  return out;
}

function clRadius(n) {
  if (n <= 1) return 0.0034;
  if (n <= 4) return 0.007;
  return Math.min(0.024, Math.max(0.009, 0.0048 * Math.cbrt(n)));
}

export default {
  id: 'bindingenergy',
  fig: '图5.3-4',
  title: '原子核的比结合能',
  stampText: '模拟',
  predict: {
    q: '已知 ²³⁵U 的比结合能约为 7.59 MeV，而它裂变生成物钡、氪等中等核的比结合能约为 8.3–8.6 MeV。一个铀 235 核发生裂变时能量上会怎样变化？',
    options: [
      '放出能量：裂变后核子平均结合得更紧（比结合能变大），总结合能增加，差额以能量形式放出',
      '吸收能量：把一个原子核分成几部分总要外界往里输入能量',
      '能量不变：因为裂变前后质子数和中子总数都没有变',
    ],
    answer: 0,
  },
  conclusion: {
    page: 121,
    rect: [63, 120, 380, 202],
    quote: '原子核的结合能与核子数之比，叫作比结合能……比结合能越大，原子核中核子结合得越牢固，原子核越稳定。',
    why: '比结合能（平均结合能）曲线在质量数中等处达到最大（约 8.8 MeV/核子，⁵⁶Fe、⁶²Ni 附近），轻核和重核两端都较低。所以重核裂变（向中等核靠拢）与轻核聚变（生成 ⁴He 等高比结合能核）都会让核子平均结合能增大，从而释放能量；反过来把 ⁵⁶Fe 拆开只会吸能。课本按每次铀 235 裂变释放约 200 MeV 估算。',
    src: '课本第 117 页 · 第五章 第3节 核力与结合能',
  },

  create(ctx) {
    const group = new THREE.Group();
    const root = new THREE.Group();
    group.add(root);

    const plate = inked(new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.006, 0.33), paint(0x2b394b)), { width: 0.6 });
    plate.position.set(0.002, 0.003, 0); root.add(plate);

    // ---------- 左：3D 比结合能曲线 ----------
    // 底板坐标尺（x 方向放质量数刻度 0..240，z = Z_CURVE）
    const baseBar = inked(new THREE.Mesh(new THREE.BoxGeometry(CX1 - CX0 + 0.02, 0.005, 0.012), paint(0x9fb0c2)), { width: 0.3 });
    baseBar.position.set((CX0 + CX1) / 2, 0.008, Z_CURVE); root.add(baseBar);
    // 纵轴立柱（在 A=2 处）
    const yAxisH = yForBE(BE_MAX) - 0.008;
    const yAxis = new THREE.Mesh(new THREE.CylinderGeometry(0.0016, 0.0018, yAxisH, 10), paint(0xb8c7d8));
    yAxis.position.set(CX0 - 0.004, 0.01 + yAxisH / 2, Z_CURVE); root.add(yAxis);
    // 纵轴网格横线（后景细杆，2,4,6,8 MeV）
    for (const be of [2, 4, 6, 8]) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(CX1 - CX0, 0.0007, 0.0007), new THREE.MeshBasicMaterial({ color: 0x46586d, transparent: true, opacity: 0.55 }));
      bar.position.set((CX0 + CX1) / 2, yForBE(be), Z_CURVE); root.add(bar);
    }
    // 每个核素点的立柱与小球
    const stemMat = new THREE.MeshBasicMaterial({ color: 0x6f8aa5, transparent: true, opacity: 0.6 });
    const nodeGeo = new THREE.SphereGeometry(0.0036, 14, 12);
    const nodeMat = new THREE.MeshStandardMaterial({ color: 0x52d6ff, emissive: 0x187898, emissiveIntensity: 0.45, roughness: 0.3 });
    const specialMat = new THREE.MeshStandardMaterial({ color: 0xffc44d, emissive: 0xa66a00, emissiveIntensity: 0.45, roughness: 0.3 });
    for (const n of NUCLIDES) {
      const x = xForA(n.A), y = yForBE(n.be);
      const h = Math.max(0.001, y - Y_BASE - 0.004); // 立柱顶端略低于曲线管，不穿模
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.0008, 0.0008, h, 6), stemMat);
      stem.position.set(x, Y_BASE + h / 2, Z_CURVE); root.add(stem);
      const s = new THREE.Mesh(nodeGeo, n.label === '⁵⁶Fe' || n.label === '⁴He' ? specialMat : nodeMat);
      s.position.set(x, y, Z_CURVE + 0.0075); // 数据标记球放在曲线管前侧，留出间距不重叠
      root.add(s);
    }
    // 光滑比结合能管状曲线
    const curvePts = [];
    for (let A = 2; A <= 238; A += 1.5) curvePts.push(new THREE.Vector3(xForA(A), yForBE(specificBE(A)), Z_CURVE));
    const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(curvePts), 160, 0.0019, 8, false), new THREE.MeshStandardMaterial({ color: 0x4fd0ff, emissive: 0x1c7fa8, emissiveIntensity: 0.35, roughness: 0.35 }));
    root.add(tube);

    // 关键核素 3D 标签
    const tagDefs = [
      { label: '²H 1.11', x: xForA(2), y: yForBE(1.112) + 0.018, z: Z_CURVE + 0.01 },
      { label: '⁴He 7.07', x: xForA(4) + 0.012, y: yForBE(7.074) + 0.02, z: Z_CURVE + 0.008 },
      { label: 'Fe 峰 8.79', x: xForA(56), y: yForBE(8.79) + 0.022, z: Z_CURVE + 0.01 },
      { label: '²³⁵U 7.59', x: xForA(235), y: yForBE(7.591) + 0.022, z: Z_CURVE + 0.01 },
    ];
    for (const t of tagDefs) ctx.tag(t.label, 'pill').loc(root, t.x, t.y, t.z);

    // 游标：竖直指示杆 + 曲线上发光球
    const cursorGroup = new THREE.Group();
    root.add(cursorGroup);
    const curRod = new THREE.Mesh(new THREE.CylinderGeometry(0.0011, 0.0011, 1, 8), new THREE.MeshBasicMaterial({ color: 0xff9f2e }));
    curRod.geometry.translate(0, 0.5, 0); cursorGroup.add(curRod);
    const curDot = new THREE.Mesh(new THREE.SphereGeometry(0.0048, 18, 14), new THREE.MeshBasicMaterial({ color: 0xffd166 }));
    
    cursorGroup.add(curDot);

    // 前方游标滑轨与橙色游标手柄
    const hrail = inked(new THREE.Mesh(new THREE.BoxGeometry(CX1 - CX0 + 0.026, 0.007, 0.032), paint(0xdbe4ee)), { width: 0.4 });
    hrail.position.set((CX0 + CX1) / 2, 0.0095, Z_HRAIL); root.add(hrail);
    const curHandle = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.0115, 0.0115, 0.025, 24), new THREE.MeshStandardMaterial({ color: 0xff8c38, emissive: 0x9a3d00, emissiveIntensity: 0.3, roughness: 0.35 })), { width: 0.5 });
    curHandle.position.set(xForA(235), Y_HKNOB, Z_HRAIL); root.add(curHandle);
    const curHandleTop = new THREE.Mesh(new THREE.BoxGeometry(0.003, 0.004, 0.024), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    curHandleTop.position.set(0, 0.0125, 0); curHandle.add(curHandleTop);
    const tagA = ctx.tag('', 'pill').loc(root, CX0 + 0.05, 0.045, Z_HRAIL);

    // ---------- 右：核反应沙盘 ----------
    // 反应前 / 反应后两个展台
    const mkPed = (x, col) => {
      const p = inked(new THREE.Mesh(new THREE.BoxGeometry(0.118, 0.024, 0.13), paint(col)), { width: 0.45 });
      p.position.set(x, Y_PED_TOP - 0.012, RZ); root.add(p);
      return p;
    };
    mkPed(RX - 0.07, 0xcfdbe8); mkPed(RX + 0.07, 0xd8e6dc);
    // 展台中心盘（让核团摆在盘中央偏上）
    const CY_CLUSTER = Y_PED_TOP + 0.032;
    const tagBefore = ctx.tag('反应前', 'pill').loc(root, RX - 0.07, 0.014, RZ + 0.08);
    const tagAfter = ctx.tag('反应后', 'pill').loc(root, RX + 0.07, 0.014, RZ + 0.08);

    // 两根比结合能能量柱（展台后方 z = RZ - 0.052，高度 = 平均比结合能）
    const barGeoB = new THREE.CylinderGeometry(0.011, 0.011, 1, 20); barGeoB.translate(0, 0.5, 0);
    const barBefore = new THREE.Mesh(barGeoB, new THREE.MeshStandardMaterial({ color: 0x8ab4d9, transparent: true, opacity: 0.82, roughness: 0.4 }));
    const barAfter = new THREE.Mesh(barGeoB.clone(), new THREE.MeshStandardMaterial({ color: 0x62d6a0, transparent: true, opacity: 0.88, roughness: 0.4 }));
    for (const [b, x] of [[barBefore, RX - 0.07], [barAfter, RX + 0.07]]) {
      b.position.set(x, Y_PED_TOP, RZ - 0.052); b.scale.y = 0.01; root.add(b);
    }

    // 核子 InstancedMesh（红质子、蓝中子）
    const MAX_NUC = 640, BALL_R = 0.0034;
    const nucGeo = new THREE.SphereGeometry(BALL_R, 10, 8);
    const nucMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.42, metalness: 0.05 });
    const nucInst = new THREE.InstancedMesh(nucGeo, nucMat, MAX_NUC * 2);
    nucInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    root.add(nucInst);
    const dummy = new THREE.Object3D();
    const colP = new THREE.Color(0xe8513a), colN = new THREE.Color(0x4b90e8);

    // 能量释放/吸收光球（在沙盘上空中闪现）
    const orbMat = new THREE.MeshBasicMaterial({ color: 0xffd54a, transparent: true, opacity: 0 });
    const energyOrb = new THREE.Mesh(new THREE.SphereGeometry(0.014, 24, 18), orbMat);
    energyOrb.position.set(RX + 0.07, CY_CLUSTER + 0.05, RZ); root.add(energyOrb);
    const orbHalo = new THREE.Mesh(new THREE.SphereGeometry(0.023, 20, 16), new THREE.MeshBasicMaterial({ color: 0xffd54a, transparent: true, opacity: 0, depthWrite: false }));
    energyOrb.add(orbHalo);

    // 点击沙盘上空能量球即可运行当前反应
    const runBtnMesh = energyOrb;

    // 状态变量（全部在 return 前）
    let ui = null, selA = 235, rxIndex = 1, done = false, animT = -1, lastSummary = null;
    let aSlider, rxSeg, readoutApi, rows;
    const ranKinds = new Set(), historyRan = [];

    function layoutClusters(speciesList, sideSign) {
      // 把这一侧各核素摆到展台台面上：大核素沿 x 按半径间隔排开，零散自由核子排在它们后面一排
      const items = [];
      const baseX = RX + sideSign * 0.07;
      const main = speciesList.filter((s) => s.A > 4);
      const small = speciesList.filter((s) => s.A <= 4);
      const placeCluster = (s, cx, cy, cz) => {
        const offs = clusterOffsets(s.A);
        for (let k = 0; k < offs.length; k++) {
          items.push({ x: cx + offs[k].x, y: cy + offs[k].y, z: cz + offs[k].z, col: k < s.Z ? colP : colN });
        }
      };
      if (main.length) {
        // 计算相邻间距：半径之和 + 间隙
        const radii = main.map((s) => clRadius(s.A));
        const posX = [0];
        for (let i = 1; i < main.length; i++) posX.push(posX[i - 1] + radii[i - 1] + radii[i] + 0.008);
        const mid = (posX[0] + posX[posX.length - 1]) / 2;
        main.forEach((s, i) => {
          const cy = Math.max(CY_CLUSTER, Y_PED_TOP + radii[i] + 0.002);
          placeCluster(s, baseX + posX[i] - mid, cy, RZ + 0.006);
        });
      }
      small.forEach((s, i) => {
        // 自由核子或小核放在主核团后方（-z），贴展台面摆放
        const sx = (i - (small.length - 1) / 2) * 0.011;
        placeCluster(s, baseX + sx, Y_PED_TOP + 0.0055, RZ - (main.length ? 0.043 : 0.004));
      });
      return items;
    }

    function renderClusters(spreadFactor = 0) {
      const rx = REACTIONS[rxIndex];
      const before = layoutClusters(rx.reactants, -1);
      const after = layoutClusters(rx.products, 1);
      let idx = 0;
      const midX = RX + 0.0;
      // 动画时：反应物向中心靠拢或散向两边（spreadFactor 0..1）
      for (const it of before) {
        if (idx >= MAX_NUC * 2) break;
        const pull = animT >= 0 && animT < 0.55 ? Math.sin((animT / 0.55) * Math.PI) * 0.32 : 0;
        dummy.position.set(it.x + (midX - it.x) * pull, it.y, it.z);
        dummy.scale.setScalar(1); dummy.updateMatrix();
        nucInst.setMatrixAt(idx, dummy.matrix); nucInst.setColorAt(idx, it.col); idx++;
      }
      for (const it of after) {
        if (idx >= MAX_NUC * 2) break;
        const appear = animT >= 0 && animT < 0.55 ? 0.55 : 1; // 运行前半段产物稍缩，闪过后恢复
        dummy.position.set(it.x, it.y, it.z);
        dummy.scale.setScalar(appear); dummy.updateMatrix();
        nucInst.setMatrixAt(idx, dummy.matrix); nucInst.setColorAt(idx, it.col); idx++;
      }
      nucInst.count = idx;
      nucInst.instanceMatrix.needsUpdate = true;
      if (nucInst.instanceColor) nucInst.instanceColor.needsUpdate = true;
      void spreadFactor;
    }

    function updateStaticBars() {
      const s = reactionSummary(REACTIONS[rxIndex]);
      barBefore.scale.y = Math.max(0.002, s.beforePer / BE_MAX * H_BE);
      barAfter.scale.y = Math.max(0.002, s.afterPer / BE_MAX * H_BE);
      tagBefore.text(`前：ε̄=${s.beforePer.toFixed(2)} MeV`);
      tagAfter.text(`后：ε̄=${s.afterPer.toFixed(2)} MeV`);
    }

    function updateCursorLook() {
      const be = specificBE(selA);
      const y = yForBE(be);
      cursorGroup.position.set(xForA(selA), 0, Z_CURVE + 0.019);
      curRod.position.set(0, Y_BASE, 0);
      curRod.scale.y = Math.max(0.002, y - Y_BASE);
      curDot.position.set(0, y, 0);
      curHandle.position.x = xForA(selA);
      tagA.text(`A = ${selA} · ε = ${be.toFixed(2)} MeV`);
    }

    function refreshReadout() {
      if (!readoutApi) return;
      const s = lastSummary || reactionSummary(REACTIONS[rxIndex]);
      readoutApi.set('curA', `A=${selA}，ε=${specificBE(selA).toFixed(2)} MeV/核子`);
      readoutApi.set('Q', `${s.QmeV >= 0 ? '+' : ''}${s.QmeV.toFixed(2)} MeV（${s.QmeV > 0 ? '放能' : s.QmeV < 0 ? '吸能' : '不变'}）`);
      readoutApi.set('kind', `${ranKinds.size} / 5 种`);
    }

    function selectReaction(i, runIt = false) {
      rxIndex = clamp(i, 0, REACTIONS.length - 1);
      rxSeg?.set(rxIndex, false);
      lastSummary = reactionSummary(REACTIONS[rxIndex]);
      animT = -1; orbMat.opacity = 0;
      renderClusters(); updateStaticBars(); refreshReadout();
      const r = REACTIONS[rxIndex], s = lastSummary;
      const extra = r.id === 'dform'
        ? `（课本例题：mp+mn = 3.3475×10⁻²⁷ kg，mD = 3.3436×10⁻²⁷ kg，质量亏损 Δm = 3.90×10⁻³⁰ kg → ΔE = Δmc² ≈ 3.51×10⁻¹³ J ≈ 2.19 MeV，除以 2 个核子 ≈ 1.10 MeV/核子。）`
        : r.id === 'u235' ? '（课本第 121 页说明：按每次裂变释放 200 MeV 估算，1 kg 铀 235 全部裂变放出的能量相当于约 2800 t 标准煤完全燃烧；这里 173 MeV 是 Ba-144+Kr-89 这一道方程由原子质量算出的瞬时释放值，其余来自碎片后续 β 衰变等。）' : '';
      ui?.status(`${r.eq} —— ${r.title}：反应前平均每核子结合能 ${s.beforePer.toFixed(2)} MeV → 反应后 ${s.afterPer.toFixed(2)} MeV（${s.deltaPer >= 0 ? '增大' : '减小'} ${Math.abs(s.deltaPer).toFixed(2)} MeV），Q = ${s.QmeV >= 0 ? '+' : ''}${s.QmeV.toFixed(2)} MeV（${s.QmeV > 0 ? '向外放能' : '需吸收能量'}）。点“运行这个核反应”看能量球演示。${extra}`);
      if (runIt) runReaction();
    }

    function runReaction() {
      const r = REACTIONS[rxIndex];
      const s = reactionSummary(r);
      lastSummary = s;
      historyRan.push({ id: r.id, Q: s.QmeV });
      ranKinds.add(r.id);
      rows?.add([r.eq, `${s.beforePer.toFixed(2)} → ${s.afterPer.toFixed(2)}`, `${s.QmeV >= 0 ? '+' : ''}${s.QmeV.toFixed(1)}`, s.QmeV > 0 ? '向外放能' : '吸能（要供能）']);
      animT = 0;
      selectReactionMsgOnly(r, s);
      refreshReadout();

      const hasExo = historyRan.some((x) => x.Q > 0), hasEndo = historyRan.some((x) => x.Q < 0);
      if (!done && ranKinds.size >= 3 && hasExo && hasEndo) {
        done = true;
        ui?.unlock();
        ui?.observePrediction(`亲手运行了 ${ranKinds.size} 种核反应：既有 Q>0 的放能反应（如聚变生成 ⁴He、²³⁵U 裂变成中等核，平均比结合能上升），也有 Q<0 的吸能过程（把 ⁵⁶Fe 或 ⁴He 拆成比结合能更小的核子组合）。结论：不是“拆开就放能、拼起来就吸能”，而是向比结合能更大的方向变化才放能。`);
      }
    }

    function selectReactionMsgOnly(r, s) {
      ui?.status(`${r.eq}：Q = ${s.QmeV >= 0 ? '+' : ''}${s.QmeV.toFixed(2)} MeV（${s.QmeV > 0 ? '放出能量' : '需要吸收能量'}）。` +
        `把每个核子拆开再重新组合，产物总结合能（${s.beAfterSum.toFixed(1)} MeV）${s.beAfterSum > s.beBeforeSum ? '大于' : '小于'}反应物总结合能（${s.beBeforeSum.toFixed(1)} MeV）。已尝试 ${ranKinds.size}/5 种反应（目标：≥3 种且既有放能又有吸能反例）。`);
    }

    function reset() {
      done = false; selA = 235; ranKinds.clear(); historyRan.length = 0; lastSummary = null; animT = -1; orbMat.opacity = 0;
      rows?.clear(); aSlider?.set(235, false); rxSeg?.set(1, false); rxIndex = 1;
      curHandle.position.x = xForA(selA); updateCursorLook();
      selectReaction(1, false);
      ui?.relock();
    }

    updateCursorLook();
    renderClusters(); updateStaticBars();

    const tip = ctx.tag('', 'pill');
    const pointer = draggable(root, [
      {
        obj: curHandle, plane: 'xy', offset: Z_HRAIL,
        hint: () => `左右拖：沿比结合能曲线看质量数 A 的比结合能（当前 A=${selA}）`,
        onDrag(p) {
          selA = Math.round(clamp(aForX(p.x), 2, 238));
          updateCursorLook(); refreshReadout();
          aSlider?.set(selA, false);
        },
      },
    ], {
      tip,
      taps: [
        { obj: energyOrb, hint: '点一下：运行当前选中的核反应', onTap: () => runReaction() },
      ],
    });
    const canvas = document.getElementById('c');
    const hideTip = () => tip.loc(root, 0, -9, 0);
    canvas.addEventListener('pointerleave', hideTip);
    energyOrb.visible = true;

    return {
      group, card: false, toggles: [], reset,
      size: { w: 0.70, d: 0.34, h: 0.25 },
      view: { elev: 25, azim: 4, margin: 1.04 },
      pointer: {
        items: () => pointer.items(),
        down(ray, e) { const ok = pointer.down(ray, e); if (ok && ui?.step === 0) ui.go(1); return ok; },
        move: (ray, e) => pointer.move(ray, e),
        up: (ray, e) => pointer.up(ray, e),
      },
      mount(panel) {
        ui = panel;
        aSlider = slider('曲线游标：质量数 A（也可拖左侧橙色游标手柄）', { min: 2, max: 238, step: 1, value: selA, fmt: (v) => `A = ${v}，ε = ${specificBE(v).toFixed(2)} MeV`, onInput(v) { selA = v; updateCursorLook(); refreshReadout(); } });
        rxSeg = seg('选择核反应（红球=质子，蓝球=中子）', RE_SHORT, (_v, i) => selectReaction(i), { value: 1 });
        const btnRow = buttons([
          { text: '运行这个核反应', onClick: runReaction },
          { text: '全部重做', ghost: true, onClick: reset },
        ]);
        panel.controls.append(aSlider.el, rxSeg.el, btnRow.el);
        const ex = deuteriumExample();
        panel.notes.append(note(
          `<b>质量亏损与 E=mc²</b>：原子核的总结合能 = 拆开成自由质子、中子时所需的能量，也等于核子结合成核时放出的能量。原子核的实际质量小于组成它的核子质量之和，差值叫<b>质量亏损</b>。<br>` +
          `课本氘核例题核对：mp+mn = 3.3475×10⁻²⁷ kg，mD = 3.3436×10⁻²⁷ kg → Δm ≈ 3.90×10⁻³⁰ kg，ΔE = Δmc² ≈ ${(ex.dE_J * 1e13).toFixed(2)}×10⁻¹³ J ≈ ${ex.dE_MeV.toFixed(2)} MeV，比结合能 = ΔE/2 ≈ 1.10 MeV。<br>` +
          `单位换算：1 u = ${uEnergyMeV().toFixed(1)} MeV/c²（课本练习第 4 题证明结果约为 931.5 MeV）。<br>` +
          `沙盘上两根柱子的高度代表<b>平均每个核子的比结合能 ε̄</b>（0–9.5 MeV 等比例）。后柱比前柱高（比结合能增大）才放能，金色光球飞出表示释放的能量；后柱更低时需要外界输入能量（蓝色光球）。`
        ));
        readoutApi = readout([
          { key: 'curA', label: '曲线游标位置', span: true },
          { key: 'Q', label: '所选反应的能量变化 Q', span: true },
          { key: 'kind', label: '已尝试不同反应' },
        ]);
        rows = table(['核反应方程式', '比结合能 前→后 (MeV)', 'Q / MeV', '能量收支']);
        panel.data.append(readoutApi.el, rows.el);
        const srcEl = panel.el.querySelector('.answer .src'); if (srcEl) { srcEl.style.minHeight = '64px'; srcEl.style.paddingRight = '76px'; }
        selectReaction(1, false);
      },
      update(dt) {
        pointer.update(dt);
        if (animT >= 0) {
          animT += dt * (window.__lbTimeScale || 1);
          renderClusters();
          const r = REACTIONS[rxIndex], s = lastSummary || reactionSummary(r);
          // 光球动画：0.3..1.4 s 浮现并上升/回落
          const k = (animT - 0.3) / 1.1;
          if (k > 0 && k < 1.6) {
            const vis = Math.max(0, 1 - Math.abs(k - 0.5));
            orbMat.color.setHex(s.QmeV >= 0 ? 0xffd54a : 0x58a6ff);
            orbHalo.material.color.setHex(s.QmeV >= 0 ? 0xffd54a : 0x58a6ff);
            orbMat.opacity = vis * 0.95;
            orbHalo.material.opacity = vis * 0.25;
            energyOrb.scale.setScalar(0.7 + vis * (s.QmeV >= 0 ? 1.5 : 1.0));
            energyOrb.position.set(RX + 0.07, CY_CLUSTER + 0.025 + (s.QmeV >= 0 ? vis * 0.045 : 0.045 - vis * 0.03), RZ);
          } else if (k >= 1.6) {
            orbMat.opacity = 0; orbHalo.material.opacity = 0; animT = -1; energyOrb.scale.setScalar(1); renderClusters();
          }
        }
      },
      debug: {
        get state() { return { selA, rxIndex, done, ranKinds: [...ranKinds], Q: (lastSummary || reactionSummary(REACTIONS[rxIndex])).QmeV, cursorX: curHandle.position.x }; },
        qa: qaFlow(pointer, [
          { name: '先切回氘氚聚变再拖游标', run() { selectReaction(1, false); } },
          { name: '真鼠标左右拖比结合能游标手柄到重核一端（A≈235 铀）', drag: curHandle, to: () => new THREE.Vector3(xForA(235), Y_HKNOB, Z_HRAIL), wait: 1 },
          { name: '确认游标移动到 A≈235 附近且读数正常', run() { if (Math.abs(selA - 235) > 4) throw Error(`游标位置不对：A=${selA}`); } },
          { name: '真鼠标点右侧空中能量球运行当前反应', tap: runBtnMesh, wait: 2 },
          { name: '运行氘氚聚变、铀235裂变与氦4拆分（吸能反例）', run() { for (const idx of [1, 2, 4]) selectReaction(idx, true); if (!done) throw Error(`运行后仍未解锁：ran=${[...ranKinds]}`); } },
          { name: '再验证铁56拆成两个硅28也是吸能（反直觉对照）', run() { selectReaction(3, true); const s = reactionSummary(REACTIONS[3]); if (!(s.QmeV < 0)) throw Error('铁56拆分应当吸能'); selectReaction(1, true); } },
          { name: '掀开课本结论', run() { ui.go(2); ui.el.querySelector('.flap-front').click(); if (!ui.el.querySelector('.flap.open')) throw Error('结论未打开'); } },
        ]),
      },
      dispose() {
        canvas.removeEventListener('pointerleave', hideTip);
        pointer.dispose();
      },
    };
  },
};
