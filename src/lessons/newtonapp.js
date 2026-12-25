// 必修第一册第 104–107 页，图 4.5-1「冰壶运动」。
// 左侧：冰壶在冰面滑行，拖初速度滑钮、切换动摩擦因数，实时按 a=-μg 与 v=v0+at、x=v0t+½at² 运动；
// 右侧：立式大屏画 v-t 与 x-t 曲线，并支持反向计算“由滑行距离求摩擦因数”。
// 学生分别体验“受力→运动”与“运动→受力”两条主线，验证牛顿定律把力和运动联系起来。

import * as THREE from 'three';
import { paint, inked } from '../live/ink.js';
import { icePuck, puckState, inferFriction, G0 } from './kit/mechanics1.js';
import { clamp, draggable } from './kit/interact.js';
import { buttons, seg, slider, readout, table, note } from './kit/ui.js';
import { qaFlow } from './kit/chemlesson.js';

const RAIL_X0 = -0.27, RAIL_X1 = -0.03, Z_HANDLE = 0.112;
const SCR_X = 0.145, SCR_Y = 0.122, SCR_Z = -0.04;
const X0 = -0.26, SCALE = 0.013, V0MAX = 8;
const MUS = [0.01, 0.02, 0.04];
const xOfV0 = (v) => RAIL_X0 + (clamp(v, 2, V0MAX) - 2) / (V0MAX - 2) * (RAIL_X1 - RAIL_X0);
const v0OfX = (x) => 2 + clamp((x - RAIL_X0) / (RAIL_X1 - RAIL_X0), 0, 1) * (V0MAX - 2);

