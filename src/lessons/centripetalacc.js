// 必修第二册第 31–34 页，图 6.3-1「匀速圆周运动的加速度方向」。
// 左侧：转盘边缘小球与指向圆心的红色向心加速度箭头，可切换“线速度一定 / 角速度一定”；
// 右侧：立式大屏画 an-r 曲线（反比双曲线 / 正比直线）与当前点。
// 学生记录两种约束下的数据，理解 an=v²/r 与 an=ω²r 及加速度始终指向圆心。

import * as THREE from 'three';
import { paint, inked } from '../live/ink.js';
import { centripetalAccel } from './kit/circular.js';
import { clamp, draggable } from './kit/interact.js';
import { buttons, seg, slider, readout, table, note } from './kit/ui.js';
import { qaFlow } from './kit/chemlesson.js';

const RAIL_X0 = -0.27, RAIL_X1 = -0.03, Z_HANDLE = 0.112;
const SCR_X = 0.145, SCR_Y = 0.122, SCR_Z = -0.04;
const CX = -0.15, CZ = -0.02, RS = [0.5, 1, 2, 4];
const V_FIXED = 4, OMEGA_FIXED = 2;
const xOfParam = (p) => RAIL_X0 + (clamp(p, 1, 8) - 1) / 7 * (RAIL_X1 - RAIL_X0);
const paramOfX = (x) => 1 + clamp((x - RAIL_X0) / (RAIL_X1 - RAIL_X0), 0, 1) * 7;

