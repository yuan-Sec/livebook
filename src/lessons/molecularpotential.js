// 选择性必修第三册第 15 页，图 1.4-2 分子间的作用力与分子势能。
// 左侧：可拖分子 B 沿轨道靠近固定分子 A，连接弹簧随引力/斥力变色；
// 右侧：立式大屏实时画 F–r 与 Ep–r 两条曲线，标出 r0（合力为 0、势能最小）与当前位置。
// 学生在斥力区、r0 附近、引力区各记录若干位置，亲手验证“r=r0 时分子势能最小”，并调温度看平均动能 Ēk=(3/2)kT。

import * as THREE from 'three';
import { paint, inked } from '../live/ink.js';
import {
  ljPotential, ljForce, forceKind, meanKineticEnergy, rmsSpeed, curveSamples,
} from './kit/molecularPotential.js';
import { clamp, draggable } from './kit/interact.js';
import { buttons, seg, slider, readout, table, chart, note } from './kit/ui.js';
import { qaFlow } from './kit/chemlesson.js';

const AX = -0.195, AY = 0.032, AZ = -0.012;  // 固定分子 A
const X_MIN = 0.78, X_MAX = 3.6;              // r/r0 范围
const BALL_R = 0.019;
const RAIL_Z = 0.062;
const SCR_X = 0.142, SCR_Y = 0.118, SCR_Z = -0.038;
const R_VIS_MIN = 0.052, R_VIS_MAX = 0.235;   // 分子 A、B 视觉间距
const MO2_KG = 32 * 1.6605390666e-27;

const xForVis = (x) => AX + R_VIS_MIN + ((clamp(x, X_MIN, X_MAX) - X_MIN) / (X_MAX - X_MIN)) * (R_VIS_MAX - R_VIS_MIN);
const visForX = (x) => R_VIS_MIN + ((clamp(x, X_MIN, X_MAX) - X_MIN) / (X_MAX - X_MIN)) * (R_VIS_MAX - R_VIS_MIN);
const xForKnob = (x) => AX + visForX(x);
const xFromKnob = (bx) => X_MIN + ((bx - (AX + R_VIS_MIN)) / (R_VIS_MAX - R_VIS_MIN)) * (X_MAX - X_MIN);