export default {
  id: 'newtonapp',
  fig: '图4.5-1',
  title: '冰壶运动',
  stampText: '模拟',
  predict: {
    q: '冰壶以 4 m/s 在冰面滑行，动摩擦因数 μ=0.02，它大约能滑多远？（g 取 9.8 m/s²）',
    options: [
      '约 40 m',
      '约 20 m',
      '约 4 m',
    ],
    answer: 0,
  },
  conclusion: {
    page: 108,
    rect: [220, 445, 532, 480],
    quote: '如果已知物体的受力情况，可以由牛顿第二定律求出物体的加速度，再通过运动学的规律确定物体的运动情况。',
    why: '牛顿第二定律把受力与运动联系起来：已知受力（如冰壶只受滑动摩擦力 f=μmg），由 F=ma 得 a=-μg，再用 v=v₀+at、x=v₀t+½at² 求停止时间 t₀=v₀/(μg) 与滑行距离 x₀=v₀²/(2μg)。反过来，若已知运动（v₀ 与 x₀），可反推 a=-v₀²/(2x₀)，进而由 F=ma 求摩擦因数 μ=v₀²/(2gx₀)。',
    src: '课本第 104 页 · 第四章 第5节 牛顿运动定律的应用',
  },

  create(ctx) {
    const group = new THREE.Group();
    const root = new THREE.Group();
    group.add(root);
    const plate = inked(new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.006, 0.31), paint(0x2f3e4f)), { width: 0.6 });
    plate.position.set(0, 0.003, 0); root.add(plate);

    // 冰面赛道与刻度
    const ice = inked(new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.008, 0.052), paint(0xd9e1e8)), { width: 0.4 });
    ice.position.set(X0 + 0.14, 0.010, -0.02); root.add(ice);
    for (let m = 0; m <= 40; m += 5) {
      const tick = new THREE.Mesh(new THREE.BoxGeometry(0.002, 0.005, 0.006), paint(0x64748b));
      tick.position.set(X0 + m * SCALE, 0.0165, -0.042); root.add(tick);
    }
    // 冰壶
    const puck = new THREE.Group(); root.add(puck);
    const stone = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.017, 0.014, 24), new THREE.MeshStandardMaterial({ color: 0x8a97a6, roughness: 0.25 })), { width: 0.4 });
    stone.position.y = 0.007; puck.add(stone);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.0154, 0.0154, 0.004, 24), paint(0x3b82c4));
    band.position.y = 0.010; puck.add(band);
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.020, 10), paint(0xe0912b));
    handle.position.y = 0.024; puck.add(handle);

    // 初速度滑钮 + 记录圆钮
    const railBase = inked(new THREE.Mesh(new THREE.BoxGeometry(RAIL_X1 - RAIL_X0 + 0.03, 0.008, 0.036), paint(0xd9e1e8)), { width: 0.4 });
    railBase.position.set((RAIL_X0 + RAIL_X1) / 2, 0.010, Z_HANDLE); root.add(railBase);
    const railBar = new THREE.Mesh(new THREE.BoxGeometry(RAIL_X1 - RAIL_X0 + 0.01, 0.003, 0.008), paint(0x64748b));
    railBar.position.set((RAIL_X0 + RAIL_X1) / 2, 0.0155, Z_HANDLE); root.add(railBar);
    const knobBody = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.022, 24), new THREE.MeshStandardMaterial({ color: 0xff8c38, roughness: 0.35 })), { width: 0.5 });
    knobBody.position.set(xOfV0(4), 0.025, Z_HANDLE); root.add(knobBody);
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
    const tagV = ctx.tag('', 'pill').loc(root, X0 + 0.10, 0.19, -0.02);

    let ui = null, v0 = 4, muIdx = 1, modeIdx = 0, tFrac = 0, simT = 0, done = false;
    let v0Slider, muSeg, modeSeg, tSlider, readoutApi, rows;
    const records = new Map();
    const mu = () => MUS[muIdx];
    const end = () => icePuck(v0, mu());
    const st = () => puckState(v0, mu(), tFrac * end().tStop);

    function drawScreen() {
      const E = end(), s = st();
      sg.clearRect(0, 0, 800, 720);
      sg.fillStyle = '#fcfaf3'; sg.fillRect(0, 0, 800, 720);
      sg.strokeStyle = '#243447'; sg.lineWidth = 4; sg.strokeRect(6, 6, 788, 708);
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 24px sans-serif'; sg.textAlign = 'left';
      sg.fillText(modeIdx === 0 ? '受力 → 运动：a = -μg' : '运动 → 受力：μ = v₀²/(2gx₀)', 22, 40);

      // 上：v-t 图
      const L = 76, T = 68, W = 700, H = 170;
      const X = (t) => L + (t / E.tStop) * W;
      const Y = (v) => T + H - (v / v0) * H;
      sg.strokeStyle = '#2b3a4a'; sg.lineWidth = 2.5;
      sg.beginPath(); sg.moveTo(L, T - 4); sg.lineTo(L, T + H); sg.lineTo(L + W + 8, T + H); sg.stroke();
      sg.strokeStyle = '#d9534f'; sg.lineWidth = 4;
      sg.beginPath(); sg.moveTo(X(0), Y(v0)); sg.lineTo(X(E.tStop), Y(0)); sg.stroke();
      sg.fillStyle = '#e0912b'; sg.beginPath(); sg.arc(X(s.t), Y(s.v), 8, 0, Math.PI * 2); sg.fill();
      sg.fillStyle = '#1e2c3c'; sg.font = '17px sans-serif';
      sg.fillText(`v-t：v₀=${v0.toFixed(1)} m/s → 0，t₀=${E.tStop.toFixed(2)} s`, 24, 268);

      // 中：x-t 图
      const T2 = 308, H2 = 150;
      const X2 = (t) => L + (t / E.tStop) * W;
      const Y2 = (x) => T2 + H2 - (x / E.xStop) * H2;
      sg.strokeStyle = '#2b3a4a'; sg.lineWidth = 2.5;
      sg.beginPath(); sg.moveTo(L, T2 - 4); sg.lineTo(L, T2 + H2); sg.lineTo(L + W + 8, T2 + H2); sg.stroke();
      sg.strokeStyle = '#3b82c4'; sg.lineWidth = 4; sg.beginPath();
      for (let i = 0; i <= 60; i++) {
        const tt = (E.tStop * i) / 60;
        const xx = v0 * tt + 0.5 * E.a * tt * tt;
        if (i === 0) sg.moveTo(X2(tt), Y2(xx)); else sg.lineTo(X2(tt), Y2(xx));
      }
      sg.stroke();
      sg.fillStyle = '#e0912b'; sg.beginPath(); sg.arc(X2(s.t), Y2(s.x), 8, 0, Math.PI * 2); sg.fill();
      sg.fillStyle = '#1e2c3c'; sg.font = '17px sans-serif';
      sg.fillText(`x-t：滑行距离 x₀ = v₀²/(2μg) = ${E.xStop.toFixed(2)} m`, 24, 490);

      sg.font = 'bold 20px sans-serif';
      sg.fillText(`f = μmg = ${(mu() * G0).toFixed(2)}m N，a = -μg = ${E.a.toFixed(3)} m/s²`, 24, 528);
      if (modeIdx === 1) {
        const muEst = inferFriction(v0, E.xStop);
        sg.fillStyle = '#0f8a6a';
        sg.fillText(`由 x₀ 反推：μ = v₀²/(2gx₀) = ${muEst.toFixed(4)}（设定 ${mu().toFixed(4)}）`, 24, 562);
      }
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 20px sans-serif'; sg.fillText('记录', 24, 602);
      [...records.values()].slice(-3).forEach((r, i) => {
        sg.font = '18px sans-serif';
        sg.fillText(`${r.mode === 0 ? '受力→运动' : '运动→受力'} v₀=${r.v0.toFixed(1)} μ=${r.mu.toFixed(3)} → t₀=${r.tStop.toFixed(2)}s, x₀=${r.xStop.toFixed(1)}m`, 24, 632 + i * 24);
      });
      scTex.needsUpdate = true;
    }

    function refreshLook() {
      const s = st();
      puck.position.set(X0 + clamp(s.x, 0, 40) * SCALE, 0.014, -0.02);
      knobBody.position.x = xOfV0(v0);
      tagV.text(`v₀=${v0.toFixed(1)} m/s · μ=${mu().toFixed(3)} · a=${end().a.toFixed(2)} m/s² · x₀=${end().xStop.toFixed(1)} m`);
    }

    function refreshReadout() {
      if (!readoutApi) return;
      const E = end(), s = st();
      readoutApi.set('v0', `${v0.toFixed(1)} m/s`);
      readoutApi.set('mu', mu().toFixed(3));
      readoutApi.set('a', `${E.a.toFixed(3)} m/s²`);
      readoutApi.set('tStop', `${E.tStop.toFixed(2)} s`);
      readoutApi.set('xStop', `${E.xStop.toFixed(2)} m`);
      readoutApi.set('muEst', `${inferFriction(v0, E.xStop).toFixed(4)}`);
      readoutApi.set('n', `${records.size} 组`);
    }

    function setV0(v, sync = true) {
      v0 = clamp(v, 2, V0MAX);
      if (sync) v0Slider?.set(v0, false);
      refreshLook(); drawScreen(); refreshReadout();
    }
    function setFrac(f, sync = true) {
      tFrac = clamp(f, 0, 1);
      if (sync) tSlider?.set(tFrac, false);
      refreshLook(); drawScreen(); refreshReadout();
    }

    function record() {
      const E = end(), muEst = inferFriction(v0, E.xStop);
      records.set(`${modeIdx}:${v0}:${mu()}`, { mode: modeIdx, v0, mu: mu(), tStop: E.tStop, xStop: E.xStop, muEst });
      rows.add([modeIdx === 0 ? '受力→运动' : '运动→受力', `${v0.toFixed(1)} m/s`, mu().toFixed(3), `${E.tStop.toFixed(2)} s`, `${E.xStop.toFixed(2)} m`]);
      ui?.status(`已记录【${modeIdx === 0 ? '受力→运动' : '运动→受力'}】：v₀=${v0.toFixed(1)} m/s，μ=${mu().toFixed(3)} → a=${E.a.toFixed(3)} m/s²，t₀=${E.tStop.toFixed(2)} s，x₀=${E.xStop.toFixed(2)} m，反推 μ=${muEst.toFixed(4)}。`);
      drawScreen(); refreshReadout();
      const all = [...records.values()];
      const fwd = all.filter((r) => r.mode === 0), rev = all.filter((r) => r.mode === 1);
      const okRev = rev.some((r) => Math.abs(r.muEst - r.mu) < 1e-6);
      if (!done && all.length >= 3 && fwd.length >= 2 && rev.length >= 1 && okRev) {
        done = true; ui?.unlock();
        ui?.observePrediction(`已知受力：由 f=μmg 和 F=ma 得 a=-μg，再由运动学求 t₀、x₀；已知运动：由 v₀²=2|x₀|a 反推 a 和 μ。牛顿定律把物体的受力情况与运动情况联系起来。`);
      }
    }

    function guideText() {
      return `当前【${modeIdx === 0 ? '受力→运动' : '运动→受力'}】v₀=${v0.toFixed(1)} m/s、μ=${mu().toFixed(3)}。拖初速度滑钮、切换摩擦与模式并点绿钮记录。目标：受力→运动 ≥2 组、运动→受力 ≥1 组。`;
    }

    function reset() {
      records.clear(); done = false; rows?.clear();
      v0 = 4; muIdx = 1; modeIdx = 0; tFrac = 0;
      v0Slider?.set(4, false); muSeg?.set(1, false); modeSeg?.set(0, false); tSlider?.set(0, false);
      refreshLook(); drawScreen(); refreshReadout(); ui?.status(guideText()); ui?.relock();
    }

    const pointer = draggable(root, [
      {
        obj: knobBody, plane: 'xy', offset: Z_HANDLE,
        hint: () => `左右拖：改初速度（当前 ${v0.toFixed(1)} m/s）`,
        onDrag(p) { setV0(v0OfX(p.x)); },
        onEnd() { ui?.status(guideText()); },
      },
    ], {
      tip: ctx.tag('', 'pill'),
      taps: [{ obj: recBtn, hint: '点一下：记录冰壶滑行数据', onTap: () => record() }],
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
        modeSeg = seg('解题主线', ['从受力确定运动', '从运动确定受力'], (v, i) => { modeIdx = i; drawScreen(); refreshReadout(); panel.status(guideText()); }, { value: 0 });
        muSeg = seg('动摩擦因数 μ', MUS.map((v) => v.toFixed(3)), (v, i) => { muIdx = i; refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText()); }, { value: 1 });
        v0Slider = slider('初速度 v₀（也可拖 3D 滑钮）', { min: 2, max: V0MAX, step: 0.5, value: v0, fmt: (v) => `${v.toFixed(1)} m/s`, onInput(v) { setV0(v, false); panel.status(guideText()); } });
        tSlider = slider('滑行进度', { min: 0, max: 1, step: 0.05, value: tFrac, fmt: (v) => `${(v * 100).toFixed(0)}%`, onInput(v) { setFrac(v, false); } });
        panel.controls.append(modeSeg.el, muSeg.el, v0Slider.el, tSlider.el);
        panel.controls.append(buttons([
          { text: '记录当前主线', onClick: record },
          { text: '一键完成两条主线', onClick() {
            modeSeg.set(0, true);
            for (const mu2 of [0, 1]) { muSeg.set(mu2, true); setV0(4, true); record(); }
            modeSeg.set(1, true);
            muSeg.set(2, true); setV0(6, true); record();
          } },
          { text: '全部重做', ghost: true, onClick: reset },
        ]).el);
        panel.controls.append(note('牛顿第二定律是联系力与运动的桥梁：①已知受力 → 由 F=ma 求加速度 → 由运动学公式求 v、x、t；②已知运动 → 由运动学求 a → 由 F=ma 求力。冰壶只受滑动摩擦力 f=μmg，故 a=-μg，停止时间 t₀=v₀/(μg)，滑行距离 x₀=v₀²/(2μg)，反推 μ=v₀²/(2gx₀)。'));
        readoutApi = readout([
          { key: 'v0', label: '初速度 v₀' },
          { key: 'mu', label: '动摩擦 μ' },
          { key: 'a', label: '加速度 a' },
          { key: 'tStop', label: '停止时间' },
          { key: 'xStop', label: '滑行距离' },
          { key: 'muEst', label: '由距离反推 μ' },
          { key: 'n', label: '记录组数' },
        ]);
        rows = table(['主线', '初速度', '摩擦 μ', '停止时间', '滑行距离']);
        panel.data.append(readoutApi.el, rows.el);
        const srcEl = panel.el.querySelector('.answer .src'); if (srcEl) { srcEl.style.minHeight = '64px'; srcEl.style.paddingRight = '76px'; }
        modeSeg.set(0, false); muSeg.set(1, false); v0Slider.set(4, false); tSlider.set(0, false);
        refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText());
      },
      update(dt) {
        pointer.update(dt);
        simT = (simT + (window.__lbTimeScale || 1) * dt) % (end().tStop + 1.2);
        const frac = clamp(simT / end().tStop, 0, 1);
        const s = puckState(v0, mu(), simT);
        puck.position.x = X0 + clamp(s.x, 0, 40) * SCALE;
        if (tSlider && Math.abs(frac - tFrac) > 0.02) setFrac(frac, true);
      },
      debug: {
        get state() { return { v0, muIdx, modeIdx, nRec: records.size, done }; },
        qa: qaFlow(pointer, [
          { name: '真鼠标拖初速度滑钮到 6.0 m/s', drag: knobBody, to: new THREE.Vector3(xOfV0(6), 0.025, Z_HANDLE), wait: 1 },
          { name: '点绿钮记录受力→运动', tap: recBtn, wait: 1 },
          { name: '换 μ 再记一组，切到运动→受力反推验证', run() {
            muSeg.set(0, true); record();
            modeSeg.set(1, true); muSeg.set(2, true); setV0(5, true); record();
            if (!done) throw Error(`未解锁，记录 ${records.size}`);
          } },
          { name: '掀开课本结论', run() { ui.go(2); ui.el.querySelector('.flap-front').click(); if (!ui.el.querySelector('.flap.open')) throw Error('结论未打开'); } },
        ]),
      },
      dispose() { pointer.dispose(); scTex.dispose(); },
    };
  },
};
