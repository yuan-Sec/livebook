// 选择性必修第三册第 119–123 页，图 5.4-4 反应堆示意图（链式反应与镉控制棒）。
// 3D 剖开的混凝土防护层内是铀棒方阵（数量随“临界体积”改变），上方是从顶部插入的镉棒束；
// 中子按快中子（橙）/热中子（青）实时在铀棒之间穿梭，裂变瞬间在格点闪出金光，堆芯亮度随功率变化。
// 拖动橙色控制棒手柄调插入深度：插深→吸收中子多→次临界；拔出→超临界；配合小堆芯或无慢化剂验证链式反应熄灭。

import * as THREE from 'three';
import { paint, inked } from '../live/ink.js';
import {
  makeChainState, stepChain, setRodDepth, setGridRadius, chainRegime,
  activeRods, fuelSites, spawnNeutron, MAX_NEUTRONS,
} from './kit/fission.js';
import { clamp, draggable } from './kit/interact.js';
import { buttons, seg, slider, readout, table, chart, note } from './kit/ui.js';
import { qaFlow } from './kit/chemlesson.js';

const CX = -0.095, CZ = -0.012;
const PITCH = 0.022, H_FUEL = 0.10, Y_FUEL_BOT = 0.014, Y_NEUTRON = 0.062;
const LIFT_MAX = 0.102, HANDLE_Y_BASE = 0.140, Z_HANDLE = CZ + 0.125;
const ROD_BOT_LOCAL = 0.018, ROD_LEN = 0.11;
const REC_POS = new THREE.Vector3(0.225, 0.018, 0.115);
const SRC_POS = new THREE.Vector3(0.155, 0.016, 0.115);
const GRID_OPTS = [2, 3, 4, 5];

const handlePosForDepth = (d) => new THREE.Vector3(CX, HANDLE_Y_BASE + (1 - clamp(d, 0, 1)) * LIFT_MAX, Z_HANDLE);

