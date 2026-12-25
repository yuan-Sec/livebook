// 必修第一册第 39–41 页，图 2.2-1「匀变速直线运动的 v-t 图像」。
// 左侧：小车沿轨道按真实 x=v0·t+½at² 运动，切换初速度 v0 与加速度 a；
// 右侧：立式大屏画 v-t 倾斜直线，斜率即 a，当前点给出 v=v0+at。
// 学生记录不同 a（含匀加速与匀减速）的 v-t 数据，验证速度随时间均匀变化。

import * as THREE from 'three';
import { paint, inked } from '../live/ink.js';
import { vtSpeed, vtPosition, vtSlope } from './kit/kinematics1D.js';
import { clamp, draggable } from './kit/interact.js';
import { buttons, seg, slider, readout, table, note } from './kit/ui.js';
import { qaFlow } from './kit/chemlesson.js';

const RAIL_X0 = -0.27, RAIL_X1 = -0.03, Z_HANDLE = 0.112;
const SCR_X = 0.145, SCR_Y = 0.122, SCR_Z = -0.04;
const X0 = -0.15, SCALE = 0.012, T_END = 6;
const sx = (x) => X0 + clamp(x, -10, 10) * SCALE;
const xOfT = (t) => RAIL_X0 + (clamp(t, 0, T_END) / T_END) * (RAIL_X1 - RAIL_X0);
const tOfX = (x) => clamp((x - RAIL_X0) / (RAIL_X1 - RAIL_X0), 0, 1) * T_END;
const V0S = [0, 5, 10], AS = [-2, 0, 2, 5];

