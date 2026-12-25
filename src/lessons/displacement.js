// 必修第一册第 15–18 页，图 1.2-5「位置坐标的变化量表示位移」。
// 左侧：一维 x 轴上同一初末位置的三条不同路径（直达 / 过冲折返 / 反向绕远），
// 拖时刻看物体位置与已走路程；右侧：立式大屏画 x-t 图、时刻与时间间隔数轴。
// 学生在不同路径的末时刻记录，看到位移 Δx=x2-x1 完全相同而路程不同。

import * as THREE from 'three';
import { paint, inked } from '../live/ink.js';
import { displacement, pathLength } from './kit/kinematics1D.js';
import { clamp, draggable } from './kit/interact.js';
import { buttons, seg, slider, readout, table, note } from './kit/ui.js';
import { qaFlow } from './kit/chemlesson.js';

const RAIL_X0 = -0.27, RAIL_X1 = -0.03, Z_HANDLE = 0.112;
const SCR_X = 0.145, SCR_Y = 0.122, SCR_Z = -0.04;
const X0 = -0.15, SCALE = 0.012, T_END = 6;
const sx = (x) => X0 + x * SCALE;
const xOfU = (u) => RAIL_X0 + (clamp(u, 0, 1)) * (RAIL_X1 - RAIL_X0);
const uOfX = (x) => clamp((x - RAIL_X0) / (RAIL_X1 - RAIL_X0), 0, 1);

// 三条路径：起点均 x=-6 m，终点均 x=+6 m，位移同为 +12 m
const PATHS = [
  { name: '直达：－6 → ＋6', pts: [-6, 6] },
  { name: '过冲折返：－6 → 9 → 6', pts: [-6, 9, 6] },
  { name: '反向绕远：－6 → －9 → 6', pts: [-6, -9, 6] },
];

function pointOnPath(pts, u) {
  const segs = [];
  let total = 0;
  for (let i = 1; i < pts.length; i++) { const d = Math.abs(pts[i] - pts[i - 1]); segs.push(d); total += d; }
  let target = clamp(u, 0, 1) * total, acc = 0;
  for (let i = 0; i < segs.length; i++) {
    if (target <= acc + segs[i] || i === segs.length - 1) {
      const f = segs[i] > 0 ? clamp((target - acc) / segs[i], 0, 1) : 0;
      return pts[i] + (pts[i + 1] - pts[i]) * f;
    }
    acc += segs[i];
  }
  return pts[pts.length - 1];
}

