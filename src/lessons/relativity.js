// 必修第二册第 65–68 页，图 7.5-1「闪光是否同时到达前后两壁」。
// 左侧：车厢中央闪光，切换车上/地面参考系与车速 β，看两束光到达前后壁的先后；
// 右侧：大屏给出两参考系中的到达时刻、时间延缓 Δt=γΔτ 与长度收缩 l=l₀/γ。
// 学生记录多组参考系与车速，理解“同时”的相对性与时空观转变。

import * as THREE from 'three';
import { paint, inked } from '../live/ink.js';
import { lorentzFactor, timeDilation, lengthContraction } from './kit/gravity.js';
import { clamp, draggable } from './kit/interact.js';
import { buttons, seg, slider, readout, table, note } from './kit/ui.js';
import { qaFlow } from './kit/chemlesson.js';

const RAIL_X0 = -0.27, RAIL_X1 = -0.03, Z_HANDLE = 0.112;
const SCR_X = 0.145, SCR_Y = 0.122, SCR_Z = -0.04;
const CX = -0.15, CZ = -0.02, L3 = 0.145;
const BETAS = [0, 0.3, 0.6, 0.9];
const xOfB = (b) => RAIL_X0 + (clamp(b, 0, 0.9) / 0.9) * (RAIL_X1 - RAIL_X0);
const bOfX = (x) => BETAS.reduce((best, b) => (Math.abs(xOfB(b) - x) < Math.abs(xOfB(best) - x) ? b : best), 0);
const C_LIGHT = 2.99792458e8;

