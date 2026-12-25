// 必修第二册第 59–62 页，图 7.4-1「三个宇宙速度」。
// 左侧：地球与从地面水平发射的飞行器，拖速度滑钮看圆/椭圆/逃逸轨迹与实时运动；
// 右侧：大屏画三个宇宙速度的分界与轨迹族，并给出同步卫星高度。
// 学生记录多组发射速度，判断停滞/环绕/逃逸区间。

import * as THREE from 'three';
import { paint, inked } from '../live/ink.js';
import { G_UNIV, M_EARTH, R_EARTH, cosmicVelocities, synchronousAltitude } from './kit/gravity.js';
import { clamp, draggable } from './kit/interact.js';
import { buttons, seg, slider, readout, table, note } from './kit/ui.js';
import { qaFlow } from './kit/chemlesson.js';

const RAIL_X0 = -0.27, RAIL_X1 = -0.03, Z_HANDLE = 0.112;
const SCR_X = 0.145, SCR_Y = 0.122, SCR_Z = -0.04;
const CX = -0.16, CZ = -0.025, SC = 0.022;
const VMIN = 6.0, VMAX = 16.9;
const V1 = 7.9, V2 = 11.2, V3 = 16.7;
const xOfV = (v) => RAIL_X0 + (clamp(v, VMIN, VMAX) - VMIN) / (VMAX - VMIN) * (RAIL_X1 - RAIL_X0);
const vOfX = (x) => VMIN + clamp((x - RAIL_X0) / (RAIL_X1 - RAIL_X0), 0, 1) * (VMAX - VMIN);

// 无量纲二体轨道积分：R=1、μ=1，圆轨速度=1（对应 7.9 km/s）
function traceOrbit(vOverV1, maxSteps = 1500, dt = 0.018) {
  const pts = [[1, 0]];
  let x = 1, y = 0, vx = 0, vy = vOverV1;
  const acc = (px, py) => {
    const r3 = (px * px + py * py) ** 1.5;
    return [-px / r3, -py / r3];
  };
  for (let i = 0; i < maxSteps; i++) {
    const [ax1, ay1] = acc(x, y);
    const [ax2, ay2] = acc(x + vx * dt / 2, y + vy * dt / 2);
    const [ax3, ay3] = acc(x + (vx + ax1 * dt / 2) * dt / 2, y + (vy + ay1 * dt / 2) * dt / 2);
    const [ax4, ay4] = acc(x + (vx + ax2 * dt / 2) * dt, y + (vy + ay2 * dt / 2) * dt);
    x += dt * (vx + dt * (ax1 + 2 * ax2 + 2 * ax3 + ax4) / 6);
    y += dt * (vy + dt * (ay1 + 2 * ay2 + 2 * ay3 + ay4) / 6);
    vx += dt * (ax1 + 2 * ax2 + 2 * ax3 + ax4) / 6;
    vy += dt * (ay1 + 2 * ay2 + 2 * ay3 + ay4) / 6;
    pts.push([x, y]);
    const r = Math.hypot(x, y);
    if ((i > 20 && r < 0.985) || r > 6.2 || (i > 200 && Math.hypot(x - 1, y) < 0.02 && Math.hypot(vx, vy) < 1.2)) break;
  }
  return pts;
}

function regimeOf(v) {
  if (v < V1) return { name: '落回地面', color: '#c0392b', idx: 0 };
  if (v < V2) return { name: '绕地球椭圆轨道', color: '#e0912b', idx: 1 };
  if (v < V3) return { name: '脱离地球，仍受太阳引力', color: '#2f9e6e', idx: 2 };
  return { name: '飞出太阳系', color: '#3b82c4', idx: 3 };
}

