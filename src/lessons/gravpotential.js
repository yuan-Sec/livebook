// 必修第二册第 79–82 页，图 8.2-1「研究物体运动时重力做的功」。
// 左侧：同一初末高度间切换竖直、斜面、曲线三条路径，小球沿路径运动；
// 右侧：大屏画 Ep1、Ep2、WG 与参考平面变化，验证 WG=mg(h1−h2) 与路径无关。
// 学生记录不同路径与参考平面，理解重力势能的相对性与功的绝对性。

import * as THREE from 'three';
import { paint, inked } from '../live/ink.js';
import { gravityWork, potentialEnergy } from './kit/workEnergy.js';
import { clamp, draggable } from './kit/interact.js';
import { buttons, seg, slider, readout, table, note } from './kit/ui.js';
import { qaFlow } from './kit/chemlesson.js';

const RAIL_X0 = -0.27, RAIL_X1 = -0.03, Z_HANDLE = 0.112;
const SCR_X = 0.145, SCR_Y = 0.122, SCR_Z = -0.04;
const X0 = -0.255, X1 = -0.055, Z0 = -0.02, HMIN = 2, HMAX = 8;
const xOfH = (h) => RAIL_X0 + (clamp(h, HMIN, HMAX) - HMIN) / (HMAX - HMIN) * (RAIL_X1 - RAIL_X0);
const hOfX = (x) => HMIN + clamp((x - RAIL_X0) / (RAIL_X1 - RAIL_X0), 0, 1) * (HMAX - HMIN);
const REFS = [0, 1.5, 3.0];

