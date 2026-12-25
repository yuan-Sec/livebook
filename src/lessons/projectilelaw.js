// 必修第二册第 14–18 页，图 5.4-1「平抛运动的速度」。
// 左侧：发射台与飞行中的小球，按 x=v₀cosθ·t、y=v₀sinθ·t-½gt² 真实运动；
// 右侧：立式大屏画抛物线轨迹、速度分解与射程/最大高度。
// 学生记录不同抛射角（含互余角）与初速度，验证运动的独立性与 45° 射程最大。

import * as THREE from 'three';
import { paint, inked } from '../live/ink.js';
import {
  G0, projectileState, flightTime, maxHeight, range, trajectoryY,
} from './kit/projectile.js';
import { clamp, draggable } from './kit/interact.js';
import { buttons, seg, slider, readout, table, note } from './kit/ui.js';
import { qaFlow } from './kit/chemlesson.js';

const RAIL_X0 = -0.27, RAIL_X1 = -0.03, Z_HANDLE = 0.112;
const SCR_X = 0.145, SCR_Y = 0.122, SCR_Z = -0.04;
const ORIGIN_X = -0.26, ORIGIN_Y = 0.030, SX = 0.011, SY = 0.00135;
const V0S = [10, 20, 30];
const xOfAngle = (th) => RAIL_X0 + (clamp(th, 10, 80) - 10) / 70 * (RAIL_X1 - RAIL_X0);
const angleOfX = (x) => 10 + clamp((x - RAIL_X0) / (RAIL_X1 - RAIL_X0), 0, 1) * 70;

