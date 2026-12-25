// 选择性必修第一册第 46–49 页，图 2.4-1「分析单摆的回复力」。
// 左侧：细线悬挂摆球在竖直平面内小角度摆动，拖滑钮改摆长、切换重力加速度；
// 右侧：大屏画 T-l 曲线并核算 T=2π√(l/g)，记录验证周期与摆长、g 的关系。
import * as THREE from 'three';
import { paint, inked } from '../live/ink.js';
import { pendulumPeriod, pendulumAngle } from './kit/vibrations.js';
import { clamp, draggable } from './kit/interact.js';
import { buttons, seg, slider, readout, table, note } from './kit/ui.js';
import { qaFlow } from './kit/chemlesson.js';
import { createLabShell, screenBg, Z_HANDLE } from './kit/labShell.js';

const LMIN = 0.2, LMAX = 1.5, GS = [1.6, 9.8, 24.8], GNAMES = ['月球 1.6', '地球 9.8', '木星 24.8'];
const X0 = -0.15, Z0 = -0.02, PIVX = -0.16, PIVY = 0.168;

export default {
  id: 'simplependulum',
  fig: '图2.4-1',
  title: '分析单摆的回复力',
  stampText: '模拟',
  predict: {
    q: '单摆的周期与下列哪个因素有关？',
    options: ['摆球质量', '摆长', '振幅'],
    answer: 1,
  },
  conclusion: {
    page: 52,
    rect: [219, 625, 527, 682],
    quote: '单摆做简谐运动的周期T与摆长l的二次方根成正比，与重力加速度g的二次方根成反比，而与振幅、摆球质量无关。',
    why: '摆角很小时 sinθ≈θ，回复力 F≈−(mg/l)x=−kx，单摆做简谐运动。周期 T=2π√(l/g)：只与摆长 l 和重力加速度 g 有关，与摆球质量、振幅无关（等时性）。摆长越长周期越大；g 越大周期越小。用单摆可测当地重力加速度 g=4π²l/T²。',
    src: '课本第 48 页 · 第二章 第4节 单摆',
  },

  create(ctx) {
    const sh = createLabShell(ctx, { vMin: LMIN, vMax: LMAX, vInit: 0.8 });
    const { root, knobBody, recBtn, sg, tagV } = sh;
    const base = inked(new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.006, 0.12), paint(0xd9e1e8)), { width: 0.45 });
    base.position.set(X0, 0.009, Z0); root.add(base);
    // 铁架台
    const stand = inked(new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.012, 0.06), paint(0x55606e)), { width: 0.45 });
    stand.position.set(-0.27, 0.018, Z0); root.add(stand);
    const pole = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.16, 14), paint(0x8a94a3)), { width: 0.45 });
    pole.position.set(-0.27, 0.095, Z0); root.add(pole);
    const arm = inked(new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.006, 0.010), paint(0x8a94a3)), { width: 0.45 });
    arm.position.set(-0.21, 0.172, Z0); root.add(arm);
    const pivot = inked(new THREE.Mesh(new THREE.SphereGeometry(0.006, 14, 10), paint(0x3b4a5c)), { width: 0.4 });
    pivot.position.set(PIVX, PIVY, Z0); root.add(pivot);
    // 摆线与摆球
    const stringMat = paint(0x3b4a5c);
    const stringMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.0014, 0.0014, 1, 8), stringMat);
    root.add(stringMesh);
    const bob = inked(new THREE.Mesh(new THREE.SphereGeometry(0.016, 22, 18), new THREE.MeshStandardMaterial({ color: 0xe0912b, roughness: 0.4 })), { width: 0.45 });
    root.add(bob);
    // 平衡位置虚线（竖直参考）
    const refLine = new THREE.Mesh(new THREE.BoxGeometry(0.002, 0.14, 0.002), paint(0x94a3b8));
    refLine.position.set(PIVX, PIVY - 0.07, Z0); root.add(refLine);

    let ui = null, gIdx = 1, l = 0.8, done = false, tt = 0, lastDraw = -1;
    let gSeg, lSlider, readoutApi, rows;
    const records = new Map();
    const g = () => GS[gIdx];
    const T = () => pendulumPeriod(l, g());

    function drawScreen() {
      screenBg(sg, 'T = 2π√(l/g)（单摆）');
      sg.font = 'bold 19px sans-serif';
      sg.fillText(`摆长 l=${l.toFixed(2)} m，g=${GNAMES[gIdx]} m/s²，摆角 5°（小角度）`, 24, 78);
      sg.fillText(`T=${T().toFixed(3)} s，f=${(1 / T()).toFixed(3)} Hz，T²=${(T() * T()).toFixed(3)} s²`, 24, 110);
      // T-l 曲线
      const L = 84, T0 = 190, W = 620, H = 220;
      const Tmax = pendulumPeriod(LMAX, Math.min(...GS)) * 1.05;
      const X = (ll) => L + ((ll - LMIN) / (LMAX - LMIN)) * W;
      const Y = (tt2) => T0 + H - (tt2 / Tmax) * H;
      sg.strokeStyle = '#2b3a4a'; sg.lineWidth = 2.5;
      sg.beginPath(); sg.moveTo(L, T0 - 6); sg.lineTo(L, T0 + H); sg.lineTo(L + W + 8, T0 + H); sg.stroke();
      sg.fillStyle = '#1e2c3c'; sg.font = '16px sans-serif';
      sg.fillText('T / s', L - 8, T0 - 14); sg.fillText('l / m', L + W - 10, T0 + H + 24);
      sg.fillText(`${Tmax.toFixed(1)}`, L - 34, T0 + 10);
      sg.fillText(`${LMIN}`, L - 6, T0 + H + 22); sg.fillText(`${LMAX}`, L + W - 10, T0 + H + 22);
      sg.strokeStyle = '#3b82c4'; sg.lineWidth = 4; sg.beginPath();
      for (let i = 0; i <= 100; i++) {
        const ll = LMIN + ((LMAX - LMIN) * i) / 100;
        const t = pendulumPeriod(ll, g());
        if (i === 0) sg.moveTo(X(ll), Y(t)); else sg.lineTo(X(ll), Y(t));
      }
      sg.stroke();
      sg.fillStyle = '#e0912b';
      for (const rec of records.values()) {
        if (rec.g !== g()) continue;
        sg.beginPath(); sg.arc(X(rec.l), Y(rec.T), 7, 0, Math.PI * 2); sg.fill();
      }
      sg.fillStyle = '#d9534f'; sg.beginPath(); sg.arc(X(l), Y(T()), 9, 0, Math.PI * 2); sg.fill();
      sg.fillStyle = '#243447'; sg.font = '17px sans-serif';
      sg.fillText('周期只与摆长 l 和 g 有关，与摆球质量、振幅无关（等时性）', 24, 450);
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 20px sans-serif'; sg.fillText('我的记录', 24, 490);
      [...records.values()].slice(-5).forEach((rec, i) => {
        sg.font = '17px sans-serif';
        sg.fillText(`l=${rec.l.toFixed(2)} m，g=${rec.g} m/s² → T=${rec.T.toFixed(3)} s`, 24, 522 + i * 30);
      });
      sg.fillStyle = '#1e2c3c'; sg.font = '17px sans-serif'; sg.fillText(`已记录 ${records.size} 组`, 24, 706);
      sh.flush();
    }

    function refreshLook() {
      const ang = pendulumAngle(l, (5 * Math.PI) / 180, tt, g()).theta;
      const L3 = 0.045 + l * 0.075;
      const bx = PIVX + L3 * Math.sin(ang), by = PIVY - L3 * Math.cos(ang);
      bob.position.set(bx, by, Z0);
      // 摆线：从 pivot 到 bob
      const dx = bx - PIVX, dy = by - PIVY, len = Math.hypot(dx, dy);
      stringMesh.scale.y = len;
      stringMesh.position.set((PIVX + bx) / 2, (PIVY + by) / 2, Z0);
      stringMesh.rotation.z = Math.atan2(dx, dy) * -1;
      knobBody.position.x = sh.xOfVal(l);
      tagV.text(`l=${l.toFixed(2)} m · g=${g()} m/s² · T=${T().toFixed(3)} s`);
    }

    function refreshReadout() {
      if (!readoutApi) return;
      readoutApi.set('T', `${T().toFixed(3)} s`);
      readoutApi.set('f', `${(1 / T()).toFixed(3)} Hz`);
      readoutApi.set('l', `${l.toFixed(2)} m`);
      readoutApi.set('g', `${g()} m/s²`);
      readoutApi.set('n', `${records.size} 组`);
    }

    function guideText() {
      return `当前摆长 l=${l.toFixed(2)} m、g=${g()} m/s²：T=${T().toFixed(3)} s。拖滑钮改摆长、切换 g 并记录，验证 T=2π√(l/g)。`;
    }

    function setL(val, sync = true) {
      l = clamp(val, LMIN, LMAX);
      if (sync) lSlider?.set(l, false);
      refreshLook(); drawScreen(); refreshReadout();
    }

    function setG(i, sync = true) {
      gIdx = i; if (sync) gSeg?.set(i, false);
      refreshLook(); drawScreen(); refreshReadout();
    }

    function record() {
      records.set(`${gIdx}:${l.toFixed(2)}`, { l, g: g(), T: T() });
      rows.add([`${l.toFixed(2)} m`, `${g()} m/s²`, `${T().toFixed(3)} s`, `${(1 / T()).toFixed(3)} Hz`]);
      ui?.status(`已记录：l=${l.toFixed(2)} m，g=${g()} m/s²，T=${T().toFixed(3)} s。`);
      drawScreen(); refreshReadout();
      const ls = new Set([...records.values()].map((r) => r.l));
      const gs = new Set([...records.values()].map((r) => r.g));
      if (!done && records.size >= 3 && ls.size >= 2 && gs.size >= 2) {
        done = true; ui?.unlock();
        ui?.observePrediction('单摆小角度下做简谐运动，T=2π√(l/g)：与摆长平方根成正比、与 g 平方根成反比，与质量、振幅无关。');
      }
    }

    function reset() {
      records.clear(); done = false; rows?.clear(); gIdx = 1; l = 0.8; tt = 0;
      gSeg?.set(1, false); lSlider?.set(0.8, false);
      refreshLook(); drawScreen(); refreshReadout(); ui?.status(guideText()); ui?.relock();
    }

    const pointer = draggable(root, [
      {
        obj: knobBody, plane: 'xy', offset: Z_HANDLE,
        hint: () => `左右拖：改摆长 l（当前 ${l.toFixed(2)} m）`,
        onDrag(p) { setL(sh.valOfX(p.x)); },
        onEnd() { ui?.status(guideText()); },
      },
    ], {
      tip: ctx.tag('', 'pill'),
      taps: [{ obj: recBtn, hint: '点一下：记录周期', onTap: () => record() }],
    });

    refreshLook(); drawScreen();

    return {
      group: sh.group, card: false, toggles: [], reset,
      size: { w: 0.68, d: 0.32, h: 0.32 },
      view: { elev: 22, azim: 4, margin: 1.05 },
      pointer: {
        items: () => pointer.items(),
        down(ray, e) { const ok = pointer.down(ray, e); if (ok && ui?.step === 0) ui.go(1); return ok; },
        move: (ray, e) => pointer.move(ray, e),
        up: (ray, e) => pointer.up(ray, e),
      },
      mount(panel) {
        ui = panel;
        gSeg = seg('重力加速度 g', GNAMES.map((x) => `${x} m/s²`), (val, i) => { setG(i); panel.status(guideText()); }, { value: 1 });
        lSlider = slider('摆长 l（也可拖 3D 滑钮）', { min: LMIN, max: LMAX, step: 0.05, value: l, fmt: (x) => `${x.toFixed(2)} m`, onInput(val) { setL(val, false); panel.status(guideText()); } });
        panel.controls.append(gSeg.el, lSlider.el);
        panel.controls.append(buttons([
          { text: '记录周期', onClick: record },
          { text: '一键测三组', onClick() {
            setG(1); setL(0.4); record(); setL(1.2); record(); setG(0); record();
          } },
          { text: '全部重做', ghost: true, onClick: reset },
        ]).el);
        panel.controls.append(note('摆角很小时 sinθ≈θ，回复力 F≈−(mg/l)x，单摆做简谐运动。周期 T=2π√(l/g)，与摆长平方根成正比、与 g 平方根成反比，与摆球质量、振幅无关。'));
        readoutApi = readout([
          { key: 'T', label: '周期 T' },
          { key: 'f', label: '频率 f' },
          { key: 'l', label: '摆长 l' },
          { key: 'g', label: '重力加速度 g' },
          { key: 'n', label: '记录组数' },
        ]);
        rows = table(['摆长 l', 'g', '周期 T', '频率 f']);
        panel.data.append(readoutApi.el, rows.el);
        const srcEl = panel.el.querySelector('.answer .src'); if (srcEl) { srcEl.style.minHeight = '64px'; srcEl.style.paddingRight = '76px'; }
        gSeg.set(1, false); lSlider.set(0.8, false);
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
        get state() { return { gIdx, l, nRec: records.size, done }; },
        qa: qaFlow(pointer, [
          { name: '真鼠标拖滑钮到 l=1.20 m', drag: knobBody, to: new THREE.Vector3(sh.xOfVal(1.2), 0.025, Z_HANDLE), wait: 0.8 },
          { name: '点绿钮记录', tap: recBtn, wait: 0.8 },
          { name: '补测摆长与 g', run() {
            setL(0.4, true); record(); gSeg.set(0, true); record();
            if (!done) throw Error(`未解锁，记录 ${records.size}`);
          } },
          { name: '掀开课本结论', run() { ui.go(2); ui.el.querySelector('.flap-front').click(); if (!ui.el.querySelector('.flap.open')) throw Error('结论未打开'); } },
        ]),
      },
      dispose() { pointer.dispose(); sh.dispose(); },
    };
  },
};
