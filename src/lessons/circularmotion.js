// 必修第二册第 23–26 页，图 6.1-2「齿轮传动」。
// 左侧：水平圆盘与边缘匀速转动的小球，切向速度箭头随转动改变方向；
// 右侧：立式大屏实时显示 v=ωr、T=2πr/v、f=1/T 与转速 n。
// 学生改变半径和线速度并记录，理解匀速圆周运动“速率不变、速度方向时刻变化”。

import * as THREE from 'three';
import { paint, inked } from '../live/ink.js';
import { circularKinematics } from './kit/circular.js';
import { clamp, draggable } from './kit/interact.js';
import { buttons, seg, slider, readout, table, note } from './kit/ui.js';
import { qaFlow } from './kit/chemlesson.js';

const RAIL_X0 = -0.27, RAIL_X1 = -0.03, Z_HANDLE = 0.112;
const SCR_X = 0.145, SCR_Y = 0.122, SCR_Z = -0.04;
const CX = -0.15, CZ = -0.02, RS = [0.5, 1, 2, 4];
const xOfV = (v) => RAIL_X0 + (clamp(v, 1, 8) - 1) / 7 * (RAIL_X1 - RAIL_X0);
const vOfX = (x) => 1 + clamp((x - RAIL_X0) / (RAIL_X1 - RAIL_X0), 0, 1) * 7;

