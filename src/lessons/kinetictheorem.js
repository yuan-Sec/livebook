// 必修第二册第 84–88 页，图 8.3-1「物体在恒力作用下运动」。
// 左侧：水平面上小车受恒力 F 从 v₁ 运动位移 l 到 v₂，拖位移滑钮、调合力正负；
// 右侧：大屏画 Ek1、Ek2、ΔEk 与合力功 W 的对照柱，验证 W=ΔEk。
// 学生记录牵引加速与阻力减速，验证动能定理对正负功都成立。

import * as THREE from 'three';
import { paint, inked } from '../live/ink.js';
import { kineticEnergy, kineticTheorem, speedAfterWork } from './kit/workEnergy.js';
import { clamp, draggable } from './kit/interact.js';
import { buttons, seg, slider, readout, table, note } from './kit/ui.js';
import { qaFlow } from './kit/chemlesson.js';

const RAIL_X0 = -0.27, RAIL_X1 = -0.03, Z_HANDLE = 0.112;
const SCR_X = 0.145, SCR_Y = 0.122, SCR_Z = -0.04;
const Z0 = -0.02, LMIN = 1, LMAX = 10;
const xOfL = (l) => RAIL_X0 + (clamp(l, LMIN, LMAX) - LMIN) / (LMAX - LMIN) * (RAIL_X1 - RAIL_X0);
const lOfX = (x) => LMIN + clamp((x - RAIL_X0) / (RAIL_X1 - RAIL_X0), 0, 1) * (LMAX - LMIN);