export default {
  id: 'displacement',
  fig: '图1.2-5',
  title: '位置坐标的变化量表示位移',
  stampText: '模拟',
  predict: {
    q: '从 A 点出发到 B 点，走直线或绕一大圈再回到 B，两次的位移与路程分别怎样？',
    options: [
      '位移相同，路程不同',
      '位移不同，路程相同',
      '位移和路程都相同',
    ],
    answer: 0,
  },
  conclusion: {
    page: 20,
    rect: [220, 475, 532, 560],
    quote: '由初位置指向末位置的有向线段能准确地描述旅行者位置的变化。只要物体的初、末位置确定，这个有向线段就是确定的，它不因路径的不同而改变。',
    why: '位移是由初位置指向末位置的有向线段，是矢量，既有大小又有方向；一维直线运动中 Δx=x2-x1，正负表示方向。路程是运动轨迹的长度，是标量，只有大小。时刻在时间轴上用点表示，时间间隔用线段表示。三条路径的初末位置都是 -6 m → +6 m，故位移都是 +12 m，而路程分别为 12 m、27 m、21 m。',
    src: '课本第 16 页 · 第一章 第2节 时间 位移',
  },

  create(ctx) {
    const group = new THREE.Group();
    const root = new THREE.Group();
    group.add(root);

    const plate = inked(new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.006, 0.31), paint(0x2f3e4f)), { width: 0.6 });
    plate.position.set(0, 0.003, 0); root.add(plate);

    // 一维 x 轴与刻度
    const track = inked(new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.008, 0.048), paint(0xd9e1e8)), { width: 0.4 });
    track.position.set(X0, 0.010, -0.02); root.add(track);
    for (let x = -10; x <= 10; x += 2) {
      const tick = new THREE.Mesh(new THREE.BoxGeometry(0.002, 0.005, 0.006), paint(0x64748b));
      tick.position.set(sx(x), 0.0165, -0.040); root.add(tick);
    }
    const startPin = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.03, 12), paint(0x2f9e6e));
    startPin.position.set(sx(-6), 0.029, -0.02); root.add(startPin);
    const endPin = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.03, 12), paint(0xc0392b));
    endPin.position.set(sx(6), 0.029, -0.02); root.add(endPin);
    // 位移有向线段（始终由初位置指向末位置）
    const arrow = new THREE.Mesh(new THREE.BoxGeometry(sx(6) - sx(-6), 0.004, 0.004), paint(0x7b2cbf));
    arrow.position.set((sx(-6) + sx(6)) / 2, 0.064, -0.02); root.add(arrow);
    const arrowHead = new THREE.Mesh(new THREE.ConeGeometry(0.008, 0.018, 12), paint(0x7b2cbf));
    arrowHead.rotation.z = -Math.PI / 2; arrowHead.position.set(sx(6), 0.064, -0.02); root.add(arrowHead);
    // 运动小球
    const ball = inked(new THREE.Mesh(new THREE.SphereGeometry(0.014, 20, 16), new THREE.MeshStandardMaterial({ color: 0xe0912b, roughness: 0.35 })), { width: 0.4 });
    ball.position.set(sx(-6), 0.032, -0.02); root.add(ball);

    // 进度滑钮 + 记录圆钮
    const railBase = inked(new THREE.Mesh(new THREE.BoxGeometry(RAIL_X1 - RAIL_X0 + 0.03, 0.008, 0.036), paint(0xd9e1e8)), { width: 0.4 });
    railBase.position.set((RAIL_X0 + RAIL_X1) / 2, 0.010, Z_HANDLE); root.add(railBase);
    const railBar = new THREE.Mesh(new THREE.BoxGeometry(RAIL_X1 - RAIL_X0 + 0.01, 0.003, 0.008), paint(0x64748b));
    railBar.position.set((RAIL_X0 + RAIL_X1) / 2, 0.0155, Z_HANDLE); root.add(railBar);
    const knobBody = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.022, 24), new THREE.MeshStandardMaterial({ color: 0xff8c38, roughness: 0.35 })), { width: 0.5 });
    knobBody.position.set(xOfU(0), 0.025, Z_HANDLE); root.add(knobBody);
    const recBase = inked(new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.012, 0.034), paint(0x44546a)), { width: 0.4 });
    recBase.position.set(0.09, 0.012, 0.114); root.add(recBase);
    const recBtn = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.008, 24), new THREE.MeshStandardMaterial({ color: 0x2f9e6e, emissive: 0x145c3c, emissiveIntensity: 0.3 })), { width: 0.4 });
    recBtn.position.set(0.078, 0.0235, 0.114); root.add(recBtn);

    // 立式大屏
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

    let ui = null, pathIdx = 0, u = 0, done = false;
    let pathSeg, uSlider, readoutApi, rows;
    const records = new Map();
    const path = () => PATHS[pathIdx];
    const curX = () => pointOnPath(path().pts, u);
    const curT = () => u * T_END;
    const curPathLen = () => pathLength(path().pts) * u;
    const totalPathLen = () => pathLength(path().pts);

    function drawScreen() {
      sg.clearRect(0, 0, 800, 720);
      sg.fillStyle = '#fcfaf3'; sg.fillRect(0, 0, 800, 720);
      sg.strokeStyle = '#243447'; sg.lineWidth = 4; sg.strokeRect(6, 6, 788, 708);
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 25px sans-serif'; sg.textAlign = 'left';
      sg.fillText('x-t 图与位移 / 路程', 22, 40);

      const L = 82, R = 30, T = 64, H = 270, W = 800 - L - R;
      const X = (t) => L + (t / T_END) * W;
      const Y = (x) => T + H / 2 - (x / 12) * (H / 2);
      sg.strokeStyle = '#e3e6ea'; sg.lineWidth = 1.5;
      for (let x = -12; x <= 12; x += 6) { sg.beginPath(); sg.moveTo(L, Y(x)); sg.lineTo(L + W, Y(x)); sg.stroke(); }
      sg.strokeStyle = '#2b3a4a'; sg.lineWidth = 2.5;
      sg.beginPath(); sg.moveTo(L, T - 6); sg.lineTo(L, T + H); sg.lineTo(L + W + 10, T + H); sg.stroke();
      sg.fillStyle = '#2b3a4a'; sg.font = '17px sans-serif'; sg.textAlign = 'right';
      for (let x = -12; x <= 12; x += 6) sg.fillText(`${x}`, L - 8, Y(x) + 6);
      sg.textAlign = 'center'; sg.fillText('t / s', L + W, T + H + 28);
      sg.save(); sg.translate(26, T + H / 2); sg.rotate(-Math.PI / 2); sg.fillText('x / m', 0, 0); sg.restore();

      const pts = path().pts, segLens = [];
      let tot = 0;
      for (let i = 1; i < pts.length; i++) { const d = Math.abs(pts[i] - pts[i - 1]); segLens.push(d); tot += d; }
      sg.strokeStyle = '#3b82c4'; sg.lineWidth = 4; sg.beginPath();
      sg.moveTo(X(0), Y(pts[0]));
      let accT = 0;
      for (let i = 0; i < segLens.length; i++) {
        accT += (segLens[i] / tot) * T_END;
        sg.lineTo(X(accT), Y(pts[i + 1]));
      }
      sg.stroke();
      sg.fillStyle = '#e0912b'; sg.beginPath(); sg.arc(X(curT()), Y(curX()), 9, 0, Math.PI * 2); sg.fill();
      sg.strokeStyle = '#7b2cbf'; sg.lineWidth = 2; sg.setLineDash([5, 5]);
      sg.beginPath(); sg.moveTo(X(0), Y(-6)); sg.lineTo(X(T_END), Y(-6));
      sg.moveTo(X(0), Y(6)); sg.lineTo(X(T_END), Y(6)); sg.stroke(); sg.setLineDash([]);

      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 19px sans-serif'; sg.textAlign = 'left';
      sg.fillText(`当前 x = ${curX().toFixed(2)} m · t = ${curT().toFixed(2)} s`, 24, 386);
      sg.fillText(`位移 Δx = x₂-x₁ = +12.0 m（紫色虚线，三条路径都相同）`, 24, 418);
      sg.fillStyle = '#c0392b'; sg.font = 'bold 19px sans-serif';
      sg.fillText(`本路径已走的路程 s = ${curPathLen().toFixed(2)} m`, 24, 450);

      // 下半：时间数轴——时刻是点、时间间隔是线段
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 21px sans-serif'; sg.fillText('时刻（点）与时间间隔（线段）', 24, 500);
      const ax0 = 40, ax1 = 760, ay = 560;
      sg.strokeStyle = '#2b3a4a'; sg.lineWidth = 3;
      sg.beginPath(); sg.moveTo(ax0, ay); sg.lineTo(ax1, ay); sg.stroke();
      for (let k = 0; k <= 6; k++) {
        const px = ax0 + (k / 6) * (ax1 - ax0 - 20);
        sg.beginPath(); sg.moveTo(px, ay - 10); sg.lineTo(px, ay + 10); sg.stroke();
        sg.fillStyle = '#2b3a4a'; sg.font = '16px sans-serif'; sg.textAlign = 'center';
        sg.fillText(`${k} s`, px, ay + 32);
      }
      sg.fillStyle = '#0f8a6a'; sg.fillRect(ax0, ay - 7, (curT() / T_END) * (ax1 - ax0 - 20), 14);
      sg.fillStyle = '#0f8a6a'; sg.font = 'bold 18px sans-serif'; sg.textAlign = 'left';
      sg.fillText(`绿色线段 = 0 到 ${curT().toFixed(2)} s 的时间间隔；橙色点 = ${curT().toFixed(2)} s 这一时刻`, 24, 630);
      sg.fillStyle = '#1e2c3c'; sg.fillText(`已记录 ${records.size} 组（不同路径末时刻的位移均为 +12 m）`, 24, 676);
      scTex.needsUpdate = true;
    }

    function refreshLook() {
      ball.position.x = sx(curX());
      knobBody.position.x = xOfU(u);
      tagV.text(`${path().name} · x=${curX().toFixed(1)} m · 路程 ${curPathLen().toFixed(1)} m`);
    }

    function refreshReadout() {
      if (!readoutApi) return;
      readoutApi.set('t', `${curT().toFixed(2)} s`);
      readoutApi.set('x', `${curX().toFixed(2)} m`);
      readoutApi.set('dx', `${displacement(-6, curX()).toFixed(2)} m`);
      readoutApi.set('s', `${curPathLen().toFixed(2)} m`);
      readoutApi.set('total', `${totalPathLen().toFixed(1)} m`);
      readoutApi.set('n', `${records.size} 组`);
    }

    function setU(v, sync = true) {
      u = clamp(v, 0, 1);
      if (sync) uSlider?.set(u, false);
      refreshLook(); drawScreen(); refreshReadout();
    }

    function record() {
      const key = `${pathIdx}:${Math.round(u * 100)}`;
      records.set(key, { path: path().name, dx: displacement(-6, curX()), s: curPathLen() });
      rows.add([path().name, `${curT().toFixed(2)} s`, `${displacement(-6, curX()).toFixed(1)} m`, `${curPathLen().toFixed(1)} m`]);
      ui?.status(`已记录【${path().name}】：位移 ${displacement(-6, curX()).toFixed(1)} m，路程 ${curPathLen().toFixed(1)} m。`);
      drawScreen(); refreshReadout();
      const all = [...records.values()];
      const sameEnd = all.filter((r) => Math.abs(r.dx - 12) < 0.05);
      if (!done && records.size >= 3 && sameEnd.length >= 2 && new Set(sameEnd.map((r) => r.path)).size >= 2 && new Set(sameEnd.map((r) => Math.round(r.s))).size >= 2) {
        done = true; ui?.unlock();
        ui?.observePrediction(`三条路径的末位置都是 +6 m，位移都是 +12 m，而路程各不相同：位移只由初末位置决定，路程由实际路径决定。`);
      }
    }

    function guideText() {
      return `当前【${path().name}】。拖橙色滑钮推进运动（1 表示走到终点），切换路径并在末时刻记录。目标：在 ≥2 条不同路径下记录末时刻，验证位移同为 +12 m 而路程不同。`;
    }

    function reset() {
      records.clear(); done = false; rows?.clear(); pathIdx = 0; u = 0;
      pathSeg?.set(0, false); uSlider?.set(0, false);
      refreshLook(); drawScreen(); refreshReadout(); ui?.status(guideText()); ui?.relock();
    }

    const pointer = draggable(root, [
      {
        obj: knobBody, plane: 'xy', offset: Z_HANDLE,
        hint: () => `左右拖：推进运动进度（当前 ${(u * 100).toFixed(0)}%）`,
        onDrag(p) { setU(uOfX(p.x)); },
        onEnd() { ui?.status(guideText()); },
      },
    ], {
      tip: ctx.tag('', 'pill'),
      taps: [{ obj: recBtn, hint: '点一下：记录当前路径的位移与路程', onTap: () => record() }],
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
        pathSeg = seg('运动路径（初末位置均 －6 m → ＋6 m）', PATHS.map((p) => p.name), (v, i) => { pathIdx = i; refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText()); }, { value: 0 });
        uSlider = slider('运动进度（也可拖 3D 滑钮）', { min: 0, max: 1, step: 0.02, value: u, fmt: (v) => `${(v * 100).toFixed(0)}%`, onInput(v) { setU(v, false); panel.status(guideText()); } });
        panel.controls.append(pathSeg.el, uSlider.el);
        panel.controls.append(buttons([
          { text: '记录当前路径', onClick: record },
          { text: '三条路径各记一次末时刻', onClick() {
            for (let i = 0; i < PATHS.length; i++) { pathIdx = i; pathSeg.set(i, false); setU(1); record(); }
          } },
          { text: '全部重做', ghost: true, onClick: reset },
        ]).el);
        panel.controls.append(note('时刻在时间数轴上是一个点（如 8 时、8 时 45 分），时间间隔是两个时刻之间的一段线段（如 45 min）。位置坐标的变化量 Δx=x₂-x₁ 表示位移，正负代表方向；路程是轨迹长度、只有大小。初末位置确定，位移唯一确定，与具体路径无关。'));
        readoutApi = readout([
          { key: 't', label: '当前时刻' },
          { key: 'x', label: '位置坐标 x' },
          { key: 'dx', label: '位移 Δx' },
          { key: 's', label: '已走路程' },
          { key: 'total', label: '本路径总路程' },
          { key: 'n', label: '记录组数' },
        ]);
        rows = table(['路径', '末时刻', '位移 Δx', '路程 s']);
        panel.data.append(readoutApi.el, rows.el);
        const srcEl = panel.el.querySelector('.answer .src'); if (srcEl) { srcEl.style.minHeight = '64px'; srcEl.style.paddingRight = '76px'; }
        pathSeg.set(0, false); uSlider.set(0, false);
        refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText());
      },
      update(dt) { pointer.update(dt); },
      debug: {
        get state() { return { pathIdx, u, done, nRec: records.size }; },
        qa: qaFlow(pointer, [
          { name: '真鼠标拖进度滑钮到终点', drag: knobBody, to: new THREE.Vector3(xOfU(1), 0.025, Z_HANDLE), wait: 1 },
          { name: '点绿色圆钮记录直达路径', tap: recBtn, wait: 1 },
          { name: '切换另两条路径并记录末时刻', run() {
            for (const i of [1, 2]) { pathIdx = i; pathSeg.set(i, false); setU(1); record(); }
            if (!done) throw Error(`未解锁，记录 ${records.size}`);
          } },
          { name: '掀开课本结论', run() { ui.go(2); ui.el.querySelector('.flap-front').click(); if (!ui.el.querySelector('.flap.open')) throw Error('结论未打开'); } },
        ]),
      },
      dispose() { pointer.dispose(); scTex.dispose(); },
    };
  },
};
