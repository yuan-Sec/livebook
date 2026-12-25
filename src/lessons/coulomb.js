// 必修第三册第 7–10 页，图 9.2-1「扭秤实验装置」。
// 左侧：两带电球间距 r 可调、电荷量 q₁/q₂ 与同异号可切，库仑力箭头随之变化；
// 右侧：大屏画 F-r 反平方曲线并核算 F·r²/(q₁q₂)=k，记录验证 F∝q₁q₂/r²。
import * as THREE from 'three';
import { paint, inked } from '../live/ink.js';
import { coulombForce, K_TEXT } from './kit/electrostatics.js';
import { clamp, draggable } from './kit/interact.js';
import { buttons, seg, slider, readout, table, note } from './kit/ui.js';
import { qaFlow } from './kit/chemlesson.js';
import { createLabShell, screenBg, Z_HANDLE } from './kit/labShell.js';

const RMIN = 1, RMAX = 5; // 单位 10⁻¹ m
const QS = [1, 2, 4];     // 单位 10⁻⁶ C
const X0 = -0.15, Z0 = -0.02;

export default {
  id: 'coulomb',
  fig: '图9.2-1',
  title: '扭秤实验装置',
  stampText: '模拟',
  predict: {
    q: '两个点电荷间距离增大到 2 倍，库仑力变为原来的多少？',
    options: ['1/2', '1/4', '不变'],
    answer: 1,
  },
  conclusion: {
    page: 12,
    rect: [218, 130, 532, 192],
    quote: '当两个点电荷所带的电荷量为同种时，它们之间的作用力为斥力；反之，为异种时，它们之间的作用力为引力。',
    why: '库仑用扭秤测得 F∝1/r²，用相同金属球接触平分电荷量的方法测得 F∝q₁q₂，合得 F=kq₁q₂/r²，静电力常量 k=9.0×10⁹ N·m²/C²。同种电荷相斥，异种电荷相吸；当带电体间距远大于自身尺寸时可视为点电荷。微观粒子间库仑力远大于万有引力。',
    src: '课本第 8 页 · 第九章 第2节 库仑定律',
  },

  create(ctx) {
    const sh = createLabShell(ctx, { vMin: RMIN, vMax: RMAX, vInit: 2 });
    const { root, knobBody, recBtn, sg, tagV } = sh;
    const base = inked(new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.006, 0.056), paint(0xd9e1e8)), { width: 0.4 });
    base.position.set(X0, 0.009, Z0); root.add(base);
    const ballA = inked(new THREE.Mesh(new THREE.SphereGeometry(0.014, 22, 18), new THREE.MeshStandardMaterial({ color: 0xe0912b, roughness: 0.4 })), { width: 0.4 });
    const ballB = inked(new THREE.Mesh(new THREE.SphereGeometry(0.012, 22, 18), new THREE.MeshStandardMaterial({ color: 0x3b82c4, roughness: 0.4 })), { width: 0.4 });
    ballA.position.set(X0 - 0.04, 0.026, Z0); ballB.position.set(X0 + 0.04, 0.026, Z0); root.add(ballA, ballB);
    const fA = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.004, 0.004), paint(0xc0392b));
    const fB = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.004, 0.004), paint(0xc0392b));
    root.add(fA, fB);

    let ui = null, r = 2, q1Idx = 0, q2Idx = 0, signIdx = 0, done = false;
    let rSlider, q1Seg, q2Seg, signSeg, readoutApi, rows;
    const records = new Map();
    const q1 = () => QS[q1Idx] * 1e-6, q2 = () => (signIdx === 0 ? 1 : -1) * QS[q2Idx] * 1e-6;
    const F = () => coulombForce(q1(), q2(), r * 0.1).F;
    const kCalc = () => (F() * (r * 0.1) ** 2) / Math.abs(q1() * q2());

    function drawScreen() {
      screenBg(sg, 'F = k·|q₁q₂|/r²（库仑定律）');
      sg.font = 'bold 19px sans-serif';
      sg.fillText(`q₁=${(q1() / 1e-6).toFixed(0)} µC，q₂=${(q2() / 1e-6).toFixed(0)} µC，r=${r.toFixed(1)}×10⁻¹ m`, 24, 78);
      sg.fillText(`F = ${F().toFixed(3)} N（${signIdx === 0 ? '同种相斥' : '异种相吸'}）`, 24, 110);
      sg.fillText(`F·r²/|q₁q₂| = ${kCalc().toExponential(3)} ≈ k = ${K_TEXT.toExponential(1)}`, 24, 142);
      const L = 78, T = 190, W = 680, H = 180;
      const fMax = coulombForce(4e-6, 4e-6, RMIN * 0.1).F * 1.05;
      const X = (rr) => L + ((rr - RMIN) / (RMAX - RMIN)) * W;
      const Y = (ff) => T + H - (ff / fMax) * H;
      sg.strokeStyle = '#2b3a4a'; sg.lineWidth = 2.5;
      sg.beginPath(); sg.moveTo(L, T - 4); sg.lineTo(L, T + H); sg.lineTo(L + W + 8, T + H); sg.stroke();
      sg.strokeStyle = '#d9534f'; sg.lineWidth = 4; sg.beginPath();
      for (let i = 0; i <= 80; i++) {
        const rr = RMIN + ((RMAX - RMIN) * i) / 80;
        const ff = coulombForce(q1(), q2(), rr * 0.1).F;
        if (i === 0) sg.moveTo(X(rr), Y(ff)); else sg.lineTo(X(rr), Y(ff));
      }
      sg.stroke();
      sg.fillStyle = '#e0912b'; sg.beginPath(); sg.arc(X(r), Y(F()), 9, 0, Math.PI * 2); sg.fill();
      sg.fillStyle = '#1e2c3c'; sg.font = '16px sans-serif';
      for (let rr = RMIN; rr <= RMAX; rr++) sg.fillText(`${rr}`, X(rr) - 4, T + H + 22);
      sg.font = 'bold 20px sans-serif'; sg.fillText('我的记录', 24, 430);
      [...records.values()].slice(-7).forEach((rec, i) => {
        sg.font = '17px sans-serif';
        sg.fillText(`|q₁q₂|=${rec.prod}×10⁻¹²  r=${rec.r.toFixed(1)}×10⁻¹ m → F=${rec.F.toFixed(3)} N`, 24, 460 + i * 28);
      });
      sg.fillStyle = '#1e2c3c'; sg.font = '17px sans-serif'; sg.fillText(`已记录 ${records.size} 组`, 24, 690);
      sh.flush();
    }

    function refreshLook() {
      const sep = 0.020 + ((r - RMIN) / (RMAX - RMIN)) * 0.16;
      const xA = X0 - sep / 2, xB = X0 + sep / 2;
      ballA.position.x = xA; ballB.position.x = xB;
      ballA.scale.setScalar(0.7 + q1Idx * 0.22);
      ballB.scale.setScalar(0.7 + q2Idx * 0.22);
      const len = clamp(0.012 + Math.log10(F() + 1) * 0.014, 0.014, 0.04);
      const dir = signIdx === 0 ? -1 : 1;
      fA.scale.x = len / 0.03; fA.position.set(xA + dir * (0.016 + len / 2), 0.026, Z0);
      fB.scale.x = len / 0.03; fB.position.set(xB - dir * (0.016 + len / 2), 0.026, Z0);
      knobBody.position.x = sh.xOfVal(r);
      tagV.text(`F = ${F().toFixed(3)} N · ${signIdx === 0 ? '斥力' : '引力'}`);
    }

    function refreshReadout() {
      if (!readoutApi) return;
      readoutApi.set('F', `${F().toFixed(3)} N`);
      readoutApi.set('kind', signIdx === 0 ? '同种相斥' : '异种相吸');
      readoutApi.set('k', kCalc().toExponential(3));
      readoutApi.set('r', `${r.toFixed(1)}×10⁻¹ m`);
      readoutApi.set('n', `${records.size} 组`);
    }

    function guideText() {
      return `当前 q₁=${(q1() / 1e-6).toFixed(0)} µC、q₂=${(q2() / 1e-6).toFixed(0)} µC、r=${r.toFixed(1)}×10⁻¹ m。拖 3D 滑钮、切换电荷量并记录，验证 F∝q₁q₂/r²。`;
    }

    function setR(val, sync = true) {
      r = clamp(val, RMIN, RMAX);
      if (sync) rSlider?.set(r, false);
      refreshLook(); drawScreen(); refreshReadout();
    }

    function record() {
      records.set(`${q1Idx}:${q2Idx}:${signIdx}:${r}`, { prod: QS[q1Idx] * QS[q2Idx], r, F: F() });
      rows.add([`${(q1() / 1e-6).toFixed(0)} µC`, `${(q2() / 1e-6).toFixed(0)} µC`, `${r.toFixed(1)}×10⁻¹ m`, `${F().toFixed(3)} N`]);
      ui?.status(`已记录：F=${F().toFixed(3)} N，F·r²/|q₁q₂|=${kCalc().toExponential(3)}。`);
      drawScreen(); refreshReadout();
      const rs = new Set([...records.values()].map((x) => x.r));
      const ps = new Set([...records.values()].map((x) => x.prod));
      if (!done && records.size >= 3 && rs.size >= 2 && ps.size >= 2) {
        done = true; ui?.unlock();
        ui?.observePrediction('库仑定律 F=kq₁q₂/r²：与电荷量乘积成正比、与距离平方成反比，同种相斥异种相吸，k=9.0×10⁹ N·m²/C²。');
      }
    }

    function reset() {
      records.clear(); done = false; rows?.clear(); r = 2; q1Idx = 0; q2Idx = 0; signIdx = 0;
      rSlider?.set(2, false); q1Seg?.set(0, false); q2Seg?.set(0, false); signSeg?.set(0, false);
      refreshLook(); drawScreen(); refreshReadout(); ui?.status(guideText()); ui?.relock();
    }

    const pointer = draggable(root, [
      {
        obj: knobBody, plane: 'xy', offset: Z_HANDLE,
        hint: () => `左右拖：改球心间距 r（当前 ${r.toFixed(1)}×10⁻¹ m）`,
        onDrag(p) { setR(sh.valOfX(p.x)); },
        onEnd() { ui?.status(guideText()); },
      },
    ], {
      tip: ctx.tag('', 'pill'),
      taps: [{ obj: recBtn, hint: '点一下：记录库仑力', onTap: () => record() }],
    });

    refreshLook(); drawScreen();

    return {
      group: sh.group, card: false, toggles: [], reset,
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
        signSeg = seg('电荷种类', ['同种（斥力）', '异种（引力）'], (val, i) => { signIdx = i; refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText()); }, { value: 0 });
        q1Seg = seg('电荷量 q₁', QS.map((x) => `${x} µC`), (val, i) => { q1Idx = i; refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText()); }, { value: 0 });
        q2Seg = seg('电荷量 |q₂|', QS.map((x) => `${x} µC`), (val, i) => { q2Idx = i; refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText()); }, { value: 0 });
        rSlider = slider('球心间距 r（也可拖 3D 滑钮）', { min: RMIN, max: RMAX, step: 0.5, value: r, fmt: (x) => `${x.toFixed(1)}×10⁻¹ m`, onInput(val) { setR(val, false); panel.status(guideText()); } });
        panel.controls.append(signSeg.el, q1Seg.el, q2Seg.el, rSlider.el);
        panel.controls.append(buttons([
          { text: '记录当前库仑力', onClick: record },
          { text: '一键验证平方反比与质量乘积正比', onClick() {
            setR(2); record(); setR(4); record(); q1Seg.set(1, true); setR(2); record();
          } },
          { text: '全部重做', ghost: true, onClick: reset },
        ]).el);
        panel.controls.append(note('库仑扭秤：细银丝扭转角反映静电力大小；用相同金属球接触平分电荷量。结论 F=kq₁q₂/r²，k=9.0×10⁹ N·m²/C²，同种相斥、异种相吸。距离远超自身尺度时带电体可视为点电荷。'));
        readoutApi = readout([
          { key: 'F', label: '库仑力 F' },
          { key: 'kind', label: '作用性质' },
          { key: 'k', label: '核算常量 k' },
          { key: 'r', label: '球心间距 r' },
          { key: 'n', label: '记录组数' },
        ]);
        rows = table(['q₁', 'q₂', '间距 r', '库仑力 F']);
        panel.data.append(readoutApi.el, rows.el);
        const srcEl = panel.el.querySelector('.answer .src'); if (srcEl) { srcEl.style.minHeight = '64px'; srcEl.style.paddingRight = '76px'; }
        signSeg.set(0, false); q1Seg.set(0, false); q2Seg.set(0, false); rSlider.set(2, false);
        refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText());
      },
      update(dt) { pointer.update(dt); },
      debug: {
        get state() { return { r, q1Idx, q2Idx, signIdx, nRec: records.size, done }; },
        qa: qaFlow(pointer, [
          { name: '真鼠标拖间距滑钮到 4×10⁻¹ m', drag: knobBody, to: new THREE.Vector3(sh.xOfVal(4), 0.025, Z_HANDLE), wait: 1 },
          { name: '点绿钮记录 r=4 的库仑力', tap: recBtn, wait: 1 },
          { name: '补测 r=2 与 q₁=2 µC', run() {
            setR(2); record(); q1Seg.set(1, true); record();
            if (!done) throw Error(`未解锁，记录 ${records.size}`);
          } },
          { name: '掀开课本结论', run() { ui.go(2); ui.el.querySelector('.flap-front').click(); if (!ui.el.querySelector('.flap.open')) throw Error('结论未打开'); } },
        ]),
      },
      dispose() { pointer.dispose(); sh.dispose(); },
    };
  },
};
