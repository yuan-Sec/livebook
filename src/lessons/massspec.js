// 选择性必修第二册第 17–18 页，图 1.4-1「质谱仪工作原理」。
// 左侧：氖的三种同位素 ²⁰Ne、²¹Ne、²²Ne 经同一加速电场后垂直进入匀强磁场，
// 沿三条半径不同的半圆径迹打在照相底片上；右侧大屏画质谱峰并核算半径公式。
import * as THREE from 'three';
import { paint, inked } from '../live/ink.js';
import { massSpecRadius } from './kit/em2.js';
import { clamp, draggable } from './kit/interact.js';
import { buttons, slider, readout, table, note } from './kit/ui.js';
import { qaFlow } from './kit/chemlesson.js';
import { createLabShell, screenBg, Z_HANDLE } from './kit/labShell.js';

const QE = 1.602e-19, U_ATOM = 1.66053906660e-27, B0 = 0.18;
const UMIN = 400, UMAX = 1200, USTEP = 50;
const X0 = 0.005, YTOP = 0.165, Z0 = -0.02;
const ISO = [
  { m: 20, color: 0x2563eb, name: '²⁰Ne' },
  { m: 21, color: 0xf59e0b, name: '²¹Ne' },
  { m: 22, color: 0xdc2626, name: '²²Ne' },
];
const NARC = 26;