export default {
  id: 'gravpotential',
  fig: '图8.2-1',
  title: '研究物体运动时重力做的功',
  stampText: '模拟',
  predict: {
    q: '把同一物体从同一高度降到同一低处，沿竖直、斜面或曲面，重力做的功相同吗？',
    options: ['竖直最大', '斜面最大', '都一样'],
    answer: 2,
  },
  conclusion: {
    page: 84,
    rect: [220, 160, 530, 205],
    quote: '物体运动时，重力对它做的功只跟它的起点和终点的位置有关，而跟物体运动的路径无关。',
    why: '把路径分成许多小段，每小段重力做功 mgΔh，累加得 WG=mg(h1−h2)=mgh1−mgh2=Ep1−Ep2，与路径和是否光滑无关。Ep=mgh 是相对所选参考平面的量，参考平面改变时 Ep1、Ep2 都平移同一常量，但差值 ΔEp 与 WG 不变。发生弹性形变的物体还具有弹性势能。',
    src: '课本第 80 页 · 第八章 第2节 重力势能',
  },

  create(ctx) {
    const group = new THREE.Group();
    const root = new THREE.Group();
    group.add(root);
    const plate = inked(new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.006, 0.31), paint(0x2f3e4f)), { width: 0.6 });
    plate.position.set(0, 0.003, 0); root.add(plate);

    const ground = inked(new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.006, 0.16), paint(0xd9e1e8)), { width: 0.4 });
    ground.position.set(-0.15, 0.009, Z0); root.add(ground);
    const pill = inked(new THREE.Mesh(new THREE.SphereGeometry(0.011, 20, 16), new THREE.MeshStandardMaterial({ color: 0xe0912b, roughness: 0.4 })), { width: 0.4 });
    pill.position.set(X0, 0.03, Z0); root.add(pill);
    const refLine = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.002, 0.003), paint(0xc0392b));
    refLine.position.set(-0.15, 0.014, Z0 + 0.055); root.add(refLine);
    const tagH = ctx.tag('', 'pill').loc(root, -0.15, 0.19, Z0);
    const pathCurve = { pts: [] };
    const pathMesh = new THREE.Mesh(new THREE.BufferGeometry(), paint(0x3b82c4));
    root.add(pathMesh);

    const railBase = inked(new THREE.Mesh(new THREE.BoxGeometry(RAIL_X1 - RAIL_X0 + 0.03, 0.008, 0.036), paint(0xd9e1e8)), { width: 0.4 });
    railBase.position.set((RAIL_X0 + RAIL_X1) / 2, 0.010, Z_HANDLE); root.add(railBase);
    const railBar = new THREE.Mesh(new THREE.BoxGeometry(RAIL_X1 - RAIL_X0 + 0.01, 0.003, 0.008), paint(0x64748b));
    railBar.position.set((RAIL_X0 + RAIL_X1) / 2, 0.0155, Z_HANDLE); root.add(railBar);
    const knobBody = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.022, 24), new THREE.MeshStandardMaterial({ color: 0xff8c38, roughness: 0.35 })), { width: 0.5 });
    knobBody.position.set(xOfH(6), 0.025, Z_HANDLE); root.add(knobBody);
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

    let ui = null, pathIdx = 0, refIdx = 0, h1 = 6, h2 = 1, m = 2, prog = 0, done = false;
    let pathSeg, refSeg, mSlider, h1Slider, h2Slider, readoutApi, rows;
    const records = new Map();
    const refH = () => REFS[refIdx];
    const Ep1 = () => potentialEnergy(m, h1 - refH());
    const Ep2 = () => potentialEnergy(m, h2 - refH());
    const WG = () => gravityWork(m, h1, h2);

    function drawScreen() {
      sg.clearRect(0, 0, 800, 720);
      sg.fillStyle = '#fcfaf3'; sg.fillRect(0, 0, 800, 720);
      sg.strokeStyle = '#243447'; sg.lineWidth = 4; sg.strokeRect(6, 6, 788, 708);
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 25px sans-serif'; sg.textAlign = 'left';
      sg.fillText('WG = mg(h₁−h₂) = Ep1 − Ep2', 22, 40);
      sg.font = 'bold 19px sans-serif';
      sg.fillText(`m=${m} kg，h₁=${h1.toFixed(1)} m，h₂=${h2.toFixed(1)} m，参考平面 ${refH().toFixed(1)} m`, 24, 78);
      sg.fillText(`WG = ${WG().toFixed(1)} J；Ep1 = ${Ep1().toFixed(1)} J，Ep2 = ${Ep2().toFixed(1)} J`, 24, 110);
      // 三条路径示意与条形图
      sg.strokeStyle = '#2b3a4a'; sg.lineWidth = 2.5;
      sg.beginPath(); sg.moveTo(60, 315); sg.lineTo(60, 150); sg.moveTo(60, 315); sg.lineTo(75, 308); sg.stroke();
      const baseY = 315, topY = 150;
      const paths = [
        (u) => [120, topY + (baseY - topY) * u],
        (u) => [120 + 200 * u, topY + (baseY - topY) * u],
        (u) => [120 + 200 * u, topY + (baseY - topY) * Math.pow(u, 0.65)],
      ];
      paths.forEach((fn, i) => {
        sg.strokeStyle = i === pathIdx ? '#d9534f' : '#a9b7c6'; sg.lineWidth = i === pathIdx ? 5 : 2;
        sg.beginPath();
        for (let j = 0; j <= 30; j++) { const [x, y] = fn(j / 30); if (j === 0) sg.moveTo(x, y); else sg.lineTo(x, y); }
        sg.stroke();
      });
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 17px sans-serif';
      sg.fillText('三条路径 WG 相同', 370, 170);
      sg.font = '16px sans-serif';
      sg.fillText('竖直 / 斜面 / 曲面：只由高度差决定', 370, 200);
      sg.fillText('参考平面改 Ep 数值，不改 ΔEp', 370, 232);
      // 能量柱
      const valMax = Math.max(1, Math.abs(Ep1()), Math.abs(Ep2()), Math.abs(WG())) * 1.15;
      const bar = (x, val, label, col) => {
        const y0 = 440, h = (val / valMax) * 160;
        sg.fillStyle = col; sg.fillRect(x, y0 - Math.max(0, h), 90, Math.abs(h));
        sg.fillStyle = '#1e2c3c'; sg.font = '16px sans-serif';
        sg.fillText(`${label} ${val.toFixed(1)}`, x, y0 + 24);
      };
      sg.strokeStyle = '#2b3a4a'; sg.beginPath(); sg.moveTo(50, 440); sg.lineTo(750, 440); sg.stroke();
      bar(90, Ep1(), 'Ep1', '#e0912b'); bar(260, Ep2(), 'Ep2', '#3b82c4');
      bar(430, -Ep2(), '−Ep2', '#8fa6bd'); bar(600, WG(), 'WG', '#2f9e6e');
      sg.font = 'bold 20px sans-serif'; sg.fillText('我的记录', 24, 520);
      [...records.values()].slice(-5).forEach((rec, i) => {
        sg.font = '17px sans-serif';
        sg.fillText(`${rec.path}：h₁=${rec.h1.toFixed(1)} 参考面=${rec.ref.toFixed(1)} → WG=${rec.WG.toFixed(1)} J，ΔEp=${rec.dEp.toFixed(1)} J`, 24, 552 + i * 26);
      });
      sg.fillStyle = '#1e2c3c'; sg.font = '17px sans-serif'; sg.fillText(`已记录 ${records.size} 组`, 24, 690);
      scTex.needsUpdate = true;
    }

    function rebuildPath() {
      const f = [0.18, 0.02, 0.55][pathIdx];
      const pts = [];
      const N = 40;
      for (let i = 0; i <= N; i++) {
        const u = i / N;
        const px = X0 + (X1 - X0) * u;
        const py = 0.014 + f * (h1 - h2) * 0.0025 + (1 - u) * (h1 - h2) * 0.007;
        const pz = Z0 + (pathIdx === 2 ? Math.sin(u * Math.PI) * 0.045 : 0);
        pts.push(new THREE.Vector3(px, py, pz));
      }
      pathCurve.pts = pts;
      pathMesh.geometry.dispose();
      pathMesh.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 42, 0.0012, 6, false);
    }

    function refreshLook() {
      const pts = pathCurve.pts;
      const idx = Math.min(pts.length - 1, Math.floor(prog * (pts.length - 1)));
      pill.position.copy(pts[idx]); pill.position.y += 0.009;
      refLine.position.y = 0.012 + refH() * 0.007;
      knobBody.position.x = xOfH(h1);
      tagH.text(`WG = ${WG().toFixed(1)} J · ΔEp = ${(Ep1() - Ep2()).toFixed(1)} J`);
    }

    function refreshReadout() {
      if (!readoutApi) return;
      readoutApi.set('WG', `${WG().toFixed(1)} J`);
      readoutApi.set('Ep1', `${Ep1().toFixed(1)} J`);
      readoutApi.set('Ep2', `${Ep2().toFixed(1)} J`);
      readoutApi.set('dEp', `${(Ep2() - Ep1()).toFixed(1)} J`);
      readoutApi.set('n', `${records.size} 组`);
    }

    function guideText() {
      return `当前${['竖直', '斜面', '曲面'][pathIdx]}路径，h₁=${h1.toFixed(1)} m、h₂=${h2.toFixed(1)} m、参考平面 ${refH().toFixed(1)} m。换路径与参考平面并点绿钮记录。`;
    }

    function setH1(val, sync = true) {
      h1 = clamp(val, HMIN, HMAX);
      if (h1 <= h2 + 0.5) { h2 = h1 - 0.5; h2Slider?.set(h2, false); }
      if (sync) h1Slider?.set(h1, false);
      rebuildPath(); refreshLook(); drawScreen(); refreshReadout();
    }
    function setPath(i) { pathIdx = i; pathSeg?.set(i, false); rebuildPath(); refreshLook(); drawScreen(); refreshReadout(); ui?.status(guideText()); }
    function setRef(i) { refIdx = i; refSeg?.set(i, false); refreshLook(); drawScreen(); refreshReadout(); ui?.status(guideText()); }

    function record() {
      records.set(`${pathIdx}:${refIdx}:${h1}:${h2}`, { path: ['竖直', '斜面', '曲面'][pathIdx], ref: refH(), h1, WG: WG(), dEp: Ep1() - Ep2() });
      rows.add([['竖直', '斜面', '曲面'][pathIdx], `${refH().toFixed(1)} m`, `${WG().toFixed(1)} J`, `${(Ep1() - Ep2()).toFixed(1)} J`]);
      ui?.status(`已记录：WG=${WG().toFixed(1)} J，ΔEp=${(Ep1() - Ep2()).toFixed(1)} J。`);
      drawScreen(); refreshReadout();
      const ps = new Set([...records.values()].map((x) => x.path));
      const rs = new Set([...records.values()].map((x) => x.ref));
      if (!done && records.size >= 3 && ps.size >= 2 && rs.size >= 2) {
        done = true; ui?.unlock();
        ui?.observePrediction('重力做功 WG=mg(h₁−h₂)=Ep1−Ep2，只由起点与终点的高度差决定，与路径和是否光滑无关；Ep=mgh 相对参考平面，换参考平面不改变势能差与重力做功。');
      }
    }

    function reset() {
      records.clear(); done = false; rows?.clear(); pathIdx = 0; refIdx = 0; h1 = 6; h2 = 1; m = 2; prog = 0;
      pathSeg?.set(0, false); refSeg?.set(0, false); mSlider?.set(2, false); h1Slider?.set(6, false); h2Slider?.set(1, false);
      rebuildPath(); refreshLook(); drawScreen(); refreshReadout(); ui?.status(guideText()); ui?.relock();
    }

    const pointer = draggable(root, [
      {
        obj: knobBody, plane: 'xy', offset: Z_HANDLE,
        hint: () => `左右拖：改起点高度 h₁（当前 ${h1.toFixed(1)} m）`,
        onDrag(p) { setH1(hOfX(p.x)); },
        onEnd() { ui?.status(guideText()); },
      },
    ], {
      tip: ctx.tag('', 'pill'),
      taps: [{ obj: recBtn, hint: '点一下：记录重力做功与势能差', onTap: () => record() }],
    });

    rebuildPath(); refreshLook(); drawScreen();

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
        pathSeg = seg('运动路径', ['竖直下落', '沿斜面', '沿曲面'], (val, i) => setPath(i), { value: 0 });
        refSeg = seg('参考平面（Ep=0 处）', ['地面 0 m', '一楼 1.5 m', '二楼 3.0 m'], (val, i) => setRef(i), { value: 0 });
        mSlider = slider('物体质量 m', { min: 1, max: 5, step: 0.5, value: m, fmt: (x) => `${x.toFixed(1)} kg`, onInput(val) { m = val; refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText()); } });
        h1Slider = slider('起点高度 h₁（也可拖 3D 滑钮）', { min: HMIN, max: HMAX, step: 0.5, value: h1, fmt: (x) => `${x.toFixed(1)} m`, onInput(val) { setH1(val, false); panel.status(guideText()); } });
        h2Slider = slider('终点高度 h₂', { min: 0, max: 3, step: 0.5, value: h2, fmt: (x) => `${x.toFixed(1)} m`, onInput(val) { h2 = clamp(val, 0, h1 - 0.5); h2Slider.set(h2, false); refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText()); } });
        panel.controls.append(pathSeg.el, refSeg.el, mSlider.el, h1Slider.el, h2Slider.el);
        panel.controls.append(buttons([
          { text: '记录当前重力做功', onClick: record },
          { text: '一键对比三路径与两参考面', onClick() {
            setPath(0); setRef(0); record(); setPath(1); record(); setRef(1); record();
          } },
          { text: '全部重做', ghost: true, onClick: reset },
        ]).el);
        panel.controls.append(note('把路径分成许多极短小段，每段重力做功 mgΔh，累加得 WG=mg(h₁−h₂)=mgh₁−mgh₂，与路径无关，也与斜面是否光滑无关。定义 Ep=mgh，就有 WG=Ep1−Ep2。重力势能是相对所选参考平面的量：换参考平面时 Ep1、Ep2 同加一个常量，但差值不变；参考平面下方 Ep 为负。'));
        readoutApi = readout([
          { key: 'WG', label: '重力做功 WG' },
          { key: 'Ep1', label: '初态势能 Ep1' },
          { key: 'Ep2', label: '末态势能 Ep2' },
          { key: 'dEp', label: '势能变化 ΔEp', span: true },
          { key: 'n', label: '记录组数' },
        ]);
        rows = table(['路径', '参考平面', '重力做功 WG', '势能减少']);
        panel.data.append(readoutApi.el, rows.el);
        const srcEl = panel.el.querySelector('.answer .src'); if (srcEl) { srcEl.style.minHeight = '64px'; srcEl.style.paddingRight = '76px'; }
        pathSeg.set(0, false); refSeg.set(0, false); mSlider.set(2, false); h1Slider.set(6, false); h2Slider.set(1, false);
        rebuildPath(); refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText());
      },
      update(dt) {
        prog = (prog + dt * (window.__lbTimeScale || 1) * 0.35) % 1;
        refreshLook(); pointer.update(dt);
      },
      debug: {
        get state() { return { pathIdx, refIdx, h1, h2, nRec: records.size, done }; },
        qa: qaFlow(pointer, [
          { name: '真鼠标拖起点高度滑钮到 8 m', drag: knobBody, to: new THREE.Vector3(xOfH(8), 0.025, Z_HANDLE), wait: 1 },
          { name: '点绿钮记录竖直路径', tap: recBtn, wait: 1 },
          { name: '补测斜面与换参考平面', run() {
            pathSeg.set(1, true); record(); refSeg.set(1, true); record();
            if (!done) throw Error(`未解锁，记录 ${records.size}`);
          } },
          { name: '掀开课本结论', run() { ui.go(2); ui.el.querySelector('.flap-front').click(); if (!ui.el.querySelector('.flap.open')) throw Error('结论未打开'); } },
        ]),
      },
      dispose() { pointer.dispose(); pathMesh.geometry.dispose(); scTex.dispose(); },
    };
  },
};
