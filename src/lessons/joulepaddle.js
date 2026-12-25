// 选择性必修第三册第 46–48 页，图 3.1-1 焦耳的实验装置、图 3.1-3 绝热压缩。
// 左侧：绝热容器中的水 + 搅拌叶片 + 下落重物（搅拌做功）/ 电热丝（电功）两种做功方式；
// 右侧：立式大屏实时画水温升高 Δt 与外界做功 W 的关系、以及绝热压缩活塞筒。
// 学生在「搅拌」「电加热」两种方式下各施加相同的功 W，看到水温升高 Δt 完全相同，
// 亲手验证“绝热过程中做功只由始末状态决定、与做功方式无关，ΔU = W”。

import * as THREE from 'three';
import { paint, inked } from '../live/ink.js';
import {
  mechanicalWork, electricWork, waterTempRise, gasAdiabaticTemp,
} from './kit/joule.js';
import { clamp, draggable } from './kit/interact.js';
import { buttons, seg, slider, readout, table, chart, note } from './kit/ui.js';
import { qaFlow } from './kit/chemlesson.js';

const VES_X = -0.16, VES_Z = -0.02;
const RAIL_X0 = -0.265, RAIL_X1 = -0.045, Z_HANDLE = 0.112;
const SCR_X = 0.145, SCR_Y = 0.122, SCR_Z = -0.04;
const WATER_KG = 0.2; // 0.2 kg 水
const W_MAX = 1200;   // 最大做功 1200 J
const xForW = (w) => RAIL_X0 + (clamp(w, 0, W_MAX) / W_MAX) * (RAIL_X1 - RAIL_X0);
const wForX = (x) => clamp((x - RAIL_X0) / (RAIL_X1 - RAIL_X0), 0, 1) * W_MAX;