export default {
  id: 'massspec',
  fig: '图1.4-1',
  title: '质谱仪工作原理',
  stampText: '模拟',
  predict: {
    q: '电荷量相同、质量不同的离子从同一加速电场进入同一磁场，谁的半径大？',
    options: ['质量大的', '质量小的', '一样大'],
    answer: 0,
  },
  conclusion: {
    page: 22,
    rect: [220, 287, 536, 349],
    quote: '如果容器 A 中粒子的电荷量相同而质量不同，它们进入匀强磁场后将沿着不同的半径做圆周运动，因而被分开，并打到照相底片的不同地方。',
    why: '离子在加速电场中 qU=½mv²，得 v=√(2qU/m)；垂直进入匀强磁场后 qvB=mv²/r，得 r=(1/B)√(2mU/q)。电荷量相同而质量不同时半径不同，打在底片上的位置就不同（2r 处），据此可测质量或比荷。质量越大、加速电压越高，半径越大；磁感应强度越大，半径越小。',
    src: '课本第 18 页 · 第一章 第4节 质谱仪与回旋加速器',
  },

  create(ctx) {
    const sh = createLabShell(ctx, { vMin: UMIN, vMax: UMAX, vInit: 800, tagX: -0.15, tagY: 0.205, tagZ: -0.02 });
    const { root, knobBody, recBtn, sg, tagV } = sh;

    // 照相底片（水平）
    const plate = inked(new THREE.Mesh(new THREE.BoxGeometry(0.33, 0.006, 0.05), paint(0xd9e1e8)), { width: 0.45 });
    plate.position.set(-0.105, 0.168, Z0); root.add(plate);
    // 进样管（右上方）
    const inlet = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.055, 14), paint(0x94a3b8)), { width: 0.35 });
    inlet.position.set(X0, 0.195, Z0); root.add(inlet);
    const source = inked(new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.022, 0.03), paint(0x64748b)), { width: 0.4 });
    source.position.set(X0, 0.232, Z0); root.add(source);

    // 磁场区域的小圆点（B 向外）
    const dots = [];
    for (const x of [-0.23, -0.16, -0.09, -0.02, 0.045]) {
      for (const y of [0.035, 0.075, 0.115, 0.148]) {
        const d = new THREE.Mesh(new THREE.SphereGeometry(0.0026, 8, 6), paint(0x8b5cf6));
        d.position.set(x, y, Z0 - 0.028); root.add(d); dots.push(d);
      }
    }

    // 三条半圆径迹（每条一串小球）
    const arcs = ISO.map((iso) => {
      const mat = new THREE.MeshStandardMaterial({ color: iso.color, emissive: iso.color, emissiveIntensity: 0.35, roughness: 0.35 });
      const arr = [];
      for (let i = 0; i < NARC; i++) {
        const s = new THREE.Mesh(new THREE.SphereGeometry(0.0036, 10, 8), mat);
        s.position.set(X0, YTOP, Z0); root.add(s); arr.push(s);
      }
      const hit = new THREE.Mesh(new THREE.SphereGeometry(0.006, 12, 10), mat);
      hit.position.set(X0, YTOP + 0.004, Z0); root.add(hit);
      return { arr, hit };
    });

    const tagB = ctx.tag('B 垂直纸面向外', 'pill').loc(root, -0.14, 0.192, Z0);

    let ui = null, U = 800, done = false, tt = 0, lastDraw = -1;
    let uSlider, readoutApi, rows;
    const records = new Map();
    const rOf = (m) => massSpecRadius(m * U_ATOM, QE, U, B0);

    function refreshLook() {
      knobBody.position.x = sh.xOfVal(U);
      for (let j = 0; j < ISO.length; j++) {
        const r = rOf(ISO[j].m);
        const arr = arcs[j].arr;
        for (let i = 0; i < NARC; i++) {
          const th = (Math.PI * i) / (NARC - 1);
          arr[i].position.set(X0 - r + r * Math.cos(th), YTOP - r * Math.sin(th), Z0);
        }
        arcs[j].hit.position.set(X0 - 2 * r, YTOP + 0.004, Z0);
      }
      tagV.text(`U=${U.toFixed(0)} V · r(²⁰Ne)=${(rOf(20) * 1000).toFixed(1)} mm · r(²²Ne)=${(rOf(22) * 1000).toFixed(1)} mm`);
    }

    function drawScreen() {
      screenBg(sg, '质谱仪：r = (1/B)√(2mU/q)');
      sg.textAlign = 'left';
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 19px sans-serif';
      sg.fillText(`加速电压 U = ${U.toFixed(0)} V，磁感应强度 B = ${B0.toFixed(2)} T`, 24, 82);
      sg.fillStyle = '#475569'; sg.font = '16px sans-serif';
      sg.fillText('q = e，m(²⁰Ne)=20u、m(²¹Ne)=21u、m(²²Ne)=22u（u=1.66×10⁻²⁷ kg）', 24, 112);

      // 质谱峰图：横轴为底片位置 x
      const L = 96, R = 760, BASE = 470, TOP = 200;
      const xMin = -0.26, xMax = 0.06;
      const X = (xx) => L + ((xx - xMin) / (xMax - xMin)) * (R - L);
      const Y = (val) => BASE - val * (BASE - TOP);
      sg.strokeStyle = '#2b3a4a'; sg.lineWidth = 2.5;
      sg.beginPath(); sg.moveTo(L, TOP); sg.lineTo(L, BASE); sg.lineTo(R, BASE); sg.stroke();
      sg.fillStyle = '#1e2c3c'; sg.font = '16px sans-serif';
      sg.fillText('信号强度', L - 8, TOP - 12); sg.fillText('底片位置 x / m', R - 140, BASE + 28);
      // 峰
      for (let j = 0; j < ISO.length; j++) {
        const r = rOf(ISO[j].m), xh = X0 - 2 * r;
        const px = X(xh), h = 0.55 + j * 0.16;
        const col = '#' + ISO[j].color.toString(16).padStart(6, '0');
        sg.fillStyle = col;
        sg.beginPath();
        sg.moveTo(px - 26, BASE); sg.lineTo(px - 6, BASE); sg.lineTo(px, Y(h)); sg.lineTo(px + 6, BASE); sg.lineTo(px + 26, BASE);
        sg.closePath(); sg.fill();
        sg.font = 'bold 15px sans-serif';
        sg.fillText(ISO[j].name, px - 22, Y(h) - 12);
        sg.font = '14px sans-serif';
        sg.fillText(`r=${(r * 1000).toFixed(1)} mm`, px - 34, BASE + 22);
      }
      sg.strokeStyle = '#94a3b8'; sg.lineWidth = 1.5;
      for (let xx = -0.24; xx <= 0.04; xx += 0.04) {
        const px = X(xx);
        sg.beginPath(); sg.moveTo(px, BASE); sg.lineTo(px, BASE + 6); sg.stroke();
        sg.fillStyle = '#64748b'; sg.font = '13px sans-serif'; sg.textAlign = 'center';
        sg.fillText(xx.toFixed(2), px, BASE + 42); sg.textAlign = 'left';
      }
      sg.fillStyle = '#475569'; sg.font = '16px sans-serif';
      sg.fillText('r(²⁰Ne)=' + (rOf(20) * 1000).toFixed(2) + ' mm   r(²¹Ne)=' + (rOf(21) * 1000).toFixed(2) + ' mm   r(²²Ne)=' + (rOf(22) * 1000).toFixed(2) + ' mm', 24, 548);
      sg.fillText('离子沿半圆径迹回到同一高度，落在底片上 x = x₀ − 2r 处；质量越大，落点越靠左。', 24, 578);

      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 20px sans-serif'; sg.fillText('我的记录', 24, 618);
      sg.font = '16px sans-serif';
      [...records.values()].slice(-3).forEach((rec, i) => {
        sg.fillStyle = '#243447';
        sg.fillText(`U=${rec.U} V：r₂₀=${(rec.r20 * 1000).toFixed(1)} mm，r₂₁=${(rec.r21 * 1000).toFixed(1)} mm，r₂₂=${(rec.r22 * 1000).toFixed(1)} mm`, 24, 650 + i * 27);
      });
      sg.fillStyle = '#1e2c3c'; sg.fillText(`已记录 ${records.size} 组`, 24, 712);
      sh.flush();
    }

    function refreshReadout() {
      if (!readoutApi) return;
      readoutApi.set('u', `${U.toFixed(0)} V`);
      readoutApi.set('r20', `${(rOf(20) * 1000).toFixed(1)} mm`);
      readoutApi.set('r21', `${(rOf(21) * 1000).toFixed(1)} mm`);
      readoutApi.set('r22', `${(rOf(22) * 1000).toFixed(1)} mm`);
      readoutApi.set('n', `${records.size} 组`);
    }

    function guideText() {
      return `加速电压 U=${U.toFixed(0)} V 时，²⁰Ne、²¹Ne、²²Ne 的半径分别为 ${(rOf(20) * 1000).toFixed(1)}、${(rOf(21) * 1000).toFixed(1)}、${(rOf(22) * 1000).toFixed(1)} mm，落在底片不同位置。拖滑钮改 U 并记录。`;
    }

    function setU(val, sync = true) {
      U = clamp(Math.round(val / USTEP) * USTEP, UMIN, UMAX);
      if (sync) uSlider?.set(U, false);
      refreshLook(); drawScreen(); refreshReadout();
    }

    function record() {
      records.set(U, { U, r20: rOf(20), r21: rOf(21), r22: rOf(22) });
      rows.add([`${U} V`, `${(rOf(20) * 1000).toFixed(1)} mm`, `${(rOf(21) * 1000).toFixed(1)} mm`, `${(rOf(22) * 1000).toFixed(1)} mm`]);
      ui?.status(`已记录 U=${U} V：三种同位素半径 ${(rOf(20) * 1000).toFixed(1)} / ${(rOf(21) * 1000).toFixed(1)} / ${(rOf(22) * 1000).toFixed(1)} mm。`);
      drawScreen(); refreshReadout();
      const us = [...records.keys()];
      if (!done && records.size >= 3 && Math.max(...us) >= 1100 && Math.min(...us) <= 450) {
        done = true; ui?.unlock();
        ui?.observePrediction('r=(1/B)√(2mU/q)：电荷量相同而质量不同的离子半径不同，打在底片不同位置；质量越大、U 越大半径越大，B 越大半径越小。');
      }
    }

    function reset() {
      records.clear(); done = false; rows?.clear(); U = 800;
      uSlider?.set(800, false);
      refreshLook(); drawScreen(); refreshReadout(); ui?.status(guideText()); ui?.relock();
    }

    const pointer = draggable(root, [
      {
        obj: knobBody, plane: 'xy', offset: Z_HANDLE,
        hint: () => `左右拖：改加速电压 U（当前 ${U.toFixed(0)} V）`,
        onDrag(p) { setU(sh.valOfX(p.x)); },
        onEnd() { ui?.status(guideText()); },
      },
    ], {
      tip: ctx.tag('', 'pill'),
      taps: [{ obj: recBtn, hint: '点一下：记录三条径迹的半径', onTap: () => record() }],
    });

    refreshLook(); drawScreen();

    return {
      group: sh.group, card: false, toggles: [], reset,
      size: { w: 0.68, d: 0.32, h: 0.30 },
      view: { elev: 20, azim: 3, margin: 1.05 },
      pointer: {
        items: () => pointer.items(),
        down(ray, e) { const ok = pointer.down(ray, e); if (ok && ui?.step === 0) ui.go(1); return ok; },
        move: (ray, e) => pointer.move(ray, e),
        up: (ray, e) => pointer.up(ray, e),
      },
      mount(panel) {
        ui = panel;
        uSlider = slider('加速电压 U（也可拖 3D 滑钮）', { min: UMIN, max: UMAX, step: USTEP, value: U, fmt: (x) => `${x.toFixed(0)} V`, onInput(val) { setU(val, false); panel.status(guideText()); } });
        panel.controls.append(uSlider.el);
        panel.controls.append(buttons([
          { text: '记录三条径迹', onClick: record },
          { text: '一键测三组', onClick() { setU(400, true); record(); setU(800, true); record(); setU(1200, true); record(); } },
          { text: '全部重做', ghost: true, onClick: reset },
        ]).el);
        panel.controls.append(note('离子在加速电场中 qU=½mv²，进入匀强磁场后 qvB=mv²/r，所以 r=(1/B)√(2mU/q)。电荷量相同、质量不同的离子半径不同，会打在照相底片的不同位置；质量越大、加速电压越高，半径越大。'));
        readoutApi = readout([
          { key: 'u', label: '加速电压 U' },
          { key: 'r20', label: 'r(²⁰Ne)' },
          { key: 'r21', label: 'r(²¹Ne)' },
          { key: 'r22', label: 'r(²²Ne)' },
          { key: 'n', label: '记录组数' },
        ]);
        rows = table(['U', 'r(²⁰Ne)', 'r(²¹Ne)', 'r(²²Ne)']);
        panel.data.append(readoutApi.el, rows.el);
        const srcEl = panel.el.querySelector('.answer .src'); if (srcEl) { srcEl.style.minHeight = '64px'; srcEl.style.paddingRight = '76px'; }
        uSlider.set(800, false);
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
        get state() { return { U, nRec: records.size, done }; },
        qa: qaFlow(pointer, [
          { name: '真鼠标拖滑钮到 U=1150 V', drag: knobBody, to: new THREE.Vector3(sh.xOfVal(1150), 0.025, Z_HANDLE), wait: 0.8 },
          { name: '点绿钮记录', tap: recBtn, wait: 0.8 },
          { name: '补测低压与中压', run() {
            setU(400, true); record(); setU(800, true); record();
            if (!done) throw Error(`未解锁，记录 ${records.size}`);
          } },
          { name: '掀开课本结论', run() { ui.go(2); ui.el.querySelector('.flap-front').click(); if (!ui.el.querySelector('.flap.open')) throw Error('结论未打开'); } },
        ]),
      },
      dispose() { pointer.dispose(); sh.dispose(); },
    };
  },
};
