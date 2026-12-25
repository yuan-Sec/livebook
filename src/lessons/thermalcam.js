// 选择性必修第二册第 85 页，图 4.4-4「热像仪」。
// 左侧：热物体与冷物体都向外辐射红外线，热像仪对准它们；可调热物体温度；
// 右侧：大屏显示热像伪彩图、红外辐射强度与电磁波谱中的位置。
import * as THREE from 'three';
import { paint, inked } from '../live/ink.js';
import { irRadiance, wienPeak, spectrumBand } from './kit/em2.js';
import { clamp, draggable } from './kit/interact.js';
import { buttons, slider, readout, table, note } from './kit/ui.js';
import { qaFlow } from './kit/chemlesson.js';
import { createLabShell, screenBg, Z_HANDLE } from './kit/labShell.js';

const TMIN = 300, TMAX = 600, TSTEP = 20, TCOLD = 300;

export default {
  id: 'thermalcam',
  fig: '图4.4-4',
  title: '热像仪',
  stampText: '模拟',
  predict: {
    q: '冷物体（如室温下的桌子）会发射红外线吗？',
    options: ['不会', '会，但比热物体弱', '只有太阳下的物体才会'],
    answer: 1,
  },
  conclusion: {
    page: 88,
    rect: [220, 720, 530, 759],
    quote: '所有物体都发射红外线。热物体的红外辐射比冷物体的红外辐射强。',
    why: '所有物体都在不停地辐射红外线，温度越高辐射越强。红外探测器能在较冷背景上探测出较热物体，这就是红外夜视仪、热像仪和红外体温计的基础。红外线在电磁波谱中位于无线电波与可见光之间（波长约 760 nm～0.1 mm）；紫外线、X 射线、γ 射线波长更短、能量更高。',
    src: '课本第 84 页 · 第四章 第4节 电磁波谱',
  },

  create(ctx) {
    const sh = createLabShell(ctx, { vMin: TMIN, vMax: TMAX, vInit: 400, tagX: -0.15, tagY: 0.19, tagZ: -0.02 });
    const { root, knobBody, recBtn, sg, tagV } = sh;

    // 热物体
    const hotMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.5, emissive: 0xff4d1a, emissiveIntensity: 0.2 });
    const hot = inked(new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.05, 0.055), hotMat), { width: 0.45 });
    hot.position.set(-0.20, 0.031, -0.02); root.add(hot);
    // 冷物体（室温）
    const coldMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.6, emissive: 0x1e3a8a, emissiveIntensity: 0.05 });
    const cold = inked(new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.04, 0.045), coldMat), { width: 0.45 });
    cold.position.set(-0.125, 0.026, -0.02); root.add(cold);
    // 热像仪
    const cam = inked(new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.06, 0.065), paint(0x334155)), { width: 0.45 });
    cam.position.set(-0.01, 0.05, -0.02); root.add(cam);
    const lens = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.020, 0.022, 20), paint(0x0f172a)), { width: 0.35 });
    lens.rotation.z = Math.PI / 2; lens.position.set(-0.055, 0.05, -0.02); root.add(lens);
    const stand = inked(new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.022, 0.03), paint(0x475569)), { width: 0.35 });
    stand.position.set(-0.01, 0.011, -0.02); root.add(stand);
    // 红外射线
    const rayMat = new THREE.MeshBasicMaterial({ color: 0xff6b4a, transparent: true, opacity: 0.4 });
    for (const z of [-0.04, -0.02, 0.0]) {
      const ray = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.0022, 0.0022), rayMat);
      ray.position.set(-0.105, 0.055, z); root.add(ray);
    }
    const tagH = ctx.tag('热物体', 'pill').loc(root, -0.20, 0.085, -0.02);
    const tagC = ctx.tag('冷物体', 'pill').loc(root, -0.125, 0.075, -0.02);
    const tagCam = ctx.tag('热像仪', 'pill').loc(root, -0.01, 0.11, -0.02);

    let ui = null, T = 400, done = false, tt = 0, lastDraw = -1;
    let tSlider, readoutApi, rows;
    const records = new Map();
    const relHot = () => irRadiance(T);
    const relCold = () => irRadiance(TCOLD);

    // 伪彩：冷→蓝紫，热→橙黄白
    function heatColor(rel) {
      const u = clamp((Math.log(rel) / Math.log(16)), 0, 1); // 300K→0, 600K→1
      const stops = [
        [0.0, [30, 41, 90]], [0.35, [126, 34, 150]], [0.6, [220, 38, 38]], [0.82, [245, 158, 11]], [1.0, [254, 243, 199]],
      ];
      for (let i = 0; i < stops.length - 1; i++) {
        const [a, ca] = stops[i], [b, cb] = stops[i + 1];
        if (u <= b) {
          const k = (u - a) / (b - a);
          return `rgb(${Math.round(ca[0] + (cb[0] - ca[0]) * k)},${Math.round(ca[1] + (cb[1] - ca[1]) * k)},${Math.round(ca[2] + (cb[2] - ca[2]) * k)})`;
        }
      }
      return 'rgb(254,243,199)';
    }

    function refreshLook() {
      knobBody.position.x = sh.xOfVal(T);
      hotMat.emissiveIntensity = 0.25 + 1.5 * (T - TMIN) / (TMAX - TMIN);
      tagV.text(`T=${T.toFixed(0)} K · 相对辐射强度 ${relHot().toFixed(2)}（300 K 为 1）`);
    }

    function drawScreen() {
      screenBg(sg, '热像仪：所有物体都发射红外线');
      sg.textAlign = 'left';
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 19px sans-serif';
      sg.fillText(`热物体温度 T = ${T.toFixed(0)} K（约 ${(T - 273).toFixed(0)} ℃），冷物体 ${TCOLD} K`, 24, 82);
      sg.fillStyle = '#475569'; sg.font = '16px sans-serif';
      sg.fillText('温度越高，红外辐射越强（相对 300 K 时约按 T⁴ 增大）；所有物体都在辐射红外线。', 24, 112);

      // 热像伪彩图
      sg.fillStyle = '#0f172a'; sg.fillRect(40, 150, 350, 250);
      sg.strokeStyle = '#334155'; sg.lineWidth = 3; sg.strokeRect(40, 150, 350, 250);
      // 热物体
      sg.fillStyle = heatColor(relHot());
      sg.fillRect(90, 200, 120, 120);
      sg.fillStyle = '#ffffff'; sg.font = 'bold 16px sans-serif';
      sg.fillText(`${T.toFixed(0)} K`, 106, 268);
      // 冷物体
      sg.fillStyle = heatColor(relCold());
      sg.fillRect(250, 225, 90, 90);
      sg.fillStyle = '#ffffff'; sg.fillText(`${TCOLD} K`, 262, 276);
      sg.fillStyle = '#cbd5e1'; sg.font = '15px sans-serif';
      sg.fillText('热像仪画面（伪彩：暗紫冷 → 橙黄热）', 52, 384);

      // 强度柱
      const BX = 440, BY = 380, BH = 190;
      const bar = (x, rel, label, col) => {
        const hh = Math.max(3, Math.min(BH, (rel / 16) * BH));
        sg.fillStyle = col; sg.fillRect(x, BY - hh, 74, hh);
        sg.fillStyle = '#243447'; sg.font = 'bold 15px sans-serif';
        sg.fillText(label, x, BY + 22);
        sg.fillText(rel.toFixed(2), x + 6, BY - hh - 8);
      };
      bar(BX, relHot(), '热物体', '#f97316');
      bar(BX + 110, relCold(), '冷物体', '#6366f1');
      sg.fillStyle = '#64748b'; sg.font = '14px sans-serif';
      sg.fillText('相对红外辐射强度', BX, BY + 48);

      // 电磁波谱条
      const SX = 40, SY = 468, SW = 700, SH = 34;
      const bands = [
        ['无线电波', 0.0, 0.34, '#94a3b8'], ['红外线', 0.34, 0.55, '#f97316'], ['可见光', 0.55, 0.62, '#22c55e'],
        ['紫外线', 0.62, 0.76, '#8b5cf6'], ['X射线', 0.76, 0.89, '#0ea5e9'], ['γ射线', 0.89, 1.0, '#334155'],
      ];
      for (const [name, a, b, col] of bands) {
        sg.fillStyle = col; sg.fillRect(SX + a * SW, SY, (b - a) * SW, SH);
        sg.fillStyle = '#ffffff'; sg.font = 'bold 13px sans-serif'; sg.textAlign = 'center';
        sg.fillText(name, SX + ((a + b) / 2) * SW, SY + 22);
      }
      sg.textAlign = 'left';
      // 红外指针
      const px = SX + 0.445 * SW;
      sg.fillStyle = '#b45309'; sg.beginPath(); sg.moveTo(px, SY - 14); sg.lineTo(px - 7, SY - 2); sg.lineTo(px + 7, SY - 2); sg.closePath(); sg.fill();
      sg.font = '14px sans-serif'; sg.fillStyle = '#475569';
      sg.fillText('波长从长到短 →（能量从低到高）', SX, SY + SH + 22);
      sg.fillText(`当前热物体辐射峰值约 λ = ${(wienPeak(T) * 1e6).toFixed(1)} μm，属于${spectrumBand(wienPeak(T))}`, SX + 300, SY + SH + 22);

      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 20px sans-serif'; sg.fillText('我的记录', 24, 560);
      sg.font = '16px sans-serif';
      [...records.values()].slice(-3).forEach((rec, i) => {
        sg.fillStyle = '#243447';
        sg.fillText(`T=${rec.T} K：相对强度 ${rec.rel.toFixed(2)}（冷物体 1.00）`, 24, 592 + i * 26);
      });
      sg.fillStyle = '#1e2c3c'; sg.fillText(`已记录 ${records.size} 组`, 24, 706);
      sh.flush();
    }

    function refreshReadout() {
      if (!readoutApi) return;
      readoutApi.set('t', `${T.toFixed(0)} K`);
      readoutApi.set('rel', relHot().toFixed(2));
      readoutApi.set('lam', `${(wienPeak(T) * 1e6).toFixed(1)} μm`);
      readoutApi.set('n', `${records.size} 组`);
    }

    function guideText() {
      return `热物体 T=${T.toFixed(0)} K 时相对红外辐射强度为 ${relHot().toFixed(2)}，冷物体（300 K）为 1.00。温度越高辐射越强；所有物体都发射红外线。拖滑钮改温度并记录。`;
    }

    function setT(val, sync = true) {
      T = clamp(Math.round(val / TSTEP) * TSTEP, TMIN, TMAX);
      if (sync) tSlider?.set(T, false);
      refreshLook(); drawScreen(); refreshReadout();
    }

    function record() {
      records.set(T, { T, rel: relHot() });
      rows.add([`${T} K`, `${(T - 273).toFixed(0)} ℃`, relHot().toFixed(2)]);
      ui?.status(`已记录 T=${T} K：相对红外辐射强度 ${relHot().toFixed(2)}（冷物体为 1.00）。`);
      drawScreen(); refreshReadout();
      const ts = [...records.keys()];
      if (!done && records.size >= 3 && Math.max(...ts) >= 570 && Math.min(...ts) <= 340) {
        done = true; ui?.unlock();
        ui?.observePrediction('所有物体都发射红外线，温度越高红外辐射越强；热像仪、红外夜视仪和红外体温计都利用这个特点。');
      }
    }

    function reset() {
      records.clear(); done = false; rows?.clear(); T = 400;
      tSlider?.set(400, false);
      refreshLook(); drawScreen(); refreshReadout(); ui?.status(guideText()); ui?.relock();
    }

    const pointer = draggable(root, [
      {
        obj: knobBody, plane: 'xy', offset: Z_HANDLE,
        hint: () => `左右拖：改热物体温度 T（当前 ${T.toFixed(0)} K）`,
        onDrag(p) { setT(sh.valOfX(p.x)); },
        onEnd() { ui?.status(guideText()); },
      },
    ], {
      tip: ctx.tag('', 'pill'),
      taps: [{ obj: recBtn, hint: '点一下：记录辐射强度', onTap: () => record() }],
    });

    refreshLook(); drawScreen();

    return {
      group: sh.group, card: false, toggles: [], reset,
      size: { w: 0.68, d: 0.32, h: 0.26 },
      view: { elev: 24, azim: 3, margin: 1.05 },
      pointer: {
        items: () => pointer.items(),
        down(ray, e) { const ok = pointer.down(ray, e); if (ok && ui?.step === 0) ui.go(1); return ok; },
        move: (ray, e) => pointer.move(ray, e),
        up: (ray, e) => pointer.up(ray, e),
      },
      mount(panel) {
        ui = panel;
        tSlider = slider('热物体温度 T（也可拖 3D 滑钮）', { min: TMIN, max: TMAX, step: TSTEP, value: T, fmt: (x) => `${x.toFixed(0)} K`, onInput(val) { setT(val, false); panel.status(guideText()); } });
        panel.controls.append(tSlider.el);
        panel.controls.append(buttons([
          { text: '记录辐射强度', onClick: record },
          { text: '一键测三组', onClick() { setT(300, true); record(); setT(450, true); record(); setT(600, true); record(); } },
          { text: '全部重做', ghost: true, onClick: reset },
        ]).el);
        panel.controls.append(note('所有物体都发射红外线，温度越高辐射越强。红外探测器能在较冷背景上探测出较热物体，这是红外夜视仪、热像仪和红外体温计的基础。红外线位于无线电波与可见光之间；紫外线、X 射线、γ 射线波长更短、能量更高。'));
        readoutApi = readout([
          { key: 't', label: '热物体温度 T' },
          { key: 'rel', label: '相对辐射强度' },
          { key: 'lam', label: '辐射峰值波长' },
          { key: 'n', label: '记录组数' },
        ]);
        rows = table(['T', '温度', '相对强度']);
        panel.data.append(readoutApi.el, rows.el);
        const srcEl = panel.el.querySelector('.answer .src'); if (srcEl) { srcEl.style.minHeight = '64px'; srcEl.style.paddingRight = '76px'; }
        tSlider.set(400, false);
        refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText());
      },
      update(dt) {
        pointer.update(dt);
        tt += dt;
        refreshLook();
        const k = Math.floor(tt * 20);
        if (k !== lastDraw) { lastDraw = k; drawScreen(); refreshReadout(); }
      },
      debug: {
        get state() { return { T, nRec: records.size, done }; },
        qa: qaFlow(pointer, [
          { name: '真鼠标拖滑钮到 T=580 K', drag: knobBody, to: new THREE.Vector3(sh.xOfVal(580), 0.025, Z_HANDLE), wait: 0.8 },
          { name: '点绿钮记录', tap: recBtn, wait: 0.8 },
          { name: '补测 300 K 与 450 K', run() {
            setT(300, true); record(); setT(450, true); record();
            if (!done) throw Error(`未解锁，记录 ${records.size}`);
          } },
          { name: '掀开课本结论', run() { ui.go(2); ui.el.querySelector('.flap-front').click(); if (!ui.el.querySelector('.flap.open')) throw Error('结论未打开'); } },
        ]),
      },
      dispose() { pointer.dispose(); sh.dispose(); },
    };
  },
};