export default {
  id: 'circularmotion',
  fig: '图6.1-2',
  title: '齿轮传动',
  stampText: '模拟',
  predict: {
    q: '大、小两个齿轮靠边缘啮合传动且不打滑，两轮边缘各点的线速度大小与角速度大小分别怎样？',
    options: [
      '线速度相同，角速度不同',
      '角速度相同，线速度不同',
      '两者都相同',
    ],
    answer: 0,
  },
  conclusion: {
    page: 28,
    rect: [220, 144, 535, 205],
    quote: '如果物体沿着圆周运动，并且线速度的大小处处相等，这种运动叫作匀速圆周运动……应该注意的是，匀速圆周运动的线速度方向是在时刻变化的',
    why: '线速度 v=Δs/Δt（弧长与时间的比，匀速圆周运动中等于弦长/时间），方向沿切线且时刻改变；角速度 ω=Δφ/Δt，单位 rad/s；周期 T 是转一周所用时间，转速 n 是单位时间转数。二者关系 v=ωr、T=2π/ω=2πr/v、f=1/T。齿轮啮合处不打滑，边缘线速度大小相同，半径大的角速度小。',
    src: '课本第 24 页 · 第六章 第1节 圆周运动',
  },

  create(ctx) {
    const group = new THREE.Group();
    const root = new THREE.Group();
    group.add(root);
    const plate = inked(new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.006, 0.31), paint(0x2f3e4f)), { width: 0.6 });
    plate.position.set(0, 0.003, 0); root.add(plate);

    const disk = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.010, 48), paint(0xd9e1e8)), { width: 0.4 });
    disk.position.set(CX, 0.011, CZ); root.add(disk);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.060, 0.002, 8, 64), paint(0x94a3b8));
    ring.rotation.x = Math.PI / 2; ring.position.set(CX, 0.017, CZ); root.add(ring);
    const spoke = new THREE.Group(); spoke.position.set(CX, 0.018, CZ); root.add(spoke);
    const rod = new THREE.Mesh(new THREE.BoxGeometry(0.060, 0.003, 0.004), paint(0x64748b));
    rod.position.x = 0.030; spoke.add(rod);
    const ball = inked(new THREE.Mesh(new THREE.SphereGeometry(0.010, 16, 12), paint(0xe0912b)), { width: 0.4 });
    spoke.add(ball);
    const velArrow = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.003, 0.003), paint(0x3b82c4));
    velArrow.rotation.y = Math.PI / 2; velArrow.position.set(0.060, 0.006, 0); spoke.add(velArrow);

    // 线速度滑钮 + 记录钮
    const railBase = inked(new THREE.Mesh(new THREE.BoxGeometry(RAIL_X1 - RAIL_X0 + 0.03, 0.008, 0.036), paint(0xd9e1e8)), { width: 0.4 });
    railBase.position.set((RAIL_X0 + RAIL_X1) / 2, 0.010, Z_HANDLE); root.add(railBase);
    const railBar = new THREE.Mesh(new THREE.BoxGeometry(RAIL_X1 - RAIL_X0 + 0.01, 0.003, 0.008), paint(0x64748b));
    railBar.position.set((RAIL_X0 + RAIL_X1) / 2, 0.0155, Z_HANDLE); root.add(railBar);
    const knobBody = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.022, 24), new THREE.MeshStandardMaterial({ color: 0xff8c38, roughness: 0.35 })), { width: 0.5 });
    knobBody.position.set(xOfV(2), 0.025, Z_HANDLE); root.add(knobBody);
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
    const tagV = ctx.tag('', 'pill').loc(root, CX, 0.19, CZ);

    let ui = null, rIdx = 1, v = 2, phase = 0, done = false;
    let rSeg, vSlider, readoutApi, rows;
    const records = new Map();
    const r = () => RS[rIdx], k = () => circularKinematics(r(), v);

    function drawScreen() {
      const q = k();
      sg.clearRect(0, 0, 800, 720);
      sg.fillStyle = '#fcfaf3'; sg.fillRect(0, 0, 800, 720);
      sg.strokeStyle = '#243447'; sg.lineWidth = 4; sg.strokeRect(6, 6, 788, 708);
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 25px sans-serif'; sg.textAlign = 'left';
      sg.fillText('匀速圆周运动：v = ωr，T = 2πr/v', 22, 40);

      // 俯视圆与切向速度
      const cx = 220, cy = 220, Rpx = 130;
      sg.strokeStyle = '#94a3b8'; sg.lineWidth = 4;
      sg.beginPath(); sg.arc(cx, cy, Rpx, 0, Math.PI * 2); sg.stroke();
      const a = phase;
      const px = cx + Rpx * Math.cos(a), py = cy - Rpx * Math.sin(a);
      sg.strokeStyle = '#64748b'; sg.lineWidth = 3;
      sg.beginPath(); sg.moveTo(cx, cy); sg.lineTo(px, py); sg.stroke();
      sg.fillStyle = '#e0912b'; sg.beginPath(); sg.arc(px, py, 10, 0, Math.PI * 2); sg.fill();
      const tx = -Math.sin(a), ty = -Math.cos(a);
      sg.strokeStyle = '#3b82c4'; sg.lineWidth = 5;
      sg.beginPath(); sg.moveTo(px, py); sg.lineTo(px + tx * 70, py + ty * 70); sg.stroke();
      sg.fillStyle = '#1e2c3c'; sg.font = '18px sans-serif';
      sg.fillText('蓝箭头：切向速度 v（方向时刻变）', 24, 400);

      sg.font = 'bold 20px sans-serif';
      sg.fillText(`半径 r = ${r().toFixed(1)} m    线速度 v = ${v.toFixed(1)} m/s`, 24, 450);
      sg.fillText(`角速度 ω = v/r = ${q.omega.toFixed(3)} rad/s`, 24, 484);
      sg.fillText(`周期 T = 2πr/v = ${q.T.toFixed(2)} s    频率 f = 1/T = ${q.f.toFixed(3)} Hz`, 24, 518);
      sg.fillText(`向心加速度 an = v²/r = ${q.an.toFixed(3)} m/s²`, 24, 552);

      sg.font = 'bold 20px sans-serif'; sg.fillText('记录', 24, 590);
      [...records.values()].slice(-3).forEach((rec, i) => {
        sg.font = '18px sans-serif';
        sg.fillText(`r=${rec.r.toFixed(1)}m v=${rec.v.toFixed(1)}m/s → ω=${rec.omega.toFixed(2)} T=${rec.T.toFixed(2)}s`, 24, 622 + i * 24);
      });
      scTex.needsUpdate = true;
    }

    function refreshLook() {
      const radVis = 0.022 + Math.log2(r() * 2) * 0.014;
      ball.position.x = radVis;
      rod.scale.x = radVis / 0.060; rod.position.x = radVis / 2;
      velArrow.position.x = radVis;
      velArrow.scale.x = 0.5 + (v / 8) * 1.2;
      knobBody.position.x = xOfV(v);
      tagV.text(`r=${r().toFixed(1)}m · v=${v.toFixed(1)}m/s · ω=${k().omega.toFixed(2)}rad/s · T=${k().T.toFixed(2)}s`);
    }

    function refreshReadout() {
      if (!readoutApi) return;
      const q = k();
      readoutApi.set('r', `${r().toFixed(1)} m`);
      readoutApi.set('v', `${v.toFixed(1)} m/s`);
      readoutApi.set('omega', `${q.omega.toFixed(3)} rad/s`);
      readoutApi.set('T', `${q.T.toFixed(2)} s`);
      readoutApi.set('f', `${q.f.toFixed(3)} Hz`);
      readoutApi.set('an', `${q.an.toFixed(3)} m/s²`);
      readoutApi.set('n', `${records.size} 组`);
    }

    function setV(val, sync = true) {
      v = clamp(val, 1, 8);
      if (sync) vSlider?.set(v, false);
      refreshLook(); drawScreen(); refreshReadout();
    }

    function record() {
      const q = k();
      records.set(`${r()}:${v}`, { r: r(), v, omega: q.omega, T: q.T, an: q.an });
      rows.add([`${r().toFixed(1)} m`, `${v.toFixed(1)} m/s`, `${q.omega.toFixed(3)} rad/s`, `${q.T.toFixed(2)} s`]);
      ui?.status(`已记录 r=${r().toFixed(1)} m、v=${v.toFixed(1)} m/s：ω=${q.omega.toFixed(3)} rad/s，T=${q.T.toFixed(2)} s。`);
      drawScreen(); refreshReadout();
      const byR = new Map(), byV = new Map();
      for (const rec of records.values()) { byR.set(rec.r, (byR.get(rec.r) || 0) + 1); byV.set(rec.v, (byV.get(rec.v) || 0) + 1); }
      if (!done && records.size >= 3 && [...byR.values()].some((c) => c >= 2) && [...byV.values()].some((c) => c >= 2)) {
        done = true; ui?.unlock();
        ui?.observePrediction(`匀速圆周运动速率不变但速度方向时刻改变，是变速运动；v=ωr、T=2πr/v，同线速度半径越大周期越长，同半径线速度越大周期越短。`);
      }
    }

    function guideText() {
      return `当前 r=${r().toFixed(1)} m、v=${v.toFixed(1)} m/s。拖线速度滑钮、切换半径并点绿钮记录。目标：同半径下测 ≥2 个速度、同速度下测 ≥2 个半径。`;
    }

    function reset() {
      records.clear(); done = false; rows?.clear(); rIdx = 1; v = 2;
      rSeg?.set(1, false); vSlider?.set(2, false);
      refreshLook(); drawScreen(); refreshReadout(); ui?.status(guideText()); ui?.relock();
    }

    const pointer = draggable(root, [
      {
        obj: knobBody, plane: 'xy', offset: Z_HANDLE,
        hint: () => `左右拖：改线速度（当前 ${v.toFixed(1)} m/s）`,
        onDrag(p) { setV(vOfX(p.x)); },
        onEnd() { ui?.status(guideText()); },
      },
    ], {
      tip: ctx.tag('', 'pill'),
      taps: [{ obj: recBtn, hint: '点一下：记录圆周运动数据', onTap: () => record() }],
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
        rSeg = seg('半径 r', RS.map((x) => `${x} m`), (val, i) => { rIdx = i; refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText()); }, { value: 1 });
        vSlider = slider('线速度 v（也可拖 3D 滑钮）', { min: 1, max: 8, step: 0.5, value: v, fmt: (x) => `${x.toFixed(1)} m/s`, onInput(val) { setV(val, false); panel.status(guideText()); } });
        panel.controls.append(rSeg.el, vSlider.el);
        panel.controls.append(buttons([
          { text: '记录当前数据', onClick: record },
          { text: '一键测两组半径与两组速度', onClick() {
            rSeg.set(1, true); setV(2, true); record(); setV(4, true); record();
            rSeg.set(2, true); setV(4, true); record();
          } },
          { text: '全部重做', ghost: true, onClick: reset },
        ]).el);
        panel.controls.append(note('线速度 v=Δs/Δt 沿圆周切线，匀速圆周运动中大小不变、方向时刻改变，所以它是变速运动。角速度 ω=Δφ/Δt（rad/s）；周期 T 是转一周的时间，转速 n 是单位时间转数。关系：v=ωr，T=2πr/v，f=1/T，向心加速度 an=v²/r=ω²r。'));
        readoutApi = readout([
          { key: 'r', label: '半径 r' },
          { key: 'v', label: '线速度 v' },
          { key: 'omega', label: '角速度 ω' },
          { key: 'T', label: '周期 T' },
          { key: 'f', label: '频率 f' },
          { key: 'an', label: '向心加速度 an' },
          { key: 'n', label: '记录组数' },
        ]);
        rows = table(['半径 r', '线速度 v', '角速度 ω', '周期 T']);
        panel.data.append(readoutApi.el, rows.el);
        const srcEl = panel.el.querySelector('.answer .src'); if (srcEl) { srcEl.style.minHeight = '64px'; srcEl.style.paddingRight = '76px'; }
        rSeg.set(1, false); vSlider.set(2, false);
        refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText());
      },
      update(dt) {
        pointer.update(dt);
        phase += (window.__lbTimeScale || 1) * dt * k().omega * 0.55;
        spoke.rotation.y = -phase;
      },
      debug: {
        get state() { return { rIdx, v, nRec: records.size, done }; },
        qa: qaFlow(pointer, [
          { name: '真鼠标拖线速度滑钮到 4.0 m/s', drag: knobBody, to: new THREE.Vector3(xOfV(4), 0.025, Z_HANDLE), wait: 1 },
          { name: '点绿钮记录 r=1 m、v=4 m/s', tap: recBtn, wait: 1 },
          { name: '补测同 r 另一速度与同 v 另一半径', run() {
            setV(2, true); record();
            rSeg.set(2, true); setV(2, true); record();
            if (!done) throw Error(`未解锁，记录 ${records.size}`);
          } },
          { name: '掀开课本结论', run() { ui.go(2); ui.el.querySelector('.flap-front').click(); if (!ui.el.querySelector('.flap.open')) throw Error('结论未打开'); } },
        ]),
      },
      dispose() { pointer.dispose(); scTex.dispose(); },
    };
  },
};