export default {
  id: 'fission',
  fig: '图5.4-4',
  title: '反应堆示意图',
  stampText: '模拟',
  predict: {
    q: '热中子反应堆里的链式反应正进行得越来越激烈。为了让反应慢下来，应该怎样调节镉控制棒？',
    options: [
      '把镉棒往堆芯里插得更深一些，让它多吸收一些中子',
      '把镉棒全部拔出来，让中子有更多空间自由穿行',
      '把慢化剂抽走，让快中子跑得更快去引发更多裂变',
    ],
    answer: 0,
  },
  conclusion: {
    page: 126,
    rect: [217, 162, 529, 245],
    quote: '为了调节中子数目以控制反应速度，还需要在铀棒之间插进一些镉棒。……将镉棒插入深一些，让它多吸收一些中子，链式反应的速度就会慢一些。这种镉棒叫作控制棒。',
    why: '每次铀 235 裂变放出 2–3 个中子，这些中子若继续引起新裂变就形成链式反应。快中子容易被铀 235“擦肩而过”放过，必须在慢化剂（水、重水、石墨）中减速为热中子才易引发裂变；镉吸收中子能力极强，插深控制棒可多吸收中子使有效增殖系数降到 1 以下（次临界），拔出则升至 1 以上（超临界）。铀块还需足够大（大于临界体积），否则中子在碰上铀核前就逃逸了。',
    src: '课本第 122 页 · 第五章 第4节 核裂变与核聚变',
  },

  create(ctx) {
    const group = new THREE.Group();
    const root = new THREE.Group();
    group.add(root);

    const plate = inked(new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.006, 0.32), paint(0x2d3b4c)), { width: 0.6 });
    plate.position.set(0, 0.003, 0); root.add(plate);

    // ---------- 剖开的混凝土防护层（后、左、右三面 + 低矮前挡沿） ----------
    const WALL_H = 0.132, WALL_T = 0.012, HW = 0.106;
    const wallMat = paint(0xc7ccd2);
    const mkWall = (w, h, d, x, y, z) => {
      const m = inked(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat), { width: 0.4 });
      m.position.set(x, y, z); root.add(m); return m;
    };
    mkWall(2 * HW + WALL_T, WALL_H, WALL_T, CX, 0.006 + WALL_H / 2, CZ - HW);          // 后墙
    mkWall(WALL_T, WALL_H, 2 * HW, CX - HW, 0.006 + WALL_H / 2, CZ);                    // 左墙
    mkWall(WALL_T, WALL_H, 2 * HW, CX + HW, 0.006 + WALL_H / 2, CZ);                    // 右墙
    mkWall(2 * HW + WALL_T, 0.024, WALL_T, CX, 0.006 + 0.012, CZ + HW);                 // 低前挡沿（不挡视线）
    ctx.tag('水泥防护层（剖开示意）', 'pill').loc(root, CX - HW, 0.006 + WALL_H + 0.01, CZ - HW);

    // 堆芯底部发光板（功率越大越亮）
    const glowMat = new THREE.MeshBasicMaterial({ color: 0xffb038, transparent: true, opacity: 0.05, depthWrite: false });
    const coreGlow = new THREE.Mesh(new THREE.BoxGeometry(2 * HW - WALL_T, 0.004, 2 * HW - WALL_T), glowMat);
    coreGlow.position.set(CX, 0.008, CZ); root.add(coreGlow);

    // 慢化剂（水）半透明液体，液面在铀棒中部
    const waterMat = new THREE.MeshBasicMaterial({ color: 0x59c3f0, transparent: true, opacity: 0.15, depthWrite: false });
    const waterMesh = new THREE.Mesh(new THREE.BoxGeometry(2 * HW - WALL_T - 0.002, 0.054, 2 * HW - WALL_T - 0.002), waterMat);
    waterMesh.position.set(CX, 0.011 + 0.027, CZ); root.add(waterMesh);

    // ---------- 铀棒方阵（最多 11×11 = 121 根，InstancedMesh） ----------
    const ALL_SITES = fuelSites(5);
    const fuelGeo = new THREE.CylinderGeometry(0.0052, 0.0052, H_FUEL, 14);
    const fuelInst = new THREE.InstancedMesh(fuelGeo, new THREE.MeshStandardMaterial({ color: 0x8e9ba8, metalness: 0.45, roughness: 0.4 }), ALL_SITES.length);
    fuelInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage); root.add(fuelInst);
    // 铀棒顶盖（可单独染金色表示刚裂变）
    const capGeo = new THREE.CylinderGeometry(0.0054, 0.0054, 0.005, 14);
    const capMat = new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.3, roughness: 0.4 });
    const capInst = new THREE.InstancedMesh(capGeo, capMat, ALL_SITES.length);
    capInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage); root.add(capInst);
    const dummy = new THREE.Object3D();
    const colMetal = new THREE.Color(0x63788d), colHot = new THREE.Color(0xffd23f);
    const siteFlash = new Float32Array(ALL_SITES.length);

    function rebuildFuelAndRods() {
      ALL_SITES.forEach((s, idx) => {
        const active = Math.abs(s.x) <= state.gridRadius && Math.abs(s.z) <= state.gridRadius;
        const x = CX + s.x * PITCH, z = CZ + s.z * PITCH;
        dummy.position.set(x, active ? Y_FUEL_BOT + H_FUEL / 2 : 0, z);
        dummy.scale.setScalar(active ? 1 : 0); dummy.updateMatrix(); fuelInst.setMatrixAt(idx, dummy.matrix);
        dummy.position.set(x, active ? Y_FUEL_BOT + H_FUEL + 0.0025 : 0, z);
        dummy.scale.setScalar(active ? 1 : 0); dummy.updateMatrix(); capInst.setMatrixAt(idx, dummy.matrix);
        capInst.setColorAt(idx, colMetal);
      });
      fuelInst.instanceMatrix.needsUpdate = true; capInst.instanceMatrix.needsUpdate = true;
      if (capInst.instanceColor) capInst.instanceColor.needsUpdate = true;
      // 控制棒实例（通道位置）
      const rods = activeRods(state);
      for (let i = 0; i < 16; i++) {
        const r = rods[i];
        dummy.position.set(r ? CX + r.x * PITCH : 0, r ? ROD_BOT_LOCAL + ROD_LEN / 2 : 0, r ? CZ + r.z * PITCH : 0);
        dummy.scale.setScalar(r ? 1 : 0); dummy.updateMatrix(); rodInst.setMatrixAt(i, dummy.matrix);
      }
      rodInst.instanceMatrix.needsUpdate = true;
      const span = Math.max(0.05, (state.gridRadius - 0.5) * PITCH * 2);
      driveBeam.scale.x = span / 0.17;
    }

    // ---------- 镉控制棒束 + 顶部驱动架（整体随插入深度上下移动） ----------
    const rodAssembly = new THREE.Group();
    root.add(rodAssembly);
    const rodGeo = new THREE.CylinderGeometry(0.0045, 0.0045, ROD_LEN, 12);
    const rodInst = new THREE.InstancedMesh(rodGeo, new THREE.MeshStandardMaterial({ color: 0x3d4c63, metalness: 0.55, roughness: 0.35 }), 16);
    rodInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage); rodAssembly.add(rodInst);
    const driveBeam = inked(new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.008, 0.008), paint(0x516174)), { width: 0.35 });
    driveBeam.position.set(CX, ROD_BOT_LOCAL + ROD_LEN + 0.006, CZ); rodAssembly.add(driveBeam);
    // 连接前端拖动手柄的悬臂
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.004, Z_HANDLE - CZ), paint(0x516174));
    arm.position.set(CX, HANDLE_Y_BASE - 0.014, (CZ + Z_HANDLE) / 2); rodAssembly.add(arm);
    const rodHandle = inked(new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.020, 0.030), new THREE.MeshStandardMaterial({ color: 0xff8c2e, emissive: 0x9c4300, emissiveIntensity: 0.3, roughness: 0.35 })), { width: 0.45 });
    rodHandle.position.set(CX, HANDLE_Y_BASE, Z_HANDLE); rodAssembly.add(rodHandle);
    const handleGrip = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.003, 0.004), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    handleGrip.position.set(0, 0.0115, 0); rodHandle.add(handleGrip);
    const tagRod = ctx.tag('', 'pill').loc(root, CX, 0.255, Z_HANDLE);

    // ---------- 中子粒子（快=橙，热=青）与裂变闪光 ----------
    const neutGeo = new THREE.SphereGeometry(0.0031, 10, 8);
    const neutInst = new THREE.InstancedMesh(neutGeo, new THREE.MeshBasicMaterial({ color: 0xffffff }), MAX_NEUTRONS);
    neutInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage); root.add(neutInst);
    const colFast = new THREE.Color(0xff9d2e), colSlow = new THREE.Color(0x4ff2ff);
    const flashPool = [];
    for (let i = 0; i < 26; i++) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.0042, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffd54a, transparent: true, opacity: 0 }));
      m.visible = false; root.add(m); flashPool.push({ mesh: m, life: 0 });
    }

    // ---------- 面板右前：记录按钮与中子源开关 ----------
    const recBase = inked(new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.012, 0.04), paint(0x44546a)), { width: 0.35 });
    recBase.position.set(REC_POS.x, 0.012, REC_POS.z); root.add(recBase);
    const recBtn = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.009, 22), new THREE.MeshStandardMaterial({ color: 0x2fae6e, emissive: 0x145c3c, emissiveIntensity: 0.3 })), { width: 0.4 });
    recBtn.position.copy(REC_POS); recBtn.position.y = 0.0235; root.add(recBtn);
    const srcBase = inked(new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.012, 0.04), paint(0x44546a)), { width: 0.35 });
    srcBase.position.set(SRC_POS.x, 0.012, SRC_POS.z); root.add(srcBase);
    const srcBtnMat = new THREE.MeshStandardMaterial({ color: 0x3fb6e8, emissive: 0x1a6d99, emissiveIntensity: 0.5 });
    const srcBtn = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.010, 0.009, 22), srcBtnMat), { width: 0.4 });
    srcBtn.position.copy(SRC_POS); srcBtn.position.y = 0.0235; root.add(srcBtn);

    // ---------- 状态（全部在 return 前声明） ----------
    let ui = null, done = false, chartAcc = 0, uiAcc = 0;
    let rodSlider, sizeSeg, modSeg, srcSeg, readoutApi, rows, ch;
    const state = makeChainState({ seed: 202611, gridRadius: 4, rodDepth: 0.85, moderatorOn: true });
    const runRecords = [];

    function setRodDepthBoth(d, syncSlider = true) {
      setRodDepth(state, d);
      rodAssembly.position.y = (1 - state.rodDepth) * LIFT_MAX;
      tagRod.text(`镉控制棒：插入 ${Math.round(state.rodDepth * 100)}%`);
      if (syncSlider) rodSlider?.set(Math.round(state.rodDepth * 100), false);
    }

    function setGridBoth(g) {
      setGridRadius(state, g);
      rebuildFuelAndRods();
    }

    function setModerator(on) {
      state.moderatorOn = on;
      waterMesh.visible = on;
      modSeg?.set(on ? 0 : 1, false);
      ui?.status(on ? '慢化剂已就位：快中子与水分子碰撞后减速为热中子，更容易引发铀 235 裂变。' : '慢化剂已抽走：快中子来不及减速就穿出燃料区，链式反应会迅速衰落（对照课本“快中子容易与铀235擦肩而过”）。');
    }

    function setSource(on) {
      state.sourceOn = on;
      srcSeg?.set(on ? 0 : 1, false);
      srcBtnMat.color.setHex(on ? 0x3fb6e8 : 0x6b7580);
      srcBtnMat.emissive.setHex(on ? 0x1a6d99 : 0x222a33);
      ui?.status(on ? '启动中子源已打开：持续向堆芯注入零星中子，用来启动或维持观测。' : '启动中子源已关闭：现在只看已有的中子能否靠铀核裂变一代代自持下去，最适合做“临界体积”对照。');
    }

    function clearAndSeed(n = 4) {
      state.neutrons = [];
      state.fissions = 0; state.escaped = 0; state.absorbedRod = 0; state.energyJ = 0;
      state.history = []; state.fissionsWindow = []; state.power = 0; state.time = 0;
      for (let i = 0; i < n; i++) {
        spawnNeutron(state, (i - (n - 1) / 2) * 0.18, -0.12, true, (i / n) * Math.PI * 2);
      }
      ui?.status(`已清空旧中子并打入 ${n} 颗初始中子（启动中子源保持当前状态），看这 ${n} 颗中子能不能带起链式反应。`);
      drawChart(); refreshReadout();
    }

    function regimeOf() {
      const r = chainRegime(state);
      return r;
    }

    function refreshReadout() {
      if (!readoutApi) return;
      const r = regimeOf();
      readoutApi.set('regime', r.label);
      readoutApi.set('n', `${state.neutrons.length} 颗`);
      readoutApi.set('power', `${state.power.toFixed(1)} 次/s`);
      readoutApi.set('depth', `${Math.round(state.rodDepth * 100)} %`);
      readoutApi.set('fiss', `${state.fissions} 次 / 吸收 ${state.absorbedRod} / 逃逸 ${state.escaped}`);
    }

    function drawChart() {
      if (!ch) return;
      const h = state.history;
      const maxN = Math.max(30, ...h.map((x) => x.n), state.neutrons.length);
      ch.y.max = Math.ceil(Math.max(maxN * 1.15, 60) / 50) * 50;
      ch.series = [
        { name: '堆内中子数', color: '#1f8ec8', width: 3.5, points: h.map((x) => [x.t, x.n]) },
        { name: '裂变率（次/s）', color: '#e0722b', width: 2.5, dash: true, points: h.map((x) => [x.t, x.power]) },
      ];
      ch.draw();
    }

    function recordRun() {
      const r = regimeOf();
      const label = `${state.gridRadius === 2 ? '小' : state.gridRadius === 3 ? '中' : state.gridRadius === 4 ? '大' : '超大'}堆芯 · ${state.moderatorOn ? '有水' : '无水'} · 棒${Math.round(state.rodDepth * 100)}%`;
      const rec = {
        label, t: state.time, n: state.neutrons.length, power: state.power,
        fissions: state.fissions, absorbed: state.absorbedRod, escaped: state.escaped,
        rodDepth: state.rodDepth, gridRadius: state.gridRadius, moderatorOn: state.moderatorOn,
        sourceOn: state.sourceOn, regime: r.regime,
      };
      runRecords.push(rec);
      rows?.add([label, `${rec.t.toFixed(1)} s`, `${rec.n}`, `${rec.power.toFixed(1)}`, `${rec.fissions} / ${rec.absorbed} / ${rec.escaped}`, r.regime === 'supercritical' ? '超临界' : r.regime === 'subcritical' ? '次临界' : r.regime === 'critical' ? '临界自持' : '采样中']);
      ui?.status(`已记录：${label} → ${r.label}；堆内 ${rec.n} 颗中子、裂变率 ${rec.power.toFixed(1)} 次/s，累计裂变 ${rec.fissions} 次，镉棒吸收 ${rec.absorbed} 个，逃逸 ${rec.escaped} 个。`);

      const c1 = runRecords.some((x) => x.rodDepth < 0.2 && (x.power > 40 || x.fissions > 150 || x.n > 80)); // 拔出控制棒→链式反应强
      const c2 = runRecords.some((x) => x.rodDepth > 0.8 && x.power < 30 && (x.absorbed > 40 || x.regime === 'subcritical')); // 插深→抑制
      const c3 = runRecords.some((x) => (x.gridRadius <= 2 || !x.moderatorOn) && (x.n < 20 || x.fissions < 40)); // 临界体积/慢化剂熄灭
      if (!done && c1 && c2 && c3) {
        done = true;
        ui?.unlock();
        ui?.observePrediction(`三组实测对照：①控制棒插深 ${Math.round(runRecords.find((x) => x.rodDepth > 0.8 && x.power < 30).rodDepth * 100)}% 时，镉棒吸收大量中子，裂变率被压到很低（次临界）；②控制棒拔出后链式反应迅速增强（超临界）；③把堆芯缩到 5×5（小于临界体积，中子易逃逸）或抽走慢化剂（快中子易“擦肩而过”），链式反应熄灭。课本说的“控制棒插深一些，链式反应速度就慢一些”正是这个道理。`);
      }
    }

    function reset() {
      // 重建完全相同的初始状态（保持同一随机种子）
      const fresh = makeChainState({ seed: 202611, gridRadius: 4, rodDepth: 0.85, moderatorOn: true });
      for (const k of Object.keys(state)) state[k] = fresh[k];
      runRecords.length = 0; done = false;
      for (const f of flashPool) { f.life = 0; f.mesh.visible = false; }
      rows?.clear();
      rodSlider?.set(85, false); sizeSeg?.set(2, false); modSeg?.set(0, false); srcSeg?.set(0, false);
      waterMesh.visible = true; srcBtnMat.color.setHex(0x3fb6e8); srcBtnMat.emissive.setHex(0x1a6d99);
      setRodDepthBoth(0.85, false); rebuildFuelAndRods();
      drawChart(); refreshReadout();
      ui?.relock();
      ui?.status('初始工况：大堆芯（9×9）、有水慢化剂、镉棒插入 85%、启动中子源开。试着把橙色手柄往上拖拔出控制棒，看堆内中子数怎么变。');
    }

    // 初始化外观
    setRodDepthBoth(0.85, false); rebuildFuelAndRods();

    function renderNeutrons() {
      const n = Math.min(state.neutrons.length, MAX_NEUTRONS);
      for (let i = 0; i < n; i++) {
        const p = state.neutrons[i];
        dummy.position.set(CX + p.x * PITCH, Y_NEUTRON + 0.014 * Math.sin(p.id * 1.73), CZ + p.z * PITCH);
        dummy.scale.setScalar(1); dummy.updateMatrix();
        neutInst.setMatrixAt(i, dummy.matrix);
        neutInst.setColorAt(i, p.fast ? colFast : colSlow);
      }
      neutInst.count = n;
      neutInst.instanceMatrix.needsUpdate = true;
      if (neutInst.instanceColor) neutInst.instanceColor.needsUpdate = true;
    }

    function handleEvents(dtSim) {
      let fi = 0;
      for (const e of state.events) {
        if (e.type === 'fission') {
          // 铀棒顶盖闪金光
          const gx = Math.round(e.x) + 5, gz = Math.round(e.z) + 5;
          if (gx >= 0 && gx < 11 && gz >= 0 && gz < 11) siteFlash[gx * 11 + gz] = 1;
          if (fi < flashPool.length) {
            const f = flashPool[fi++];
            f.life = 0.42; f.mesh.position.set(CX + e.x * PITCH, 0.076, CZ + e.z * PITCH);
            f.mesh.visible = true;
          }
        }
      }
      for (let i = 0; i < siteFlash.length; i++) {
        if (siteFlash[i] > 0) {
          siteFlash[i] = Math.max(0, siteFlash[i] - dtSim * 2.6);
          capInst.setColorAt(i, colMetal.clone().lerp(colHot, siteFlash[i]));
        }
      }
      if (capInst.instanceColor) capInst.instanceColor.needsUpdate = true;
      for (const f of flashPool) {
        if (f.life > 0) {
          f.life = Math.max(0, f.life - dtSim);
          f.mesh.material.opacity = f.life / 0.42;
          f.mesh.position.y += dtSim * 0.02;
          f.mesh.scale.setScalar(0.6 + (1 - f.life / 0.42) * 0.7);
          if (f.life <= 0) f.mesh.visible = false;
        }
      }
      glowMat.opacity = clamp(0.04 + state.power / 900, 0.04, 0.55);
    }

    // 拖动：控制棒垂直手柄（平面 z = Z_HANDLE，只用 p.y）
    const tip = ctx.tag('', 'pill');
    const pointer = draggable(root, [
      {
        obj: rodHandle, plane: 'xy', offset: Z_HANDLE,
        hint: () => `上下拖：调镉控制棒插入深度（当前 ${Math.round(state.rodDepth * 100)}%）`,
        onDrag(p) {
          const d = clamp(1 - (p.y - HANDLE_Y_BASE) / LIFT_MAX, 0, 1);
          setRodDepthBoth(d);
          ui?.status(`镉控制棒插入 ${Math.round(d * 100)}%：${d > 0.75 ? '插得深，吸收中子多，链式反应变慢（趋向次临界）' : d < 0.25 ? '几乎全拔出，吸收少，链式反应容易加速（趋向超临界）' : '中等深度，接近临界自持'}。`);
        },
      },
    ], {
      tip,
      taps: [
        { obj: recBtn, hint: '点一下：记录当前工况与中子数', onTap: () => recordRun() },
        { obj: srcBtn, hint: '点一下：开 / 关启动中子源', onTap: () => setSource(!state.sourceOn) },
      ],
    });
    const canvas = document.getElementById('c');
    const hideTip = () => tip.loc(root, 0, -9, 0);
    canvas.addEventListener('pointerleave', hideTip);

    return {
      group, card: false, toggles: [], reset,
      size: { w: 0.70, d: 0.32, h: 0.28 },
      view: { elev: 26, azim: 7, margin: 1.04 },
      pointer: {
        items: () => pointer.items(),
        down(ray, e) { const ok = pointer.down(ray, e); if (ok && ui?.step === 0) ui.go(1); return ok; },
        move: (ray, e) => pointer.move(ray, e),
        up: (ray, e) => pointer.up(ray, e),
      },
      mount(panel) {
        ui = panel;
        rodSlider = slider('镉控制棒插入深度（也可拖 3D 橙色手柄）', { min: 0, max: 100, step: 1, value: 85, fmt: (v) => `${v}%`, onInput(v) { setRodDepthBoth(v / 100, false); panel.status(`镉控制棒插入 ${v}%：${v > 75 ? '插得深，吸收中子多，链式反应变慢' : v < 25 ? '几乎全拔出，链式反应容易加速' : '中等深度，接近临界自持'}。`); } });
        sizeSeg = seg('铀燃料堆芯大小（临界体积）', ['小 5×5', '中 7×7', '大 9×9', '超大 11×11'], (_v, i) => { setGridBoth(GRID_OPTS[i]); panel.status(`堆芯改为 ${GRID_OPTS[i] * 2 + 1}×${GRID_OPTS[i] * 2 + 1} 根铀棒：${GRID_OPTS[i] <= 2 ? '铀块太小，中子容易未碰铀核就逃逸，链式反应难以自持' : '铀块变大，中子命中铀核概率增大'}。`); }, { value: 2 });
        modSeg = seg('慢化剂（水 / 石墨）', ['有慢化剂（快中子→热中子）', '无慢化剂（快中子直接飞）'], (_v, i) => setModerator(i === 0), { value: 0 });
        srcSeg = seg('启动中子源', ['开', '关'], (_v, i) => setSource(i === 0), { value: 0 });
        const btnRow = buttons([
          { text: '清空中子 + 打 4 颗脉冲中子', onClick: () => clearAndSeed(4) },
          { text: '记录当前工况结果', onClick: recordRun },
          { text: '全部重做', ghost: true, onClick: reset },
        ]);
        panel.controls.append(rodSlider.el, sizeSeg.el, modSeg.el, srcSeg.el, btnRow.el);
        panel.notes.append(note('<b>怎么读这张图</b>：橙球是刚裂变放出的<b>快中子</b>（速度快，容易与铀 235“擦肩而过”），在慢化剂里碰撞减速后变<b>青色热中子</b>（最易引发裂变），裂变时铀棒顶盖闪金黄光。每次裂变按课本估算释放约 200 MeV。<br><b>解锁目标（记录 3 类工况）</b>：①把橙色手柄向上拖拔出控制棒，看链式反应加速；②插深控制棒 ≥80%，看镉棒吸收中子把反应压下去；③把堆芯改小到 5×5 或抽走慢化剂，看链式反应熄灭。每做完一类点绿色“记录”圆钮（或下方按钮）写进表格。'));
        readoutApi = readout([
          { key: 'regime', label: '链式反应状态', span: true },
          { key: 'n', label: '堆内中子数' },
          { key: 'power', label: '裂变率（近 1.5 s）' },
          { key: 'depth', label: '控制棒插入深度' },
          { key: 'fiss', label: '累计裂变 / 镉吸收 / 逃逸', span: true },
        ]);
        rows = table(['工况', '时长', '末态 N', '裂变率', '裂变/吸收/逃逸', '判断']);
        ch = chart({
          x: { min: 0, max: 60, label: '时间 t / s', ticks: [0, 10, 20, 30, 40, 50, 60] },
          y: { min: 0, max: 120, label: '蓝：中子数 / 橙虚线：裂变率', ticks: [0, 30, 60, 90, 120] },
          series: [], height: 165,
          legend: '蓝线是堆内中子数，橙虚线是每秒裂变次数。超临界时两条都会迅速上扬，次临界时压在低位。',
        });
        panel.data.append(readoutApi.el, rows.el, ch.el);
        const srcEl = panel.el.querySelector('.answer .src'); if (srcEl) { srcEl.style.minHeight = '64px'; srcEl.style.paddingRight = '76px'; }
        drawChart(); refreshReadout();
        panel.status('初始工况：大堆芯（9×9）、有水慢化剂、镉棒插入 85%、启动中子源开。把橙色手柄往上拖拔出控制棒，看堆内中子数怎么变。');
      },
      update(dt) {
        pointer.update(dt);
        const scale = window.__lbTimeScale || 1;
        const dts = Math.min(dt * scale, 1.0);
        stepChain(state, dts);
        renderNeutrons();
        handleEvents(dts);
        uiAcc += dts;
        if (uiAcc > 0.25) { uiAcc = 0; refreshReadout(); }
        chartAcc += dts;
        if (chartAcc > 0.5) { chartAcc = 0; drawChart(); }
      },
      debug: {
        get state() {
          return {
            rodDepth: state.rodDepth, gridRadius: state.gridRadius, moderatorOn: state.moderatorOn,
            sourceOn: state.sourceOn, n: state.neutrons.length, fissions: state.fissions,
            absorbedRod: state.absorbedRod, escaped: state.escaped, power: state.power,
            regime: regimeOf().regime, done, nRecords: runRecords.length,
          };
        },
        qa: qaFlow(pointer, [
          { name: '初始工况（控制棒插深 85%）先自然演化一段时间', wait: 8 },
          { name: '真鼠标点绿色记录圆钮，记下次临界（插深抑中子）工况', tap: recBtn, wait: 1 },
          { name: '检查次临界记录已入表', run() { const r = runRecords[0]; if (!r || r.rodDepth < 0.8 || r.power > 30) throw Error(`次临界记录异常：${JSON.stringify(r)}`); } },
          { name: '真鼠标向上拖镉棒橙色手柄到全拔出（rodDepth=0）', drag: rodHandle, to: handlePosForDepth(0), wait: 1 },
          { name: '确认手柄已拔出并等链式反应加速', run() { if (state.rodDepth > 0.05) throw Error(`控制棒未拔出：${state.rodDepth}`); }, wait: 9 },
          { name: '真鼠标点绿色记录圆钮，记下超临界工况', tap: recBtn, wait: 1 },
          { name: '检查超临界记录已入表', run() { const r = runRecords.at(-1); if (!r || r.rodDepth > 0.2 || !(r.power > 40 || r.fissions > 150)) throw Error(`超临界记录异常：${JSON.stringify(r)}`); } },
          { name: '切换为小堆芯 5×5、关中子源、打 4 颗脉冲中子做临界体积对照', run() { sizeSeg.set(0, true); srcSeg.set(1, true); rodSlider.set(0, false); clearAndSeed(4); }, wait: 10 },
          { name: '真鼠标点绿色记录圆钮，记下小堆芯熄灭工况', tap: recBtn, wait: 1 },
          { name: '检查三类工况齐全并已解锁', run() { if (!done) throw Error(`三类工况未触发解锁：${JSON.stringify(runRecords.map((x) => ({ d: x.rodDepth, g: x.gridRadius, p: x.power, n: x.n })))}`); } },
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
