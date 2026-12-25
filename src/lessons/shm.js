// 选择性必修第一册第 33–35 页，图 2.1-3「振动图像」。
// 左侧：水平弹簧振子在平衡位置附近往复运动，拖滑钮改振幅、切换周期；
// 右侧：大屏实时画 x-t 正弦曲线并读数，记录验证简谐运动位移与时间的正弦关系。
import * as THREE from 'three';
import { paint, inked } from '../live/ink.js';
import { shmState } from './kit/vibrations.js';
import { clamp, draggable } from './kit/interact.js';
import { buttons, seg, slider, readout, table, note } from './kit/ui.js';
import { qaFlow } from './kit/chemlesson.js';
import { createLabShell, screenBg, Z_HANDLE } from './kit/labShell.js';

const AMIN = 2, AMAX = 8, TS = [1.0, 1.5, 2.0];
const X0 = -0.15, Z0 = -0.02, EQUI = -0.16;

export default {
  id: 'shm',
  fig: '图2.1-3',
  title: '振动图像',
  stampText: '模拟',
  predict: {
    q: '简谐运动的位移—时间图像是什么形状？',
    options: ['直线', '正弦曲线', '抛物线'],
    answer: 1,
  },
  conclusion: {
    page: 39,
    rect: [64, 278, 536, 336],
    quote: '如果物体的位移与时间的关系遵从正弦函数的规律，即它的振动图像（x-t图像）是一条正弦曲线，这样的振动是一种简谐运动（simple harmonic motion）。',
    why: '以平衡位置为坐标原点，水平向右为正方向：x=A sin(ωt+φ)，x-t 图像是正弦曲线，这样的振动叫简谐运动。振幅 A 是最大位移，周期 T 是完成一次全振动的时间，频率 f=1/T；简谐运动的周期与振幅无关。',
    src: '课本第 35 页 · 第二章 第1节 简谐运动',
  },

  create(ctx) {
    const sh = createLabShell(ctx, { vMin: AMIN, vMax: AMAX, vInit: 4 });
    const { root, knobBody, recBtn, sg, tagV } = sh;
    const base = inked(new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.006, 0.10), paint(0xd9e1e8)), { width: 0.45 });
    base.position.set(X0, 0.009, Z0); root.add(base);
    const track = inked(new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.008, 0.024), paint(0x64748b)), { width: 0.45 });
    track.position.set(-0.15, 0.016, Z0); root.add(track);
    const wall = inked(new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.070, 0.040), paint(0x55606e)), { width: 0.45 });
    wall.position.set(-0.30, 0.042, Z0); root.add(wall);
    // 弹簧：一圈圈圆环
    const spring = new THREE.Group(); root.add(spring);
    for (let i = 0; i < 12; i++) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.010, 0.0016, 6, 14), paint(0x8a94a3));
      ring.rotation.y = Math.PI / 2; ring.position.set(i * 0.008, 0.034, Z0); spring.add(ring);
    }
    const ball = inked(new THREE.Mesh(new THREE.SphereGeometry(0.018, 22, 18), new THREE.MeshStandardMaterial({ color: 0xe0912b, roughness: 0.4 })), { width: 0.45 });
    ball.position.set(EQUI, 0.036, Z0); root.add(ball);
    const tagA = ctx.tag('A', 'pill').loc(root, EQUI + 0.08, 0.070, Z0);

    let ui = null, tIdx = 1, A = 4, done = false, tt = 0, lastDraw = -1;
    let tSeg, aSlider, readoutApi, rows;
    const records = new Map();
    const T = () => TS[tIdx];
    const state = () => shmState(A * 0.01, T(), tt);
    const xNow = () => state().x / 0.01;

    function drawScreen() {
      screenBg(sg, 'x = A sin(ωt)（简谐运动 x-t 图像）');
      const s = state();
      sg.font = 'bold 19px sans-serif';
      sg.fillText(`振幅 A=${A.toFixed(1)} cm，周期 T=${T().toFixed(1)} s，f=${(1 / T()).toFixed(2)} Hz`, 24, 78);
      sg.fillText(`当前 t=${(tt % T()).toFixed(2)} s：x=${xNow().toFixed(2)} cm，v=${(s.v * 100).toFixed(1)} cm/s`, 24, 110);
      // x-t 曲线
      const L = 80, T0 = 200, W = 640, H = 190, mid = T0 + H / 2;
      sg.strokeStyle = '#2b3a4a'; sg.lineWidth = 2.5;
      sg.beginPath(); sg.moveTo(L, T0 - 6); sg.lineTo(L, T0 + H + 6); sg.stroke();
      sg.beginPath(); sg.moveTo(L, mid); sg.lineTo(L + W + 8, mid); sg.stroke();
      sg.fillStyle = '#1e2c3c'; sg.font = '16px sans-serif';
      sg.fillText('x / cm', L - 8, T0 - 14); sg.fillText('t / s', L + W - 10, mid + 26);
      sg.fillText(`+${AMAX}`, L - 42, T0 + 12); sg.fillText(`−${AMAX}`, L - 42, T0 + H - 4);
      const Tmax = 2 * T();
      const X = (t) => L + (t / Tmax) * W;
      const Y = (xx) => mid - (xx / AMAX) * (H / 2 - 10);
      sg.strokeStyle = '#3b82c4'; sg.lineWidth = 4; sg.beginPath();
      const tNowMod = tt % Tmax;
      for (let i = 0; i <= 160; i++) {
        const t = (tNowMod * i) / 160;
        const xx = A * Math.sin((2 * Math.PI * t) / T());
        if (i === 0) sg.moveTo(X(t), Y(xx)); else sg.lineTo(X(t), Y(xx));
      }
      sg.stroke();
      sg.fillStyle = '#e0912b'; sg.beginPath(); sg.arc(X(tNowMod), Y(xNow()), 9, 0, Math.PI * 2); sg.fill();
      sg.fillStyle = '#243447'; sg.font = '17px sans-serif';
      sg.fillText('x-t 图像是一条正弦曲线；周期与振幅无关', 24, 450);
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 20px sans-serif'; sg.fillText('我的记录', 24, 490);
      [...records.values()].slice(-5).forEach((rec, i) => {
        sg.font = '17px sans-serif';
        sg.fillText(`A=${rec.A.toFixed(1)} cm，T=${rec.T.toFixed(1)} s → 正弦曲线，f=${(1 / rec.T).toFixed(2)} Hz`, 24, 522 + i * 30);
      });
      sg.fillStyle = '#1e2c3c'; sg.font = '17px sans-serif'; sg.fillText(`已记录 ${records.size} 组`, 24, 706);
      sh.flush();
    }

    function refreshLook() {
      const xm = xNow() * 0.01;
      ball.position.x = EQUI + xm;
      // 弹簧从墙到球：按当前长度压缩
      const len = 0.10 + xm;
      spring.position.x = -0.292;
      spring.scale.x = len / (11 * 0.008);
      knobBody.position.x = sh.xOfVal(A);
      tagA.text(`A=${A.toFixed(1)} cm`);
      tagV.text(`x=${xNow().toFixed(2)} cm · T=${T().toFixed(1)} s`);
    }

    function refreshReadout() {
      if (!readoutApi) return;
      const s = state();
      readoutApi.set('A', `${A.toFixed(1)} cm`);
      readoutApi.set('T', `${T().toFixed(1)} s`);
      readoutApi.set('x', `${xNow().toFixed(2)} cm`);
      readoutApi.set('v', `${(s.v * 100).toFixed(1)} cm/s`);
      readoutApi.set('n', `${records.size} 组`);
    }

    function guideText() {
      return `当前振幅 A=${A.toFixed(1)} cm、周期 T=${T().toFixed(1)} s。拖滑钮改振幅、切换周期并记录，观察 x-t 图像是否为正弦曲线。`;
    }

    function setA(val, sync = true) {
      A = clamp(val, AMIN, AMAX);
      if (sync) aSlider?.set(A, false);
      refreshLook(); drawScreen(); refreshReadout();
    }

    function setT(i, sync = true) {
      tIdx = i; if (sync) tSeg?.set(i, false);
      refreshLook(); drawScreen(); refreshReadout();
    }

    function record() {
      records.set(`${tIdx}:${A.toFixed(1)}`, { A, T: T() });
      rows.add([`${A.toFixed(1)} cm`, `${T().toFixed(1)} s`, `${(1 / T()).toFixed(2)} Hz`, '正弦曲线']);
      ui?.status(`已记录：A=${A.toFixed(1)} cm、T=${T().toFixed(1)} s，x-t 图像为正弦曲线。`);
      drawScreen(); refreshReadout();
      const As = new Set([...records.values()].map((x) => x.A));
      const Ts = new Set([...records.values()].map((x) => x.T));
      if (!done && records.size >= 3 && As.size >= 2 && Ts.size >= 2) {
        done = true; ui?.unlock();
        ui?.observePrediction('简谐运动：x=A sin(ωt+φ)，x-t 图像是正弦曲线；周期 T 由振动系统本身决定，与振幅无关。');
      }
    }

    function reset() {
      records.clear(); done = false; rows?.clear(); tIdx = 1; A = 4; tt = 0;
      tSeg?.set(1, false); aSlider?.set(4, false);
      refreshLook(); drawScreen(); refreshReadout(); ui?.status(guideText()); ui?.relock();
    }

    const pointer = draggable(root, [
      {
        obj: knobBody, plane: 'xy', offset: Z_HANDLE,
        hint: () => `左右拖：改振幅 A（当前 ${A.toFixed(1)} cm）`,
        onDrag(p) { setA(sh.valOfX(p.x)); },
        onEnd() { ui?.status(guideText()); },
      },
    ], {
      tip: ctx.tag('', 'pill'),
      taps: [{ obj: recBtn, hint: '点一下：记录振动图像', onTap: () => record() }],
    });

    refreshLook(); drawScreen();

    return {
      group: sh.group, card: false, toggles: [], reset,
      size: { w: 0.68, d: 0.32, h: 0.26 },
      view: { elev: 24, azim: 4, margin: 1.05 },
      pointer: {
        items: () => pointer.items(),
        down(ray, e) { const ok = pointer.down(ray, e); if (ok && ui?.step === 0) ui.go(1); return ok; },
        move: (ray, e) => pointer.move(ray, e),
        up: (ray, e) => pointer.up(ray, e),
      },
      mount(panel) {
        ui = panel;
        tSeg = seg('振动周期 T', TS.map((x) => `${x.toFixed(1)} s`), (val, i) => { setT(i); panel.status(guideText()); }, { value: 1 });
        aSlider = slider('振幅 A（也可拖 3D 滑钮）', { min: AMIN, max: AMAX, step: 0.5, value: A, fmt: (x) => `${x.toFixed(1)} cm`, onInput(val) { setA(val, false); panel.status(guideText()); } });
        panel.controls.append(tSeg.el, aSlider.el);
        panel.controls.append(buttons([
          { text: '记录振动图像', onClick: record },
          { text: '一键测三组', onClick() {
            setT(1); setA(4); record(); setA(7); record(); setT(0); record();
          } },
          { text: '全部重做', ghost: true, onClick: reset },
        ]).el);
        panel.controls.append(note('以平衡位置为原点，水平向右为正：x=A sin(ωt+φ)，x-t 图像是正弦曲线，这种振动叫简谐运动。振幅 A 为最大位移，周期 T 为一次全振动时间，f=1/T；周期由系统决定，与振幅无关。'));
        readoutApi = readout([
          { key: 'A', label: '振幅 A' },
          { key: 'T', label: '周期 T' },
          { key: 'x', label: '当前位移 x' },
          { key: 'v', label: '当前速度 v' },
          { key: 'n', label: '记录组数' },
        ]);
        rows = table(['振幅 A', '周期 T', '频率 f', '图像']);
        panel.data.append(readoutApi.el, rows.el);
        const srcEl = panel.el.querySelector('.answer .src'); if (srcEl) { srcEl.style.minHeight = '64px'; srcEl.style.paddingRight = '76px'; }
        tSeg.set(1, false); aSlider.set(4, false);
        refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText());
      },
      update(dt) {
        pointer.update(dt);
        tt += dt;
        refreshLook();
        const k = Math.floor(tt * 20);
        if (k !== lastDraw) { lastDraw = k; drawScreen(); refreshReadout(); }
      },
      debug: {
        get state() { return { tIdx, A, nRec: records.size, done }; },
        qa: qaFlow(pointer, [
          { name: '真鼠标拖滑钮到 A=7.0 cm', drag: knobBody, to: new THREE.Vector3(sh.xOfVal(7), 0.025, Z_HANDLE), wait: 0.8 },
          { name: '点绿钮记录', tap: recBtn, wait: 0.8 },
          { name: '补测振幅与周期', run() {
            setA(3.0, true); record(); tSeg.set(0, true); record();
            if (!done) throw Error(`未解锁，记录 ${records.size}`);
          } },
          { name: '掀开课本结论', run() { ui.go(2); ui.el.querySelector('.flap-front').click(); if (!ui.el.querySelector('.flap.open')) throw Error('结论未打开'); } },
        ]),
      },
      dispose() { pointer.dispose(); sh.dispose(); },
    };
  },
};