export default {
  id: 'projectilelaw',
  fig: '图5.4-1',
  title: '平抛运动的速度',
  stampText: '模拟',
  predict: {
    q: '同样初速度斜向上抛球，30° 与 60° 抛射角的水平射程哪个更大？',
    options: [
      '30° 更大',
      '60° 更大',
      '一样大（忽略空气阻力）',
    ],
    answer: 2,
  },
  conclusion: {
    page: 20,
    rect: [220, 245, 532, 307],
    quote: '物体被抛出后，它对于抛出点O的位移的大小、方向都在变化。这种情况下我们就要分别研究它在水平和竖直两个方向上的分位移x和y。',
    why: '抛体运动只受重力，水平方向不受力做匀速直线运动（vx=v₀cosθ 恒定），竖直方向只受重力做匀变速运动（vy=v₀sinθ-gt，y=v₀sinθ·t-½gt²）。两个方向相互独立、时间相同。由此得飞行时间 T=2v₀sinθ/g、最大高度 H=v₀²sin²θ/(2g)、射程 R=v₀²sin2θ/g，故互余角射程相同、45° 射程最大。',
    src: '课本第 16 页 · 第五章 第4节 抛体运动的规律',
  },

  create(ctx) {
    const group = new THREE.Group();
    const root = new THREE.Group();
    group.add(root);
    const plate = inked(new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.006, 0.31), paint(0x2f3e4f)), { width: 0.6 });
    plate.position.set(0, 0.003, 0); root.add(plate);

    const ground = inked(new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.006, 0.048), paint(0xd9e1e8)), { width: 0.4 });
    ground.position.set(ORIGIN_X + 0.14, 0.009, -0.02); root.add(ground);
    const launcher = inked(new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.018, 0.024), paint(0x64748b)), { width: 0.4 });
    launcher.position.set(ORIGIN_X, 0.021, -0.02); root.add(launcher);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.040, 10), paint(0xe0912b));
    barrel.position.set(ORIGIN_X, 0.032, -0.02); root.add(barrel);
    const ball = inked(new THREE.Mesh(new THREE.SphereGeometry(0.010, 16, 12), new THREE.MeshStandardMaterial({ color: 0xe05246, roughness: 0.3 })), { width: 0.4 });
    root.add(ball);
    const landMark = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.008, 12), paint(0x2f9e6e));
    landMark.position.set(ORIGIN_X, 0.016, -0.02); root.add(landMark);

    // 抛射角滑钮 + 记录钮
    const railBase = inked(new THREE.Mesh(new THREE.BoxGeometry(RAIL_X1 - RAIL_X0 + 0.03, 0.008, 0.036), paint(0xd9e1e8)), { width: 0.4 });
    railBase.position.set((RAIL_X0 + RAIL_X1) / 2, 0.010, Z_HANDLE); root.add(railBase);
    const railBar = new THREE.Mesh(new THREE.BoxGeometry(RAIL_X1 - RAIL_X0 + 0.01, 0.003, 0.008), paint(0x64748b));
    railBar.position.set((RAIL_X0 + RAIL_X1) / 2, 0.0155, Z_HANDLE); root.add(railBar);
    const knobBody = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.022, 24), new THREE.MeshStandardMaterial({ color: 0xff8c38, roughness: 0.35 })), { width: 0.5 });
    knobBody.position.set(xOfAngle(45), 0.025, Z_HANDLE); root.add(knobBody);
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
    const tagV = ctx.tag('', 'pill').loc(root, ORIGIN_X, 0.19, -0.02);

    let ui = null, angle = 45, v0Idx = 1, simT = 0, done = false;
    let angleSlider, v0Seg, readoutApi, rows;
    const records = new Map();
    const v0 = () => V0S[v0Idx], T = () => flightTime(v0(), angle), R = () => range(v0(), angle), H = () => maxHeight(v0(), angle);

    function drawScreen() {
      const rMax = (v0() * v0()) / G0;
      const hMax = rMax * 0.30;
      const L = 70, Rm = 30, T0 = 60, W = 700, Hh = 240;
      const X = (x) => L + (x / rMax) * W;
      const Y = (y) => T0 + Hh - (y / hMax) * Hh;
      sg.clearRect(0, 0, 800, 720);
      sg.fillStyle = '#fcfaf3'; sg.fillRect(0, 0, 800, 720);
      sg.strokeStyle = '#243447'; sg.lineWidth = 4; sg.strokeRect(6, 6, 788, 708);
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 25px sans-serif'; sg.textAlign = 'left';
      sg.fillText('抛体轨迹：水平匀速 ⊕ 竖直匀变速', 22, 40);
      sg.strokeStyle = '#2b3a4a'; sg.lineWidth = 2.5;
      sg.beginPath(); sg.moveTo(L, T0 - 4); sg.lineTo(L, T0 + Hh); sg.lineTo(L + W + 8, T0 + Hh); sg.stroke();
      sg.strokeStyle = '#d9534f'; sg.lineWidth = 4; sg.beginPath();
      for (let i = 0; i <= 100; i++) {
        const x = (R() * i) / 100, y = trajectoryY(x, v0(), angle);
        if (i === 0) sg.moveTo(X(x), Y(y)); else sg.lineTo(X(x), Y(y));
      }
      sg.stroke();
      const tNow = clamp(simT, 0, T()), s = projectileState(v0(), angle, tNow);
      sg.fillStyle = '#e0912b'; sg.beginPath(); sg.arc(X(s.x), Y(Math.max(0, s.y)), 9, 0, Math.PI * 2); sg.fill();
      // 速度分解箭头
      const vxLen = s.vx * 2.2, vyLen = s.vy * 2.2;
      sg.strokeStyle = '#3b82c4'; sg.lineWidth = 3;
      sg.beginPath(); sg.moveTo(X(s.x), Y(Math.max(0, s.y))); sg.lineTo(X(s.x) + vxLen, Y(Math.max(0, s.y))); sg.stroke();
      sg.strokeStyle = '#0f8a6a'; sg.beginPath();
      sg.moveTo(X(s.x), Y(Math.max(0, s.y))); sg.lineTo(X(s.x), Y(Math.max(0, s.y)) - vyLen); sg.stroke();

      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 19px sans-serif';
      sg.fillText(`v₀ = ${v0()} m/s，θ = ${angle.toFixed(0)}°，g = 9.8 m/s²`, 24, 336);
      sg.fillText(`飞行时间 T = ${T().toFixed(2)} s，最大高度 H = ${H().toFixed(2)} m，射程 R = ${R().toFixed(2)} m`, 24, 368);
      sg.fillText(`当前 t=${tNow.toFixed(2)} s：x=${s.x.toFixed(1)} m，y=${s.y.toFixed(1)} m，vx=${s.vx.toFixed(1)} m/s（恒定），vy=${s.vy.toFixed(1)} m/s`, 24, 400);
      sg.font = 'bold 20px sans-serif'; sg.fillText('记录（找互余角与 45° 最大射程）', 24, 448);
      [...records.values()].slice(-5).forEach((r, i) => {
        sg.font = '18px sans-serif';
        sg.fillText(`v₀=${r.v0}  θ=${r.angle.toFixed(0)}°  →  T=${r.T.toFixed(2)}s  H=${r.H.toFixed(1)}m  R=${r.R.toFixed(1)}m`, 24, 484 + i * 26);
      });
      sg.fillStyle = '#1e2c3c'; sg.font = '17px sans-serif';
      sg.fillText(`已记录 ${records.size} 组`, 24, 690);
      scTex.needsUpdate = true;
    }

    function refreshLook() {
      const tNow = clamp(simT, 0, T()), s = projectileState(v0(), angle, tNow);
      ball.position.set(ORIGIN_X + clamp(s.x, 0, 90) * SX, ORIGIN_Y + Math.max(0, s.y) * SY, -0.02);
      landMark.position.x = ORIGIN_X + clamp(R(), 0, 90) * SX;
      barrel.rotation.z = -Math.PI / 2 + (angle * Math.PI) / 180;
      barrel.position.set(ORIGIN_X + 0.012 * Math.cos((angle * Math.PI) / 180), 0.032 + 0.012 * Math.sin((angle * Math.PI) / 180), -0.02);
      knobBody.position.x = xOfAngle(angle);
      tagV.text(`v₀=${v0()} m/s · θ=${angle.toFixed(0)}° · 射程 ${R().toFixed(1)} m · 最大高 ${H().toFixed(1)} m`);
    }

    function refreshReadout() {
      if (!readoutApi) return;
      const s = projectileState(v0(), angle, clamp(simT, 0, T()));
      readoutApi.set('v0', `${v0()} m/s`);
      readoutApi.set('angle', `${angle.toFixed(0)}°`);
      readoutApi.set('vx', `${s.vx.toFixed(2)} m/s`);
      readoutApi.set('T', `${T().toFixed(2)} s`);
      readoutApi.set('H', `${H().toFixed(2)} m`);
      readoutApi.set('R', `${R().toFixed(2)} m`);
      readoutApi.set('n', `${records.size} 组`);
    }

    function setAngle(v, sync = true) {
      angle = clamp(v, 10, 80);
      if (sync) angleSlider?.set(angle, false);
      simT = 0;
      refreshLook(); drawScreen(); refreshReadout();
    }

    function record() {
      records.set(`${v0()}:${angle}`, { v0: v0(), angle, T: T(), H: H(), R: R() });
      rows.add([`${v0()} m/s`, `${angle.toFixed(0)}°`, `${T().toFixed(2)} s`, `${H().toFixed(2)} m`, `${R().toFixed(2)} m`]);
      ui?.status(`已记录 v₀=${v0()} m/s、θ=${angle.toFixed(0)}°：T=${T().toFixed(2)} s，H=${H().toFixed(2)} m，R=${R().toFixed(2)} m。`);
      drawScreen(); refreshReadout();
      const all = [...records.values()];
      const sameV = all.filter((r) => r.v0 === v0());
      const complementary = sameV.some((a) => sameV.some((b) => Math.abs(a.angle + b.angle - 90) < 0.1 && Math.abs(a.R - b.R) < 0.05));
      const has45 = sameV.some((r) => Math.abs(r.angle - 45) < 0.1);
      if (!done && all.length >= 3 && complementary && has45) {
        done = true; ui?.unlock();
        ui?.observePrediction(`抛体运动水平匀速、竖直匀变速，两个方向相互独立；射程 R=v₀²sin2θ/g，互余角（如 30° 与 60°）射程相同，45° 时射程最大。`);
      }
    }

    function guideText() {
      return `当前 v₀=${v0()} m/s、θ=${angle.toFixed(0)}°。拖抛射角滑钮、切换初速度并点绿钮记录。目标：同一初速度下记录 30°、45°、60°，验证互余角射程相同且 45° 最大。`;
    }

    function reset() {
      records.clear(); done = false; rows?.clear(); angle = 45; v0Idx = 1; simT = 0;
      angleSlider?.set(45, false); v0Seg?.set(1, false);
      refreshLook(); drawScreen(); refreshReadout(); ui?.status(guideText()); ui?.relock();
    }

    const pointer = draggable(root, [
      {
        obj: knobBody, plane: 'xy', offset: Z_HANDLE,
        hint: () => `左右拖：改抛射角（当前 ${angle.toFixed(0)}°）`,
        onDrag(p) { setAngle(angleOfX(p.x)); },
        onEnd() { ui?.status(guideText()); },
      },
    ], {
      tip: ctx.tag('', 'pill'),
      taps: [{ obj: recBtn, hint: '点一下：记录射程、高度与飞行时间', onTap: () => record() }],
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
        v0Seg = seg('初速度 v₀', V0S.map((v) => `${v} m/s`), (v, i) => { v0Idx = i; simT = 0; refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText()); }, { value: 1 });
        angleSlider = slider('抛射角 θ（也可拖 3D 滑钮）', { min: 10, max: 80, step: 1, value: angle, fmt: (v) => `${v.toFixed(0)}°`, onInput(v) { setAngle(v, false); panel.status(guideText()); } });
        panel.controls.append(v0Seg.el, angleSlider.el);
        panel.controls.append(buttons([
          { text: '记录当前抛射', onClick: record },
          { text: '一键测 30° / 45° / 60°', onClick() {
            for (const th of [30, 45, 60]) { setAngle(th); record(); }
          } },
          { text: '全部重做', ghost: true, onClick: reset },
        ]).el);
        panel.controls.append(note('抛体运动只受重力。分解为水平方向匀速直线运动（vx=v₀cosθ）和竖直方向匀变速运动（vy=v₀sinθ-gt、y=v₀sinθ·t-½gt²），两分运动独立且共用同一时间。飞行时间 T=2v₀sinθ/g，最大高度 H=v₀²sin²θ/(2g)，射程 R=v₀²sin2θ/g：互余角射程相同，45° 最大。'));
        readoutApi = readout([
          { key: 'v0', label: '初速度 v₀' },
          { key: 'angle', label: '抛射角 θ' },
          { key: 'vx', label: '水平分速度 vx' },
          { key: 'T', label: '飞行时间' },
          { key: 'H', label: '最大高度' },
          { key: 'R', label: '水平射程' },
          { key: 'n', label: '记录组数' },
        ]);
        rows = table(['初速度', '抛射角', '飞行时间', '最大高度', '水平射程']);
        panel.data.append(readoutApi.el, rows.el);
        const srcEl = panel.el.querySelector('.answer .src'); if (srcEl) { srcEl.style.minHeight = '64px'; srcEl.style.paddingRight = '76px'; }
        v0Seg.set(1, false); angleSlider.set(45, false);
        refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText());
      },
      update(dt) {
        pointer.update(dt);
        simT = (simT + (window.__lbTimeScale || 1) * dt * 4) % (T() + 0.8);
        refreshLook(); drawScreen();
      },
      debug: {
        get state() { return { angle, v0Idx, nRec: records.size, done }; },
        qa: qaFlow(pointer, [
          { name: '真鼠标拖抛射角滑钮到 30°', drag: knobBody, to: new THREE.Vector3(xOfAngle(30), 0.025, Z_HANDLE), wait: 1 },
          { name: '点绿钮记录 30°', tap: recBtn, wait: 1 },
          { name: '记录 45° 与 60° 验证互余角与最大射程', run() {
            setAngle(45); record(); setAngle(60); record();
            if (!done) throw Error(`未解锁，记录 ${records.size}`);
          } },
          { name: '掀开课本结论', run() { ui.go(2); ui.el.querySelector('.flap-front').click(); if (!ui.el.querySelector('.flap.open')) throw Error('结论未打开'); } },
        ]),
      },
      dispose() { pointer.dispose(); scTex.dispose(); },
    };
  },
};
