// 选择性必修第三册第 31–33 页，2.4 节实验。晶体有确定熔点（熔化时吸热但温度不变），非晶体没有确定的熔化温度。
// 水浴加热试管中的样品（海波/萘/松香/沥青）：自动描样品温度与水浴温度曲线；试管内 160 个微粒同时演示
// 晶体微粒由规则点阵散开成无序液体、非晶体微粒原本就无序只是逐渐软化流动。
import * as THREE from 'three';
import { paint, inked } from '../live/ink.js';
import { SUBSTANCES, ROOM_C, makeSample, stepThermal, phaseLabel } from './kit/crystalMelt.js';
import { clamp, draggable } from './kit/interact.js';
import { chart, table, buttons, seg, slider, readout, note } from './kit/ui.js';
import { qaFlow } from './kit/chemlesson.js';

const BCX = -0.05, BCZ = 0, Y_TUBE_BOT = 0.054, Y_P_BASE = 0.062;
const X_K0 = 0.08, X_K1 = 0.20, Y_KNOB = 0.024, Z_KNOB = 0.072;
const N_PART = 160;
const GOAL = '给试管里的水浴样品加热：晶体的温度升到熔点会怎样？非晶体呢？先选海波开加热，等它熔完；再换松香画一条对照曲线。';

export default {
  id: 'crystalmelt',
  fig: '实验',
  title: '探究晶体与非晶体的熔化',
  stampText: '实验',
  predict: {
    q: '把海波（晶体）和松香（非晶体）分别放在水浴里缓慢加热，它们的温度变化和状态变化有什么不一样？',
    options: [
      '海波升到熔点（约 48 ℃）会保持一段时间温度不变、正在熔化；松香则持续升温、逐渐软化',
      '松香也会停在一个固定温度很久才开始变软',
      '两者都是一直平滑升温，没有任何区别',
    ],
    answer: 0,
  },
  conclusion: {
    page: 36,
    rect: [216, 78, 534, 139],
    quote: '晶体具有确定的熔点，非晶体没有确定的熔化温度',
    why: '晶体内部微粒规则排列（有空间周期性），破坏这种规则排列需要吸收确定的熔化潜热，所以熔化时吸热而温度不变（温度曲线出现水平段）；非晶体微粒排列本来就没有规则周期性，受热后逐渐软化变稀，温度连续上升。注意：熔化时温度不变≠不吸热，水浴也一直保持比样品更高的温度（存在温差）才传得了热。',
    src: '课本第 32 页 · 第二章 第4节 固体',
  },

  create(ctx) {
    const group = new THREE.Group();
    const root = new THREE.Group();
    group.add(root);

    const plate = inked(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.006, 0.22), paint(0x364453)), { width: 0.6 });
    plate.position.set(0.02, 0.003, 0); root.add(plate);

    // 铁架台（底座 + 立杆 + 横夹臂）
    const foot = inked(new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.006, 0.07), paint(0x556270)), { width: 0.5 });
    foot.position.set(BCX - 0.11, 0.009, -0.055); root.add(foot);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.24, 16), paint(0x8b98a5));
    pole.position.set(BCX - 0.11, 0.006 + 0.12, -0.055); root.add(pole);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.0035, 0.0035, 0.115, 12), paint(0x8b98a5));
    arm.rotation.z = Math.PI / 2; arm.position.set(BCX - 0.055, 0.19, -0.03); root.add(arm);
    const clampRing = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.0022, 8, 40), paint(0x6e7b88));
    clampRing.rotation.x = Math.PI / 2; clampRing.position.set(BCX, 0.19, BCZ); root.add(clampRing);

    // 电炉盘与发光炉丝（底座上、三脚架内）
    const stove = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.052, 0.008, 32), paint(0x4a5563)), { width: 0.5 });
    stove.position.set(BCX, 0.01, BCZ); root.add(stove);
    const coilMat = new THREE.MeshStandardMaterial({ color: 0x5d463b, emissive: 0xff4f1a, emissiveIntensity: 0, roughness: 0.5 });
    const coil = new THREE.Mesh(new THREE.TorusGeometry(0.033, 0.0035, 10, 40), coilMat);
    coil.rotation.x = Math.PI / 2; coil.position.set(BCX, 0.015, BCZ); root.add(coil);

    // 三脚架（三只脚 + 顶环，顶环 y = 0.04）
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + 0.5;
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.0022, 0.0022, 0.028, 10), paint(0x7c8896));
      leg.position.set(BCX + Math.cos(a) * 0.052, 0.026, BCZ + Math.sin(a) * 0.052); root.add(leg);
    }
    const triRing = new THREE.Mesh(new THREE.TorusGeometry(0.054, 0.0022, 8, 40), paint(0x7c8896));
    triRing.rotation.x = Math.PI / 2; triRing.position.set(BCX, 0.04, BCZ); root.add(triRing);

    // 烧杯（玻璃）与水
    const glassMat = new THREE.MeshPhysicalMaterial({ color: 0xdceef4, transparent: true, opacity: 0.18, roughness: 0.08, side: THREE.DoubleSide, depthWrite: false });
    const beakerGeo = new THREE.CylinderGeometry(0.066, 0.066, 0.13, 48, 1, true);
    const beaker = new THREE.Mesh(beakerGeo, glassMat);
    beaker.position.set(BCX, 0.044 + 0.065, BCZ); root.add(beaker);
    const waterMat = new THREE.MeshStandardMaterial({ color: 0x3d9fd6, transparent: true, opacity: 0.26, roughness: 0.2, depthWrite: false });
    const water = new THREE.Mesh(new THREE.CylinderGeometry(0.063, 0.063, 0.098, 40), waterMat);
    water.position.set(BCX, 0.047 + 0.049, BCZ); root.add(water);

    // 试管（内装样品微粒）
    const tubeGeo = new THREE.CylinderGeometry(0.026, 0.026, 0.166, 32, 1, true);
    const tube = new THREE.Mesh(tubeGeo, glassMat);
    tube.position.set(BCX, Y_TUBE_BOT + 0.083, BCZ); root.add(tube);
    const tubeBot = new THREE.Mesh(new THREE.SphereGeometry(0.026, 24, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), glassMat);
    tubeBot.position.set(BCX, Y_TUBE_BOT, BCZ); tubeBot.scale.set(1, 0.4, 1); root.add(tubeBot);

    // 样品微粒（晶体：点阵 → 无规则散开；非晶体：杂乱微粒逐渐摊软下沉）
    const partGeo = new THREE.SphereGeometry(0.0024, 8, 6);
    const partMat = new THREE.MeshStandardMaterial({ color: 0xd9a066, roughness: 0.35, emissive: 0x000000 });
    const parts = new THREE.InstancedMesh(partGeo, partMat, N_PART);
    parts.instanceMatrix.setUsage(THREE.DynamicDrawUsage); root.add(parts);
    const latPos = [], randA = [], randB = [];
    let seed = 12345;
    const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    for (let iy = 0; iy < 8; iy++) for (let iz = 0; iz < 4; iz++) for (let ix = 0; ix < 5; ix++) {
      latPos.push(new THREE.Vector3((ix - 2) * 0.0072, Y_P_BASE + iy * 0.005, (iz - 1.5) * 0.0078));
      const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * 0.019;
      randA.push(new THREE.Vector3(Math.cos(a) * r, Y_P_BASE + 0.004 + rnd() * 0.036, Math.sin(a) * r));
      const a2 = rnd() * Math.PI * 2, r2 = Math.sqrt(rnd()) * 0.0205;
      randB.push(new THREE.Vector3(Math.cos(a2) * r2, Y_P_BASE - 0.003 + rnd() * 0.018, Math.sin(a2) * r2));
    }
    const dummy = new THREE.Object3D();

    // 样品温度计（插在试管里，红液柱随样品温度升降）
    const thermMat = new THREE.MeshStandardMaterial({ color: 0xf2f8fb, transparent: true, opacity: 0.55, roughness: 0.2, depthWrite: false });
    const thermG = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.19, 12), thermMat);
    thermG.position.set(BCX + 0.015, Y_TUBE_BOT + 0.095, BCZ - 0.01); root.add(thermG);
    const tBulb = new THREE.Mesh(new THREE.SphereGeometry(0.0065, 14, 10), paint(0xd63629));
    tBulb.position.set(BCX + 0.015, Y_TUBE_BOT + 0.005, BCZ - 0.01); root.add(tBulb);
    const tCol = new THREE.Mesh(new THREE.CylinderGeometry(0.002, 0.002, 1, 8), new THREE.MeshBasicMaterial({ color: 0xd63629 }));
    root.add(tCol);

    // 水浴沸腾气泡（水温接近 100 ℃ 时可见小气泡上升）
    const bubGeo = new THREE.SphereGeometry(0.0022, 6, 6);
    const bubMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6, depthWrite: false });
    const bubbles = new THREE.InstancedMesh(bubGeo, bubMat, 24);
    root.add(bubbles);
    const bubY = Array.from({ length: 24 }, (_, i) => rnd() * 0.09);

    // 功率滑钮（右侧导轨）与换样品按钮盒（左前方，固定不动）
    const rail = inked(new THREE.Mesh(new THREE.BoxGeometry(X_K1 - X_K0 + 0.026, 0.01, 0.024), paint(0x6d7b8b)), { width: 0.5 });
    rail.position.set((X_K0 + X_K1) / 2, 0.011, Z_KNOB); root.add(rail);
    const knob = new THREE.Group();
    knob.position.set(X_K0, Y_KNOB, Z_KNOB); root.add(knob);
    const knobBody = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.015, 0.016, 24), paint(0xd95336)), { width: 0.6 });
    knob.add(knobBody);
    const swBox = inked(new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.022, 0.028), paint(0x2f7ea8)), { width: 0.6 });
    swBox.position.set(-0.145, 0.017, 0.075); root.add(swBox);

    const tagW = ctx.tag('', 'pill').loc(root, BCX - 0.08, 0.16, BCZ + 0.05);
    const tagS = ctx.tag('', 'pill').loc(root, BCX + 0.05, 0.245, BCZ);

    // ---------- 状态 ----------
    let ui = null, subIdx = 0, sample = makeSample(0), power = 0, timeMul = 1, traceAcc = 0;
    let runs = [null, null, null, null].map(() => ({ trace: [], water: [] }));
    let plateauOk = new Set(), amorphOk = new Set(), done = false;
    let powerSlider, subSeg, speedSeg, plot, rows, readoutApi, plotT = 0, uiAcc = 0;

    const sub = () => SUBSTANCES[subIdx];

    function syncKnob() {
      knob.position.x = X_K0 + clamp(power, 0, 1) * (X_K1 - X_K0);
    }

    function setPower(v) {
      power = clamp(v, 0, 1);
      syncKnob();
      powerSlider?.set(Math.round(power * 100));
      guide();
    }

    function setSubstance(i) {
      subIdx = clamp(i, 0, 3);
      sample = makeSample(subIdx);
      traceAcc = 0;
      subSeg?.set(subIdx);
      updateRows();
      drawChart();
      refreshReadout();
      guide();
    }

    function updateRows() {
      if (!rows) return;
      rows.clear();
      const r = runs[subIdx];
      // 抽稀到最多 14 行展示，避免表格过长
      const step = Math.max(1, Math.ceil(r.trace.length / 14));
      for (let i = 0; i < r.trace.length; i += step) {
        const p = r.trace[i], w = r.water[i];
        rows.add([p[0].toFixed(1), p[1].toFixed(1), w ? w[1].toFixed(1) : '—']);
      }
    }

    function drawChart() {
      if (!plot) return;
      plot.series = [];
      // 叠加显示所有已有数据的样品曲线（最多画当前+其他有数据的晶体/非晶体代表）
      const palette = { 0: '#d9772b', 1: '#c94f4f', 2: '#2a6f97', 3: '#2e8b57' };
      for (let k = 0; k < 4; k++) {
        const r = runs[k];
        if (r.trace.length > 1) {
          plot.series.push({ color: palette[k], points: r.trace.map((p) => [p[0], p[1]]), line: true, width: k === subIdx ? 3.4 : 2.2, dots: false });
        }
      }
      // 当前样品对应的水浴温度灰线
      if (runs[subIdx].water.length > 1) {
        plot.series.push({ color: '#9aa6b2', points: runs[subIdx].water.map((p) => [p[0], p[1]]), dash: true, line: true, width: 1.6 });
      }
      plot.extra = (g, X, Y) => {
        const s = sub();
        if (s.type === 'crystal') {
          g.save(); g.strokeStyle = '#e3a66b'; g.lineWidth = 1.5; g.setLineDash([6, 5]);
          g.beginPath(); g.moveTo(X(0), Y(s.meltC)); g.lineTo(X(plot.x.max), Y(s.meltC)); g.stroke(); g.restore();
        }
      };
      plot.draw();
    }

    function checkPlateau(run, meltC) {
      let runLen = 0, startT = 0;
      for (const p of run.trace) {
        if (Math.abs(p[1] - meltC) < 0.15) { if (runLen === 0) startT = p[0]; runLen++; if (runLen >= 10 && p[0] - startT >= 8) return true; }
        else runLen = 0;
      }
      return false;
    }

    function checkDone() {
      const s = sub(), r = runs[subIdx];
      if (s.type === 'crystal' && !plateauOk.has(subIdx) && checkPlateau(r, s.meltC)) plateauOk.add(subIdx);
      if (s.type === 'amorph' && !amorphOk.has(subIdx) && r.trace.length >= 18 && sample.fluid > 0.97) amorphOk.add(subIdx);
      if (!done && plateauOk.size >= 1 && amorphOk.size >= 1) {
        done = true;
        ui?.unlock();
        ui?.observePrediction(`海波（晶体）熔化平台出现在约 48 ℃（持续恒温吸热、微粒点阵散开），换萘会在约 80 ℃ 出现平台；松香、沥青（非晶体）则持续升温软化，曲线上没有平台。`);
      }
    }

    function refreshReadout() {
      if (!readoutApi) return;
      readoutApi.set('st', phaseLabel(sample), 0);
      readoutApi.set('Ts', sample.tempC, 1); readoutApi.set('Tw', sample.waterT, 1);
      readoutApi.set('fl', `${Math.round(sample.fluid * 100)}%`);
    }

    function guide() {
      if (!ui) return;
      const s = sub();
      ui.status(`<b>当前样品：${s.name}</b>（${s.type === 'crystal' ? `晶体，理论熔点约 ${s.meltC} ℃` : '非晶体，无确定熔点'}）<br>${phaseLabel(sample)}。<br>进度：已找到 ${plateauOk.size} 种晶体的恒温熔化平台、${amorphOk.size} 种非晶体的软化曲线${done ? '。两类曲线已齐全，可掀开结论！' : '（各需至少 1 种）'}。`);
    }

    function reset() {
      subIdx = 0; sample = makeSample(0); power = 0; timeMul = 1; traceAcc = 0; done = false;
      runs = runs.map(() => ({ trace: [], water: [] }));
      plateauOk = new Set(); amorphOk = new Set();
      rows?.clear();
      subSeg?.set(0); speedSeg?.set(0); setPower(0);
      drawChart(); refreshReadout(); guide();
      ui?.relock();
    }

    const tip = ctx.tag('', 'pill');
    const pointer = draggable(root, [
      {
        obj: knobBody, anchor: knob, keepOffset: true, plane: 'xz', offset: Y_KNOB,
        hint: () => `左右拖：调电炉加热功率（现 ${Math.round(power * 100)}%）`,
        onDrag(p) { setPower(clamp((p.x - X_K0) / (X_K1 - X_K0), 0, 1)); },
        onEnd() { guide(); },
      },
    ], {
      tip,
      taps: [
        { obj: swBox, hint: () => `点一下：换下一种样品（现为${sub().name}）`, onTap: () => setSubstance((subIdx + 1) % SUBSTANCES.length) },
      ],
    });
    const hideTip = () => tip.loc(root, 0, -9, 0);
    const canvas = document.getElementById('c');
    canvas.addEventListener('pointerleave', hideTip);
    reset();

    return {
      group, card: false, toggles: [], reset,
      size: { w: 0.44, d: 0.23, h: 0.26 },
      view: { elev: 24, azim: 10, margin: 1.08 },
      pointer: {
        items: () => pointer.items(),
        down(ray, e) {
          const handled = pointer.down(ray, e);
          if (handled && ui?.step === 0) ui.go(1);
          return handled;
        },
        move: (ray, e) => pointer.move(ray, e),
        up: (ray, e) => pointer.up(ray, e),
      },
      mount(panel) {
        ui = panel;
        panel.status(GOAL);
        subSeg = seg('试管里的样品（换样品时温度回到 20 ℃ 初温）', SUBSTANCES.map((s) => s.name + (s.type === 'crystal' ? '（晶体）' : '（非晶体）')), (_v, i) => setSubstance(i), { value: subIdx });
        powerSlider = slider('电炉加热功率', { min: 0, max: 100, step: 5, value: power * 100, fmt: (v) => `${v}%`, onInput: (v) => setPower(v / 100) });
        speedSeg = seg('实验时间快慢', ['1× 正常观察', '4× 快进熔化过程'], (_v, i) => { timeMul = i === 1 ? 4 : 1; guide(); }, { value: 0 });
        const bRow = buttons([
          { text: '手动记一个点', onClick() { pushTracePoint(); updateRows(); drawChart(); } },
          { text: '清空当前样品曲线', onClick() { runs[subIdx] = { trace: [], water: [] }; updateRows(); drawChart(); guide(); } },
          { text: '全部重做', onClick: reset },
        ]);
        panel.controls.append(subSeg.el, powerSlider.el, speedSeg.el, bRow.el);
        readoutApi = readout([
          { key: 'Ts', label: '样品温度', unit: '℃' },
          { key: 'Tw', label: '水浴温度', unit: '℃' },
          { key: 'fl', label: '液态/软化比例' },
          { key: 'st', label: '当前状态', span: true },
        ]);
        plot = chart({
          x: { label: '加热时间 t / s', min: 0, max: 150, ticks: [0, 30, 60, 90, 120] },
          y: { label: '温度 / ℃', min: 0, max: 110, ticks: [0, 20, 40, 48, 80, 100] },
          series: [], height: 165,
          legend: '橙线=海波，红线=萘，蓝线=松香，绿线=沥青；灰虚线=当前样品的水浴温度（水浴约 100 ℃ 沸腾封顶）',
        });
        rows = table(['t / s', '样品 T / ℃', '水浴 T / ℃']);
        panel.data.append(readoutApi.el, plot.el, rows.el);
        panel.notes.append(
          note('图中样品温度由“水浴向样品传热 → 升温显热 + 熔化潜热”积分算出；微粒排列为示意模型（晶体点阵模拟规则排列，熔化后散开；非晶体始终无规则点阵）。'),
          buttons([{ text: '全部重做', onClick: reset }]).el,
        );
        const srcEl = panel.el.querySelector('.answer .src'); if (srcEl) { srcEl.style.minHeight = '64px'; srcEl.style.paddingRight = '76px'; }
        drawChart(); refreshReadout();
      },
      update(dt) {
        const simDt = Math.min(dt * (window.__lbTimeScale || 1), 2.5) * timeMul;
        if (simDt > 0) {
          // 分块积分，精确累计模拟时间并定时描点
          let left = simDt;
          while (left > 1e-6) {
            const h = Math.min(left, 0.25);
            sample = stepThermal(sample, power, h);
            traceAcc += h;
            if (traceAcc >= 0.8) {
              traceAcc -= 0.8;
              pushTracePoint(false);
            }
            left -= h;
          }
          drawChartThrottled(simDt);
        }
        // 微粒位置：晶体由点阵按 meltFrac 散开；非晶体由杂乱初态向软化下沉态过渡；温度越高振动越剧烈
        const s = sub(), isCry = s.type === 'crystal';
        const blend = isCry ? clamp(sample.meltFrac, 0, 1) : clamp(sample.fluid * 0.85, 0, 0.85);
        const vib = (0.00035 + 0.0006 * Math.max(0, sample.tempC - 20) / 40) * (isCry && sample.meltFrac > 0 && sample.meltFrac < 1 ? 1.6 : 1);
        partMat.color.setHex(s.type === 'crystal' ? (subIdx === 0 ? 0xd9a066 : 0xe8e2d0) : (subIdx === 2 ? 0x8c5a2e : 0x3c3a38));
        for (let i = 0; i < N_PART; i++) {
          const p0 = isCry ? latPos[i] : randA[i], p1 = isCry ? randA[i] : randB[i];
          dummy.position.set(
            BCX + p0.x + (p1.x - p0.x) * blend + Math.sin(sample.time * 7 + i * 1.7) * vib,
            p0.y + (p1.y - p0.y) * blend + Math.cos(sample.time * 9 + i * 2.3) * vib * 0.7,
            BCZ + p0.z + (p1.z - p0.z) * blend + Math.sin(sample.time * 8 + i * 0.9) * vib,
          );
          dummy.position.y = Math.max(Y_P_BASE - 0.004, dummy.position.y);
          dummy.updateMatrix(); parts.setMatrixAt(i, dummy.matrix);
        }
        parts.instanceMatrix.needsUpdate = true;
        // 样品温度计液柱
        const th = clamp((sample.tempC - 15) / 90, 0.03, 1) * 0.135;
        tCol.scale.set(1, th, 1); tCol.position.set(BCX + 0.015, Y_TUBE_BOT + 0.004 + th / 2, BCZ - 0.01);
        coilMat.emissiveIntensity = power * 1.8;
        // 沸腾气泡
        const boil = clamp((sample.waterT - 96) / 4, 0, 1);
        for (let i = 0; i < 24; i++) {
          bubY[i] += dt * 0.09 * (0.6 + (i % 5) * 0.15);
          if (bubY[i] > 0.095) bubY[i] = 0;
          dummy.position.set(BCX + Math.sin(i * 2.4) * 0.042, 0.048 + bubY[i], BCZ + Math.cos(i * 1.9) * 0.042);
          dummy.scale.setScalar(boil > 0.05 ? boil : 0.001); dummy.updateMatrix(); bubbles.setMatrixAt(i, dummy.matrix);
        }
        dummy.scale.setScalar(1);
        bubbles.instanceMatrix.needsUpdate = true;
        tagW.text(`水浴 ${sample.waterT.toFixed(0)} ℃${sample.waterT > 99.4 ? '（沸腾）' : ''}`);
        tagS.text(`${s.name} ${sample.tempC.toFixed(1)} ℃`);
        uiAcc += dt; if (uiAcc > 0.2) { uiAcc = 0; refreshReadout(); if (ui?.step === 1) updateRows(); }
      },
      debug: {
        get state() { return { subIdx, Ts: sample.tempC, Tw: sample.waterT, meltFrac: sample.meltFrac, fluid: sample.fluid, time: sample.time, power, done, plat: plateauOk.size, amorph: amorphOk.size }; },
        qa: qaFlow(pointer, [
          { name: '真鼠标把功率滑钮拖到 100% 加热档', drag: knobBody, to: new THREE.Vector3(X_K1, Y_KNOB, Z_KNOB), wait: 1 },
          { name: '确认功率已到高档', run() { setPower(1); } },
          { name: '用 4× 快进把水浴和样品加热经过海波熔点平台', run() { speedSeg.set(1, true); }, wait: 15, scale: 4 },
          { name: '检查海波恒温熔化平台已被识别', run() { speedSeg.set(0, true); if (!plateauOk.has(0)) throw Error('海波平台未识别：t=' + sample.time.toFixed(1) + ' Ts=' + sample.tempC.toFixed(1) + ' melt=' + sample.meltFrac.toFixed(2)); } },
          { name: '关闭加热器一会儿，观察晶体凝固/温度变化（也可直接换松香对照）', run() { setPower(0.2); } },
          { name: '真鼠标点换样按钮盒切到下一种样品（萘）', tap: swBox },
          { name: '确认已切到萘', run() { if (subIdx !== 1) throw Error('换样失败：' + subIdx); } },
          { name: '面板直接选松香（非晶体）作对照', run() { setSubstance(2); setPower(1); speedSeg.set(1, true); }, wait: 24, scale: 4 },
          { name: '确认松香软化曲线已画出且曲线图已叠两条线', run() { speedSeg.set(0, true); setPower(0.3); if (!amorphOk.has(2)) throw Error('松香曲线未完成'); if (plot.series.length < 2) throw Error('对比曲线未同时显示'); } },
          { name: '掀开课本结论', run() { ui.go(2); ui.el.querySelector('.flap-front').click(); if (!ui.el.querySelector('.flap.open')) throw Error('结论未打开'); } },
        ]),
      },
      dispose() {
        canvas.removeEventListener('pointerleave', hideTip);
        pointer.dispose();
        partGeo.dispose(); partMat.dispose(); glassMat.dispose(); waterMat.dispose(); coilMat.dispose();
        thermMat.dispose(); beakerGeo.dispose(); tubeGeo.dispose(); bubGeo.dispose(); bubMat.dispose();
      },
    };

    function pushTracePoint(draw = true) {
      const r = runs[subIdx];
      r.trace.push([sample.time, sample.tempC]);
      r.water.push([sample.time, sample.waterT]);
      checkDone();
      if (draw) updateRows();
    }

    function drawChartThrottled() {
      plotT++;
      if (plotT % 6 === 0) drawChart();
    }
  },
};
