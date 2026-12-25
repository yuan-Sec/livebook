// 必修第三册第 105–107 页，图 13.1-6「直线电流的磁感线分布」。
// 左侧：竖直导线穿过玻璃板，板面画同心磁感线；拖滑钮改探测距离 r，调电流 I、切电流方向；
// 右侧：大屏画 B-r 曲线并核算 B=μ0I/(2πr)，记录验证右手螺旋定则。
import * as THREE from 'three';
import { paint, inked } from '../live/ink.js';
import { wireField } from './kit/electromag.js';
import { clamp, draggable } from './kit/interact.js';
import { buttons, seg, slider, readout, table, note } from './kit/ui.js';
import { qaFlow } from './kit/chemlesson.js';
import { createLabShell, screenBg, Z_HANDLE } from './kit/labShell.js';

const RMIN = 0.03, RMAX = 0.10, IMIN = 0.5, IMAX = 5.0;
const WX = -0.15, WZ = -0.02, X0 = -0.15, Z0 = -0.02;

export default {
  id: 'magneticfield',
  fig: '图13.1-6',
  title: '直线电流的磁感线分布',
  stampText: '模拟',
  predict: {
    q: '直线电流的磁感线是什么形状？',
    options: ['从导线出发的直线', '一圈圈同心圆', '与导线平行的直线'],
    answer: 1,
  },
  conclusion: {
    page: 110,
    rect: [216, 675, 534, 760],
    quote: '用右手握住导线，让伸直的拇指所指的方向与电流方向一致，弯曲的四指所指的方向就是磁感线环绕的方向',
    why: '直线电流的磁感线是一圈圈以导线为轴的同心圆，位于与导线垂直的平面内；改变电流方向，各点磁场方向都反向。安培定则（右手螺旋定则）：右手握导线，拇指指电流方向，四指弯曲方向即磁感线环绕方向。B=μ0I/(2πr)，与电流成正比、与距离成反比。',
    src: '课本第 106 页 · 第十三章 第1节 磁场 磁感线',
  },

  create(ctx) {
    const sh = createLabShell(ctx, { vMin: RMIN, vMax: RMAX, vInit: 0.05 });
    const { root, knobBody, recBtn, sg, tagV } = sh;
    const base = inked(new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.006, 0.26), paint(0xd9e1e8)), { width: 0.45 });
    base.position.set(X0, 0.009, Z0); root.add(base);
    // 玻璃板
    const glass = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.004, 0.24), new THREE.MeshStandardMaterial({ color: 0x9fd3e8, transparent: true, opacity: 0.28, roughness: 0.2 }));
    glass.position.set(WX, 0.036, WZ); root.add(glass);
    // 竖直导线
    const wire = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.15, 16), paint(0xb06a2c)), { width: 0.4 });
    wire.position.set(WX, 0.085, WZ); root.add(wire);
    const arrowMat = paint(0xd9534f);
    const curArrow = new THREE.Mesh(new THREE.ConeGeometry(0.008, 0.022, 14), arrowMat);
    root.add(curArrow);
    // 同心磁感线 + 切向箭头
    const ringGroup = new THREE.Group(); root.add(ringGroup);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x3b82c4, transparent: true, opacity: 0.85 });
    const rings = [0.035, 0.06, 0.085];
    const arrows = [];
    for (const rad of rings) {
      const torus = new THREE.Mesh(new THREE.TorusGeometry(rad, 0.0014, 6, 72), ringMat);
      torus.rotation.x = Math.PI / 2; torus.position.set(WX, 0.040, WZ); ringGroup.add(torus);
      for (let k = 0; k < 4; k++) {
        const a = (k * Math.PI) / 2;
        const cone = new THREE.Mesh(new THREE.ConeGeometry(0.004, 0.012, 10), paint(0x2f6fa8));
        cone.userData.a = a; cone.userData.rad = rad;
        ringGroup.add(cone); arrows.push(cone);
      }
    }
    // 小磁针（探测点）
    const probe = new THREE.Group(); root.add(probe);
    const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.006, 20), paint(0xf2f4f7));
    dial.position.y = 0; probe.add(dial);
    const needle = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.004, 0.005), new THREE.MeshStandardMaterial({ color: 0xc0392b, roughness: 0.4 }));
    needle.position.y = 0.006; probe.add(needle);
    probe.position.set(WX + 0.05, 0.047, WZ);

    let ui = null, up = true, I = 2.0, r = 0.05, done = false;
    let dirSeg, iSlider, rSlider, readoutApi, rows;
    const records = new Map();
    const B = () => wireField(I, r);
    const sense = () => (up ? 1 : -1);

    function drawScreen() {
      screenBg(sg, 'B = μ₀I / (2πr)（直线电流）');
      sg.font = 'bold 19px sans-serif';
      sg.fillText(`I=${I.toFixed(1)} A（${up ? '向上' : '向下'}），r=${(r * 100).toFixed(1)} cm`, 24, 78);
      sg.fillText(`B = ${(B() * 1e6).toFixed(2)} µT，俯视磁感线${up ? '逆时针' : '顺时针'}`, 24, 110);
      const L = 86, T = 190, W = 640, H = 220;
      const Bmax = wireField(IMAX, RMIN) * 1e6;
      const X = (rr) => L + ((rr - RMIN) / (RMAX - RMIN)) * W;
      const Y = (bb) => T + H - (bb / Bmax) * H;
      sg.strokeStyle = '#2b3a4a'; sg.lineWidth = 2.5;
      sg.beginPath(); sg.moveTo(L, T - 6); sg.lineTo(L, T + H); sg.lineTo(L + W + 8, T + H); sg.stroke();
      sg.fillStyle = '#1e2c3c'; sg.font = '16px sans-serif';
      sg.fillText('B / µT', L - 8, T - 14); sg.fillText('r / cm', L + W - 10, T + H + 24);
      sg.fillText('3', X(0.03) - 4, T + H + 22); sg.fillText('10', X(0.10) - 8, T + H + 22);
      sg.strokeStyle = '#3b82c4'; sg.lineWidth = 4; sg.beginPath();
      for (let i = 0; i <= 80; i++) {
        const rr = RMIN + ((RMAX - RMIN) * i) / 80;
        const bb = wireField(I, rr) * 1e6;
        if (i === 0) sg.moveTo(X(rr), Y(bb)); else sg.lineTo(X(rr), Y(bb));
      }
      sg.stroke();
      sg.fillStyle = '#e0912b'; sg.beginPath(); sg.arc(X(r), Y(B() * 1e6), 9, 0, Math.PI * 2); sg.fill();
      // 右手螺旋提示
      sg.fillStyle = '#243447'; sg.font = '18px sans-serif';
      sg.fillText('安培定则：右手握导线，拇指指电流，四指弯曲方向即磁感线环绕方向', 24, 470);
      sg.font = 'bold 20px sans-serif'; sg.fillText('我的记录', 24, 506);
      [...records.values()].slice(-6).forEach((rec, i) => {
        sg.font = '17px sans-serif';
        sg.fillText(`I=${rec.I.toFixed(1)} A ${rec.up ? '向上' : '向下'} r=${(rec.r * 100).toFixed(1)} cm → B=${(rec.B * 1e6).toFixed(2)} µT`, 24, 538 + i * 28);
      });
      sg.fillStyle = '#1e2c3c'; sg.font = '17px sans-serif'; sg.fillText(`已记录 ${records.size} 组`, 24, 706);
      sh.flush();
    }

    function refreshLook() {
      const s = sense();
      curArrow.position.set(WX, up ? 0.150 : 0.030, WZ);
      curArrow.rotation.z = up ? 0 : Math.PI;
      for (const cone of arrows) {
        const a = cone.userData.a, rad = cone.userData.rad;
        const px = WX + rad * Math.cos(a), pz = WZ + rad * Math.sin(a);
        cone.position.set(px, 0.046, pz);
        // 切向：x-z 平面内，俯视逆时针（up=true）
        const tx = -Math.sin(a) * s, tz = Math.cos(a) * s;
        cone.rotation.set(0, Math.atan2(tx, tz), 0);
        cone.rotateX(Math.PI / 2);
      }
      probe.position.set(WX + r, 0.047, WZ);
      needle.rotation.y = (Math.PI / 2) * s;
      knobBody.position.x = sh.xOfVal(r);
      tagV.text(`I=${I.toFixed(1)} A · r=${(r * 100).toFixed(1)} cm · B=${(B() * 1e6).toFixed(2)} µT`);
    }

    function refreshReadout() {
      if (!readoutApi) return;
      readoutApi.set('B', `${(B() * 1e6).toFixed(2)} µT`);
      readoutApi.set('dir', up ? '向上 · 俯视逆时针' : '向下 · 俯视顺时针');
      readoutApi.set('r', `${(r * 100).toFixed(1)} cm`);
      readoutApi.set('I', `${I.toFixed(1)} A`);
      readoutApi.set('n', `${records.size} 组`);
    }

    function guideText() {
      return `当前 I=${I.toFixed(1)} A（${up ? '向上' : '向下'}）、探测距离 r=${(r * 100).toFixed(1)} cm：B=${(B() * 1e6).toFixed(2)} µT。拖滑钮改 r、调电流与方向并记录，验证 B∝I/r 与安培定则。`;
    }

    function setR(val, sync = true) {
      r = clamp(val, RMIN, RMAX);
      if (sync) rSlider?.set(r, false);
      refreshLook(); drawScreen(); refreshReadout();
    }

    function setI(val, sync = true) {
      I = clamp(val, IMIN, IMAX);
      if (sync) iSlider?.set(I, false);
      refreshLook(); drawScreen(); refreshReadout();
    }

    function setDir(val, sync = true) {
      up = !!val;
      if (sync) dirSeg?.set(up ? 0 : 1, false);
      refreshLook(); drawScreen(); refreshReadout();
    }

    function record() {
      records.set(`${up}:${I.toFixed(1)}:${r.toFixed(3)}`, { up, I, r, B: B() });
      rows.add([up ? '向上' : '向下', `${I.toFixed(1)} A`, `${(r * 100).toFixed(1)} cm`, `${(B() * 1e6).toFixed(2)} µT`]);
      ui?.status(`已记录：I=${I.toFixed(1)} A、r=${(r * 100).toFixed(1)} cm，B=${(B() * 1e6).toFixed(2)} µT，方向${up ? '俯视逆时针' : '俯视顺时针'}。`);
      drawScreen(); refreshReadout();
      const is = new Set([...records.values()].map((x) => x.I.toFixed(1)));
      const ups = new Set([...records.values()].map((x) => x.up));
      if (!done && records.size >= 3 && is.size >= 2 && ups.size >= 2) {
        done = true; ui?.unlock();
        ui?.observePrediction('直线电流的磁感线是以导线为轴的同心圆，B=μ0I/(2πr)，方向用右手螺旋定则判断；电流反向则磁场反向。');
      }
    }

    function reset() {
      records.clear(); done = false; rows?.clear(); up = true; I = 2.0; r = 0.05;
      dirSeg?.set(0, false); iSlider?.set(2.0, false); rSlider?.set(0.05, false);
      refreshLook(); drawScreen(); refreshReadout(); ui?.status(guideText()); ui?.relock();
    }

    const pointer = draggable(root, [
      {
        obj: knobBody, plane: 'xy', offset: Z_HANDLE,
        hint: () => `左右拖：改探测距离 r（当前 ${(r * 100).toFixed(1)} cm）`,
        onDrag(p) { setR(sh.valOfX(p.x)); },
        onEnd() { ui?.status(guideText()); },
      },
    ], {
      tip: ctx.tag('', 'pill'),
      taps: [{ obj: recBtn, hint: '点一下：记录磁场', onTap: () => record() }],
    });

    refreshLook(); drawScreen();

    return {
      group: sh.group, card: false, toggles: [], reset,
      size: { w: 0.68, d: 0.34, h: 0.26 },
      view: { elev: 30, azim: 4, margin: 1.05 },
      pointer: {
        items: () => pointer.items(),
        down(ray, e) { const ok = pointer.down(ray, e); if (ok && ui?.step === 0) ui.go(1); return ok; },
        move: (ray, e) => pointer.move(ray, e),
        up: (ray, e) => pointer.up(ray, e),
      },
      mount(panel) {
        ui = panel;
        dirSeg = seg('电流方向', ['向上 ↑', '向下 ↓'], (val, i) => { setDir(i === 0); panel.status(guideText()); }, { value: 0 });
        iSlider = slider('电流 I', { min: IMIN, max: IMAX, step: 0.5, value: I, fmt: (x) => `${x.toFixed(1)} A`, onInput(val) { setI(val, false); panel.status(guideText()); } });
        rSlider = slider('探测距离 r（也可拖 3D 滑钮）', { min: RMIN, max: RMAX, step: 0.005, value: r, fmt: (x) => `${(x * 100).toFixed(1)} cm`, onInput(val) { setR(val, false); panel.status(guideText()); } });
        panel.controls.append(dirSeg.el, iSlider.el, rSlider.el);
        panel.controls.append(buttons([
          { text: '记录当前磁场', onClick: record },
          { text: '一键对比 I 与 r', onClick() {
            setDir(0); setI(2.0); setR(0.05); record(); setI(4.0); record(); setR(0.08); record(); setDir(1); record();
          } },
          { text: '全部重做', ghost: true, onClick: reset },
        ]).el);
        panel.controls.append(note('磁感线：沿磁场画出的曲线，每点切线方向跟该点磁场方向一致，磁感线越密磁场越强。直线电流的磁感线是一圈圈同心圆，在垂直于导线的平面内；安培定则（右手螺旋定则）判断方向。B=μ0I/(2πr)。'));
        readoutApi = readout([
          { key: 'B', label: '磁感应强度 B' },
          { key: 'dir', label: '磁感线环绕方向' },
          { key: 'r', label: '探测距离 r' },
          { key: 'I', label: '电流 I' },
          { key: 'n', label: '记录组数' },
        ]);
        rows = table(['电流方向', 'I', 'r', 'B']);
        panel.data.append(readoutApi.el, rows.el);
        const srcEl = panel.el.querySelector('.answer .src'); if (srcEl) { srcEl.style.minHeight = '64px'; srcEl.style.paddingRight = '76px'; }
        dirSeg.set(0, false); iSlider.set(2.0, false); rSlider.set(0.05, false);
        refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText());
      },
      update(dt) { pointer.update(dt); },
      debug: {
        get state() { return { up, I, r, nRec: records.size, done }; },
        qa: qaFlow(pointer, [
          { name: '真鼠标拖滑钮到 r=8.0 cm', drag: knobBody, to: new THREE.Vector3(sh.xOfVal(0.08), 0.025, Z_HANDLE), wait: 0.8 },
          { name: '点绿钮记录', tap: recBtn, wait: 0.8 },
          { name: '补测电流与方向', run() {
            setI(4.0, true); record(); dirSeg.set(1, true); record();
            if (!done) throw Error(`未解锁，记录 ${records.size}`);
          } },
          { name: '掀开课本结论', run() { ui.go(2); ui.el.querySelector('.flap-front').click(); if (!ui.el.querySelector('.flap.open')) throw Error('结论未打开'); } },
        ]),
      },
      dispose() { pointer.dispose(); sh.dispose(); },
    };
  },
};
