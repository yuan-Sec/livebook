// 必修第一册第 42–44 页，图 2.3-1「利用 v-t 图像求位移」。
// 左侧：时间-速度面积板（橙色矩形 v₀t + 蓝色三角形 ½at²）随时刻增大，
// 旁边小车按真实 x=v₀t+½at² 前进；右侧：立式大屏画 v-t 着色梯形与面积核算。
// 学生改变 v₀、a、t 并记录，亲手核对“梯形面积 = 位移 x”。

import * as THREE from 'three';
import { paint, inked } from '../live/ink.js';
import { vtSpeed, vtPosition, vtTrapezoidArea } from './kit/kinematics1D.js';
import { clamp, draggable } from './kit/interact.js';
import { buttons, seg, slider, readout, table, note } from './kit/ui.js';
import { qaFlow } from './kit/chemlesson.js';

const RAIL_X0 = -0.27, RAIL_X1 = -0.03, Z_HANDLE = 0.112;
const SCR_X = 0.145, SCR_Y = 0.122, SCR_Z = -0.04;
const AX_X = -0.245, AX_Y = 0.024, AX_Z = -0.04, AX_W = 0.19, AX_H = 0.115;
const X0 = -0.15, SCALE = 0.0085, T_END = 6;
const sx = (x) => X0 + clamp(x, -16, 16) * SCALE;
const xOfT = (t) => RAIL_X0 + (clamp(t, 0, T_END) / T_END) * (RAIL_X1 - RAIL_X0);
const tOfX = (x) => clamp((x - RAIL_X0) / (RAIL_X1 - RAIL_X0), 0, 1) * T_END;
const V0S = [0, 5, 10], AS = [-2, 0, 2, 5];

