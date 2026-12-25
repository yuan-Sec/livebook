// 必修第一册第 27–30 页，图 1.4-2「从 v-t 图像看物体的加速度」。
// 左侧：小汽车与火车从 0 加速到相同速度 100 km/h，调各自所用 Δt，看谁“速度变化得快”；
// 右侧：立式大屏画两条 v-t 直线，斜率就是加速度 a=Δv/Δt，并附“速度大≠加速度大”对照。
// 学生记录同 Δv 不同 Δt 的两组加速度，再判定两个反例，理解加速度是速度的变化率。

import * as THREE from 'three';
import { paint, inked } from '../live/ink.js';
import { acceleration, vtSpeed } from './kit/kinematics1D.js';
import { clamp, draggable } from './kit/interact.js';
import { buttons, seg, slider, readout, table, note } from './kit/ui.js';
import { qaFlow } from './kit/chemlesson.js';

const RAIL_X0 = -0.27, RAIL_X1 = -0.03, Z_HANDLE = 0.112;
const SCR_X = 0.145, SCR_Y = 0.122, SCR_Z = -0.04;
const X0 = -0.15, SCALE = 0.022;
const V_TARGET = 100 / 3.6; // 100 km/h = 27.78 m/s
const sx = (x) => X0 + x * SCALE;
const xOfT = (t) => RAIL_X0 + (clamp(t, 0, 1)) * (RAIL_X1 - RAIL_X0);
const tOfX = (x) => clamp((x - RAIL_X0) / (RAIL_X1 - RAIL_X0), 0, 1);

