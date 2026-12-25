// 必修第三册第 35–37 页，图 10.3-1「讨论匀强电场的电势差与电场强度的关系」。
// 左侧：平行金属板间电压 U 与板间距 d 可调，等势面间距随 E=U/d 变化；
// 右侧：大屏验证 U=Ed、E=U/d 与 1 V/m=1 N/C，并解释等势线疏密。
import * as THREE from 'three';
import { paint, inked } from '../live/ink.js';
import { uniformField } from './kit/electrostatics.js';
import { clamp, draggable } from './kit/interact.js';
import { buttons, slider, readout, table, note } from './kit/ui.js';
import { qaFlow } from './kit/chemlesson.js';
import { createLabShell, screenBg, Z_HANDLE } from './kit/labShell.js';

const DMIN = 1, DMAX = 5; // 单位 cm
const X0 = -0.245, Z0 = -0.02;

export default {
  id: 'uanded',
  fig: '图10.3-1',
  title: '讨论匀强电场的电势差与电场强度的关系',
  stampText: '模拟',
  predict: {
    q: '两相邻等势线电势差相同，电场强度越大的地方等势线间距怎样？',
    options: ['越密（间距越小）', '越疏（间距越大）', '不变'],
    answer: 0,
  },
  conclusion: {
    page: 39,
    rect: [67, 575, 380, 618],
    quote: '匀强电场中两点间的电势差等于电场强度与这两点沿电场方向的距离的乘积。',
    why: '对电荷 q 从 A 到 B 沿场方向位移 d：W=qUAB 且 W=qEd，故 UAB=Ed，即 E=UAB/d（d 为沿电场方向的距离）。电场强度在数值上等于沿电场方向单位距离降低的电势；1 V/m=1 N/C。相邻等势线 Δφ 相同时，E 越大则 Δd=Δφ/E 越小，等势线越密。',
    src: '课本第 35 页 · 第十章 第3节 电势差与电场强度的关系',
  },

  create(ctx) {
    const sh = createLabShell(ctx, { vMin: DMIN, vMax: DMAX, vInit: 3 });
    const { root, knobBody, recBtn, sg, tagV } = sh;
    const board = inked(new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.006, 0.12), paint(0xd9e1e8)), { width: 0.4 });
    board.position.set(-0.15, 0.009, Z0); root.add(board);
    const plateL = inked(new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.050, 0.090), paint(0xc0392b)), { width: 0.4 });
    const plateR = inked(new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.050, 0.090), paint(0x3b82c4)), { width: 0.4 });
    plateL.position.set(X0, 0.035, Z0); plateR.position.set(X0 + 0.16, 0.035, Z0); root.add(plateL, plateR);
    const fieldArrow = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.003, 0.003), paint(0x2f9e6e));
    fieldArrow.position.set(X0 + 0.08, 0.065, Z0); root.add(fieldArrow);
    const eqPlanes = [];
    for (let i = 0; i < 6; i++) {
      const eq = new THREE.Mesh(new THREE.BoxGeometry(0.0016, 0.036, 0.080), paint(0xe0912b));
      root.add(eq); eqPlanes.push(eq);
    }

    let ui = null, U = 200, d = 3, done = false;
    let uSlider, dSlider, readoutApi, rows;
    const records = new Map();
    const E = () => uniformField(U, d * 0.01);
    const dPhi = 20; // 每条等势线间电势差 20 V

    function drawScreen() {
      screenBg(sg, 'U = E·d，E = U/d（1 V/m = 1 N/C）');
      sg.font = 'bold 19px sans-serif';
      sg.fillText(`U=${U} V，d=${d.toFixed(1)} cm → E=${E().toFixed(1)} V/m`, 24, 78);
      sg.fillText(`相邻等势线 Δφ=${dPhi} V → 间距 Δd = Δφ/E = ${(dPhi / E() * 100).toFixed(2)} cm`, 24, 110);
      const L = 78, T = 160, W = 680, H = 190;
      const eMax = uniformField(400, DMIN * 0.01);
      const X = (dd) => L + ((dd - DMIN) / (DMAX - DMIN)) * W;
      const Y = (ee) => T + H - (ee / eMax) * H;
      sg.strokeStyle = '#2b3a4a'; sg.lineWidth = 2.5;
      sg.beginPath(); sg.moveTo(L, T - 4); sg.lineTo(L, T + H); sg.lineTo(L + W + 8, T + H); sg.stroke();
      sg.strokeStyle = '#d9534f'; sg.lineWidth = 4; sg.beginPath();
      for (let i = 0; i <= 60; i++) {
        const dd = DMIN + ((DMAX - DMIN) * i) / 60;
        const ee = uniformField(U, dd * 0.01);
        if (i === 0) sg.moveTo(X(dd), Y(ee)); else sg.lineTo(X(dd), Y(ee));
      }
      sg.stroke();
      sg.fillStyle = '#e0912b'; sg.beginPath(); sg.arc(X(d), Y(E()), 9, 0, Math.PI * 2); sg.fill();
      sg.fillStyle = '#1e2c3c'; sg.font = '16px sans-serif';
      for (let dd = DMIN; dd <= DMAX; dd++) sg.fillText(`${dd} cm`, X(dd) - 18, T + H + 22);
      sg.font = 'bold 19px sans-serif'; sg.fillText('我的记录（验证 U=Ed 与等势线疏密）', 24, 410);
      [...records.values()].slice(-7).forEach((rec, i) => {
        sg.font = '17px sans-serif';
        sg.fillText(`U=${rec.U} V d=${rec.d.toFixed(1)} cm → E=${rec.E.toFixed(1)} V/m，U=Ed=${rec.U.toFixed(0)} V`, 24, 442 + i * 28);
      });
      sg.fillStyle = '#1e2c3c'; sg.font = '17px sans-serif'; sg.fillText(`已记录 ${records.size} 组`, 24, 690);
      sh.flush();
    }

    function refreshLook() {
      const span = 0.04 + ((d - DMIN) / (DMAX - DMIN)) * 0.15;
      plateR.position.x = X0 + span;
      fieldArrow.scale.x = span / 0.14;
      fieldArrow.position.x = X0 + span / 2;
      const gap = dPhi / E() * 100; // cm
      const visualGap = clamp((gap / 10) * 0.045, 0.006, span / 5);
      eqPlanes.forEach((eq, i) => {
        const x = X0 + visualGap * (i + 1);
        eq.visible = x < X0 + span - 0.004;
        eq.position.set(x, 0.032, Z0);
        eq.scale.y = 0.036 / 0.036;
      });
      knobBody.position.x = sh.xOfVal(d);
      tagV.text(`E = ${E().toFixed(1)} V/m · Δd(${dPhi}V) = ${(dPhi / E() * 100).toFixed(2)} cm`);
    }

    function refreshReadout() {
      if (!readoutApi) return;
      readoutApi.set('E', `${E().toFixed(1)} V/m`);
      readoutApi.set('U', `${U} V`);
      readoutApi.set('d', `${d.toFixed(1)} cm`);
      readoutApi.set('gap', `${(dPhi / E() * 100).toFixed(2)} cm`);
      readoutApi.set('n', `${records.size} 组`);
    }

    function guideText() {
      return `当前 U=${U} V、板间距 d=${d.toFixed(1)} cm → E=${E().toFixed(1)} V/m。拖 3D 滑钮改 d、调 U 并记录，核对 U=Ed 与等势线疏密。`;
    }

    function setD(val, sync = true) {
      d = clamp(val, DMIN, DMAX);
      if (sync) dSlider?.set(d, false);
      refreshLook(); drawScreen(); refreshReadout();
    }

    function record() {
      records.set(`${U}:${d}`, { U, d, E: E() });
      rows.add([`${U} V`, `${d.toFixed(1)} cm`, `${E().toFixed(1)} V/m`, `${(dPhi / E() * 100).toFixed(2)} cm`]);
      ui?.status(`已记录：E=${E().toFixed(1)} V/m，U=Ed=${(E() * d * 0.01).toFixed(0)} V。`);
      drawScreen(); refreshReadout();
      const us = new Set([...records.values()].map((x) => x.U));
      const ds = new Set([...records.values()].map((x) => x.d));
      if (!done && records.size >= 3 && us.size >= 2 && ds.size >= 2) {
        done = true; ui?.unlock();
        ui?.observePrediction('匀强电场中 UAB=Ed、E=UAB/d（d 为沿场方向距离），1 V/m=1 N/C；E 越大，相邻等势面间距越小、等势线越密。');
      }
    }

    function reset() {
      records.clear(); done = false; rows?.clear(); U = 200; d = 3;
      uSlider?.set(200, false); dSlider?.set(3, false);
      refreshLook(); drawScreen(); refreshReadout(); ui?.status(guideText()); ui?.relock();
    }

    const pointer = draggable(root, [
      {
        obj: knobBody, plane: 'xy', offset: Z_HANDLE,
        hint: () => `左右拖：改板间距 d（当前 ${d.toFixed(1)} cm）`,
        onDrag(p) { setD(sh.valOfX(p.x)); },
        onEnd() { ui?.status(guideText()); },
      },
    ], {
      tip: ctx.tag('', 'pill'),
      taps: [{ obj: recBtn, hint: '点一下：记录 U、d、E 与等势线间距', onTap: () => record() }],
    });

    refreshLook(); drawScreen();

    return {
      group: sh.group, card: false, toggles: [], reset,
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
        uSlider = slider('两板电压 U', { min: 50, max: 400, step: 50, value: U, fmt: (x) => `${x} V`, onInput(val) { U = val; refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText()); } });
        dSlider = slider('板间距 d（也可拖 3D 滑钮）', { min: DMIN, max: DMAX, step: 0.5, value: d, fmt: (x) => `${x.toFixed(1)} cm`, onInput(val) { setD(val, false); panel.status(guideText()); } });
        panel.controls.append(uSlider.el, dSlider.el);
        panel.controls.append(buttons([
          { text: '记录当前 E 与等势线间距', onClick: record },
          { text: '一键对比不同电压与板间距', onClick() {
            setD(3); record(); uSlider.set(300, true); setD(2); record(); setD(5); record();
          } },
          { text: '全部重做', ghost: true, onClick: reset },
        ]).el);
        panel.controls.append(note('由 W=qUAB 与 W=qEd 得 UAB=Ed，即 E=UAB/d（d 为沿电场方向距离）。电场强度在数值上等于沿电场方向单位距离降低的电势，单位 V/m 与 N/C 相同。相邻等势线电势差相同时，E 越大间距越小，等势线越密。'));
        readoutApi = readout([
          { key: 'E', label: '电场强度 E' },
          { key: 'U', label: '两板电压 U' },
          { key: 'd', label: '板间距 d' },
          { key: 'gap', label: 'Δφ=20 V 等势线间距' },
          { key: 'n', label: '记录组数' },
        ]);
        rows = table(['电压 U', '板间距 d', '场强 E', '等势线间距']);
        panel.data.append(readoutApi.el, rows.el);
        const srcEl = panel.el.querySelector('.answer .src'); if (srcEl) { srcEl.style.minHeight = '64px'; srcEl.style.paddingRight = '76px'; }
        uSlider.set(200, false); dSlider.set(3, false);
        refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText());
      },
      update(dt) { pointer.update(dt); },
      debug: {
        get state() { return { U, d, nRec: records.size, done }; },
        qa: qaFlow(pointer, [
          { name: '真鼠标拖板间距滑钮到 5 cm', drag: knobBody, to: new THREE.Vector3(sh.xOfVal(5), 0.025, Z_HANDLE), wait: 1 },
          { name: '点绿钮记录 E 与等势线间距', tap: recBtn, wait: 1 },
          { name: '补测 d=2 cm 与 U=300 V', run() {
            setD(2); record(); uSlider.set(300, true); record();
            if (!done) throw Error(`未解锁，记录 ${records.size}`);
          } },
          { name: '掀开课本结论', run() { ui.go(2); ui.el.querySelector('.flap-front').click(); if (!ui.el.querySelector('.flap.open')) throw Error('结论未打开'); } },
        ]),
      },
      dispose() { pointer.dispose(); sh.dispose(); },
    };
  },
};