export default {
  id: 'cosmicvelocity',
  fig: '图7.4-1',
  title: '三个宇宙速度',
  stampText: '模拟',
  predict: {
    q: '在地面附近水平发射飞行器，速度至少多大才能绕地球做圆周运动？',
    options: ['7.9 km/s', '11.2 km/s', '16.7 km/s'],
    answer: 0,
  },
  conclusion: {
    page: 64,
    rect: [219, 487, 534, 528],
    quote: '当飞行器的速度等于或大于11.2 km/s时，它就会克服地球的引力，永远离开地球。',
    why: '由 GMm/r²=mv²/r 得 v=√(GM/r)，取 r≈R 得第一宇宙速度 v₁=7.9 km/s（也是近地圆轨速度、最大环绕速度）。第二宇宙速度 v₂=11.2 km/s 可脱离地球引力；第三宇宙速度 v₃=16.7 km/s 可挣脱太阳引力飞出太阳系。地球同步卫星周期等于地球自转周期，高度约 36 000 km，赤道上空的静止卫星相对地面不动。',
    src: '课本第 60 页 · 第七章 第4节 宇宙航行',
  },

  create(ctx) {
    const group = new THREE.Group();
    const root = new THREE.Group();
    group.add(root);
    const plate = inked(new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.006, 0.31), paint(0x2f3e4f)), { width: 0.6 });
    plate.position.set(0, 0.003, 0); root.add(plate);

    const earth = inked(new THREE.Mesh(new THREE.SphereGeometry(0.016, 28, 22), new THREE.MeshStandardMaterial({ color: 0x3b82c4, roughness: 0.5 })), { width: 0.4 });
    earth.position.set(CX, 0.028, CZ); root.add(earth);
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.036, 0.038, 64), new THREE.MeshBasicMaterial({ color: 0x8fa6bd, side: THREE.DoubleSide }));
    ring.rotation.x = -Math.PI / 2; ring.position.set(CX, 0.009, CZ); root.add(ring);
    const craft = inked(new THREE.Mesh(new THREE.SphereGeometry(0.006, 16, 12), new THREE.MeshStandardMaterial({ color: 0xe0912b, emissive: 0x6b3a08, emissiveIntensity: 0.3 })), { width: 0.4 });
    craft.position.set(CX + SC, 0.028, CZ); root.add(craft);
    const trajGeo = new THREE.BufferGeometry();
    const traj = new THREE.Line(trajGeo, new THREE.LineBasicMaterial({ color: 0xe0912b }));
    root.add(traj);

    const railBase = inked(new THREE.Mesh(new THREE.BoxGeometry(RAIL_X1 - RAIL_X0 + 0.03, 0.008, 0.036), paint(0xd9e1e8)), { width: 0.4 });
    railBase.position.set((RAIL_X0 + RAIL_X1) / 2, 0.010, Z_HANDLE); root.add(railBase);
    const railBar = new THREE.Mesh(new THREE.BoxGeometry(RAIL_X1 - RAIL_X0 + 0.01, 0.003, 0.008), paint(0x64748b));
    railBar.position.set((RAIL_X0 + RAIL_X1) / 2, 0.0155, Z_HANDLE); root.add(railBar);
    const knobBody = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.022, 24), new THREE.MeshStandardMaterial({ color: 0xff8c38, roughness: 0.35 })), { width: 0.5 });
    knobBody.position.set(xOfV(V1), 0.025, Z_HANDLE); root.add(knobBody);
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

    let ui = null, v = 7.9, tAnim = 0, done = false;
    let vSlider, vSeg, readoutApi, rows;
    const records = new Map();
    let pts = traceOrbit(v / V1);
    const cv = cosmicVelocities();
    const syncH = synchronousAltitude().h;

    function drawScreen() {
      const reg = regimeOf(v);
      sg.clearRect(0, 0, 800, 720);
      sg.fillStyle = '#fcfaf3'; sg.fillRect(0, 0, 800, 720);
      sg.strokeStyle = '#243447'; sg.lineWidth = 4; sg.strokeRect(6, 6, 788, 708);
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 25px sans-serif'; sg.textAlign = 'left';
      sg.fillText('v₁=7.9 · v₂=11.2 · v₃=16.7 km/s', 22, 40);
      sg.font = 'bold 19px sans-serif'; sg.fillStyle = reg.color;
      sg.fillText(`当前 v=${v.toFixed(1)} km/s：${reg.name}`, 24, 76);
      sg.fillStyle = '#1e2c3c';
      // 速度数轴与三档分界
      const axL = 30, axW = 740, axY = 128;
      const X = (vv) => axL + ((vv - VMIN) / (VMAX - VMIN)) * axW;
      sg.strokeStyle = '#2b3a4a'; sg.lineWidth = 3;
      sg.beginPath(); sg.moveTo(axL, axY); sg.lineTo(axL + axW, axY); sg.stroke();
      [V1, V2, V3].forEach((vm, i) => {
        sg.strokeStyle = ['#e0912b', '#2f9e6e', '#3b82c4'][i]; sg.lineWidth = 3;
        sg.beginPath(); sg.moveTo(X(vm), axY - 16); sg.lineTo(X(vm), axY + 16); sg.stroke();
        sg.fillStyle = '#1e2c3c'; sg.font = 'bold 16px sans-serif';
        sg.fillText(`v${i + 1}=${vm}`, X(vm) - 26, axY + 38);
      });
      sg.fillStyle = reg.color; sg.beginPath(); sg.arc(X(v), axY, 10, 0, Math.PI * 2); sg.fill();
      // 简笔轨迹族（地球在左下）
      const GX = 130, GY = 420, GS = 36;
      sg.fillStyle = '#3b82c4'; sg.beginPath(); sg.arc(GX, GY, 18, 0, Math.PI * 2); sg.fill();
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 16px sans-serif'; sg.fillText('地球', GX - 16, GY + 42);
      const fam = [0.85, 1.0, 1.15, 1.42, 1.8];
      fam.forEach((u, i) => {
        const p = traceOrbit(u, 420, 0.026);
        sg.strokeStyle = ['#c0392b', '#e0912b', '#d69b3a', '#2f9e6e', '#3b82c4'][i];
        sg.lineWidth = Math.abs(u - v / V1) < 0.05 ? 5 : 2;
        sg.beginPath();
        p.forEach((q, j) => {
          const px = GX + q[0] * GS, py = GY - q[1] * GS;
          if (j === 0) sg.moveTo(px, py); else sg.lineTo(px, py);
        });
        sg.stroke();
      });
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 19px sans-serif';
      sg.fillText('发射速度决定轨道形状', 300, 250);
      sg.font = '17px sans-serif';
      sg.fillText('v < 7.9 km/s：落回地面', 300, 290);
      sg.fillText('v = 7.9 km/s：近地圆轨道', 300, 322);
      sg.fillText('7.9 < v < 11.2 km/s：椭圆轨道', 300, 354);
      sg.fillText('v ≥ 11.2 km/s：脱离地球引力', 300, 386);
      sg.fillText('v ≥ 16.7 km/s：飞出太阳系', 300, 418);
      sg.fillText(`同步卫星周期 = 1 天 → 高度约 ${(syncH / 1e6).toFixed(1)}×10⁶ m`, 300, 466);
      sg.fillText(`v₁ = √(GM/R) = ${(cv.v1 / 1000).toFixed(2)} km/s`, 300, 498);
      sg.font = 'bold 20px sans-serif'; sg.fillText('我的记录（验证三个区间）', 24, 560);
      [...records.values()].slice(-4).forEach((rec, i) => {
        sg.font = '17px sans-serif'; sg.fillText(`${rec.v.toFixed(1)} km/s → ${rec.reg}`, 24, 592 + i * 28);
      });
      sg.fillStyle = '#1e2c3c'; sg.font = '17px sans-serif'; sg.fillText(`已记录 ${records.size} 组`, 24, 690);
      scTex.needsUpdate = true;
    }

    function refreshLook() {
      pts = traceOrbit(v / V1);
      const arr = [];
      for (const q of pts) {
        const px = CX + q[0] * SC, pz = CZ + q[1] * SC;
        if (px < -0.30 || px > -0.02 || pz < -0.14 || pz > 0.13) break;
        arr.push(px, 0.028, pz);
      }
      if (arr.length < 6) arr.push(CX + SC, 0.028, CZ);
      pts = pts.slice(0, arr.length / 3);
      trajGeo.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3));
      trajGeo.computeBoundingSphere();
      traj.material.color.set(regimeOf(v).color);
      knobBody.position.x = xOfV(v);
      tagV.text(`v=${v.toFixed(1)} km/s · ${regimeOf(v).name}`);
    }

    function refreshReadout() {
      if (!readoutApi) return;
      readoutApi.set('v', `${v.toFixed(1)} km/s`);
      readoutApi.set('reg', regimeOf(v).name);
      readoutApi.set('v1', `${(cv.v1 / 1000).toFixed(1)} km/s`);
      readoutApi.set('sync', `${(syncH / 1e3).toFixed(0)} km`);
      readoutApi.set('n', `${records.size} 组`);
    }

    function guideText() {
      return `当前发射速度 ${v.toFixed(1)} km/s（${regimeOf(v).name}）。拖 3D 滑钮或速度滑杆，跨过 7.9 与 11.2 km/s 两个分界并点绿钮记录。`;
    }

    function setV(val, sync = true) {
      v = clamp(val, VMIN, VMAX); tAnim = 0;
      if (sync) vSlider?.set(v, false);
      refreshLook(); drawScreen(); refreshReadout();
    }

    function record() {
      const reg = regimeOf(v);
      records.set(`${v.toFixed(1)}`, { v, reg: reg.name, idx: reg.idx });
      rows.add([`${v.toFixed(1)} km/s`, reg.name]);
      ui?.status(`已记录：${v.toFixed(1)} km/s → ${reg.name}。`);
      drawScreen(); refreshReadout();
      if (!done && records.size >= 3 && new Set([...records.values()].map((x) => x.idx)).size >= 2) {
        done = true; ui?.unlock();
        ui?.observePrediction('第一宇宙速度 7.9 km/s 是近地圆轨速度；7.9~11.2 km/s 绕地球做椭圆运动；达到 11.2 km/s 可脱离地球；达到 16.7 km/s 可飞出太阳系。同步卫星高度约 36 000 km。');
      }
    }

    function reset() {
      records.clear(); done = false; rows?.clear(); v = 7.9;
      vSlider?.set(7.9, false); vSeg?.set(0, false);
      refreshLook(); drawScreen(); refreshReadout(); ui?.status(guideText()); ui?.relock();
    }

    const pointer = draggable(root, [
      {
        obj: knobBody, plane: 'xy', offset: Z_HANDLE,
        hint: () => `左右拖：改发射速度（当前 ${v.toFixed(1)} km/s）`,
        onDrag(p) { setV(vOfX(p.x)); },
        onEnd() { ui?.status(guideText()); },
      },
    ], {
      tip: ctx.tag('', 'pill'),
      taps: [{ obj: recBtn, hint: '点一下：记录发射速度对应的轨道', onTap: () => record() }],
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
        vSlider = slider('水平发射速度（也可拖 3D 滑钮）', { min: VMIN, max: VMAX, step: 0.1, value: v, fmt: (x) => `${x.toFixed(1)} km/s`, onInput(val) { setV(val, false); panel.status(guideText()); } });
        vSeg = seg('快捷速度', ['7.0 落回', '7.9 圆轨', '10.0 椭圆', '11.5 逃逸', '16.8 飞出'], (val, i) => setV([7.0, 7.9, 10.0, 11.5, 16.8][i]), { value: 1 });
        panel.controls.append(vSlider.el, vSeg.el);
        panel.controls.append(buttons([
          { text: '记录当前轨道', onClick: record },
          { text: '一键测三个宇宙速度', onClick() { setV(7.0); record(); setV(7.9); record(); setV(11.5); record(); setV(16.8); record(); } },
          { text: '全部重做', ghost: true, onClick: reset },
        ]).el);
        panel.controls.append(note('在地面附近，万有引力提供向心力：GMm/R²=mv²/R，得 v₁=√(GM/R)=7.9 km/s。速度小于 v₁ 会落回地面；介于 v₁ 与 v₂=11.2 km/s 之间沿椭圆绕地球运行；达到 v₂ 脱离地球；达到 v₃=16.7 km/s 飞出太阳系。地球同步卫星周期与地球自转相同，高度约 36 000 km。'));
        readoutApi = readout([
          { key: 'v', label: '发射速度' },
          { key: 'reg', label: '轨道类型' },
          { key: 'v1', label: '第一宇宙速度' },
          { key: 'sync', label: '同步卫星高度' },
          { key: 'n', label: '记录组数' },
        ]);
        rows = table(['发射速度', '轨道类型']);
        panel.data.append(readoutApi.el, rows.el);
        const srcEl = panel.el.querySelector('.answer .src'); if (srcEl) { srcEl.style.minHeight = '64px'; srcEl.style.paddingRight = '76px'; }
        vSlider.set(7.9, false); vSeg.set(1, false);
        refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText());
      },
      update(dt) {
        const s = dt * (window.__lbTimeScale || 1) * 0.55;
        tAnim = (tAnim + s) % Math.max(0.3, pts.length * 0.018);
        const idx = Math.min(pts.length - 1, Math.floor(tAnim / 0.018));
        const q = pts[idx];
        craft.position.set(CX + q[0] * SC, 0.028, CZ + q[1] * SC);
        pointer.update(dt);
      },
      debug: {
        get state() { return { v, nRec: records.size, done }; },
        qa: qaFlow(pointer, [
          { name: '真鼠标拖发射速度滑钮到 11.5 km/s', drag: knobBody, to: new THREE.Vector3(xOfV(11.5), 0.025, Z_HANDLE), wait: 1 },
          { name: '点绿钮记录逃逸轨道', tap: recBtn, wait: 1 },
          { name: '补测 7.0 与 7.9 km/s', run() {
            setV(7.0); record(); setV(7.9); record();
            if (!done) throw Error(`未解锁，记录 ${records.size}`);
          } },
          { name: '掀开课本结论', run() { ui.go(2); ui.el.querySelector('.flap-front').click(); if (!ui.el.querySelector('.flap.open')) throw Error('结论未打开'); } },
        ]),
      },
      dispose() { pointer.dispose(); trajGeo.dispose(); scTex.dispose(); },
    };
  },
};