export default {
  id: 'uniformv',
  fig: '图2.2-1',
  title: '匀变速直线运动的 v-t 图像',
  stampText: '模拟',
  predict: {
    q: '一辆小车初速度 10 m/s，加速度恒为 2 m/s²。它的 v-t 图像是什么形状？4 s 末速度是多少？',
    options: [
      '倾斜直线，18 m/s',
      '抛物线，18 m/s',
      '水平直线，10 m/s',
    ],
    answer: 0,
  },
  conclusion: {
    page: 43,
    rect: [67, 439, 380, 520],
    quote: '沿着一条直线，且加速度不变的运动，叫作匀变速直线运动……匀变速直线运动的v-t图像是一条倾斜的直线。',
    why: '加速度不变意味着相等时间间隔 Δt 内速度变化量 Δv=aΔt 相同，因此 v 随 t 线性变化：v=v₀+at，v-t 图像是一条倾斜直线，其斜率就是加速度 a。a>0 时直线向上倾斜（匀加速），a<0 时向下倾斜（匀减速），a=0 时为水平直线（匀速）。小车的实际位置由 x=x₀+v₀t+½at² 给出。',
    src: '课本第 39 页 · 第二章 第2节 匀变速直线运动的速度与时间的关系',
  },

  create(ctx) {
    const group = new THREE.Group();
    const root = new THREE.Group();
    group.add(root);
    const plate = inked(new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.006, 0.31), paint(0x2f3e4f)), { width: 0.6 });
    plate.position.set(0, 0.003, 0); root.add(plate);

    const track = inked(new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.008, 0.048), paint(0xd9e1e8)), { width: 0.4 });
    track.position.set(X0, 0.010, -0.02); root.add(track);
    for (let x = -10; x <= 10; x += 2) {
      const tick = new THREE.Mesh(new THREE.BoxGeometry(0.002, 0.005, 0.006), paint(0x64748b));
      tick.position.set(sx(x), 0.0165, -0.040); root.add(tick);
    }
    const car = inked(new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.024, 0.024), paint(0xe0912b)), { width: 0.4 });
    car.position.set(sx(0), 0.026, -0.02); root.add(car);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.012, 0.025), paint(0x26323f));
    cab.position.set(0, 0.017, 0); car.add(cab);
    // 速度指针箭头（车顶，长度随 v 变化）
    const velArrow = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.004, 0.004), paint(0x3b82c4));
    velArrow.position.set(0, 0.042, 0); car.add(velArrow);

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
    const tagV = ctx.tag('', 'pill').loc(root, X0, 0.19, -0.02);

    let ui = null, v0Idx = 1, aIdx = 2, tNow = 0, done = false;
    let v0Seg, aSeg, tSlider, readoutApi, rows;
    const records = new Map();
    const v0 = () => V0S[v0Idx], a = () => AS[aIdx];
    const v = () => vtSpeed(v0(), a(), tNow);
    const x = () => vtPosition(0, v0(), a(), tNow);

    function drawScreen() {
      sg.clearRect(0, 0, 800, 720);
      sg.fillStyle = '#fcfaf3'; sg.fillRect(0, 0, 800, 720);
      sg.strokeStyle = '#243447'; sg.lineWidth = 4; sg.strokeRect(6, 6, 788, 708);
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 25px sans-serif'; sg.textAlign = 'left';
      sg.fillText('v-t 图：v = v₀ + at（斜率 = a）', 22, 40);

      const L = 82, R = 30, T = 64, H = 270, W = 800 - L - R;
      const X = (t) => L + (t / T_END) * W;
      const Y = (vv) => T + H - ((vv + 10) / 50) * H;
      sg.strokeStyle = '#e3e6ea'; sg.lineWidth = 1.5;
      for (let vv = -10; vv <= 40; vv += 10) { sg.beginPath(); sg.moveTo(L, Y(vv)); sg.lineTo(L + W, Y(vv)); sg.stroke(); }
      sg.strokeStyle = '#2b3a4a'; sg.lineWidth = 2.5;
      sg.beginPath(); sg.moveTo(L, T - 6); sg.lineTo(L, T + H); sg.lineTo(L + W + 10, T + H); sg.stroke();
      sg.fillStyle = '#2b3a4a'; sg.font = '17px sans-serif'; sg.textAlign = 'right';
      for (let vv = -10; vv <= 40; vv += 10) sg.fillText(`${vv}`, L - 8, Y(vv) + 6);
      sg.textAlign = 'center'; sg.fillText('t / s', L + W, T + H + 28);
      sg.save(); sg.translate(26, T + H / 2); sg.rotate(-Math.PI / 2); sg.fillText('v / (m/s)', 0, 0); sg.restore();

      sg.strokeStyle = '#d9534f'; sg.lineWidth = 5;
      sg.beginPath(); sg.moveTo(X(0), Y(v0())); sg.lineTo(X(T_END), Y(vtSpeed(v0(), a(), T_END))); sg.stroke();
      sg.fillStyle = '#e0912b'; sg.beginPath(); sg.arc(X(tNow), Y(v()), 9, 0, Math.PI * 2); sg.fill();
      sg.strokeStyle = '#7b2cbf'; sg.lineWidth = 2; sg.setLineDash([5, 5]);
      sg.beginPath(); sg.moveTo(X(tNow), T); sg.lineTo(X(tNow), T + H); sg.stroke(); sg.setLineDash([]);

      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 19px sans-serif'; sg.textAlign = 'left';
      sg.fillText(`v₀ = ${v0().toFixed(1)} m/s，a = ${a().toFixed(1)} m/s²`, 24, 388);
      sg.fillText(`t = ${tNow.toFixed(2)} s → v = ${v().toFixed(2)} m/s`, 24, 420);
      sg.fillText(`x = v₀t + ½at² = ${x().toFixed(2)} m`, 24, 452);
      sg.fillText(`斜率 (v(6)-v₀)/6 = ${vtSlope(v0(), 0, vtSpeed(v0(), a(), T_END), T_END).toFixed(2)} m/s²`, 24, 484);

      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 21px sans-serif'; sg.fillText('记录：初速度、加速度、时刻与末速度', 24, 535);
      const list = [...records.values()].slice(-5);
      list.forEach((r, i) => {
        sg.font = '18px sans-serif';
        sg.fillStyle = r.a > 0 ? '#0f8a6a' : r.a < 0 ? '#c0392b' : '#3b82c4';
        sg.fillText(`v₀=${r.v0.toFixed(0)}  a=${r.a.toFixed(1)}  t=${r.t.toFixed(1)} → v=${r.v.toFixed(2)} m/s`, 24, 575 + i * 28);
      });
      sg.fillStyle = '#1e2c3c'; sg.font = '17px sans-serif';
      sg.fillText(`已记录 ${records.size} 组（需包含匀加速与匀减速）`, 24, 690);
      scTex.needsUpdate = true;
    }

    function refreshLook() {
      car.position.x = sx(x());
      const len = 0.006 + clamp(Math.abs(v()) / 30, 0, 1) * 0.045;
      velArrow.scale.x = len / 0.03;
      velArrow.position.x = (v() >= 0 ? 1 : -1) * (len / 2 + 0.022);
      knobBody.position.x = xOfT(tNow);
      tagV.text(`v₀=${v0()} m/s · a=${a()} m/s² · t=${tNow.toFixed(1)} s → v=${v().toFixed(1)} m/s`);
    }

    function refreshReadout() {
      if (!readoutApi) return;
      readoutApi.set('v0', `${v0().toFixed(1)} m/s`);
      readoutApi.set('a', `${a().toFixed(1)} m/s²`);
      readoutApi.set('t', `${tNow.toFixed(2)} s`);
      readoutApi.set('v', `${v().toFixed(2)} m/s`);
      readoutApi.set('x', `${x().toFixed(2)} m`);
      readoutApi.set('n', `${records.size} 组`);
    }

    function setT(t, sync = true) {
      tNow = clamp(t, 0, T_END);
      if (sync) tSlider?.set(tNow, false);
      refreshLook(); drawScreen(); refreshReadout();
    }

    function record() {
      records.set(`${v0()}:${a()}:${tNow.toFixed(2)}`, { v0: v0(), a: a(), t: tNow, v: v(), x: x() });
      rows.add([`${v0()} m/s`, `${a()} m/s²`, `${tNow.toFixed(2)} s`, `${v().toFixed(2)} m/s`]);
      ui?.status(`已记录 v₀=${v0()} m/s、a=${a()} m/s²、t=${tNow.toFixed(2)} s → v=${v().toFixed(2)} m/s。`);
      drawScreen(); refreshReadout();
      const all = [...records.values()];
      if (!done && all.length >= 3 && all.some((r) => r.a > 0) && all.some((r) => r.a < 0)) {
        done = true; ui?.unlock();
        ui?.observePrediction(`v-t 图像是一条倾斜直线，斜率就是恒定的加速度 a；v=v₀+at，匀加速向上倾斜、匀减速向下倾斜。`);
      }
    }

    function guideText() {
      return `当前 v₀=${v0()} m/s，a=${a()} m/s²，t=${tNow.toFixed(2)} s。切换初速度与加速度、拖时间滑钮并点绿钮记录。目标：≥3 组数据，且既有匀加速(a>0)又有匀减速(a<0)。`;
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
      taps: [{ obj: recBtn, hint: '点一下：记录 v-t 数据', onTap: () => record() }],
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
        aSeg = seg('恒定加速度 a', AS.map((a) => `${a} m/s²`), (v, i) => { aIdx = i; refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText()); }, { value: 2 });
        tSlider = slider('时刻 t（也可拖 3D 滑钮）', { min: 0, max: T_END, step: 0.1, value: tNow, fmt: (v) => `${v.toFixed(1)} s`, onInput(v) { setT(v, false); panel.status(guideText()); } });
        panel.controls.append(v0Seg.el, aSeg.el, tSlider.el);
        panel.controls.append(buttons([
          { text: '记录当前时刻', onClick: record },
          { text: '记录加速与减速各两组', onClick() {
            v0Idx = 1; aSeg.set(2, true); setT(2); record(); setT(4); record();
            aSeg.set(0, true); setT(2); record();
          } },
          { text: '全部重做', ghost: true, onClick: reset },
        ]).el);
        panel.controls.append(note('匀变速直线运动：沿一条直线且加速度不变。由 a=Δv/Δt 得 v=v₀+at，所以 v-t 图像是一条倾斜直线，斜率即加速度。a 与 v 同向时匀加速、反向时匀减速；a=0 退化为匀速直线运动。'));
        readoutApi = readout([
          { key: 'v0', label: '初速度 v₀' },
          { key: 'a', label: '加速度 a' },
          { key: 't', label: '时刻 t' },
          { key: 'v', label: '末速度 v' },
          { key: 'x', label: '位置 x' },
          { key: 'n', label: '记录组数' },
        ]);
        rows = table(['初速度 v₀', '加速度 a', '时刻 t', '速度 v']);
        panel.data.append(readoutApi.el, rows.el);
        const srcEl = panel.el.querySelector('.answer .src'); if (srcEl) { srcEl.style.minHeight = '64px'; srcEl.style.paddingRight = '76px'; }
        v0Seg.set(1, false); aSeg.set(2, false); tSlider.set(0, false);
        refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText());
      },
      update(dt) { pointer.update(dt); },
      debug: {
        get state() { return { v0Idx, aIdx, tNow, nRec: records.size, done }; },
        qa: qaFlow(pointer, [
          { name: '真鼠标拖时间滑钮到 3.0 s', drag: knobBody, to: new THREE.Vector3(xOfT(3.0), 0.025, Z_HANDLE), wait: 1 },
          { name: '点绿钮记录匀加速', tap: recBtn, wait: 1 },
          { name: '切到 a=-2 并记录匀减速，再补一组', run() {
            aSeg.set(0, true); record(); tSlider.set(5, true); record();
            if (!done) throw Error(`未解锁，记录 ${records.size}`);
          } },
          { name: '掀开课本结论', run() { ui.go(2); ui.el.querySelector('.flap-front').click(); if (!ui.el.querySelector('.flap.open')) throw Error('结论未打开'); } },
        ]),
      },
      dispose() { pointer.dispose(); scTex.dispose(); },
    };
  },
};