export default {
  id: 'joulepaddle',
  fig: '图3.1-1',
  title: '焦耳的实验装置',
  stampText: '实验',
  predict: {
    q: '在绝热容器中，用搅拌叶片对水做功 500 J，与用电流热效应对同样的水做 500 J 的电功，水温升高会怎样？',
    options: [
      '搅拌升温更多（机械功更“实在”）',
      '两种方式水温升高完全相同（只要做功相同，状态变化就相同）',
      '电加热升温更多（电流更热）',
    ],
    answer: 1,
  },
  conclusion: {
    page: 52,
    rect: [218, 78, 532, 140],
    quote: '在热力学系统的绝热过程中，外界对系统做的功仅由过程的始末两个状态决定，不依赖于做功的具体过程和方式。',
    why: '焦耳用绝热水容器做了两类实验：重物下落带动叶片搅拌水、电流热效应给水加热。结果只要外界做功 W 相同，水温升高 Δt 就相同，即系统内能变化 ΔU = c·M·Δt = W 相同。这说明绝热过程中做功与方式无关、只由始末状态决定，从而认识到系统存在一个状态量“内能”：绝热过程中 ΔU = W（外界做功内能增，系统对外做功内能减）。迅速压缩引火仪筒内气体也是绝热过程：外界对气体做功，内能增加、温度升高到硝化棉燃点。',
    src: '课本第 48 页 · 第三章 第1节 功、热和内能的改变',
  },

  create(ctx) {
    const group = new THREE.Group();
    const root = new THREE.Group();
    group.add(root);

    const plate = inked(new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.006, 0.31), paint(0x2f3e4f)), { width: 0.6 });
    plate.position.set(0, 0.003, 0); root.add(plate);

    // ---------- 左：绝热容器 + 水 + 搅拌叶片 + 下落重物 / 电热丝 ----------
    const vessel = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.105, 32), new THREE.MeshStandardMaterial({ color: 0xcfd8e0, transparent: true, opacity: 0.45, roughness: 0.2 })), { width: 0.5 });
    vessel.position.set(VES_X, 0.006 + 0.0525, VES_Z); root.add(vessel);
    const waterMat = new THREE.MeshStandardMaterial({ color: 0x4aa8d8, transparent: true, opacity: 0.6, roughness: 0.2 });
    const water = new THREE.Mesh(new THREE.CylinderGeometry(0.053, 0.053, 1, 28), waterMat);
    water.position.set(VES_X, 0.006, VES_Z); root.add(water);
    const lid = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.008, 32), paint(0x64748b)), { width: 0.4 });
    lid.position.set(VES_X, 0.006 + 0.109, VES_Z); root.add(lid);
    // 搅拌轴与叶片（可旋转）
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.13, 10), paint(0x94a3b8));
    shaft.position.set(VES_X, 0.075, VES_Z); root.add(shaft);
    const paddle = new THREE.Group();
    paddle.position.set(VES_X, 0.042, VES_Z); root.add(paddle);
    for (const a of [0, Math.PI / 2]) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.004, 0.012), paint(0x8a97a6));
      blade.rotation.y = a; paddle.add(blade);
    }
    // 滑轮与下落重物（搅拌模式）
    const pulley = new THREE.Mesh(new THREE.TorusGeometry(0.014, 0.003, 8, 20), paint(0x475569));
    pulley.position.set(VES_X, 0.155, VES_Z); root.add(pulley);
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.0012, 0.0012, 0.07, 8), paint(0x94a3b8));
    cord.position.set(VES_X + 0.02, 0.13, VES_Z); root.add(cord);
    const weight = inked(new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.032, 0.026), paint(0xe0912b)), { width: 0.4 });
    weight.position.set(VES_X + 0.02, 0.09, VES_Z); root.add(weight);
    // 电热丝（电加热模式）
    const coil = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.003, 8, 28), new THREE.MeshStandardMaterial({ color: 0xe05a3a, emissive: 0xaa2200, emissiveIntensity: 0.6 }));
    coil.rotation.x = Math.PI / 2; coil.position.set(VES_X, 0.03, VES_Z); root.add(coil);
    // 温度计
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.13, 12), new THREE.MeshStandardMaterial({ color: 0xdbe6ef, transparent: true, opacity: 0.6 }));
    tube.position.set(VES_X + 0.045, 0.075, VES_Z + 0.03); root.add(tube);
    const mercury = new THREE.Mesh(new THREE.CylinderGeometry(0.0026, 0.0026, 1, 10), new THREE.MeshStandardMaterial({ color: 0xe05246, emissive: 0x5a1008, emissiveIntensity: 0.3 }));
    mercury.position.set(VES_X + 0.045, 0.02, VES_Z + 0.03); root.add(mercury);

    // 做功滑钮轨道 + 记录圆钮
    const railBase = inked(new THREE.Mesh(new THREE.BoxGeometry(RAIL_X1 - RAIL_X0 + 0.03, 0.008, 0.036), paint(0xd9e1e8)), { width: 0.4 });
    railBase.position.set((RAIL_X0 + RAIL_X1) / 2, 0.010, Z_HANDLE); root.add(railBase);
    const railBar = new THREE.Mesh(new THREE.BoxGeometry(RAIL_X1 - RAIL_X0 + 0.01, 0.003, 0.008), paint(0x64748b));
    railBar.position.set((RAIL_X0 + RAIL_X1) / 2, 0.0155, Z_HANDLE); root.add(railBar);
    for (let i = 0; i <= 6; i++) {
      const tick = new THREE.Mesh(new THREE.BoxGeometry(0.0018, 0.005, 0.002), paint(0x475569));
      tick.position.set(xForW(i * W_MAX / 6), 0.019, Z_HANDLE - 0.013); root.add(tick);
    }
    const knobBody = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.022, 24), new THREE.MeshStandardMaterial({ color: 0xff8c38, roughness: 0.35 })), { width: 0.5 });
    knobBody.position.set(xForW(500), 0.025, Z_HANDLE); root.add(knobBody);
    const recBase = inked(new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.012, 0.034), paint(0x44546a)), { width: 0.4 });
    recBase.position.set(0.09, 0.012, 0.114); root.add(recBase);
    const recBtn = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.008, 24), new THREE.MeshStandardMaterial({ color: 0x2f9e6e, emissive: 0x145c3c, emissiveIntensity: 0.3 })), { width: 0.4 });
    recBtn.position.set(0.078, 0.0235, 0.114); root.add(recBtn);

    // ---------- 右：立式大屏 ----------
    const frame = inked(new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.226, 0.008), paint(0x26323f)), { width: 0.5 });
    frame.position.set(SCR_X, SCR_Y, SCR_Z); root.add(frame);
    for (const dx of [-0.078, 0.078]) {
      const legTop = SCR_Y - 0.113, legH = Math.max(0.006, legTop - 0.006);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.005, legH, 12), paint(0x556475));
      leg.position.set(SCR_X + dx, 0.006 + legH / 2, SCR_Z); root.add(leg);
    }
    const scCanvas = document.createElement('canvas');
    scCanvas.width = 800; scCanvas.height = 720;
    const sg = scCanvas.getContext('2d');
    const scTex = new THREE.CanvasTexture(scCanvas);
    scTex.colorSpace = THREE.SRGBColorSpace;
    const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.238, 0.214), new THREE.MeshBasicMaterial({ map: scTex }));
    screenMesh.position.set(SCR_X, SCR_Y, SCR_Z + 0.0045); root.add(screenMesh);

    const tagV = ctx.tag('', 'pill').loc(root, VES_X, 0.19, VES_Z);

    // ---------- 状态 ----------
    let ui = null, mode = 0, workJ = 500, done = false;
    let wSlider, modeSeg, readoutApi, rows, ch;
    const records = new Map(); // key = `${mode}:${Math.round(workJ)}`
    const dT = (w) => waterTempRise(w, WATER_KG);

    function drawScreen() {
      sg.clearRect(0, 0, 800, 720);
      sg.fillStyle = '#fcfaf3'; sg.fillRect(0, 0, 800, 720);
      sg.strokeStyle = '#243447'; sg.lineWidth = 4; sg.strokeRect(6, 6, 788, 708);
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 25px sans-serif'; sg.textAlign = 'left';
      sg.fillText('焦耳实验：做功 W 与水升温 Δt', 22, 40);

      const L = 82, R = 34, T = 68, H = 290, W = 800 - L - R;
      const X = (w) => L + (w / W_MAX) * W;
      const Y = (t) => T + H - (t / 1.5) * H;
      sg.strokeStyle = '#e3e6ea'; sg.lineWidth = 1.5;
      for (let t = 0; t <= 1.5; t += 0.3) { sg.beginPath(); sg.moveTo(L, Y(t)); sg.lineTo(L + W, Y(t)); sg.stroke(); }
      sg.strokeStyle = '#2b3a4a'; sg.lineWidth = 2.5;
      sg.beginPath(); sg.moveTo(L, T - 6); sg.lineTo(L, T + H); sg.lineTo(L + W + 10, T + H); sg.stroke();
      sg.fillStyle = '#2b3a4a'; sg.font = '17px sans-serif'; sg.textAlign = 'right';
      for (let t = 0; t <= 1.5; t += 0.3) sg.fillText(t.toFixed(1), L - 8, Y(t) + 6);
      sg.textAlign = 'center'; sg.fillText('外界做功 W / J', L + W, T + H + 28);
      sg.save(); sg.translate(26, T + H / 2); sg.rotate(-Math.PI / 2); sg.fillText('水升温 Δt / ℃', 0, 0); sg.restore();
      // 理论直线 Δt = W/(cM)
      sg.strokeStyle = '#0f8a6a'; sg.lineWidth = 4;
      sg.beginPath(); sg.moveTo(X(0), Y(0)); sg.lineTo(X(W_MAX), Y(dT(W_MAX))); sg.stroke();
      // 两种方式的记录点
      for (const r of records.values()) {
        sg.fillStyle = r.mode === 0 ? '#d9534f' : '#3b82c4';
        sg.beginPath(); sg.arc(X(r.W), Y(r.dT), 6, 0, Math.PI * 2); sg.fill();
      }
      // 当前点
      sg.strokeStyle = '#7b2cbf'; sg.lineWidth = 2; sg.setLineDash([5, 5]);
      sg.beginPath(); sg.moveTo(X(workJ), T); sg.lineTo(X(workJ), T + H); sg.stroke(); sg.setLineDash([]);
      sg.fillStyle = mode === 0 ? '#d9534f' : '#3b82c4';
      sg.beginPath(); sg.arc(X(workJ), Y(dT(workJ)), 9, 0, Math.PI * 2); sg.fill();
      // 图例
      sg.font = 'bold 18px sans-serif'; sg.textAlign = 'left';
      sg.fillStyle = '#0f8a6a'; sg.fillText('理论 Δt = W/(c·M)', 24, 410);
      sg.fillStyle = '#d9534f'; sg.fillText('● 搅拌做功记录', 24, 440);
      sg.fillStyle = '#3b82c4'; sg.fillText('● 电功加热记录', 24, 470);
      sg.fillStyle = '#7b2cbf'; sg.fillText('紫竖线：当前做功', 24, 500);

      // 下方：绝热压缩活塞筒示意
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 21px sans-serif'; sg.fillText('绝热压缩（图 3.1-3）', 24, 545);
      const pL = 30, pT = 565, pW = 220, pH = 110;
      sg.strokeStyle = '#2b3a4a'; sg.lineWidth = 3; sg.strokeRect(pL, pT, pW, pH);
      sg.fillStyle = 'rgba(224,90,58,0.35)'; sg.fillRect(pL + 3, pT + 55, pW - 6, pH - 58);
      sg.fillStyle = '#475569'; sg.fillRect(pL + 3, pT + 3, pW - 6, 14);
      const vRatio = 1 - 0.55 * clamp(workJ / W_MAX, 0, 1);
      const T2 = gasAdiabaticTemp(300, 1, vRatio, 1.4);
      sg.fillStyle = '#1e2c3c'; sg.font = '18px sans-serif';
      sg.fillText(`迅速压下活塞：V₂/V₁ = ${vRatio.toFixed(2)}`, 275, 595);
      sg.fillText(`T₁=300 K → T₂ ≈ ${T2.toFixed(0)} K（硝化棉可自燃）`, 275, 628);
      sg.fillText('压缩极快、来不及热交换 → 近似绝热，ΔU = W', 275, 661);
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 20px sans-serif';
      sg.fillText(`当前 W = ${workJ.toFixed(0)} J → Δt = ${dT(workJ).toFixed(3)} ℃，ΔU = ${workJ.toFixed(0)} J`, 24, 702);
      scTex.needsUpdate = true;
    }

    function refreshLook() {
      const height = 0.02 + ((dT(workJ) / 1.5) * 0.06);
      water.scale.y = height;
      water.position.y = 0.006 + height / 2;
      const mh = 0.02 + ((dT(workJ) / 1.5) * 0.095);
      mercury.scale.y = mh;
      mercury.position.y = 0.02 + mh / 2;
      const drop = (workJ / W_MAX) * 0.045;
      weight.position.y = 0.115 - drop;
      cord.scale.y = Math.max(0.005, 0.07 + drop);
      coil.visible = mode === 1;
      weight.visible = mode === 0;
      paddle.visible = mode === 0;
      knobBody.position.x = xForW(workJ);
      tagV.text(`${mode === 0 ? '搅拌做功' : '电流加热'} W=${workJ.toFixed(0)} J · Δt=${dT(workJ).toFixed(3)} ℃`);
    }

    function refreshReadout() {
      if (!readoutApi) return;
      readoutApi.set('mode', mode === 0 ? '叶片搅拌' : '电流热效应');
      readoutApi.set('w', `${workJ.toFixed(0)} J`);
      readoutApi.set('dt', `${dT(workJ).toFixed(3)} ℃`);
      readoutApi.set('du', `${workJ.toFixed(0)} J`);
      readoutApi.set('t2', `${gasAdiabaticTemp(300, 1, 1 - 0.55 * clamp(workJ / W_MAX, 0, 1)).toFixed(0)} K`);
      readoutApi.set('n', `${records.size} 组`);
    }

    function drawChart() {
      if (!ch) return;
      ch.series = [
        { name: '理论 Δt = W/(cM)', color: '#0f8a6a', width: 3, points: [[0, 0], [W_MAX, dT(W_MAX)]] },
        { name: '搅拌做功', color: '#d9534f', dots: true, line: false, points: [...records.values()].filter((r) => r.mode === 0).map((r) => [r.W, r.dT]) },
        { name: '电功加热', color: '#3b82c4', dots: true, line: false, points: [...records.values()].filter((r) => r.mode === 1).map((r) => [r.W, r.dT]) },
      ];
      ch.draw();
    }

    function setWork(w, syncSlider = true) {
      workJ = clamp(w, 0, W_MAX);
      if (syncSlider) wSlider?.set(workJ, false);
      refreshLook(); drawScreen(); refreshReadout();
    }

    function recordPoint() {
      const dd = dT(workJ);
      records.set(`${mode}:${Math.round(workJ)}`, { mode, W: workJ, dT: dd });
      rows.add([mode === 0 ? '叶片搅拌' : '电流加热', `${workJ.toFixed(0)} J`, `${dd.toFixed(3)} ℃`, `${workJ.toFixed(0)} J`]);
      ui?.status(`已记录【${mode === 0 ? '搅拌做功' : '电功加热'}】W=${workJ.toFixed(0)} J → 水升温 ${dd.toFixed(3)} ℃，内能增加 ΔU=cMΔt=${workJ.toFixed(0)} J。`);
      drawChart(); refreshReadout();
      const all = [...records.values()];
      const stir = all.filter((r) => r.mode === 0), elec = all.filter((r) => r.mode === 1);
      const sameWork = stir.some((a) => elec.some((b) => Math.abs(a.W - b.W) < 25 && Math.abs(a.dT - b.dT) < 0.01));
      if (!done && all.length >= 4 && sameWork) {
        done = true;
        ui?.unlock();
        ui?.observePrediction(`记录了 ${all.length} 组：在相同做功 W 下，叶片搅拌与电流加热使水升温 Δt 完全相同（ΔU=W），说明绝热过程中内能变化只由始末状态决定、与做功方式无关。`);
      }
    }

    function guideText() {
      return `当前【${mode === 0 ? '叶片搅拌' : '电流热效应'}】：外界做功 W=${workJ.toFixed(0)} J，水升温 Δt=${dT(workJ).toFixed(3)} ℃。拖动橙色滑钮改做功，切换做功方式，点绿色圆钮记录。目标：记满 4 组，且包含搅拌与电加热在相同 W 下的一对数据。`;
    }

    function reset() {
      records.clear(); done = false; rows?.clear(); ch && drawChart();
      mode = 0; workJ = 500;
      modeSeg?.set(0, false); wSlider?.set(500, false);
      refreshLook(); drawScreen(); refreshReadout();
      ui?.status(guideText()); ui?.relock();
    }

    const pointer = draggable(root, [
      {
        obj: knobBody, plane: 'xy', offset: Z_HANDLE,
        hint: () => `左右拖：改外界做功（当前 ${workJ.toFixed(0)} J）`,
        onDrag(p) { setWork(wForX(p.x)); },
        onEnd() { ui?.status(guideText()); },
      },
    ], {
      tip: ctx.tag('', 'pill'),
      taps: [
        { obj: recBtn, hint: '点一下：记录当前做功方式与水温升高', onTap: () => recordPoint() },
      ],
    });
    const canvas = document.getElementById('c');
    refreshLook(); drawScreen();

    return {
      group, card: false, toggles: [], reset,
      size: { w: 0.66, d: 0.32, h: 0.26 },
      view: { elev: 24, azim: 4, margin: 1.05 },
      pointer: {
        items: () => pointer.items(),
        down(ray, e) { const ok = pointer.down(ray, e); if (ok && ui?.step === 0) ui.go(1); return ok; },
        move: (ray, e) => pointer.move(ray, e),
        up: (ray, e) => pointer.up(ray, e),
      },
      mount(panel) {
        ui = panel;
        modeSeg = seg('做功方式（绝热容器）', ['重物下落搅拌水', '电流热效应加热'], (v, i) => { mode = i; refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText()); }, { value: 0 });
        wSlider = slider('外界对系统做功 W（也可拖 3D 滑钮）', { min: 0, max: W_MAX, step: 10, value: workJ, fmt: (v) => `${v} J`, onInput(v) { setWork(v, false); panel.status(guideText()); } });
        const btnRow = buttons([
          { text: '记录当前方式', onClick: recordPoint },
          { text: '两种方式各测 300 J / 900 J', onClick() {
            modeSeg.set(0, true);
            for (const w of [300, 900]) { setWork(w, true); recordPoint(); }
            modeSeg.set(1, true);
            for (const w of [300, 900]) { setWork(w, true); recordPoint(); }
          } },
          { text: '全部重做', ghost: true, onClick: reset },
        ]);
        panel.controls.append(modeSeg.el, wSlider.el, btnRow.el);
        panel.controls.append(note('焦耳的绝热实验：系统不从外界吸热也不放热，外界对系统做功 W 全部转化为内能增量 ΔU。无论叶片搅拌还是电流加热，只要 W 相同，水温升高 Δt = W/(c·M) 就相同——说明绝热过程中做功与方式无关、只由始末状态决定，由此引入状态量“内能”。迅速压缩引火仪也是绝热过程：外界做功使气体内能增、温度升高到易燃物燃点。'));
        readoutApi = readout([
          { key: 'mode', label: '做功方式' },
          { key: 'w', label: '外界做功 W' },
          { key: 'dt', label: '水升温 Δt' },
          { key: 'du', label: '内能增量 ΔU', span: true },
          { key: 't2', label: '绝热压缩后温度' },
          { key: 'n', label: '已记组数' },
        ]);
        rows = table(['做功方式', '做功 W', '水升温 Δt', '内能增量 ΔU']);
        ch = chart({
          x: { min: 0, max: W_MAX, label: 'W / J', ticks: [0, 200, 400, 600, 800, 1000, 1200] },
          y: { min: 0, max: 1.5, label: 'Δt / ℃', ticks: [0, 0.3, 0.6, 0.9, 1.2, 1.5] },
          series: [], height: 165,
          legend: '绿线是理论 Δt = W/(c·M)，红点（搅拌）与蓝点（电加热）在相同 W 下重合。',
        });
        panel.data.append(readoutApi.el, rows.el, ch.el);
        const srcEl = panel.el.querySelector('.answer .src'); if (srcEl) { srcEl.style.minHeight = '64px'; srcEl.style.paddingRight = '76px'; }
        modeSeg.set(0, false); wSlider.set(500, false);
        drawChart(); drawScreen(); refreshReadout(); panel.status(guideText());
      },
      update(dt) {
        pointer.update(dt);
        if (mode === 0) paddle.rotation.y += (window.__lbTimeScale || 1) * dt * (0.5 + (workJ / W_MAX) * 3);
        if (mode === 1) coil.material.emissiveIntensity = 0.4 + 0.5 * (workJ / W_MAX);
      },
      debug: {
        get state() { return { mode, workJ, dT: dT(workJ), nRec: records.size, done }; },
        qa: qaFlow(pointer, [
          { name: '真鼠标拖动做功滑钮到 300 J', drag: knobBody, to: new THREE.Vector3(xForW(300), 0.025, Z_HANDLE), wait: 1 },
          { name: '点绿色圆钮记录搅拌做功 300 J', tap: recBtn, wait: 1 },
          { name: '记录搅拌 900 J', run() { setWork(900, true); recordPoint(); } },
          { name: '切到电流加热，记录相同做功 300 J、900 J', run() {
            modeSeg.set(1, true);
            for (const w of [300, 900]) { setWork(w, true); recordPoint(); }
            if (!done) throw Error(`未解锁，已记 ${records.size} 组`);
          } },
          { name: '掀开课本结论', run() { ui.go(2); ui.el.querySelector('.flap-front').click(); if (!ui.el.querySelector('.flap.open')) throw Error('结论未打开'); } },
        ]),
      },
      dispose() { pointer.dispose(); scTex.dispose(); },
    };
  },
};