export default {
  id: 'centripetalacc',
  fig: '图6.3-1',
  title: '匀速圆周运动的加速度方向',
  stampText: '模拟',
  predict: {
    q: '线速度大小一定时，圆周半径越大向心加速度越大还是越小？角速度一定时呢？',
    options: [
      '两种情况下都变大',
      '线速度一定时变小，角速度一定时变大',
      '线速度一定时变大，角速度一定时变小',
    ],
    answer: 1,
  },
  conclusion: {
    page: 35,
    rect: [67, 361, 381, 417],
    quote: '物体做匀速圆周运动时，所受合力提供向心力，合力的方向总是指向圆心……根据牛顿第二定律，物体运动的加速度方向与它所受合力的方向相同。',
    why: '匀速圆周运动速度大小不变而方向时刻改变，必有加速度。由加速度定义与牛顿第二定律可证其方向始终指向圆心，称为向心加速度：an=v²/r=ω²r=ωv。线速度 v 一定时 an∝1/r（反比）；角速度 ω 一定时 an∝r（正比）。它是速度方向变化快慢的量度，不是速率变化快慢。',
    src: '课本第 31 页 · 第六章 第3节 向心加速度',
  },

  create(ctx) {
    const group = new THREE.Group();
    const root = new THREE.Group();
    group.add(root);
    const plate = inked(new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.006, 0.31), paint(0x2f3e4f)), { width: 0.6 });
    plate.position.set(0, 0.003, 0); root.add(plate);

    const disk = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.010, 48), paint(0xd9e1e8)), { width: 0.4 });
    disk.position.set(CX, 0.011, CZ); root.add(disk);
    const arm = new THREE.Group(); arm.position.set(CX, 0.019, CZ); root.add(arm);
    const rod = new THREE.Mesh(new THREE.BoxGeometry(0.060, 0.003, 0.004), paint(0x64748b));
    arm.add(rod);
    const ball = inked(new THREE.Mesh(new THREE.SphereGeometry(0.010, 16, 12), paint(0xe0912b)), { width: 0.4 });
    arm.add(ball);
    // 指向圆心的红色向心加速度箭头（从球指向圆心）
    const accShaft = new THREE.Mesh(new THREE.BoxGeometry(1, 0.004, 0.004), paint(0xc0392b));
    const accHead = new THREE.Mesh(new THREE.ConeGeometry(0.007, 0.016, 12), paint(0xc0392b));
    accHead.rotation.z = Math.PI / 2; arm.add(accShaft, accHead);

    const railBase = inked(new THREE.Mesh(new THREE.BoxGeometry(RAIL_X1 - RAIL_X0 + 0.03, 0.008, 0.036), paint(0xd9e1e8)), { width: 0.4 });
    railBase.position.set((RAIL_X0 + RAIL_X1) / 2, 0.010, Z_HANDLE); root.add(railBase);
    const railBar = new THREE.Mesh(new THREE.BoxGeometry(RAIL_X1 - RAIL_X0 + 0.01, 0.003, 0.008), paint(0x64748b));
    railBar.position.set((RAIL_X0 + RAIL_X1) / 2, 0.0155, Z_HANDLE); root.add(railBar);
    const knobBody = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.022, 24), new THREE.MeshStandardMaterial({ color: 0xff8c38, roughness: 0.35 })), { width: 0.5 });
    knobBody.position.set(xOfParam(V_FIXED), 0.025, Z_HANDLE); root.add(knobBody);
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
    const tagV = ctx.tag('', 'pill').loc(root, CX, 0.19, CZ);

    let ui = null, modeIdx = 0, rIdx = 1, param = V_FIXED, phase = 0, done = false;
    let modeSeg, rSeg, pSlider, readoutApi, rows;
    const records = new Map();
    const r = () => RS[rIdx];
    const v = () => (modeIdx === 0 ? param : OMEGA_FIXED * r());
    const omega = () => v() / r();
    const an = () => centripetalAccel(v(), r());

    function drawScreen() {
      const L = 80, T = 68, W = 690, H = 230;
      const yMax = modeIdx === 0 ? (V_FIXED * V_FIXED) / 0.5 : OMEGA_FIXED * OMEGA_FIXED * 4;
      const X = (rr) => L + ((rr - 0.5) / 3.5) * W;
      const Y = (val) => T + H - (val / yMax) * H;
      sg.clearRect(0, 0, 800, 720);
      sg.fillStyle = '#fcfaf3'; sg.fillRect(0, 0, 800, 720);
      sg.strokeStyle = '#243447'; sg.lineWidth = 4; sg.strokeRect(6, 6, 788, 708);
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 25px sans-serif'; sg.textAlign = 'left';
      sg.fillText(modeIdx === 0 ? '线速度一定：an = v²/r（与 r 成反比）' : '角速度一定：an = ω²r（与 r 成正比）', 22, 40);
      sg.strokeStyle = '#2b3a4a'; sg.lineWidth = 2.5;
      sg.beginPath(); sg.moveTo(L, T - 4); sg.lineTo(L, T + H); sg.lineTo(L + W + 8, T + H); sg.stroke();
      sg.strokeStyle = '#d9534f'; sg.lineWidth = 4; sg.beginPath();
      for (let i = 0; i <= 80; i++) {
        const rr = 0.5 + (3.5 * i) / 80;
        const val = modeIdx === 0 ? (param * param) / rr : param * param * rr;
        if (i === 0) sg.moveTo(X(rr), Y(val)); else sg.lineTo(X(rr), Y(val));
      }
      sg.stroke();
      sg.fillStyle = '#e0912b'; sg.beginPath(); sg.arc(X(r()), Y(an()), 9, 0, Math.PI * 2); sg.fill();
      sg.fillStyle = '#1e2c3c'; sg.font = '16px sans-serif';
      for (const rr of RS) sg.fillText(`${rr}m`, X(rr), T + H + 22);
      sg.font = 'bold 19px sans-serif';
      sg.fillText(`当前 r=${r().toFixed(1)} m，v=${v().toFixed(2)} m/s，ω=${omega().toFixed(2)} rad/s`, 24, 348);
      sg.fillText(`向心加速度 an = v²/r = ω²r = ${an().toFixed(2)} m/s²（指向圆心）`, 24, 380);
      sg.font = 'bold 20px sans-serif'; sg.fillText('记录', 24, 432);
      [...records.values()].slice(-4).forEach((rec, i) => {
        sg.font = '18px sans-serif';
        sg.fillText(`${rec.mode === 0 ? 'v一定' : 'ω一定'} r=${rec.r.toFixed(1)}m → v=${rec.v.toFixed(2)}, an=${rec.an.toFixed(2)} m/s²`, 24, 468 + i * 26);
      });
      sg.fillStyle = '#1e2c3c'; sg.font = '17px sans-serif';
      sg.fillText(`已记录 ${records.size} 组（需两种模式各 ≥2 组）`, 24, 690);
      scTex.needsUpdate = true;
    }

    function refreshLook() {
      const radVis = 0.022 + Math.log2(r() * 2) * 0.014;
      ball.position.x = radVis;
      rod.scale.x = radVis / 0.060; rod.position.x = radVis / 2;
      const len = clamp(an() * 0.005, 0.014, radVis - 0.004);
      accShaft.scale.x = len / 0.030;
      accShaft.position.set(radVis - len / 2, 0.004, 0);
      accHead.position.set(radVis - len - 0.006, 0.004, 0);
      knobBody.position.x = xOfParam(param);
      tagV.text(`an=${an().toFixed(2)} m/s² · ${modeIdx === 0 ? 'v一定' : 'ω一定'} · r=${r().toFixed(1)}m`);
    }

    function refreshReadout() {
      if (!readoutApi) return;
      readoutApi.set('r', `${r().toFixed(1)} m`);
      readoutApi.set('v', `${v().toFixed(2)} m/s`);
      readoutApi.set('omega', `${omega().toFixed(2)} rad/s`);
      readoutApi.set('an', `${an().toFixed(2)} m/s²`);
      readoutApi.set('dir', '始终指向圆心');
      readoutApi.set('n', `${records.size} 组`);
    }

    function setParam(val, sync = true) {
      param = clamp(val, 1, 8);
      if (sync) pSlider?.set(param, false);
      refreshLook(); drawScreen(); refreshReadout();
    }

    function record() {
      records.set(`${modeIdx}:${r()}:${param}`, { mode: modeIdx, r: r(), v: v(), omega: omega(), an: an() });
      rows.add([modeIdx === 0 ? '线速度一定' : '角速度一定', `${r().toFixed(1)} m`, `${v().toFixed(2)} m/s`, `${an().toFixed(2)} m/s²`]);
      ui?.status(`已记录【${modeIdx === 0 ? '线速度一定' : '角速度一定'}】r=${r().toFixed(1)} m → an=${an().toFixed(2)} m/s²。`);
      drawScreen(); refreshReadout();
      const m0 = [...records.values()].filter((x) => x.mode === 0).length, m1 = [...records.values()].filter((x) => x.mode === 1).length;
      if (!done && m0 >= 2 && m1 >= 2) {
        done = true; ui?.unlock();
        ui?.observePrediction(`向心加速度方向始终指向圆心，an=v²/r=ω²r。线速度一定时与半径成反比，角速度一定时与半径成正比；它描述的是速度方向变化的快慢。`);
      }
    }

    function guideText() {
      return `当前【${modeIdx === 0 ? '线速度一定' : '角速度一定'}】r=${r().toFixed(1)} m，an=${an().toFixed(2)} m/s²。切换模式与半径、拖参数滑钮并点绿钮记录。目标：两种模式各记录 ≥2 组。`;
    }

    function reset() {
      records.clear(); done = false; rows?.clear(); modeIdx = 0; rIdx = 1; param = V_FIXED;
      modeSeg?.set(0, false); rSeg?.set(1, false); pSlider?.set(V_FIXED, false);
      refreshLook(); drawScreen(); refreshReadout(); ui?.status(guideText()); ui?.relock();
    }

    const pointer = draggable(root, [
      {
        obj: knobBody, plane: 'xy', offset: Z_HANDLE,
        hint: () => `左右拖：改${modeIdx === 0 ? '恒定线速度' : '恒定角速度'}（当前 ${param.toFixed(1)}）`,
        onDrag(p) { setParam(paramOfX(p.x)); },
        onEnd() { ui?.status(guideText()); },
      },
    ], {
      tip: ctx.tag('', 'pill'),
      taps: [{ obj: recBtn, hint: '点一下：记录向心加速度', onTap: () => record() }],
    });

    refreshLook(); drawScreen();

    return {
      group, card: false, toggles: [], reset,
      size: { w: 0.66, d: 0.32, h: 0.26 },
      view: { elev: 30, azim: 4, margin: 1.05 },
      pointer: {
        items: () => pointer.items(),
        down(ray, e) { const ok = pointer.down(ray, e); if (ok && ui?.step === 0) ui.go(1); return ok; },
        move: (ray, e) => pointer.move(ray, e),
        up: (ray, e) => pointer.up(ray, e),
      },
      mount(panel) {
        ui = panel;
        modeSeg = seg('保持恒定的量', ['线速度 v 一定（an∝1/r）', '角速度 ω 一定（an∝r）'], (val, i) => { modeIdx = i; param = i === 0 ? V_FIXED : OMEGA_FIXED; pSlider?.set(param, false); refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText()); }, { value: 0 });
        rSeg = seg('圆周半径 r', RS.map((x) => `${x} m`), (val, i) => { rIdx = i; refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText()); }, { value: 1 });
        pSlider = slider('恒定量大小（也可拖 3D 滑钮）', { min: 1, max: 8, step: 0.5, value: param, fmt: (x) => modeIdx === 0 ? `${x.toFixed(1)} m/s` : `${x.toFixed(1)} rad/s`, onInput(val) { setParam(val, false); panel.status(guideText()); } });
        panel.controls.append(modeSeg.el, rSeg.el, pSlider.el);
        panel.controls.append(buttons([
          { text: '记录当前向心加速度', onClick: record },
          { text: '一键完成两种约束各两组', onClick() {
            for (const rr of [0, 2]) { rSeg.set(rr, true); record(); }
            modeSeg.set(1, true);
            for (const rr of [0, 2]) { rSeg.set(rr, true); record(); }
          } },
          { text: '全部重做', ghost: true, onClick: reset },
        ]).el);
        panel.controls.append(note('匀速圆周运动的加速度始终指向圆心，叫向心加速度：an=v²/r=ω²r。它不改变速度大小，只改变速度方向。线速度一定时 an 与半径成反比（双曲线），角速度一定时 an 与半径成正比（过原点直线）。'));
        readoutApi = readout([
          { key: 'r', label: '半径 r' },
          { key: 'v', label: '线速度 v' },
          { key: 'omega', label: '角速度 ω' },
          { key: 'an', label: '向心加速度 an' },
          { key: 'dir', label: '加速度方向', span: true },
          { key: 'n', label: '记录组数' },
        ]);
        rows = table(['约束条件', '半径 r', '线速度 v', '向心加速度 an']);
        panel.data.append(readoutApi.el, rows.el);
        const srcEl = panel.el.querySelector('.answer .src'); if (srcEl) { srcEl.style.minHeight = '64px'; srcEl.style.paddingRight = '76px'; }
        modeSeg.set(0, false); rSeg.set(1, false); pSlider.set(V_FIXED, false);
        refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText());
      },
      update(dt) {
        pointer.update(dt);
        phase += (window.__lbTimeScale || 1) * dt * omega() * 0.5;
        arm.rotation.y = -phase;
      },
      debug: {
        get state() { return { modeIdx, rIdx, nRec: records.size, done }; },
        qa: qaFlow(pointer, [
          { name: '真鼠标拖恒定量滑钮到 6.0', drag: knobBody, to: new THREE.Vector3(xOfParam(6), 0.025, Z_HANDLE), wait: 1 },
          { name: '点绿钮记录 v 一定第一组', tap: recBtn, wait: 1 },
          { name: '补测 v 一定第二组与 ω 一定两组', run() {
            rSeg.set(2, true); record();
            modeSeg.set(1, true); rSeg.set(0, true); record(); rSeg.set(2, true); record();
            if (!done) throw Error(`未解锁，记录 ${records.size}`);
          } },
          { name: '掀开课本结论', run() { ui.go(2); ui.el.querySelector('.flap-front').click(); if (!ui.el.querySelector('.flap.open')) throw Error('结论未打开'); } },
        ]),
      },
      dispose() { pointer.dispose(); scTex.dispose(); },
    };
  },
};
