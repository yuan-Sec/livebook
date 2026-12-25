// 必修第三册第 31–34 页，图 10.2-3「几种电场的等势面和电场线」。
// 左侧：平行板匀强电场中的等势面与电场线，拖电荷从 A 到 B，切换零电势点；
// 右侧：大屏显示 φA、φB、UAB=φA−φB、WAB=qUAB，验证电势差与零势点无关。
import * as THREE from 'three';
import { paint, inked } from '../live/ink.js';
import { potentialDifference } from './kit/electrostatics.js';
import { clamp, draggable } from './kit/interact.js';
import { buttons, seg, slider, readout, table, note } from './kit/ui.js';
import { qaFlow } from './kit/chemlesson.js';
import { createLabShell, screenBg, Z_HANDLE } from './kit/labShell.js';

const QS = [-2, -1, 1, 2]; // 10⁻⁶ C
const REFS = [0, 100, 200]; // 零电势点偏移（V）
const X0 = -0.245, X1 = -0.045, Z0 = -0.02;

export default {
  id: 'potentialdiff',
  fig: '图10.2-3',
  title: '几种电场的等势面和电场线',
  stampText: '模拟',
  predict: {
    q: '把零电势点从地面改到二楼，电场中 A、B 两点间的电势差会改变吗？',
    options: ['会改变', '不会改变', '看电荷正负'],
    answer: 1,
  },
  conclusion: {
    page: 35,
    rect: [67, 400, 380, 425],
    quote: '在电场中，两点之间电势的差值叫作电势差',
    why: 'UAB=φA−φB=WAB/q，也叫电压；UAB=−UBA。换零电势点时 φA、φB 同加一个常量，但 UAB 不变，WAB=qUAB 也不变。等势面与电场线垂直，沿等势面移动电荷静电力不做功；沿电场线方向电势降低。',
    src: '课本第 31 页 · 第十章 第2节 电势差',
  },

  create(ctx) {
    const sh = createLabShell(ctx, { vMin: 0, vMax: 1, vInit: 0 });
    const { root, knobBody, recBtn, sg, tagV } = sh;
    const board = inked(new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.006, 0.14), paint(0xd9e1e8)), { width: 0.4 });
    board.position.set(-0.15, 0.009, Z0); root.add(board);
    // 等势面（竖直薄板）
    const planes = [];
    for (let i = 0; i <= 4; i++) {
      const p = inked(new THREE.Mesh(new THREE.BoxGeometry(0.002, 0.030, 0.11), paint(0x8fa6bd)), { width: 0.3 });
      p.position.set(X0 + (X1 - X0) * (i / 4), 0.024, Z0);
      root.add(p); planes.push(p);
    }
    // 电场线（水平箭头）
    for (const dz of [-0.042, 0, 0.042]) {
      const e = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.002, 0.002), paint(0x3b82c4));
      e.position.set(-0.145, 0.042, Z0 + dz); root.add(e);
    }
    const charge = inked(new THREE.Mesh(new THREE.SphereGeometry(0.009, 18, 14), new THREE.MeshStandardMaterial({ color: 0xe0912b, roughness: 0.4 })), { width: 0.4 });
    root.add(charge);
    const markA = new THREE.Mesh(new THREE.BoxGeometry(0.003, 0.014, 0.014), paint(0x2f9e6e));
    markA.position.set(X0, 0.018, Z0); root.add(markA);
    const markB = new THREE.Mesh(new THREE.BoxGeometry(0.003, 0.014, 0.014), paint(0xc0392b));
    markB.position.set(X1, 0.018, Z0); root.add(markB);

    let ui = null, refIdx = 0, UAB = 200, qIdx = 2, prog = 0, done = false;
    let refSeg, uSlider, qSeg, readoutApi, rows;
    const records = new Map();
    const offset = () => REFS[refIdx];
    const q = () => QS[qIdx] * 1e-6;
    const phiA = () => offset() + UAB;
    const phiB = () => offset();
    const WAB = () => q() * UAB;

    function drawScreen() {
      screenBg(sg, 'UAB = φA − φB = WAB / q');
      sg.font = 'bold 19px sans-serif';
      sg.fillText(`零电势点偏移 ${offset()} V，UAB=${UAB} V，q=${QS[qIdx]}×10⁻⁶ C`, 24, 78);
      sg.fillText(`φA=${phiA()} V，φB=${phiB()} V → UAB=${phiA() - phiB()} V`, 24, 110);
      sg.fillText(`WAB = qUAB = ${WAB().toFixed(4)} J`, 24, 142);
      // 等势面与电场线示意
      const L = 90, T = 210, W = 620, H = 150;
      sg.strokeStyle = '#2b3a4a'; sg.lineWidth = 2.5;
      for (let i = 0; i <= 4; i++) {
        const x = L + (W * i) / 4;
        sg.strokeStyle = '#d9534f'; sg.lineWidth = 2;
        sg.beginPath(); sg.moveTo(x, T); sg.lineTo(x, T + H); sg.stroke();
        sg.fillStyle = '#1e2c3c'; sg.font = '16px sans-serif';
        sg.fillText(`${(phiA() - (UAB * i) / 4).toFixed(0)} V`, x - 20, T + H + 24);
      }
      sg.strokeStyle = '#3b82c4'; sg.lineWidth = 3;
      sg.beginPath(); sg.moveTo(L, T + H / 2); sg.lineTo(L + W, T + H / 2); sg.stroke();
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 17px sans-serif';
      sg.fillText('A', L - 26, T + H / 2 + 6); sg.fillText('B', L + W + 8, T + H / 2 + 6);
      sg.fillText('等势面 ⊥ 电场线；沿 E 方向电势降低', 24, 415);
      sg.font = 'bold 20px sans-serif'; sg.fillText('我的记录（换零电势点，看 UAB 是否变）', 24, 465);
      [...records.values()].slice(-6).forEach((rec, i) => {
        sg.font = '17px sans-serif';
        sg.fillText(`零势=${rec.ref} V：φA=${rec.phiA} V φB=${rec.phiB} V → UAB=${rec.UAB} V，W=${rec.W.toFixed(4)} J`, 24, 496 + i * 28);
      });
      sg.fillStyle = '#1e2c3c'; sg.font = '17px sans-serif'; sg.fillText(`已记录 ${records.size} 组`, 24, 690);
      sh.flush();
    }

    function refreshLook() {
      charge.position.set(X0 + (X1 - X0) * prog, 0.026, Z0);
      charge.material.color.set(q() > 0 ? 0xe0912b : 0x3b82c4);
      knobBody.position.x = sh.xOfVal(prog);
      tagV.text(`UAB = ${UAB} V · WAB = ${WAB().toFixed(4)} J`);
    }

    function refreshReadout() {
      if (!readoutApi) return;
      readoutApi.set('phiA', `${phiA()} V`);
      readoutApi.set('phiB', `${phiB()} V`);
      readoutApi.set('UAB', `${UAB} V`);
      readoutApi.set('W', `${WAB().toFixed(4)} J`);
      readoutApi.set('n', `${records.size} 组`);
    }

    function guideText() {
      return `当前零电势点偏移 ${offset()} V，UAB=${UAB} V，q=${QS[qIdx]}×10⁻⁶ C。换零势点与电压并记录，看 UAB 与 WAB 是否只由两点决定。`;
    }

    function setProg(val) {
      prog = clamp(val, 0, 1);
      knobBody.position.x = sh.xOfVal(prog);
      refreshLook();
    }

    function record() {
      records.set(`${refIdx}:${UAB}:${qIdx}`, { ref: offset(), phiA: phiA(), phiB: phiB(), UAB, W: WAB() });
      rows.add([`${offset()} V`, `${phiA()} V`, `${phiB()} V`, `${UAB} V`, `${WAB().toFixed(4)} J`]);
      ui?.status(`已记录：UAB=${UAB} V，WAB=${WAB().toFixed(4)} J。`);
      drawScreen(); refreshReadout();
      const refs = new Set([...records.values()].map((x) => x.ref));
      const us = new Set([...records.values()].map((x) => x.UAB));
      if (!done && records.size >= 3 && refs.size >= 2 && us.size >= 2) {
        done = true; ui?.unlock();
        ui?.observePrediction('电势差 UAB=φA−φB=WAB/q 与零电势点选取无关，只由电场中 A、B 两点决定；等势面与电场线垂直，沿电场线方向电势降低。');
      }
    }

    function reset() {
      records.clear(); done = false; rows?.clear(); refIdx = 0; UAB = 200; qIdx = 2; prog = 0;
      refSeg?.set(0, false); uSlider?.set(200, false); qSeg?.set(2, false);
      refreshLook(); drawScreen(); refreshReadout(); ui?.status(guideText()); ui?.relock();
    }

    const pointer = draggable(root, [
      {
        obj: knobBody, plane: 'xy', offset: Z_HANDLE,
        hint: () => `左右拖：把电荷从 A 移向 B（当前 ${(prog * 100).toFixed(0)}%）`,
        onDrag(p) { setProg(sh.valOfX(p.x)); },
        onEnd() { ui?.status(guideText()); },
      },
    ], {
      tip: ctx.tag('', 'pill'),
      taps: [{ obj: recBtn, hint: '点一下：记录电势差与静电力做功', onTap: () => record() }],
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
        refSeg = seg('零电势点偏移', REFS.map((x) => `+${x} V`), (val, i) => { refIdx = i; refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText()); }, { value: 0 });
        uSlider = slider('两板间电势差 UAB', { min: 100, max: 400, step: 50, value: UAB, fmt: (x) => `${x} V`, onInput(val) { UAB = val; refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText()); } });
        qSeg = seg('移动电荷 q', QS.map((x) => `${x > 0 ? '+' : ''}${x} µC`), (val, i) => { qIdx = i; refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText()); }, { value: 2 });
        panel.controls.append(refSeg.el, uSlider.el, qSeg.el);
        panel.controls.append(buttons([
          { text: '记录当前电势差与做功', onClick: record },
          { text: '一键对比零电势点与不同电压', onClick() {
            refSeg.set(0, true); record(); refSeg.set(1, true); record(); uSlider.set(300, true); record();
          } },
          { text: '全部重做', ghost: true, onClick: reset },
        ]).el);
        panel.controls.append(note('电势差 UAB=φA−φB=WAB/q（也叫电压），UAB=−UBA。选择不同零电势点时各点电势数值改变，但两点间电势差不变，静电力做功 WAB=qUAB 也不变。等势面上各点电势相等，等势面与电场线垂直，沿电场线方向电势降低。'));
        readoutApi = readout([
          { key: 'phiA', label: 'A 点电势 φA' },
          { key: 'phiB', label: 'B 点电势 φB' },
          { key: 'UAB', label: '电势差 UAB', span: true },
          { key: 'W', label: '静电力做功 WAB' },
          { key: 'n', label: '记录组数' },
        ]);
        rows = table(['零势偏移', 'φA', 'φB', 'UAB', 'WAB']);
        panel.data.append(readoutApi.el, rows.el);
        const srcEl = panel.el.querySelector('.answer .src'); if (srcEl) { srcEl.style.minHeight = '64px'; srcEl.style.paddingRight = '76px'; }
        refSeg.set(0, false); uSlider.set(200, false); qSeg.set(2, false);
        refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText());
      },
      update(dt) { pointer.update(dt); },
      debug: {
        get state() { return { refIdx, UAB, qIdx, prog, nRec: records.size, done }; },
        qa: qaFlow(pointer, [
          { name: '真鼠标拖电荷到 B（100%）', drag: knobBody, to: new THREE.Vector3(sh.xOfVal(1), 0.025, Z_HANDLE), wait: 1 },
          { name: '点绿钮记录 UAB 与 WAB', tap: recBtn, wait: 1 },
          { name: '补测换零电势点与换电压', run() {
            refSeg.set(1, true); record(); uSlider.set(300, true); record();
            if (!done) throw Error(`未解锁，记录 ${records.size}`);
          } },
          { name: '掀开课本结论', run() { ui.go(2); ui.el.querySelector('.flap-front').click(); if (!ui.el.querySelector('.flap.open')) throw Error('结论未打开'); } },
        ]),
      },
      dispose() { pointer.dispose(); sh.dispose(); },
    };
  },
};
