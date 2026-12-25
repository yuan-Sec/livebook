// 必修第三册第 12–14 页，图 9.3-2「场源电荷和试探电荷」。
// 左侧：场源电荷 Q 与试探电荷 q 相距 r，E、F 箭头随 Q/r/q 变化；
// 右侧：大屏画 E-r 曲线并核算 F/q=E，验证场强由场源决定、与试探电荷无关。
import * as THREE from 'three';
import { paint, inked } from '../live/ink.js';
import { pointField, fieldForce, K_TEXT } from './kit/electrostatics.js';
import { clamp, draggable } from './kit/interact.js';
import { buttons, seg, slider, readout, table, note } from './kit/ui.js';
import { qaFlow } from './kit/chemlesson.js';
import { createLabShell, screenBg, Z_HANDLE } from './kit/labShell.js';

const RMIN = 1, RMAX = 5; // 单位 10⁻¹ m
const QS = [1, 2, 4];     // 试探电荷 10⁻⁸ C
const X0 = -0.24, Z0 = -0.02;

export default {
  id: 'efield',
  fig: '图9.3-2',
  title: '场源电荷和试探电荷',
  stampText: '模拟',
  predict: {
    q: '把试探电荷的电荷量增大到 2 倍，同一点的电场强度变为原来的多少？',
    options: ['2 倍', '1/2', '不变'],
    answer: 2,
  },
  conclusion: {
    page: 17,
    rect: [67, 490, 380, 533],
    quote: '电场强度是矢量。物理学中规定，电场中某点的电场强度的方向与正电荷在该点所受的静电力的方向相同。',
    why: '场源电荷 Q 在距 r 处产生的电场强度 E=kQ/r²（方向：正 Q 向外、负 Q 向内），与试探电荷 q 无关。试探电荷受力 F=qE，故定义 E=F/q。正电荷受力方向与 E 同向，负电荷受力方向与 E 反向；多个场源电荷的场强按平行四边形定则叠加。',
    src: '课本第 13 页 · 第九章 第3节 电场 电场强度',
  },

  create(ctx) {
    const sh = createLabShell(ctx, { vMin: RMIN, vMax: RMAX, vInit: 2 });
    const { root, knobBody, recBtn, sg, tagV } = sh;
    const base = inked(new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.006, 0.056), paint(0xd9e1e8)), { width: 0.4 });
    base.position.set(-0.15, 0.009, Z0); root.add(base);
    const srcBall = inked(new THREE.Mesh(new THREE.SphereGeometry(0.016, 22, 18), new THREE.MeshStandardMaterial({ color: 0xc0392b, roughness: 0.4 })), { width: 0.4 });
    srcBall.position.set(X0, 0.028, Z0); root.add(srcBall);
    const testBall = inked(new THREE.Mesh(new THREE.SphereGeometry(0.008, 18, 14), new THREE.MeshStandardMaterial({ color: 0x3b82c4, roughness: 0.4 })), { width: 0.4 });
    root.add(testBall);
    const eArrow = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.004, 0.004), paint(0x2f9e6e));
    const fArrow = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.004, 0.004), paint(0xe0912b));
    root.add(eArrow, fArrow);

    let ui = null, r = 2, Qsign = 1, qIdx = 0, qSign = 1, done = false;
    let rSlider, qSeg, qSignSeg, QSeg, readoutApi, rows;
    const records = new Map();
    const Q = () => Qsign * 1e-5;
    const q = () => qSign * QS[qIdx] * 1e-8;
    const E = () => pointField(Q(), r * 0.1);
    const F = () => fieldForce(q(), E());

    function drawScreen() {
      screenBg(sg, 'E = F/q = kQ/r²（场强由场源决定）');
      sg.font = 'bold 19px sans-serif';
      sg.fillText(`Q=${Qsign > 0 ? '+' : '−'}10 µC，q=${qSign > 0 ? '+' : '−'}${QS[qIdx]}×10⁻⁸ C，r=${r.toFixed(1)}×10⁻¹ m`, 24, 78);
      sg.fillText(`E = ${E().toExponential(3)} N/C（${Qsign > 0 ? '沿径向向外' : '沿径向向内'}）`, 24, 110);
      sg.fillText(`F = qE = ${F().toExponential(3)} N，F/q = ${(F() / q()).toExponential(3)} N/C`, 24, 142);
      const L = 78, T = 190, W = 680, H = 180;
      const eMax = Math.abs(pointField(1e-5, RMIN * 0.1)) * 1.05;
      const X = (rr) => L + ((rr - RMIN) / (RMAX - RMIN)) * W;
      const Y = (ee) => T + H - (Math.abs(ee) / eMax) * H;
      sg.strokeStyle = '#2b3a4a'; sg.lineWidth = 2.5;
      sg.beginPath(); sg.moveTo(L, T - 4); sg.lineTo(L, T + H); sg.lineTo(L + W + 8, T + H); sg.stroke();
      sg.strokeStyle = '#d9534f'; sg.lineWidth = 4; sg.beginPath();
      for (let i = 0; i <= 80; i++) {
        const rr = RMIN + ((RMAX - RMIN) * i) / 80;
        const ee = pointField(Q(), rr * 0.1);
        if (i === 0) sg.moveTo(X(rr), Y(ee)); else sg.lineTo(X(rr), Y(ee));
      }
      sg.stroke();
      sg.fillStyle = '#e0912b'; sg.beginPath(); sg.arc(X(r), Y(E()), 9, 0, Math.PI * 2); sg.fill();
      sg.fillStyle = '#1e2c3c'; sg.font = '16px sans-serif';
      for (let rr = RMIN; rr <= RMAX; rr++) sg.fillText(`${rr}`, X(rr) - 4, T + H + 22);
      sg.font = 'bold 20px sans-serif'; sg.fillText('我的记录（换试探电荷 q，看 E 是否变）', 24, 430);
      [...records.values()].slice(-7).forEach((rec, i) => {
        sg.font = '17px sans-serif';
        sg.fillText(`q=${rec.q}×10⁻⁸ C  r=${rec.r.toFixed(1)}×10⁻¹ m → E=${rec.E.toExponential(2)} N/C，F=${rec.F.toExponential(2)} N`, 24, 460 + i * 28);
      });
      sg.fillStyle = '#1e2c3c'; sg.font = '17px sans-serif'; sg.fillText(`已记录 ${records.size} 组`, 24, 690);
      sh.flush();
    }

    function refreshLook() {
      const xq = X0 + 0.020 + ((r - RMIN) / (RMAX - RMIN)) * 0.175;
      testBall.position.set(xq, 0.026, Z0);
      testBall.scale.setScalar(0.7 + qIdx * 0.22);
      const eDir = Qsign > 0 ? 1 : -1;
      const fDir = Math.sign(F()) || 1;
      eArrow.scale.x = 0.9; eArrow.position.set(xq + eDir * 0.028, 0.038, Z0);
      fArrow.scale.x = 0.5 + qIdx * 0.25; fArrow.position.set(xq + fDir * (0.018 + (0.5 + qIdx * 0.25) * 0.020), 0.016, Z0);
      knobBody.position.x = sh.xOfVal(r);
      tagV.text(`E = ${E().toExponential(2)} N/C · F = ${F().toExponential(2)} N`);
    }

    function refreshReadout() {
      if (!readoutApi) return;
      readoutApi.set('E', `${E().toExponential(3)} N/C`);
      readoutApi.set('F', `${F().toExponential(3)} N`);
      readoutApi.set('ratio', `${(F() / q()).toExponential(3)} N/C`);
      readoutApi.set('dir', Qsign > 0 ? '向外' : '向内');
      readoutApi.set('n', `${records.size} 组`);
    }

    function guideText() {
      return `当前 Q=${Qsign > 0 ? '+' : '−'}10 µC、q=${qSign > 0 ? '+' : '−'}${QS[qIdx]}×10⁻⁸ C、r=${r.toFixed(1)}×10⁻¹ m。换试探电荷与距离并记录，验证 E 不随 q 变。`;
    }

    function setR(val, sync = true) {
      r = clamp(val, RMIN, RMAX);
      if (sync) rSlider?.set(r, false);
      refreshLook(); drawScreen(); refreshReadout();
    }

    function record() {
      records.set(`${Qsign}:${qSign}:${qIdx}:${r}`, { q: `${qSign > 0 ? '+' : '−'}${QS[qIdx]}`, r, E: E(), F: F() });
      rows.add([`${Qsign > 0 ? '+' : '−'}10 µC`, `${qSign > 0 ? '+' : '−'}${QS[qIdx]}×10⁻⁸ C`, `${r.toFixed(1)}×10⁻¹ m`, `${E().toExponential(2)} N/C`, `${F().toExponential(2)} N`]);
      ui?.status(`已记录：E=${E().toExponential(2)} N/C，F=${F().toExponential(2)} N。`);
      drawScreen(); refreshReadout();
      const qs = new Set([...records.values()].map((x) => x.q));
      const rs = new Set([...records.values()].map((x) => x.r));
      if (!done && records.size >= 3 && qs.size >= 2 && rs.size >= 2) {
        done = true; ui?.unlock();
        ui?.observePrediction('E=F/q=kQ/r² 由场源电荷 Q 与位置 r 决定，与试探电荷 q 无关；方向为正电荷受力方向，负电荷受力与 E 反向。');
      }
    }

    function reset() {
      records.clear(); done = false; rows?.clear(); r = 2; Qsign = 1; qIdx = 0; qSign = 1;
      rSlider?.set(2, false); QSeg?.set(0, false); qSeg?.set(0, false); qSignSeg?.set(0, false);
      refreshLook(); drawScreen(); refreshReadout(); ui?.status(guideText()); ui?.relock();
    }

    const pointer = draggable(root, [
      {
        obj: knobBody, plane: 'xy', offset: Z_HANDLE,
        hint: () => `左右拖：改试探电荷到 Q 的距离 r（当前 ${r.toFixed(1)}×10⁻¹ m）`,
        onDrag(p) { setR(sh.valOfX(p.x)); },
        onEnd() { ui?.status(guideText()); },
      },
    ], {
      tip: ctx.tag('', 'pill'),
      taps: [{ obj: recBtn, hint: '点一下：记录场强与试探电荷受力', onTap: () => record() }],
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
        QSeg = seg('场源电荷 Q', ['+10 µC', '−10 µC'], (val, i) => { Qsign = i === 0 ? 1 : -1; refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText()); }, { value: 0 });
        qSignSeg = seg('试探电荷正负', ['正电荷', '负电荷'], (val, i) => { qSign = i === 0 ? 1 : -1; refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText()); }, { value: 0 });
        qSeg = seg('试探电荷量 |q|', QS.map((x) => `${x}×10⁻⁸ C`), (val, i) => { qIdx = i; refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText()); }, { value: 0 });
        rSlider = slider('与场源距离 r（也可拖 3D 滑钮）', { min: RMIN, max: RMAX, step: 0.5, value: r, fmt: (x) => `${x.toFixed(1)}×10⁻¹ m`, onInput(val) { setR(val, false); panel.status(guideText()); } });
        panel.controls.append(QSeg.el, qSignSeg.el, qSeg.el, rSlider.el);
        panel.controls.append(buttons([
          { text: '记录当前场强与受力', onClick: record },
          { text: '一键换试探电荷与距离', onClick() {
            setR(2); record(); qSeg.set(2, true); record(); setR(4); record();
          } },
          { text: '全部重做', ghost: true, onClick: reset },
        ]).el);
        panel.controls.append(note('场源电荷 Q 周围存在电场；试探电荷 q 电荷量极小、不改变原电场。定义 E=F/q，点电荷 E=kQ/r²。E 与 q 无关，只由 Q 与位置决定；正电荷受力与 E 同向，负电荷反向。k=9.0×10⁹ N·m²/C²。'));
        readoutApi = readout([
          { key: 'E', label: '电场强度 E' },
          { key: 'F', label: '试探电荷受力 F' },
          { key: 'ratio', label: '比值 F/q', span: true },
          { key: 'dir', label: 'E 方向' },
          { key: 'n', label: '记录组数' },
        ]);
        rows = table(['Q', '试探电荷 q', '距离 r', '场强 E', '受力 F']);
        panel.data.append(readoutApi.el, rows.el);
        const srcEl = panel.el.querySelector('.answer .src'); if (srcEl) { srcEl.style.minHeight = '64px'; srcEl.style.paddingRight = '76px'; }
        QSeg.set(0, false); qSignSeg.set(0, false); qSeg.set(0, false); rSlider.set(2, false);
        refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText());
      },
      update(dt) { pointer.update(dt); },
      debug: {
        get state() { return { r, Qsign, qIdx, qSign, nRec: records.size, done }; },
        qa: qaFlow(pointer, [
          { name: '真鼠标拖距离滑钮到 4×10⁻¹ m', drag: knobBody, to: new THREE.Vector3(sh.xOfVal(4), 0.025, Z_HANDLE), wait: 1 },
          { name: '点绿钮记录场强', tap: recBtn, wait: 1 },
          { name: '补测 r=2 与换试探电荷量', run() {
            setR(2); record(); qSeg.set(2, true); record();
            if (!done) throw Error(`未解锁，记录 ${records.size}`);
          } },
          { name: '掀开课本结论', run() { ui.go(2); ui.el.querySelector('.flap-front').click(); if (!ui.el.querySelector('.flap.open')) throw Error('结论未打开'); } },
        ]),
      },
      dispose() { pointer.dispose(); sh.dispose(); },
    };
  },
};