export default {
  id: 'uniformx',
  fig: '图2.3-1',
  title: '利用 v-t 图像求位移',
  stampText: '模拟',
  predict: {
    q: '匀变速直线运动的 v-t 图像下，从 0 到 t 的梯形面积代表什么物理量？',
    options: [
      '位移大小',
      '加速度大小',
      '平均速度大小',
    ],
    answer: 0,
  },
  conclusion: {
    page: 46,
    rect: [220, 428, 532, 495],
    quote: '做匀变速直线运动的物体，其位移大小可以用v-t图像中着色部分的梯形面积来表示',
    why: '匀速运动的位移是 v-t 图下矩形面积 v·t。匀变速运动的速度由 v₀ 均匀变到 v，v-t 图下是梯形，面积为 ½(v₀+v)t；代入 v=v₀+at 得 x=v₀t+½at²。也可看作矩形面积 v₀t 与三角形面积 ½at² 之和（a<0 时三角形在矩形下方表示位移减少）。',
    src: '课本第 42 页 · 第二章 第3节 匀变速直线运动的位移与时间的关系',
  },

  create(ctx) {
    const group = new THREE.Group();
    const root = new THREE.Group();
    group.add(root);
    const plate = inked(new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.006, 0.31), paint(0x2f3e4f)), { width: 0.6 });
    plate.position.set(0, 0.003, 0); root.add(plate);

    // 左：竖直面积板（底边为时间轴，高为速度）
    const board = inked(new THREE.Mesh(new THREE.BoxGeometry(AX_W + 0.012, AX_H + 0.012, 0.006), paint(0x26323f)), { width: 0.4 });
    board.position.set(AX_X + AX_W / 2, AX_Y + AX_H / 2, AX_Z - 0.004); root.add(board);
    const bg = new THREE.Mesh(new THREE.PlaneGeometry(AX_W, AX_H), paint(0xfcfaf3));
    bg.position.set(AX_X + AX_W / 2, AX_Y + AX_H / 2, AX_Z); root.add(bg);
    const recMat = new THREE.MeshBasicMaterial({ color: 0xe0912b, transparent: true, opacity: 0.8 });
    const triMat = new THREE.MeshBasicMaterial({ color: 0x3b82c4, transparent: true, opacity: 0.75 });
    const rectMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), recMat); root.add(rectMesh);
    const triMesh = new THREE.Mesh(new THREE.BufferGeometry(), triMat); root.add(triMesh);

    // 下方的轨道与小车
    const track = inked(new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.008, 0.040), paint(0xd9e1e8)), { width: 0.4 });
    track.position.set(X0, 0.010, 0.065); root.add(track);
    const car = inked(new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.022, 0.022), paint(0xe0912b)), { width: 0.4 });
    car.position.set(sx(0), 0.025, 0.065); root.add(car);

    // 时间滑钮 + 记录圆钮
    const railBase = inked(new THREE.Mesh(new THREE.BoxGeometry(RAIL_X1 - RAIL_X0 + 0.03, 0.008, 0.036), paint(0xd9e1e8)), { width: 0.4 });
    railBase.position.set((RAIL_X0 + RAIL_X1) / 2, 0.010, Z_HANDLE); root.add(railBase);
    const railBar = new THREE.Mesh(new THREE.BoxGeometry(RAIL_X1 - RAIL_X0 + 0.01, 0.003, 0.008), paint(0x64748b));
    railBar.position.set((RAIL_X0 + RAIL_X1) / 2, 0.0155, Z_HANDLE); root.add(railBar);
    const knobBody = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.022, 24), new THREE.MeshStandardMaterial({ color: 0xff8c38, roughness: 0.35 })), { width: 0.5 });
    knobBody.position.set(xOfT(0), 0.025, Z_HANDLE); root.add(knobBody);
    const recBase = inked(new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.012, 0.034), paint(0x44546a)), { width: 0.4 });
    recBase.position.set(0.09, 0.012, 0.114); root.add(recBase);
    const recBtn = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.008, 24), new THREE.MeshStandardMaterial({ color: 0x2f9e6e, emissive: 0x145c3c, emissiveIntensity: 0.3 })), { width: 0.4 });
    recBtn.position.set(0.078, 0.0235, 0.114); root.add(recBtn);

    // 右：立式大屏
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
    const tagV = ctx.tag('', 'pill').loc(root, AX_X, 0.175, AX_Z);

    let ui = null, v0Idx = 1, aIdx = 2, tNow = 0, done = false;
    let v0Seg, aSeg, tSlider, readoutApi, rows;
    const records = new Map();
    const v0 = () => V0S[v0Idx], a = () => AS[aIdx];
    const v = () => vtSpeed(v0(), a(), tNow);
    const x = () => vtPosition(0, v0(), a(), tNow);
    const rectArea = () => v0() * tNow;
    const triArea = () => 0.5 * a() * tNow * tNow;
    const TMAX = 6;
    const vMaxView = () => Math.max(12, vtSpeed(v0(), a(), TMAX) * 1.15, v0() * 1.4);
    const vMinView = () => Math.min(-2, vtSpeed(v0(), a(), TMAX) * 1.05);

    function updateAreaBoard() {
      const wT = (tNow / TMAX) * AX_W;
      const yBase = AX_Y;
      const vSpan = vMaxView() - vMinView();
      const hRect = ((v0() - vMinView()) / vSpan) * AX_H;
      const hEnd = ((v() - vMinView()) / vSpan) * AX_H;
      // 矩形 v₀t
      rectMesh.scale.set(Math.max(0.0001, wT), Math.max(0.0001, hRect), 1);
      rectMesh.position.set(AX_X + wT / 2, yBase + hRect / 2, AX_Z + 0.0015);
      rectMesh.visible = tNow > 0.01 && hRect > 0.0005;
      // 三角形 ½at²（顶点为 (0,v₀)、(t,v₀)、(t,v)）
      const shape = new THREE.Shape();
      shape.moveTo(0, hRect);
      shape.lineTo(wT, hRect);
      shape.lineTo(wT, hEnd);
      shape.closePath();
      triMesh.geometry.dispose();
      triMesh.geometry = new THREE.ShapeGeometry(shape);
      triMesh.position.set(AX_X, yBase, AX_Z + 0.0025);
      triMesh.visible = tNow > 0.01 && Math.abs(hEnd - hRect) > 0.0005;
    }

    function drawScreen() {
      sg.clearRect(0, 0, 800, 720);
      sg.fillStyle = '#fcfaf3'; sg.fillRect(0, 0, 800, 720);
      sg.strokeStyle = '#243447'; sg.lineWidth = 4; sg.strokeRect(6, 6, 788, 708);
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 25px sans-serif'; sg.textAlign = 'left';
      sg.fillText('v-t 图下的梯形面积 = 位移', 22, 40);

      const L = 82, R = 30, T = 64, H = 270, W = 800 - L - R;
      const vLo = vMinView(), vHi = vMaxView();
      const X = (t) => L + (t / TMAX) * W;
      const Y = (vv) => T + H - ((vv - vLo) / (vHi - vLo)) * H;
      const step = (vHi - vLo) > 30 ? 10 : 5;
      sg.strokeStyle = '#e3e6ea'; sg.lineWidth = 1.5;
      for (let vv = Math.ceil(vLo / step) * step; vv <= vHi; vv += step) { sg.beginPath(); sg.moveTo(L, Y(vv)); sg.lineTo(L + W, Y(vv)); sg.stroke(); }
      sg.strokeStyle = '#2b3a4a'; sg.lineWidth = 2.5;
      sg.beginPath(); sg.moveTo(L, T - 6); sg.lineTo(L, T + H); sg.lineTo(L + W + 10, T + H); sg.stroke();
      sg.fillStyle = '#2b3a4a'; sg.font = '17px sans-serif'; sg.textAlign = 'right';
      for (let vv = Math.ceil(vLo / step) * step; vv <= vHi; vv += step) sg.fillText(`${vv}`, L - 8, Y(vv) + 6);
      sg.textAlign = 'center'; sg.fillText('t / s', L + W, T + H + 28);
      sg.save(); sg.translate(26, T + H / 2); sg.rotate(-Math.PI / 2); sg.fillText('v / (m/s)', 0, 0); sg.restore();

      // 着色梯形：矩形（橙）+ 三角形（蓝）
      const yv0 = Y(v0());
      const yv = Y(v());
      const zero = Y(0);
      sg.fillStyle = 'rgba(224,145,43,0.45)';
      sg.fillRect(X(0), Math.min(yv0, zero), X(tNow) - X(0), Math.abs(yv0 - zero));
      sg.fillStyle = 'rgba(59,130,196,0.45)';
      sg.beginPath(); sg.moveTo(X(0), yv0); sg.lineTo(X(tNow), yv0); sg.lineTo(X(tNow), yv); sg.closePath(); sg.fill();
      sg.strokeStyle = '#d9534f'; sg.lineWidth = 5;
      sg.beginPath(); sg.moveTo(X(0), Y(v0())); sg.lineTo(X(TMAX), Y(vtSpeed(v0(), a(), TMAX))); sg.stroke();
      sg.strokeStyle = '#7b2cbf'; sg.lineWidth = 2; sg.setLineDash([5, 5]);
      sg.beginPath(); sg.moveTo(X(tNow), T); sg.lineTo(X(tNow), T + H); sg.stroke(); sg.setLineDash([]);

      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 19px sans-serif'; sg.textAlign = 'left';
      sg.fillText(`v₀=${v0()} m/s，a=${a()} m/s²，t=${tNow.toFixed(2)} s`, 24, 388);
      sg.fillStyle = '#d9534f';
      sg.fillText(`梯形面积 = ½(v₀+v)t = ${vtTrapezoidArea(v0(), v(), tNow).toFixed(2)} m`, 24, 420);
      sg.fillStyle = '#1e2c3c';
      sg.fillText(`矩形 v₀t = ${rectArea().toFixed(2)} m + 三角形 ½at² = ${triArea().toFixed(2)} m`, 24, 452);
      sg.fillText(`公式 x = v₀t + ½at² = ${x().toFixed(2)} m（两者相等）`, 24, 484);

      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 21px sans-serif'; sg.fillText('面积核算记录', 24, 535);
      [...records.values()].slice(-5).forEach((r, i) => {
        sg.font = '18px sans-serif';
        sg.fillText(`v₀=${r.v0} a=${r.a} t=${r.t.toFixed(1)}s → 面积 ${r.area.toFixed(2)} m = x ${r.x.toFixed(2)} m`, 24, 575 + i * 28);
      });
      sg.fillStyle = '#1e2c3c'; sg.font = '17px sans-serif';
      sg.fillText(`已记录 ${records.size} 组（需包含 a>0 与 a≤0）`, 24, 690);
      scTex.needsUpdate = true;
    }

    function refreshLook() {
      updateAreaBoard();
      car.position.x = sx(x());
      knobBody.position.x = xOfT(tNow);
      tagV.text(`面积 = ½(v₀+v)t = ${vtTrapezoidArea(v0(), v(), tNow).toFixed(1)} m = 位移 x`);
    }

    function refreshReadout() {
      if (!readoutApi) return;
      readoutApi.set('rect', `${rectArea().toFixed(2)} m`);
      readoutApi.set('tri', `${triArea().toFixed(2)} m`);
      readoutApi.set('area', `${vtTrapezoidArea(v0(), v(), tNow).toFixed(2)} m`);
      readoutApi.set('x', `${x().toFixed(2)} m`);
      readoutApi.set('err', `${Math.abs(vtTrapezoidArea(v0(), v(), tNow) - x()).toExponential(1)} m`);
      readoutApi.set('n', `${records.size} 组`);
    }

    function setT(t, sync = true) {
      tNow = clamp(t, 0, T_END);
      if (sync) tSlider?.set(tNow, false);
      refreshLook(); drawScreen(); refreshReadout();
    }

    function record() {
      const area = vtTrapezoidArea(v0(), v(), tNow);
      records.set(`${v0()}:${a()}:${tNow.toFixed(2)}`, { v0: v0(), a: a(), t: tNow, area, x: x() });
      rows.add([`${v0()} m/s`, `${a()} m/s²`, `${tNow.toFixed(2)} s`, `${area.toFixed(2)} m`, `${x().toFixed(2)} m`]);
      ui?.status(`已记录：梯形面积 ${area.toFixed(2)} m，公式 x=v₀t+½at² 得 ${x().toFixed(2)} m，完全一致。`);
      drawScreen(); refreshReadout();
      const all = [...records.values()];
      if (!done && all.length >= 3 && all.some((r) => r.a > 0) && all.some((r) => r.a <= 0)) {
        done = true; ui?.unlock();
        ui?.observePrediction(`v-t 图下的梯形面积 ½(v₀+v)t 展开就是 x=v₀t+½at²，与小车实际位移完全相同；位移由面积决定，与中间速度如何变化一一对应。`);
      }
    }

    function guideText() {
      return `当前 v₀=${v0()} m/s、a=${a()} m/s²、t=${tNow.toFixed(2)} s。观察左侧橙色矩形与蓝色三角形面积之和，拖时间滑钮并点绿钮记录。目标：≥3 组，含 a>0 与 a≤0。`;
    }

    function reset() {
      records.clear(); done = false; rows?.clear();
      v0Idx = 1; aIdx = 2; tNow = 0;
      v0Seg?.set(1, false); aSeg?.set(2, false); tSlider?.set(0, false);
      refreshLook(); drawScreen(); refreshReadout(); ui?.status(guideText()); ui?.relock();
    }

    const pointer = draggable(root, [
      {
        obj: knobBody, plane: 'xy', offset: Z_HANDLE,
        hint: () => `左右拖：改时刻（当前 ${tNow.toFixed(2)} s）`,
        onDrag(p) { setT(tOfX(p.x)); },
        onEnd() { ui?.status(guideText()); },
      },
    ], {
      tip: ctx.tag('', 'pill'),
      taps: [{ obj: recBtn, hint: '点一下：记录梯形面积与位移', onTap: () => record() }],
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
        v0Seg = seg('初速度 v₀', V0S.map((v0) => `${v0} m/s`), (v, i) => { v0Idx = i; refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText()); }, { value: 1 });
        aSeg = seg('加速度 a', AS.map((a) => `${a} m/s²`), (v, i) => { aIdx = i; refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText()); }, { value: 2 });
        tSlider = slider('时刻 t（也可拖 3D 滑钮）', { min: 0, max: T_END, step: 0.1, value: tNow, fmt: (v) => `${v.toFixed(1)} s`, onInput(v) { setT(v, false); panel.status(guideText()); } });
        panel.controls.append(v0Seg.el, aSeg.el, tSlider.el);
        panel.controls.append(buttons([
          { text: '记录面积与位移', onClick: record },
          { text: '测加速、匀速、减速各一组', onClick() {
            for (const [vi, ai, t] of [[1, 2, 4], [1, 1, 3], [2, 0, 2]]) {
              v0Idx = vi; v0Seg.set(vi, false); aSeg.set(ai, true); setT(t); record();
            }
          } },
          { text: '全部重做', ghost: true, onClick: reset },
        ]).el);
        panel.controls.append(note('v-t 图像与时间轴围成的面积表示这段时间内的位移。匀变速直线运动的图像是梯形，面积 = ½(v₀+v)t = v₀t+½at²；橙色矩形对应匀速部分 v₀t，蓝色三角形对应加速（或减速）部分 ½at²。'));
        readoutApi = readout([
          { key: 'rect', label: '矩形面积 v₀t' },
          { key: 'tri', label: '三角形面积 ½at²' },
          { key: 'area', label: '梯形总面积' },
          { key: 'x', label: '公式位移 x' },
          { key: 'err', label: '两者误差' },
          { key: 'n', label: '记录组数' },
        ]);
        rows = table(['初速度', '加速度', '时刻', '梯形面积', '公式位移']);
        panel.data.append(readoutApi.el, rows.el);
        const srcEl = panel.el.querySelector('.answer .src'); if (srcEl) { srcEl.style.minHeight = '64px'; srcEl.style.paddingRight = '76px'; }
        v0Seg.set(1, false); aSeg.set(2, false); tSlider.set(0, false);
        refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText());
      },
      update(dt) { pointer.update(dt); },
      debug: {
        get state() { return { v0Idx, aIdx, tNow, nRec: records.size, done }; },
        qa: qaFlow(pointer, [
          { name: '真鼠标拖时间滑钮到 4.0 s', drag: knobBody, to: new THREE.Vector3(xOfT(4.0), 0.025, Z_HANDLE), wait: 1 },
          { name: '点绿钮记录面积', tap: recBtn, wait: 1 },
          { name: '切到 a=0 与 a=-2 各记录一组', run() {
            aSeg.set(1, true); setT(3); record();
            aSeg.set(0, true); setT(2); record();
            if (!done) throw Error(`未解锁，记录 ${records.size}`);
          } },
          { name: '掀开课本结论', run() { ui.go(2); ui.el.querySelector('.flap-front').click(); if (!ui.el.querySelector('.flap.open')) throw Error('结论未打开'); } },
        ]),
      },
      dispose() { pointer.dispose(); scTex.dispose(); },
    };
  },
};