export default {
  id: 'molecularpotential',
  fig: '图1.4-2',
  title: '分子间的作用力与分子势能',
  stampText: '探究',
  predict: {
    q: '规定两分子相距无穷远时分子势能为 0。让分子 B 从远处逐渐靠近固定的分子 A，当距离减小到 r0（分子力为 0）时，分子势能达到什么状态？',
    options: [
      '最大（因为要克服斥力做功）',
      '最小（引力一直做正功直到 r0，越过 r0 后斥力做负功势能才回升）',
      '始终为 0（分子力做功与路径无关）',
    ],
    answer: 1,
  },
  conclusion: {
    page: 19,
    rect: [63, 368, 380, 412],
    quote: '当分子间距离r减小到r0时，分子间的作用力为0，分子势能减到最小。',
    why: '以无穷远为势能零点，r>r0 时分子力表现为引力，靠近时引力做正功、Ep 减小；r=r0 时合力为 0、Ep 最小（−ε）；越过 r0 后表现为斥力，继续靠近斥力做负功、Ep 急剧增大。本模型用约化 Lennard-Jones 势 U/ε = (r0/r)¹² − 2(r0/r)⁶，其导数的负值即约化力，严格满足这一图像。分子热运动的平均动能 Ēk=(3/2)kT 只由温度决定，与分子势能共同组成内能。',
    src: '课本第 15 页 · 第一章 第4节 分子动能和分子势能',
  },

  create(ctx) {
    const group = new THREE.Group();
    const root = new THREE.Group();
    group.add(root);

    const plate = inked(new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.006, 0.31), paint(0x2f3e4f)), { width: 0.6 });
    plate.position.set(0, 0.003, 0); root.add(plate);

    // ---------- 左：分子 A（固定）+ 可拖分子 B + 连接弹簧 ----------
    const matA = new THREE.MeshStandardMaterial({ color: 0xd9534f, roughness: 0.35, emissive: 0x4a0f0c, emissiveIntensity: 0.25 });
    const matB = new THREE.MeshStandardMaterial({ color: 0x3b82c4, roughness: 0.35, emissive: 0x0b2c4a, emissiveIntensity: 0.25 });
    const ballA = inked(new THREE.Mesh(new THREE.SphereGeometry(BALL_R, 28, 22), matA), { width: 0.5 });
    ballA.position.set(AX, AY, AZ); root.add(ballA);
    const ballB = inked(new THREE.Mesh(new THREE.SphereGeometry(BALL_R, 28, 22), matB), { width: 0.5 });
    ballB.position.set(xForVis(3.0), AY, AZ); root.add(ballB);
    // A 的支座与底座
    const pedA = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.008, AY - BALL_R - 0.006, 14), paint(0x64748b));
    pedA.position.set(AX, (AY - BALL_R + 0.006) / 2, AZ); root.add(pedA);
    const pedB = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.008, AY - BALL_R - 0.006, 14), paint(0x64748b));
    pedB.position.set(xForVis(3.0), (AY - BALL_R + 0.006) / 2, AZ); root.add(pedB);
    // 连接弹簧（细圆柱，随 r 伸缩，颜色随引力/斥力变）
    const linkMat = new THREE.MeshStandardMaterial({ color: 0x3a8c68, roughness: 0.4 });
    const link = new THREE.Mesh(new THREE.CylinderGeometry(0.0032, 0.0032, 1, 12), linkMat);
    link.rotation.z = Math.PI / 2; root.add(link);
    // r0 刻度标记（固定位置）
    const r0Mark = inked(new THREE.Mesh(new THREE.BoxGeometry(0.002, 0.014, 0.002), paint(0xd88b22)), { width: 0.4 });
    r0Mark.position.set(xForKnob(1.0), 0.016, RAIL_Z); root.add(r0Mark);

    // 轨道底座与推拉滑钮（滑钮 Mesh 中心在 x = xForKnob(x)，z = RAIL_Z）
    const railBase = inked(new THREE.Mesh(new THREE.BoxGeometry(R_VIS_MAX + 0.03, 0.008, 0.036), paint(0xd9e1e8)), { width: 0.4 });
    railBase.position.set(AX + (R_VIS_MIN + R_VIS_MAX) / 2, 0.010, RAIL_Z); root.add(railBase);
    const railBar = new THREE.Mesh(new THREE.BoxGeometry(R_VIS_MAX - R_VIS_MIN + 0.01, 0.003, 0.008), paint(0x64748b));
    railBar.position.set(AX + (R_VIS_MIN + R_VIS_MAX) / 2, 0.0155, RAIL_Z); root.add(railBar);
    for (const xv of [0.8, 1.0, 1.5, 2, 2.5, 3, 3.5]) {
      const tick = new THREE.Mesh(new THREE.BoxGeometry(0.0018, xv === 1 ? 0.009 : 0.005, 0.002), paint(xv === 1 ? 0xd88b22 : 0x475569));
      tick.position.set(xForKnob(xv), 0.019, RAIL_Z - 0.013); root.add(tick);
    }
    const knobBody = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.022, 24), new THREE.MeshStandardMaterial({ color: 0xff8c38, roughness: 0.35 })), { width: 0.5 });
    knobBody.position.set(xForKnob(3.0), 0.025, RAIL_Z); root.add(knobBody);
    // 记录圆钮
    const recBase = inked(new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.012, 0.034), paint(0x44546a)), { width: 0.4 });
    recBase.position.set(-0.02, 0.012, 0.114); root.add(recBase);
    const recBtn = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.008, 24), new THREE.MeshStandardMaterial({ color: 0x2f9e6e, emissive: 0x145c3c, emissiveIntensity: 0.3 })), { width: 0.4 });
    recBtn.position.set(-0.032, 0.0235, 0.114); root.add(recBtn);

    // ---------- 右：立式大屏（CanvasTexture，画 F–r 与 Ep–r） ----------
    const frame = inked(new THREE.Mesh(new THREE.BoxGeometry(0.252, 0.226, 0.008), paint(0x26323f)), { width: 0.5 });
    frame.position.set(SCR_X, SCR_Y, SCR_Z); root.add(frame);
    for (const dx of [-0.08, 0.08]) {
      const legTop = SCR_Y - 0.113, legH = Math.max(0.006, legTop - 0.006);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.005, legH, 12), paint(0x556475));
      leg.position.set(SCR_X + dx, 0.006 + legH / 2, SCR_Z); root.add(leg);
    }
    const scCanvas = document.createElement('canvas');
    scCanvas.width = 800; scCanvas.height = 720;
    const sg = scCanvas.getContext('2d');
    const scTex = new THREE.CanvasTexture(scCanvas);
    scTex.colorSpace = THREE.SRGBColorSpace;
    const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.214), new THREE.MeshBasicMaterial({ map: scTex }));
    screenMesh.position.set(SCR_X, SCR_Y, SCR_Z + 0.0045); root.add(screenMesh);

    const tagA = ctx.tag('', 'pill').loc(root, AX, AY + 0.04, AZ);

    // ---------- 状态（全部在 return 前） ----------
    let ui = null, xRatio = 3.0, tempK = 300, done = false;
    let xSlider, tempSlider, readoutApi, rows, ch;
    const records = new Map();
    const SAMPLES = curveSamples(0.78, 3.6, 200);

    function drawScreen() {
      sg.clearRect(0, 0, 800, 720);
      sg.fillStyle = '#fcfaf3'; sg.fillRect(0, 0, 800, 720);
      sg.strokeStyle = '#243447'; sg.lineWidth = 4; sg.strokeRect(6, 6, 788, 708);
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 25px sans-serif'; sg.textAlign = 'left';
      sg.fillText('分子间作用力 F 与分子势能 Ep 随 r 的变化', 22, 40);

      const L = 76, R = 30, W = 800 - L - R;
      const X = (x) => L + ((x - X_MIN) / (X_MAX - X_MIN)) * W;
      // 上：F-r，纵轴 [-2, 6]（截断斥力尖峰）
      const T1 = 64, H1 = 250;
      const Y1 = (f) => T1 + H1 - ((clamp(f, -2, 6) + 2) / 8) * H1;
      // 下：Ep-r，纵轴 [-1.1, 0.25]
      const T2 = 368, H2 = 250;
      const Y2 = (u) => T2 + H2 - ((clamp(u, -1.1, 0.25) + 1.1) / 1.35) * H2;

      for (const [T, H, Y, zero] of [[T1, H1, Y1, 0], [T2, H2, Y2, 0]]) {
        sg.strokeStyle = '#e3e6ea'; sg.lineWidth = 1.5;
        sg.beginPath(); sg.moveTo(X(1), T); sg.lineTo(X(1), T + H); sg.stroke();
        sg.strokeStyle = '#94a3b8'; sg.lineWidth = 1.5; sg.setLineDash([6, 5]);
        sg.beginPath(); sg.moveTo(L, Y(zero)); sg.lineTo(L + W, Y(zero)); sg.stroke(); sg.setLineDash([]);
        sg.strokeStyle = '#2b3a4a'; sg.lineWidth = 2.5;
        sg.beginPath(); sg.moveTo(L, T - 6); sg.lineTo(L, T + H); sg.lineTo(L + W + 10, T + H); sg.stroke();
      }
      // 当前 r 竖线
      sg.strokeStyle = '#7b2cbf'; sg.lineWidth = 2.5; sg.setLineDash([5, 5]);
      sg.beginPath(); sg.moveTo(X(xRatio), T1); sg.lineTo(X(xRatio), T2 + H2); sg.stroke(); sg.setLineDash([]);

      // F 曲线（橙：斥力区为正，引力区为负）
      sg.strokeStyle = '#d97706'; sg.lineWidth = 4; sg.beginPath();
      SAMPLES.forEach((p, i) => { const y = Y1(p.f); if (i === 0) sg.moveTo(X(p.x), y); else sg.lineTo(X(p.x), y); });
      sg.stroke();
      // Ep 曲线（蓝绿，r0 处谷底 −ε）
      sg.strokeStyle = '#0f8a6a'; sg.lineWidth = 4; sg.beginPath();
      SAMPLES.forEach((p, i) => { const y = Y2(p.u); if (i === 0) sg.moveTo(X(p.x), y); else sg.lineTo(X(p.x), y); });
      sg.stroke();

      // 当前点标记
      const f = ljForce(xRatio), u = ljPotential(xRatio);
      sg.fillStyle = '#7b2cbf';
      sg.beginPath(); sg.arc(X(xRatio), Y1(f), 7, 0, Math.PI * 2); sg.fill();
      sg.beginPath(); sg.arc(X(xRatio), Y2(u), 7, 0, Math.PI * 2); sg.fill();
      // r0 谷底标记
      sg.fillStyle = '#0f8a6a'; sg.beginPath(); sg.arc(X(1), Y2(-1), 6, 0, Math.PI * 2); sg.fill();

      // 轴标签
      sg.fillStyle = '#2b3a4a'; sg.font = 'bold 18px sans-serif'; sg.textAlign = 'left';
      sg.fillText('F（上：+斥力 / −引力）', 22, T1 + 22);
      sg.fillText('Ep（下：无穷远为 0）', 22, T2 + 22);
      sg.font = '18px sans-serif'; sg.fillStyle = '#b45309';
      sg.fillText('斥力', X(0.8), T1 + 46);
      sg.fillStyle = '#0f766e'; sg.fillText('引力', X(2.2), T1 + 46);
      sg.fillStyle = '#7b2cbf'; sg.font = 'bold 18px sans-serif'; sg.textAlign = 'center';
      sg.fillText('r0（F=0，Ep 最小）', X(1), T2 - 12);
      // 横轴刻度
      sg.fillStyle = '#2b3a4a'; sg.font = '17px sans-serif';
      for (const xv of [1, 1.5, 2, 2.5, 3, 3.5]) sg.fillText(xv.toFixed(1), X(xv), T2 + H2 + 26);
      sg.textAlign = 'right'; sg.fillText('r / r0', L + W, T2 + H2 + 52);

      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 20px sans-serif'; sg.textAlign = 'left';
      sg.fillText(`r = ${xRatio.toFixed(2)} r0`, 24, 692);
      sg.font = '18px sans-serif'; sg.fillStyle = '#4c5a6a';
      sg.fillText(`Ep/ε = ${u.toFixed(3)}`, 210, 692);
      sg.fillText(`T = ${tempK} K → Ēk = ${(meanKineticEnergy(tempK) * 1e21).toFixed(2)}×10⁻²¹ J`, 380, 692);
      scTex.needsUpdate = true;
    }

    function refreshLook() {
      const kind = forceKind(xRatio);
      const bX = xForVis(xRatio);
      ballB.position.x = bX;
      pedB.position.x = bX;
      knobBody.position.x = xForKnob(xRatio);
      const len = Math.max(0.004, bX - AX - BALL_R * 2);
      link.scale.y = len;
      link.position.set((AX + bX) / 2, AY, AZ);
      linkMat.color.setHex(kind === 'repulsive' ? 0xe05a3a : kind === 'attractive' ? 0x3a8c68 : 0xd88b22);
      tagA.text(`r = ${xRatio.toFixed(2)} r0 · ${kind === 'repulsive' ? '斥力' : kind === 'attractive' ? '引力' : '合力为 0'}`);
    }

    function refreshReadout() {
      if (!readoutApi) return;
      const kind = forceKind(xRatio);
      readoutApi.set('r', `${xRatio.toFixed(2)} r0`);
      readoutApi.set('u', `${ljPotential(xRatio).toFixed(3)} ε`);
      readoutApi.set('f', `${ljForce(xRatio).toFixed(2)}（${kind === 'repulsive' ? '斥力' : kind === 'attractive' ? '引力' : '为 0'}）`);
      readoutApi.set('ek', `${(meanKineticEnergy(tempK) * 1e21).toFixed(2)}×10⁻²¹ J`);
      readoutApi.set('v', `${rmsSpeed(tempK, MO2_KG).toFixed(0)} m/s`);
      readoutApi.set('n', `${records.size} 组`);
    }

    function drawChart() {
      if (!ch) return;
      ch.series = [
        { name: '理论 Ep/ε', color: '#0f8a6a', width: 3, points: SAMPLES.filter((_, i) => i % 4 === 0).map((p) => [p.x, p.u]) },
        { name: '实测记录', color: '#7b2cbf', dots: true, line: false, points: [...records.values()].map((r) => [r.x, r.u]) },
      ];
      ch.draw();
    }

    function setX(x, syncSlider = true) {
      xRatio = clamp(x, X_MIN, X_MAX);
      if (syncSlider) xSlider?.set(xRatio, false);
      refreshLook(); drawScreen(); refreshReadout();
    }

    function recordPoint() {
      const u = ljPotential(xRatio), kind = forceKind(xRatio);
      records.set(Math.round(xRatio * 100) / 100, { x: xRatio, u, kind });
      rows.add([`${xRatio.toFixed(2)} r0`, `${u.toFixed(3)} ε`, kind === 'repulsive' ? '斥力' : kind === 'attractive' ? '引力' : '合力为 0', `${(meanKineticEnergy(tempK) * 1e21).toFixed(2)}×10⁻²¹ J`]);
      ui?.status(`已记录 r=${xRatio.toFixed(2)} r0：Ep=${u.toFixed(3)} ε，分子力为${kind === 'repulsive' ? '斥力' : kind === 'attractive' ? '引力' : '零'}${kind === 'zero' || Math.abs(xRatio - 1) < 0.08 ? '（此处正是势能最低点附近）' : ''}。`);
      drawChart(); refreshReadout();
      const all = [...records.values()];
      const hasRep = all.some((r) => r.x < 0.95);
      const hasNear = all.some((r) => Math.abs(r.x - 1) <= 0.06);
      const hasAtt = all.some((r) => r.x > 1.6);
      if (!done && all.length >= 5 && hasRep && hasNear && hasAtt) {
        const nearRec = all.filter((r) => Math.abs(r.x - 1) <= 0.06)[0];
        const minU = Math.min(...all.map((r) => r.u));
        if (nearRec.u <= minU + 0.02) {
          done = true;
          ui?.unlock();
          ui?.observePrediction(`记录了 ${all.length} 组位置，覆盖斥力区、r0 附近与引力区。Ep 在 r≈${nearRec.x.toFixed(2)} r0 处最低（${nearRec.u.toFixed(3)} ε）；r<r0 斥力做负使 Ep 回升，r>r0 引力做正功使 Ep 从 0 降到 −ε。`);
        }
      }
    }

    function guideText() {
      return `当前 r=${xRatio.toFixed(2)} r0（${forceKind(xRatio) === 'repulsive' ? '斥力' : forceKind(xRatio) === 'attractive' ? '引力' : '合力为 0'}），Ep=${ljPotential(xRatio).toFixed(3)} ε。左右拖动轨道上的橙色滑钮（或调滑块）改变分子间距，点绿色记录圆钮记下 Ep 与力的性质。目标：记满 5 组，覆盖 r<0.95 r0、r≈1.0 r0、r>1.6 r0 三段，找出 Ep 最低的位置。`;
    }

    function reset() {
      records.clear(); done = false; rows?.clear(); ch && drawChart();
      xRatio = 3.0; tempK = 300;
      xSlider?.set(3.0, false); tempSlider?.set(300, false);
      refreshLook(); drawScreen(); refreshReadout();
      ui?.status(guideText()); ui?.relock();
    }

    const tip = ctx.tag('', 'pill');
    const pointer = draggable(root, [
      {
        obj: knobBody, plane: 'xy', offset: RAIL_Z,
        hint: () => `左右拖：改分子间距（当前 r=${xRatio.toFixed(2)} r0）`,
        onDrag(p) { setX(xFromKnob(p.x)); },
        onEnd() { ui?.status(guideText()); },
      },
    ], {
      tip,
      taps: [
        { obj: recBtn, hint: '点一下：记录当前间距的 Ep 与分子力性质', onTap: () => recordPoint() },
      ],
    });
    const canvas = document.getElementById('c');
    const hideTip = () => tip.loc(root, 0, -9, 0);
    canvas.addEventListener('pointerleave', hideTip);
    refreshLook(); drawScreen();

    return {
      group, card: false, toggles: [], reset,
      size: { w: 0.66, d: 0.32, h: 0.25 },
      view: { elev: 24, azim: 4, margin: 1.05 },
      pointer: {
        items: () => pointer.items(),
        down(ray, e) { const ok = pointer.down(ray, e); if (ok && ui?.step === 0) ui.go(1); return ok; },
        move: (ray, e) => pointer.move(ray, e),
        up: (ray, e) => pointer.up(ray, e),
      },
      mount(panel) {
        ui = panel;
        xSlider = slider('分子间距 r / r0（也可拖 3D 橙色滑钮）', { min: X_MIN, max: X_MAX, step: 0.01, value: xRatio, fmt: (v) => `${v.toFixed(2)} r0`, onInput(v) { setX(v, false); panel.status(guideText()); } });
        tempSlider = slider('温度 T（改变分子平均动能）', { min: 100, max: 600, step: 10, value: tempK, fmt: (v) => `${v} K`, onInput(v) { tempK = v; drawScreen(); refreshReadout(); } });
        const btnRow = buttons([
          { text: '记录当前位置', onClick: recordPoint },
          { text: '一键测 5 个特征位置', onClick() { for (const xv of [0.85, 1.0, 1.4, 2.2, 3.2]) { setX(xv, true); recordPoint(); } } },
          { text: '全部重做', ghost: true, onClick: reset },
        ]);
        panel.controls.append(xSlider.el, tempSlider.el, btnRow.el);
        panel.controls.append(note('引力/斥力做功决定 Ep 的升降：r>r0 引力做正功 Ep 下降，r=r0 合力为 0 且 Ep 最小（−ε），r<r0 斥力做负功 Ep 回升。温度只改变平均动能 Ēk=(3/2)kT，不改变这条 Ep–r 曲线；动能与势能之和就是内能。'));
        readoutApi = readout([
          { key: 'r', label: '分子间距' },
          { key: 'u', label: '分子势能 Ep' },
          { key: 'f', label: '分子力（约化）', span: true },
          { key: 'ek', label: '平均动能 Ēk' },
          { key: 'v', label: '氧气分子 v_rms' },
          { key: 'n', label: '已记组数' },
        ]);
        rows = table(['分子间距 r', '势能 Ep', '分子力性质', 'Ēk（当前温度）']);
        ch = chart({
          x: { min: 0.75, max: 3.65, label: 'r / r0', ticks: [1, 1.5, 2, 2.5, 3, 3.5] },
          y: { min: -1.15, max: 0.3, label: 'Ep / ε', ticks: [-1, -0.5, 0] },
          series: [], height: 165,
          legend: '绿线是理论 Ep–r 曲线，紫点是你记录下来的位置；最低点就在 r = r0 处。',
        });
        panel.data.append(readoutApi.el, rows.el, ch.el);
        const srcEl = panel.el.querySelector('.answer .src'); if (srcEl) { srcEl.style.minHeight = '64px'; srcEl.style.paddingRight = '76px'; }
        xSlider.set(3.0, false); tempSlider.set(300, false);
        drawChart(); drawScreen(); refreshReadout(); panel.status(guideText());
      },
      update(dt) { pointer.update(dt); },
      debug: {
        get state() { return { xRatio, u: ljPotential(xRatio), f: ljForce(xRatio), tempK, nRec: records.size, done }; },
        qa: qaFlow(pointer, [
          { name: '真鼠标拖动轨道滑钮，把分子间距从 3.0 r0 拉近到 r0 附近', drag: knobBody, to: new THREE.Vector3(xForKnob(1.0), 0.025, RAIL_Z), wait: 1 },
          { name: '确认间距已到 r0 附近、Ep 接近最小', run() { if (Math.abs(xRatio - 1) > 0.15 || ljPotential(xRatio) > -0.9) throw Error(`r0 附近状态不对：x=${xRatio}, u=${ljPotential(xRatio)}`); } },
          { name: '点绿色圆钮记录 r0 处数据', tap: recBtn, wait: 1 },
          { name: '依次记录斥力区与引力区共 5 个特征位置', run() { for (const xv of [0.85, 1.4, 2.2, 3.2]) { xSlider.set(xv, true); recordPoint(); } if (!done) throw Error(`未满足解锁条件，已记 ${records.size} 组`); } },
          { name: '调高温度到 500 K 看平均动能变化', run() { tempSlider.set(500, true); if (tempK !== 500) throw Error('温度未更新'); } },
          { name: '掀开课本结论', run() { ui.go(2); ui.el.querySelector('.flap-front').click(); if (!ui.el.querySelector('.flap.open')) throw Error('结论未打开'); } },
        ]),
      },
      dispose() { canvas.removeEventListener('pointerleave', hideTip); pointer.dispose(); scTex.dispose(); },
    };
  },
};