export default {
  id: 'relativity',
  fig: '图7.5-1',
  title: '闪光是否同时到达前后两壁',
  stampText: '模拟',
  predict: {
    q: '高速行驶的列车中央发出闪光，车上人与地面人看到闪光到达前后壁的先后是否相同？',
    options: ['都同时到达', '车上同时，地面先到后壁', '车上先到前壁，地面同时'],
    answer: 1,
  },
  conclusion: {
    page: 71,
    rect: [67, 185, 382, 228],
    quote: '运动物体的长度（空间距离）和物理过程的快慢（时间进程）都跟物体的运动状态有关。',
    why: '爱因斯坦两条假设：不同惯性系中物理规律形式相同、真空光速相同。车厢中央闪光在车上系同时到前后壁；在地面系车厢向前移动，向前光要走更长路程，因此先到后壁、后到前壁——“同时”是相对的。钟慢 Δt=γΔτ、尺缩 l=l₀/γ，γ=1/√(1−β²)；β=0.99 时 μ 子平均寿命由 2.2 μs 延长到约 15.6 μs，解释了地面观测到的 μ 子数量。',
    src: '课本第 67 页 · 第七章 第5节 相对论时空观与牛顿力学的局限性',
  },

  create(ctx) {
    const group = new THREE.Group();
    const root = new THREE.Group();
    group.add(root);
    const plate = inked(new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.006, 0.31), paint(0x2f3e4f)), { width: 0.6 });
    plate.position.set(0, 0.003, 0); root.add(plate);

    const car = new THREE.Group(); root.add(car);
    const floor = inked(new THREE.Mesh(new THREE.BoxGeometry(L3, 0.010, 0.056), paint(0x4a5d73)), { width: 0.4 });
    floor.position.set(0, 0.011, 0); car.add(floor);
    for (const dx of [-L3 / 2, L3 / 2]) {
      const wall = inked(new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.032, 0.056), paint(0xd9e1e8)), { width: 0.4 });
      wall.position.set(dx, 0.030, 0); car.add(wall);
    }
    const lamp = inked(new THREE.Mesh(new THREE.SphereGeometry(0.007, 16, 12), new THREE.MeshStandardMaterial({ color: 0xffd34e, emissive: 0x886600, emissiveIntensity: 0.5 })), { width: 0.4 });
    lamp.position.set(0, 0.032, 0); car.add(lamp);
    const pulseRear = inked(new THREE.Mesh(new THREE.SphereGeometry(0.005, 14, 10), new THREE.MeshStandardMaterial({ color: 0xe0912b, emissive: 0x8a4a08, emissiveIntensity: 0.4 })), { width: 0.4 });
    const pulseFront = inked(new THREE.Mesh(new THREE.SphereGeometry(0.005, 14, 10), new THREE.MeshStandardMaterial({ color: 0x3b82c4, emissive: 0x0f3c6b, emissiveIntensity: 0.4 })), { width: 0.4 });
    pulseRear.position.set(0, 0.032, 0.014); pulseFront.position.set(0, 0.032, 0.014);
    car.add(pulseRear, pulseFront);
    const tagRear = ctx.tag('', 'pill').loc(root, -0.14, 0.14, 0.03);
    const tagFront = ctx.tag('', 'pill').loc(root, 0.02, 0.14, 0.03);

    const railBase = inked(new THREE.Mesh(new THREE.BoxGeometry(RAIL_X1 - RAIL_X0 + 0.03, 0.008, 0.036), paint(0xd9e1e8)), { width: 0.4 });
    railBase.position.set((RAIL_X0 + RAIL_X1) / 2, 0.010, Z_HANDLE); root.add(railBase);
    const railBar = new THREE.Mesh(new THREE.BoxGeometry(RAIL_X1 - RAIL_X0 + 0.01, 0.003, 0.008), paint(0x64748b));
    railBar.position.set((RAIL_X0 + RAIL_X1) / 2, 0.0155, Z_HANDLE); root.add(railBar);
    const knobBody = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.022, 24), new THREE.MeshStandardMaterial({ color: 0xff8c38, roughness: 0.35 })), { width: 0.5 });
    knobBody.position.set(xOfB(0), 0.025, Z_HANDLE); root.add(knobBody);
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

    let ui = null, frameIdx = 0, betaIdx = 0, tau = 0, done = false;
    let frameSeg, betaSeg, betaSlider, readoutApi, rows;
    const records = new Map();
    const beta = () => BETAS[betaIdx];
    const gamma = () => lorentzFactor(beta() * C_LIGHT);
    const tRear = () => 1 / (2 * (1 + beta())); // 地面系，单位 L/c
    const tFront = () => 1 / (2 * (1 - beta()));
    const tTrain = () => 0.5;

    function drawScreen() {
      const b = beta(), g = gamma();
      sg.clearRect(0, 0, 800, 720);
      sg.fillStyle = '#fcfaf3'; sg.fillRect(0, 0, 800, 720);
      sg.strokeStyle = '#243447'; sg.lineWidth = 4; sg.strokeRect(6, 6, 788, 708);
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 25px sans-serif'; sg.textAlign = 'left';
      sg.fillText(`闪光同时性：${frameIdx === 0 ? '车上观察者' : '地面观察者'}`, 22, 40);
      sg.font = 'bold 19px sans-serif';
      sg.fillText(`β = v/c = ${b.toFixed(2)}，γ = 1/√(1−β²) = ${g.toFixed(3)}`, 24, 78);
      // 两参考系对比图
      const drawCar = (y, title, tR, tF, shift) => {
        sg.fillStyle = '#1e2c3c'; sg.font = 'bold 17px sans-serif'; sg.fillText(title, 24, y - 52);
        const xL = 180 + shift, xR = 560 + shift, mid = (xL + xR) / 2;
        sg.strokeStyle = '#2b3a4a'; sg.lineWidth = 3;
        sg.strokeRect(xL, y - 28, xR - xL, 56);
        sg.fillStyle = '#e0912b'; sg.beginPath(); sg.arc(mid, y, 7, 0, Math.PI * 2); sg.fill();
        sg.fillStyle = '#243447'; sg.font = '16px sans-serif';
        sg.fillText(`后壁 ${tR.toFixed(3)} L/c`, xL - 20, y + 50);
        sg.fillText(`前壁 ${tF.toFixed(3)} L/c`, xR - 90, y + 50);
        const rPos = Math.min(mid, xL + tR / 0.5 * (mid - xL));
        const fPos = Math.min(xR, mid + tF / 0.5 * (xR - mid));
        sg.fillStyle = '#c0392b'; sg.beginPath(); sg.arc(rPos, y, 5, 0, Math.PI * 2); sg.fill();
        sg.fillStyle = '#3b82c4'; sg.beginPath(); sg.arc(fPos, y, 5, 0, Math.PI * 2); sg.fill();
      };
      drawCar(190, '车上参考系：光速前后相同，光源居中 → 同时到达', tTrain(), tTrain(), 0);
      drawCar(340, '地面参考系：车厢前进，向前光路程更长 → 先到后壁', tRear(), tFront(), b * 40);
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 19px sans-serif';
      sg.fillText(`时间延缓：车上 Δτ=1.0 s → 地面 Δt=γΔτ=${g.toFixed(3)} s`, 24, 455);
      sg.fillText(`长度收缩：静长 l₀=1.0 m → 地面测得 l=l₀/γ=${(1 / g).toFixed(3)} m`, 24, 488);
      sg.font = '17px sans-serif';
      sg.fillText(`μ 子例：0.99c 时 γ≈7.09，寿命 2.2 μs → 约 ${(2.2 * lorentzFactor(0.99 * C_LIGHT)).toFixed(1)} μs`, 24, 526);
      sg.font = 'bold 20px sans-serif'; sg.fillText('我的记录', 24, 570);
      [...records.values()].slice(-4).forEach((rec, i) => {
        sg.font = '17px sans-serif';
        sg.fillText(`${rec.frame}：β=${rec.beta.toFixed(2)} → ${rec.result}`, 24, 600 + i * 25);
      });
      sg.fillStyle = '#1e2c3c'; sg.font = '17px sans-serif'; sg.fillText(`已记录 ${records.size} 组`, 24, 690);
      scTex.needsUpdate = true;
    }

    function refreshLook() {
      const b = beta(), g = gamma();
      // 地面系看运动车厢有长度收缩；车上系看原长
      const scaleL = frameIdx === 0 ? 1 : 1 / g;
      car.scale.x = scaleL;
      const centerShift = frameIdx === 0 ? 0 : b * tau * L3 * 0.55;
      car.position.x = CX + centerShift;
      car.position.z = CZ;
      const tLim = frameIdx === 0 ? tTrain() : Math.min(1.2, tFront());
      const tt = Math.min(tau, tLim);
      if (frameIdx === 0) {
        pulseRear.position.x = -tt * L3 * 0.5;
        pulseFront.position.x = tt * L3 * 0.5;
      } else {
        // 地面系：光相对车厢中心的位置 x_pulse - βt；换算到收缩车厢坐标
        const xr = -tt + b * tt;
        const xf = tt + b * tt;
        pulseRear.position.x = Math.max(-L3 * scaleL / 2, Math.min(L3 * scaleL / 2, xr * L3 * 0.5 * scaleL));
        pulseFront.position.x = Math.max(-L3 * scaleL / 2, Math.min(L3 * scaleL / 2, xf * L3 * 0.5 * scaleL));
      }
      pulseRear.visible = tau < tLim + 0.01;
      pulseFront.visible = tau < tLim + 0.01;
      knobBody.position.x = xOfB(b);
      tagRear.text(`后壁 ${frameIdx === 0 ? '同时' : '先'}到达`);
      tagFront.text(`前壁 ${frameIdx === 0 ? '同时' : '后'}到达`);
    }

    function refreshReadout() {
      if (!readoutApi) return;
      readoutApi.set('beta', beta().toFixed(2));
      readoutApi.set('gamma', gamma().toFixed(3));
      readoutApi.set('order', frameIdx === 0 ? '同时到达' : (beta() === 0 ? '同时到达' : '先到后壁'));
      readoutApi.set('dt', `${gamma().toFixed(3)} s`);
      readoutApi.set('n', `${records.size} 组`);
    }

    function guideText() {
      return frameIdx === 0
        ? `车上观察者：β=${beta().toFixed(2)}，闪光从车厢中央发出，前后壁同时到达。切换地面观察者对比“同时”的相对性。`
        : `地面观察者：β=${beta().toFixed(2)}，车厢向前移动，光向前走的路程更长，闪光先到后壁、后到前壁。`;
    }

    function setFrame(i) { frameIdx = i; tau = 0; frameSeg?.set(i, false); refreshLook(); drawScreen(); refreshReadout(); ui?.status(guideText()); }
    function setBetaIdx(i, sync = true) {
      betaIdx = clamp(i, 0, BETAS.length - 1); tau = 0;
      if (sync) { betaSeg?.set(betaIdx, false); betaSlider?.set(beta(), false); }
      refreshLook(); drawScreen(); refreshReadout();
    }

    function record() {
      const b = beta();
      const result = frameIdx === 0 ? '同时到达' : (b === 0 ? '同时到达' : '先到后壁，后到前壁');
      records.set(`${frameIdx}:${b}`, { frame: frameIdx === 0 ? '车上' : '地面', beta: b, result });
      rows.add([frameIdx === 0 ? '车上观察者' : '地面观察者', `β=${b.toFixed(2)}`, result]);
      ui?.status(`已记录：${result}（β=${b.toFixed(2)}）。`);
      drawScreen(); refreshReadout();
      const frames = new Set([...records.values()].map((x) => x.frame));
      const bs = new Set([...records.values()].map((x) => x.beta));
      if (!done && records.size >= 3 && frames.size >= 2 && bs.size >= 2) {
        done = true; ui?.unlock();
        ui?.observePrediction('真空光速在任何惯性系都相同，因此“同时”是相对的：车上同时到达前后壁，地面先到后壁。运动时钟变慢 Δt=γΔτ、运动尺子变短 l=l₀/γ；低速时 γ≈1，回到牛顿力学。');
      }
    }

    function reset() {
      records.clear(); done = false; rows?.clear(); frameIdx = 0; betaIdx = 0; tau = 0;
      frameSeg?.set(0, false); betaSeg?.set(0, false); betaSlider?.set(0, false);
      refreshLook(); drawScreen(); refreshReadout(); ui?.status(guideText()); ui?.relock();
    }

    const pointer = draggable(root, [
      {
        obj: knobBody, plane: 'xy', offset: Z_HANDLE,
        hint: () => `左右拖：改车速 β（当前 ${beta().toFixed(2)}）`,
        onDrag(p) { setBetaIdx(BETAS.indexOf(bOfX(p.x))); },
        onEnd() { ui?.status(guideText()); },
      },
    ], {
      tip: ctx.tag('', 'pill'),
      taps: [{ obj: recBtn, hint: '点一下：记录该参考系与车速下的结果', onTap: () => record() }],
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
        frameSeg = seg('观察者参考系', ['车厢（车上人）', '地面（地面人）'], (val, i) => setFrame(i), { value: 0 });
        betaSeg = seg('车速 β = v/c', BETAS.map((x) => x.toFixed(1)), (val, i) => { setBetaIdx(i); panel.status(guideText()); }, { value: 0 });
        betaSlider = slider('车速 β（也可拖 3D 滑钮）', { min: 0, max: 0.9, step: 0.1, value: 0, fmt: (x) => `β=${x.toFixed(1)}`, onInput(val) { setBetaIdx(BETAS.reduce((best, b, i) => (Math.abs(b - val) < Math.abs(BETAS[best] - val) ? i : best), 0)); panel.status(guideText()); } });
        panel.controls.append(frameSeg.el, betaSeg.el, betaSlider.el);
        panel.controls.append(buttons([
          { text: '记录当前观测结果', onClick: record },
          { text: '一键对比两参考系（β=0.0 / 0.6）', onClick() {
            setFrame(0); setBetaIdx(0); record(); setBetaIdx(2); record();
            setFrame(1); setBetaIdx(2); record();
          } },
          { text: '全部重做', ghost: true, onClick: reset },
        ]).el);
        panel.controls.append(note('爱因斯坦假设：不同惯性系中物理规律形式相同、真空光速相同。车上人看光同时到前后壁，地面人看车厢前移，向前光路程更长，故先到后壁——同时是相对的。时间延缓 Δt=γΔτ，长度收缩 l=l₀/γ，γ=1/√(1−β²)。低速下 γ≈1，牛顿力学是相对论在低速下的近似；微观粒子还需量子力学。'));
        readoutApi = readout([
          { key: 'beta', label: '车速 β' },
          { key: 'gamma', label: '洛伦兹因子 γ' },
          { key: 'order', label: '到达顺序', span: true },
          { key: 'dt', label: '车上 1 s 在地面为' },
          { key: 'n', label: '记录组数' },
        ]);
        rows = table(['观察者', 'β', '闪光到达顺序']);
        panel.data.append(readoutApi.el, rows.el);
        const srcEl = panel.el.querySelector('.answer .src'); if (srcEl) { srcEl.style.minHeight = '64px'; srcEl.style.paddingRight = '76px'; }
        frameSeg.set(0, false); betaSeg.set(0, false); betaSlider.set(0, false);
        refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText());
      },
      update(dt) {
        tau = (tau + dt * (window.__lbTimeScale || 1) * 0.28) % 1.6;
        refreshLook(); pointer.update(dt);
      },
      debug: {
        get state() { return { frameIdx, betaIdx, nRec: records.size, done }; },
        qa: qaFlow(pointer, [
          { name: '真鼠标拖车速滑钮到 β=0.6', drag: knobBody, to: new THREE.Vector3(xOfB(0.6), 0.025, Z_HANDLE), wait: 1 },
          { name: '点绿钮记录地面系结果', tap: recBtn, wait: 1 },
          { name: '补测车上系 β=0.0 与地面系 β=0.3', run() {
            frameSeg.set(0, true); setBetaIdx(0); record(); frameSeg.set(1, true); setBetaIdx(1); record();
            if (!done) throw Error(`未解锁，记录 ${records.size}`);
          } },
          { name: '掀开课本结论', run() { ui.go(2); ui.el.querySelector('.flap-front').click(); if (!ui.el.querySelector('.flap.open')) throw Error('结论未打开'); } },
        ]),
      },
      dispose() { pointer.dispose(); scTex.dispose(); },
    };
  },
};