export default {
  id: 'acceleration',
  fig: '图1.4-2',
  title: '从 v-t 图像看物体的加速度',
  stampText: '模拟',
  predict: {
    q: '小汽车 10 s 内从 0 加速到 100 km/h，火车用 300 s 达到同样速度。两者哪个“速度变化大”？哪个加速度大？',
    options: [
      '速度变化量相同，小汽车加速度大',
      '小汽车速度变化量大，加速度也大',
      '两者加速度相同',
    ],
    answer: 0,
  },
  conclusion: {
    page: 33,
    rect: [67, 75, 375, 135],
    quote: 'Δv与Δt之比为加速度，其比值为该直线的斜率。因此，由v-t图像中图线的倾斜程度可以判断加速度的大小。',
    why: '加速度 a=Δv/Δt 描述速度变化的快慢，是速度的变化率，单位 m/s²。小汽车与火车速度变化量都约 27.78 m/s，但小汽车用 10 s、火车用 300 s，故 a车≈2.78 m/s²、a火车≈0.093 m/s²，在 v-t 图上表现为小汽车直线更陡。加速度与速度大小没有必然关系：匀速侦察机 v≈1000 m/s 而 a=0；枪筒里的子弹初速近 0 而 a 可达 5×10⁵ m/s²。加速度方向与速度变化量 Δv 方向相同。',
    src: '课本第 29 页 · 第一章 第4节 速度变化快慢的描述——加速度',
  },

  create(ctx) {
    const group = new THREE.Group();
    const root = new THREE.Group();
    group.add(root);

    const plate = inked(new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.006, 0.31), paint(0x2f3e4f)), { width: 0.6 });
    plate.position.set(0, 0.003, 0); root.add(plate);

    // 左：两条并排车道与两辆车
    for (const z of [-0.052, 0.016]) {
      const road = inked(new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.006, 0.028), paint(0xd9e1e8)), { width: 0.4 });
      road.position.set(X0, 0.009, z); root.add(road);
    }
    const carA = inked(new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.024, 0.020), paint(0xe0912b)), { width: 0.4 });
    carA.position.set(sx(-6), 0.024, -0.052); root.add(carA);
    const carB = inked(new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.022, 0.020), paint(0x3b82c4)), { width: 0.4 });
    carB.position.set(sx(-6), 0.023, 0.016); root.add(carB);
    for (const [car, x] of [[carA, -6], [carB, -6]]) {
      const top = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.010, 0.021), paint(0x26323f));
      top.position.set(0, 0.017, 0); car.add(top);
      void x;
    }

    // 进度滑钮 + 记录圆钮
    const railBase = inked(new THREE.Mesh(new THREE.BoxGeometry(RAIL_X1 - RAIL_X0 + 0.03, 0.008, 0.036), paint(0xd9e1e8)), { width: 0.4 });
    railBase.position.set((RAIL_X0 + RAIL_X1) / 2, 0.010, Z_HANDLE); root.add(railBase);
    const railBar = new THREE.Mesh(new THREE.BoxGeometry(RAIL_X1 - RAIL_X0 + 0.01, 0.003, 0.008), paint(0x64748b));
    railBar.position.set((RAIL_X0 + RAIL_X1) / 2, 0.0155, Z_HANDLE); root.add(railBar);
    const knobBody = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.022, 24), new THREE.MeshStandardMaterial({ color: 0xff8c38, roughness: 0.35 })), { width: 0.5 });
    knobBody.position.set(xOfT(0.5), 0.025, Z_HANDLE); root.add(knobBody);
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

    const tagV = ctx.tag('', 'pill').loc(root, X0, 0.19, -0.02);

    // 状态：A 小汽车固定 10 s，B 火车时间可调 10~300 s；u 为时间进度（相对各自 Δt）
    let ui = null, dtB = 300, u = 0.5, caseIdx = 0, done = false;
    let dtSeg, uSlider, caseSeg, readoutApi, rows;
    const records = new Map();
    const judged = new Set();
    const aA = acceleration(0, V_TARGET, 10);
    const aB = acceleration(0, V_TARGET, dtB);
    const CASES = [
      { name: '高空侦察机匀速 v≈1000 m/s', v: 1000, a: 0, bigA: false },
      { name: '枪筒内子弹起步 v≈0，a≈5×10⁵ m/s²', v: 0.1, a: 5e5, bigA: true },
      { name: '匀速高铁 v=300 km/h', v: 83.3, a: 0, bigA: false },
    ];

    function drawScreen() {
      sg.clearRect(0, 0, 800, 720);
      sg.fillStyle = '#fcfaf3'; sg.fillRect(0, 0, 800, 720);
      sg.strokeStyle = '#243447'; sg.lineWidth = 4; sg.strokeRect(6, 6, 788, 708);
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 25px sans-serif'; sg.textAlign = 'left';
      sg.fillText('v-t 图：斜率 = 加速度 a = Δv/Δt', 22, 40);

      const L = 82, R = 30, T = 64, H = 270, W = 800 - L - R;
      const tMax = Math.max(10, dtB);
      const X = (t) => L + (t / tMax) * W;
      const Y = (v) => T + H - (v / 32) * H;
      sg.strokeStyle = '#e3e6ea'; sg.lineWidth = 1.5;
      for (let v = 0; v <= 32; v += 8) { sg.beginPath(); sg.moveTo(L, Y(v)); sg.lineTo(L + W, Y(v)); sg.stroke(); }
      sg.strokeStyle = '#2b3a4a'; sg.lineWidth = 2.5;
      sg.beginPath(); sg.moveTo(L, T - 6); sg.lineTo(L, T + H); sg.lineTo(L + W + 10, T + H); sg.stroke();
      sg.fillStyle = '#2b3a4a'; sg.font = '17px sans-serif'; sg.textAlign = 'right';
      for (let v = 0; v <= 32; v += 8) sg.fillText(`${v}`, L - 8, Y(v) + 6);
      sg.textAlign = 'center'; sg.fillText('t / s', L + W, T + H + 28);
      sg.save(); sg.translate(26, T + H / 2); sg.rotate(-Math.PI / 2); sg.fillText('v / (m/s)', 0, 0); sg.restore();

      // 两条加速直线（终点速度均为 100 km/h = 27.78 m/s）
      sg.strokeStyle = '#d9534f'; sg.lineWidth = 5;
      sg.beginPath(); sg.moveTo(X(0), Y(0)); sg.lineTo(X(10), Y(V_TARGET)); sg.stroke();
      sg.strokeStyle = '#3b82c4'; sg.lineWidth = 5;
      sg.beginPath(); sg.moveTo(X(0), Y(0)); sg.lineTo(X(dtB), Y(V_TARGET)); sg.stroke();
      sg.fillStyle = '#d9534f'; sg.beginPath(); sg.arc(X(10 * u), Y(vtSpeed(0, aA, 10 * u)), 9, 0, Math.PI * 2); sg.fill();
      sg.fillStyle = '#3b82c4'; sg.beginPath(); sg.arc(X(dtB * u), Y(vtSpeed(0, aB, dtB * u)), 9, 0, Math.PI * 2); sg.fill();

      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 19px sans-serif'; sg.textAlign = 'left';
      sg.fillText(`红线 小汽车：Δt=10 s → a = ${aA.toFixed(3)} m/s²`, 24, 388);
      sg.fillText(`蓝线 火车：Δt=${dtB.toFixed(0)} s → a = ${aB.toFixed(3)} m/s²`, 24, 420);
      sg.fillText(`两者 Δv 相同 (27.78 m/s)，斜率不同 → 加速度不同`, 24, 452);

      // 下半：速度大 ≠ 加速度大
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 21px sans-serif'; sg.fillText('速度大，加速度不一定大', 24, 500);
      const c = CASES[caseIdx];
      sg.font = '19px sans-serif'; sg.fillText(`情境 ${caseIdx + 1}：${c.name}`, 24, 542);
      sg.fillStyle = '#d9534f'; sg.font = 'bold 22px sans-serif';
      sg.fillText(`速度 v = ${c.v >= 100 ? c.v.toFixed(0) : c.v.toFixed(2)} m/s`, 24, 584);
      sg.fillStyle = '#0f8a6a';
      sg.fillText(`加速度 a = ${c.a === 0 ? '0' : c.a.toExponential(1)} m/s²`, 24, 620);
      sg.fillStyle = '#1e2c3c'; sg.font = '17px sans-serif';
      sg.fillText(c.a === 0 ? '→ 速度再大，只要不变，加速度就是 0' : '→ 速度再小，只要变化极快，加速度可以极大', 24, 656);
      sg.fillText(`已记录 ${records.size} 组 · 已判定 ${judged.size} 个反例`, 24, 690);
      scTex.needsUpdate = true;
    }

    function refreshLook() {
      // 画面位移按真实 x = ½at² 取一小段代表距离，归一化到轨道宽度内
      const xA = -6 + 11 * (u * u);
      const xB = -6 + 11 * (u * u); // 同进度、同 Δv、同位移，只时间长短不同
      carA.position.x = sx(xA);
      carB.position.x = sx(xB);
      knobBody.position.x = xOfT(u);
      tagV.text(`Δv=100 km/h：小汽车 a=${aA.toFixed(2)} / 火车 a=${aB.toFixed(3)} m/s²`);
    }

    function refreshReadout() {
      if (!readoutApi) return;
      readoutApi.set('aA', `${aA.toFixed(3)} m/s²`);
      readoutApi.set('aB', `${aB.toFixed(3)} m/s²`);
      readoutApi.set('ratio', `${(aA / aB).toFixed(1)} 倍`);
      readoutApi.set('vA', `${vtSpeed(0, aA, 10 * u).toFixed(2)} m/s`);
      readoutApi.set('vB', `${vtSpeed(0, aB, dtB * u).toFixed(2)} m/s`);
      readoutApi.set('n', `${records.size} 组 / ${judged.size} 判定`);
    }

    function setU(v, sync = true) {
      u = clamp(v, 0, 1);
      if (sync) uSlider?.set(u, false);
      refreshLook(); drawScreen(); refreshReadout();
    }

    function setDtB(v, sync = true) {
      dtB = clamp(v, 10, 300);
      if (sync) dtSeg?.set(v === 10 ? 0 : v === 300 ? 1 : 2, false);
      refreshLook(); drawScreen(); refreshReadout();
    }

    function record() {
      records.set(`${dtB}`, { dtA: 10, dtB, aA, aB });
      rows.add(['小汽车', '10 s', `${aA.toFixed(3)} m/s²`]);
      rows.add(['火车', `${dtB.toFixed(0)} s`, `${aB.toFixed(3)} m/s²`]);
      const c = CASES[caseIdx];
      judged.add(caseIdx);
      ui?.status(`已记录小汽车 a=${aA.toFixed(3)} m/s²、火车(Δt=${dtB.toFixed(0)} s) a=${aB.toFixed(3)} m/s²；反例「${c.name}」：v=${c.v} m/s、a=${c.a}。`);
      drawScreen(); refreshReadout();
      const recs = [...records.values()];
      if (!done && recs.length >= 2 && judged.size >= 2 && recs.some((r) => Math.abs(r.dtB - 10) < 0.1) && recs.some((r) => r.dtB > 100)) {
        done = true; ui?.unlock();
        ui?.observePrediction(`速度变化量相同，所用时间越短加速度越大，v-t 直线越陡；加速度是速度的变化率，与速度本身大小无关（匀速飞机 a=0，起步子弹 a 极大）。`);
      }
    }

    function guideText() {
      return `小汽车固定 10 s 达 100 km/h，火车用时 ${dtB.toFixed(0)} s。切换火车用时、拖进度滑钮并点绿色圆钮记录；切换下方情境记录反例。目标：记满 2 组不同 Δt，且判定 ≥2 个“速度大≠加速度大”情境。`;
    }

    function reset() {
      records.clear(); judged.clear(); done = false; rows?.clear();
      dtB = 300; u = 0.5; caseIdx = 0;
      dtSeg?.set(1, false); uSlider?.set(0.5, false); caseSeg?.set(0, false);
      refreshLook(); drawScreen(); refreshReadout(); ui?.status(guideText()); ui?.relock();
    }

    const pointer = draggable(root, [
      {
        obj: knobBody, plane: 'xy', offset: Z_HANDLE,
        hint: () => `左右拖：加速进度（当前 ${(u * 100).toFixed(0)}%）`,
        onDrag(p) { setU(tOfX(p.x)); },
        onEnd() { ui?.status(guideText()); },
      },
    ], {
      tip: ctx.tag('', 'pill'),
      taps: [{ obj: recBtn, hint: '点一下：记录加速度并判定反例', onTap: () => record() }],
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
        dtSeg = seg('火车提速到 100 km/h 所用时间 Δt', ['10 s（与小汽车同样快）', '300 s（课本情境）', '60 s（中间情形）'], (v, i) => { setDtB([10, 300, 60][i], false); panel.status(guideText()); }, { value: 1 });
        caseSeg = seg('“速度大≠加速度大”情境', CASES.map((c) => c.name), (v, i) => { caseIdx = i; drawScreen(); }, { value: 0 });
        uSlider = slider('加速进度（也可拖 3D 滑钮）', { min: 0, max: 1, step: 0.05, value: u, fmt: (v) => `${(v * 100).toFixed(0)}%`, onInput(v) { setU(v, false); panel.status(guideText()); } });
        panel.controls.append(dtSeg.el, caseSeg.el, uSlider.el);
        panel.controls.append(buttons([
          { text: '记录当前加速度 + 反例', onClick: record },
          { text: '一键测 10 s 与 300 s 并记录', onClick() {
            setDtB(10); record(); setDtB(300); record();
            for (let i = 0; i < 2; i++) { caseSeg.set(i, true); record(); }
          } },
          { text: '全部重做', ghost: true, onClick: reset },
        ]).el);
        panel.controls.append(note('加速度 a=Δv/Δt 是速度的变化率，单位 m/s²，是矢量：方向与速度变化量 Δv 相同。在 v-t 图像中，图线斜率即加速度，倾斜越陡加速度越大。速度大不代表加速度大（匀速飞机 a=0），速度小也不代表加速度小（枪筒内子弹起步 a≈5×10⁵ m/s²）。'));
        readoutApi = readout([
          { key: 'aA', label: '小汽车加速度' },
          { key: 'aB', label: '火车加速度' },
          { key: 'ratio', label: '加速度之比' },
          { key: 'vA', label: '小汽车当前速度' },
          { key: 'vB', label: '火车当前速度' },
          { key: 'n', label: '记录/判定' },
        ]);
        rows = table(['对象', '加速时间 Δt', '加速度 a']);
        panel.data.append(readoutApi.el, rows.el);
        const srcEl = panel.el.querySelector('.answer .src'); if (srcEl) { srcEl.style.minHeight = '64px'; srcEl.style.paddingRight = '76px'; }
        dtSeg.set(1, false); caseSeg.set(0, false); uSlider.set(0.5, false);
        refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText());
      },
      update(dt) { pointer.update(dt); },
      debug: {
        get state() { return { dtB, u, nRec: records.size, nJudged: judged.size, done }; },
        qa: qaFlow(pointer, [
          { name: '真鼠标拖加速进度滑钮到 80%', drag: knobBody, to: new THREE.Vector3(xOfT(0.8), 0.025, Z_HANDLE), wait: 1 },
          { name: '记录 300 s 火车与反例', tap: recBtn, wait: 1 },
          { name: '切到 10 s 并记录第二个反例', run() {
            dtSeg.set(0, true); record(); caseSeg.set(1, true); record();
            if (!done) throw Error(`未解锁：记录 ${records.size}，判定 ${judged.size}`);
          } },
          { name: '掀开课本结论', run() { ui.go(2); ui.el.querySelector('.flap-front').click(); if (!ui.el.querySelector('.flap.open')) throw Error('结论未打开'); } },
        ]),
      },
      dispose() { pointer.dispose(); scTex.dispose(); },
    };
  },
};