export default {
  id: 'kinetictheorem',
  fig: '图8.3-1',
  title: '物体在恒力作用下运动',
  stampText: '模拟',
  predict: {
    q: '合力对物体做正功时，物体的动能怎样变化？',
    options: ['增大', '减小', '不变'],
    answer: 0,
  },
  conclusion: {
    page: 89,
    rect: [67, 565, 380, 608],
    quote: '这个关系表明，力在一个过程中对物体做的功，等于物体在这个过程中动能的变化。',
    why: '由 W=Fl、F=ma、l=(v₂²−v₁²)/(2a) 得 W=½mv₂²−½mv₁²；定义 Ek=½mv²，即得动能定理 W=Ek2−Ek1。多个力共同作用时 W 为合力的功（各力做功的代数和）。合力做正功动能增加，做负功动能减少；把过程分成许多小段，动能定理对变力与曲线运动同样成立，且不涉及加速度和时间。',
    src: '课本第 85 页 · 第八章 第3节 动能和动能定理',
  },

  create(ctx) {
    const group = new THREE.Group();
    const root = new THREE.Group();
    group.add(root);
    const plate = inked(new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.006, 0.31), paint(0x2f3e4f)), { width: 0.6 });
    plate.position.set(0, 0.003, 0); root.add(plate);

    const ground = inked(new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.006, 0.064), paint(0xd9e1e8)), { width: 0.4 });
    ground.position.set(-0.15, 0.009, Z0); root.add(ground);
    const cart = inked(new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.020, 0.028), paint(0x3b82c4)), { width: 0.4 });
    cart.position.set(-0.255, 0.022, Z0); root.add(cart);
    const fArrow = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.004, 0.004), paint(0xc0392b));
    const v1Arrow = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.003, 0.003), paint(0x2f9e6e));
    const v2Arrow = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.003, 0.003), paint(0xe0912b));
    root.add(fArrow, v1Arrow, v2Arrow);
    const startMark = new THREE.Mesh(new THREE.BoxGeometry(0.002, 0.016, 0.040), paint(0x64748b));
    startMark.position.set(-0.255, 0.018, Z0); root.add(startMark);
    const endMark = new THREE.Mesh(new THREE.BoxGeometry(0.002, 0.016, 0.040), paint(0x64748b));
    endMark.position.set(-0.135, 0.018, Z0); root.add(endMark);
    const tagV = ctx.tag('', 'pill').loc(root, -0.15, 0.19, Z0);

    const railBase = inked(new THREE.Mesh(new THREE.BoxGeometry(RAIL_X1 - RAIL_X0 + 0.03, 0.008, 0.036), paint(0xd9e1e8)), { width: 0.4 });
    railBase.position.set((RAIL_X0 + RAIL_X1) / 2, 0.010, Z_HANDLE); root.add(railBase);
    const railBar = new THREE.Mesh(new THREE.BoxGeometry(RAIL_X1 - RAIL_X0 + 0.01, 0.003, 0.008), paint(0x64748b));
    railBar.position.set((RAIL_X0 + RAIL_X1) / 2, 0.0155, Z_HANDLE); root.add(railBar);
    const knobBody = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.022, 24), new THREE.MeshStandardMaterial({ color: 0xff8c38, roughness: 0.35 })), { width: 0.5 });
    knobBody.position.set(xOfL(5), 0.025, Z_HANDLE); root.add(knobBody);
    const recBase = inked(new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.012, 0.034), paint(0x44546a)), { width: 0.4 });
    recBase.position.set(0.09, 0.012, 0.114); root.add(recBase);
    const recBtn = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.008, 24), new THREE.MeshStandardMaterial({ color: 0x2f9e6e, emissive: 0x145c3c, emissiveIntensity: 0.3 })), { width: 0.4 });
    recBtn.position.set(0.078, 0.0235, 0.114); root.add(recBtn);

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

    let ui = null, m = 2, v1 = 2, F = 40, l = 5, done = false;
    let mSlider, v1Slider, fSeg, fSlider, lSlider, readoutApi, rows;
    const records = new Map();
    const W = () => F * l;
    const v2 = () => speedAfterWork(m, v1, W());
    const Ek1 = () => kineticEnergy(m, v1);
    const Ek2 = () => kineticEnergy(m, v2());
    const dEk = () => kineticTheorem(m, v1, v2()).dEk;

    function drawScreen() {
      sg.clearRect(0, 0, 800, 720);
      sg.fillStyle = '#fcfaf3'; sg.fillRect(0, 0, 800, 720);
      sg.strokeStyle = '#243447'; sg.lineWidth = 4; sg.strokeRect(6, 6, 788, 708);
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 25px sans-serif'; sg.textAlign = 'left';
      sg.fillText('W = Ek₂ − Ek₁（动能定理）', 22, 40);
      sg.font = 'bold 19px sans-serif';
      sg.fillText(`m=${m} kg，v₁=${v1.toFixed(1)} m/s，F=${F} N，l=${l.toFixed(1)} m`, 24, 78);
      sg.fillText(`v₂=${v2().toFixed(2)} m/s；W=${W().toFixed(1)} J，ΔEk=${dEk().toFixed(1)} J`, 24, 110);
      // 能量柱
      const vmax = Math.max(10, W(), Ek1(), Ek2(), Math.abs(dEk())) * 1.15;
      const bar = (x, val, label, col) => {
        const y0 = 340, h = (val / vmax) * 180;
        sg.fillStyle = col; sg.fillRect(x, y0 - Math.max(0, h), 110, Math.abs(h));
        sg.fillStyle = '#1e2c3c'; sg.font = '16px sans-serif'; sg.fillText(`${label} ${val.toFixed(1)} J`, x, y0 + 26);
      };
      sg.strokeStyle = '#2b3a4a'; sg.lineWidth = 2.5; sg.beginPath(); sg.moveTo(50, 340); sg.lineTo(750, 340); sg.stroke();
      bar(80, Ek1(), '初动能 Ek₁', '#3b82c4');
      bar(260, dEk(), 'ΔEk', '#2f9e6e');
      bar(440, W(), '合力功 W', '#e0912b');
      bar(620, Ek2(), '末动能 Ek₂', '#d9534f');
      sg.font = 'bold 19px sans-serif'; sg.fillText('合力做正功 → 动能增加；合力做负功 → 动能减少', 24, 410);
      sg.fillText('我的记录', 24, 462);
      [...records.values()].slice(-7).forEach((rec, i) => {
        sg.font = '17px sans-serif';
        sg.fillText(`F=${rec.F}N l=${rec.l.toFixed(1)}m → W=${rec.W.toFixed(1)} J，ΔEk=${rec.dEk.toFixed(1)} J`, 24, 494 + i * 26);
      });
      sg.fillStyle = '#1e2c3c'; sg.font = '17px sans-serif'; sg.fillText(`已记录 ${records.size} 组`, 24, 690);
      scTex.needsUpdate = true;
    }

    function refreshLook() {
      const xStart = -0.255, xEnd = xStart + (l / LMAX) * 0.24;
      cart.position.x = xEnd;
      endMark.position.x = xEnd;
      const len = 0.022 + Math.min(0.05, Math.abs(F) / 200 * 0.05);
      fArrow.scale.x = Math.max(0.01, len / 0.06);
      fArrow.position.set(xEnd + (F >= 0 ? len / 2 : -len / 2), 0.034, Z0);
      fArrow.rotation.z = F >= 0 ? 0 : Math.PI;
      v1Arrow.scale.x = Math.max(0.01, v1 / 10);
      v1Arrow.position.set(xStart - 0.024, 0.016, Z0 - 0.024);
      v2Arrow.scale.x = Math.max(0.01, v2() / 10);
      v2Arrow.position.set(xEnd - 0.024, 0.016, Z0 - 0.024);
      knobBody.position.x = xOfL(l);
      tagV.text(`W = ${W().toFixed(1)} J · ΔEk = ${dEk().toFixed(1)} J`);
    }

    function refreshReadout() {
      if (!readoutApi) return;
      readoutApi.set('W', `${W().toFixed(1)} J`);
      readoutApi.set('Ek1', `${Ek1().toFixed(1)} J`);
      readoutApi.set('Ek2', `${Ek2().toFixed(1)} J`);
      readoutApi.set('dEk', `${dEk().toFixed(1)} J`);
      readoutApi.set('v2', `${v2().toFixed(2)} m/s`);
    }

    function guideText() {
      return `当前 m=${m} kg，v₁=${v1.toFixed(1)} m/s，合力 F=${F} N，位移 l=${l.toFixed(1)} m。拖 3D 位移滑钮、切换牵引/制动并记录，核对 W=ΔEk。`;
    }

    function setL(val, sync = true) {
      l = clamp(val, LMIN, LMAX);
      if (sync) lSlider?.set(l, false);
      refreshLook(); drawScreen(); refreshReadout();
    }

    function record() {
      records.set(`${F}:${l.toFixed(1)}:${m}:${v1}`, { F, l, W: W(), dEk: dEk() });
      rows.add([`${m} kg`, `${v1.toFixed(1)} m/s`, `${F} N`, `${l.toFixed(1)} m`, `${W().toFixed(1)} J`, `${dEk().toFixed(1)} J`]);
      ui?.status(`已记录：W=${W().toFixed(1)} J，ΔEk=${dEk().toFixed(1)} J，两者相等。`);
      drawScreen(); refreshReadout();
      const signs = new Set([...records.values()].map((x) => (x.W > 0 ? 1 : x.W < 0 ? -1 : 0)));
      if (!done && records.size >= 3 && signs.size >= 2) {
        done = true; ui?.unlock();
        ui?.observePrediction('动能定理 W=½mv₂²−½mv₁²：合力做的功等于物体动能的变化，对恒力/变力、直线/曲线运动都成立，且不涉及加速度与时间。');
      }
    }

    function reset() {
      records.clear(); done = false; rows?.clear(); m = 2; v1 = 2; F = 40; l = 5;
      mSlider?.set(2, false); v1Slider?.set(2, false); fSeg?.set(0, false); fSlider?.set(40, false); lSlider?.set(5, false);
      refreshLook(); drawScreen(); refreshReadout(); ui?.status(guideText()); ui?.relock();
    }

    const pointer = draggable(root, [
      {
        obj: knobBody, plane: 'xy', offset: Z_HANDLE,
        hint: () => `左右拖：改位移 l（当前 ${l.toFixed(1)} m）`,
        onDrag(p) { setL(lOfX(p.x)); },
        onEnd() { ui?.status(guideText()); },
      },
    ], {
      tip: ctx.tag('', 'pill'),
      taps: [{ obj: recBtn, hint: '点一下：记录合力功与动能变化', onTap: () => record() }],
    });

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
        mSlider = slider('小车质量 m', { min: 1, max: 10, step: 0.5, value: m, fmt: (x) => `${x.toFixed(1)} kg`, onInput(val) { m = val; refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText()); } });
        v1Slider = slider('初速度 v₁', { min: 0, max: 10, step: 0.5, value: v1, fmt: (x) => `${x.toFixed(1)} m/s`, onInput(val) { v1 = val; refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText()); } });
        fSeg = seg('合力方向', ['+40 N 牵引', '−40 N 制动'], (val, i) => { F = [40, -40][i]; fSlider.set(F, false); refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText()); }, { value: 0 });
        fSlider = slider('水平合力 F（负值为阻力）', { min: -100, max: 100, step: 20, value: F, fmt: (x) => `${x} N`, onInput(val) { F = val; refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText()); } });
        lSlider = slider('位移 l（也可拖 3D 滑钮）', { min: LMIN, max: LMAX, step: 0.5, value: l, fmt: (x) => `${x.toFixed(1)} m`, onInput(val) { setL(val, false); panel.status(guideText()); } });
        panel.controls.append(mSlider.el, v1Slider.el, fSeg.el, fSlider.el, lSlider.el);
        panel.controls.append(buttons([
          { text: '记录合力功与动能变化', onClick: record },
          { text: '一键验证正功与负功', onClick() {
            F = 40; fSeg.set(0, false); fSlider.set(40, false); record();
            F = -40; fSeg.set(1, false); fSlider.set(-40, false); record();
            setL(8); record();
          } },
          { text: '全部重做', ghost: true, onClick: reset },
        ]).el);
        panel.controls.append(note('在光滑水平面上，恒力 F 使质量 m 的车移动 l：W=Fl=ma·(v₂²−v₁²)/(2a)=½mv₂²−½mv₁²。定义动能 Ek=½mv²，得动能定理 W=Ek₂−Ek₁；W 是各力做功的代数和（合力的功）。合力做正功动能增大，做负功动能减小；把过程分成许多小段，对变力与曲线运动同样成立。'));
        readoutApi = readout([
          { key: 'W', label: '合力做功 W' },
          { key: 'dEk', label: '动能变化 ΔEk' },
          { key: 'Ek1', label: '初动能 Ek₁' },
          { key: 'Ek2', label: '末动能 Ek₂' },
          { key: 'v2', label: '末速度 v₂', span: true },
        ]);
        rows = table(['质量', '初速度', '合力', '位移', 'W', 'ΔEk']);
        panel.data.append(readoutApi.el, rows.el);
        const srcEl = panel.el.querySelector('.answer .src'); if (srcEl) { srcEl.style.minHeight = '64px'; srcEl.style.paddingRight = '76px'; }
        mSlider.set(2, false); v1Slider.set(2, false); fSeg.set(0, false); fSlider.set(40, false); lSlider.set(5, false);
        refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText());
      },
      update(dt) { pointer.update(dt); },
      debug: {
        get state() { return { m, v1, F, l, nRec: records.size, done }; },
        qa: qaFlow(pointer, [
          { name: '真鼠标拖位移滑钮到 8 m', drag: knobBody, to: new THREE.Vector3(xOfL(8), 0.025, Z_HANDLE), wait: 1 },
          { name: '点绿钮记录牵引做功', tap: recBtn, wait: 1 },
          { name: '切换制动并记录负功', run() {
            F = -40; fSeg.set(1, true); record();
            F = 40; fSeg.set(0, true); setL(6); record();
            if (!done) throw Error(`未解锁，记录 ${records.size}`);
          } },
          { name: '掀开课本结论', run() { ui.go(2); ui.el.querySelector('.flap-front').click(); if (!ui.el.querySelector('.flap.open')) throw Error('结论未打开'); } },
        ]),
      },
      dispose() { pointer.dispose(); scTex.dispose(); },
    };
  },
};
