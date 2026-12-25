// 选择性必修第二册第 81 页，图 4.3-2「电磁波的调制」。
// 左侧：发射天线发出高频载波，右侧接收天线接收；波列按调制方式改变振幅或频率；
// 右侧大屏画载波、信号与已调波，切换调幅/调频并调信号幅度。
import * as THREE from 'three';
import { paint, inked } from '../live/ink.js';
import { amWave, fmWave } from './kit/em2.js';
import { clamp, draggable } from './kit/interact.js';
import { buttons, seg, slider, readout, table, note } from './kit/ui.js';
import { qaFlow } from './kit/chemlesson.js';
import { createLabShell, screenBg, Z_HANDLE } from './kit/labShell.js';

const MMIN = 0, MMAX = 1, MSTEP = 0.1;
const MODES = ['调幅（AM）', '调频（FM）'];
const FC = 2.0, FM = 0.35, BETA_MAX = 2.5;
const XW0 = -0.185, XW1 = 0.0, YW = 0.085, ZC = -0.02, AMP = 0.028, NP = 52;

export default {
  id: 'radio',
  fig: '图4.3-2',
  title: '电磁波的调制',
  stampText: '模拟',
  predict: {
    q: '调幅（AM）改变的是高频载波的什么？',
    options: ['振幅', '频率', '相位'],
    answer: 0,
  },
  conclusion: {
    page: 85,
    rect: [67, 287, 371, 307],
    quote: '使载波随各种信号而改变的技术叫作调制（modulation）。',
    why: '用来携带信号的高频电磁波叫载波；使载波随信号改变的技术叫调制。调幅（AM）使载波振幅随信号强弱变化，调频（FM）使载波频率随信号强弱变化。接收时先用调谐电路选出所需频率（电谐振），再解调（检波）还原出原信号。',
    src: '课本第 81 页 · 第四章 第3节 无线电波的发射和接收',
  },

  create(ctx) {
    const sh = createLabShell(ctx, { vMin: MMIN, vMax: MMAX, vInit: 0.5, tagX: -0.15, tagY: 0.19, tagZ: -0.02 });
    const { root, knobBody, recBtn, sg, tagV } = sh;

    // 发射天线
    const ant = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.0035, 0.005, 0.15, 12), paint(0x64748b)), { width: 0.4 });
    ant.position.set(-0.235, 0.081, ZC); root.add(ant);
    const antBase = inked(new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.012, 0.035), paint(0x475569)), { width: 0.35 });
    antBase.position.set(-0.235, 0.012, ZC); root.add(antBase);
    // 接收天线
    const rec = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.0045, 0.11, 12), paint(0x64748b)), { width: 0.4 });
    rec.position.set(0.0, 0.061, ZC); root.add(rec);
    const recBase = inked(new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.012, 0.03), paint(0x475569)), { width: 0.35 });
    recBase.position.set(0.0, 0.012, ZC); root.add(recBase);

    // 传播参考轴
    const axis = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.0016, 0.0016), paint(0x64748b));
    axis.position.set((XW0 + XW1) / 2, YW, ZC); root.add(axis);
    // 波列
    const waveMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0x92400e, emissiveIntensity: 0.5, roughness: 0.35 });
    const dots = [];
    for (let i = 0; i < NP; i++) {
      const x = XW0 + ((XW1 - XW0) * i) / (NP - 1);
      const d = new THREE.Mesh(new THREE.SphereGeometry(0.0022, 8, 6), waveMat);
      d.position.set(x, YW, ZC); root.add(d); dots.push(d);
    }
    const tagTx = ctx.tag('发射天线', 'pill').loc(root, -0.235, 0.175, ZC);
    const tagRx = ctx.tag('接收天线', 'pill').loc(root, 0.0, 0.135, ZC);

    let ui = null, modeIdx = 0, m = 0.5, done = false, tt = 0, lastDraw = -1;
    let mSlider, readoutApi, rows;
    const records = new Map();
    const beta = () => m * BETA_MAX;
    const df = () => beta() * FM;

    function waveAt(x, phase) {
      const t = (x - XW0) / (XW1 - XW0) * 2.0 - phase;
      if (modeIdx === 0) return amWave(1, FC, m, FM, t);
      return fmWave(1, FC, df(), FM, t);
    }

    function refreshLook() {
      knobBody.position.x = sh.xOfVal(m);
      waveMat.color.setHex(modeIdx === 0 ? 0xf59e0b : 0x2563eb);
      waveMat.emissive.setHex(modeIdx === 0 ? 0x92400e : 0x1e3a8a);
      const phase = 0.22 * tt;
      for (let i = 0; i < NP; i++) dots[i].position.y = YW + AMP * waveAt(dots[i].position.x, phase);
      tagV.text(`${MODES[modeIdx]} · 信号幅度 m=${m.toFixed(1)} · ${modeIdx === 0 ? `包络 (1±${m.toFixed(1)})` : `频偏 β=${beta().toFixed(2)}`}`);
    }

    function drawScreen() {
      screenBg(sg, '电磁波的调制：AM / FM');
      sg.textAlign = 'left';
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 19px sans-serif';
      sg.fillText(`调制方式：${MODES[modeIdx]}，信号幅度 m = ${m.toFixed(1)}`, 24, 82);
      sg.fillStyle = modeIdx === 0 ? '#b45309' : '#1d4ed8';
      sg.fillText(modeIdx === 0
        ? `载波振幅随信号变化：A = Ac(1 + m·sin 2πfmt)`
        : `载波频率随信号变化：f = fc + Δf·sin 2πfmt，β=${beta().toFixed(2)}`, 24, 114);
      sg.fillStyle = '#475569'; sg.font = '16px sans-serif';
      sg.fillText('载波（灰）、调制信号（绿）与已调波（' + (modeIdx === 0 ? '橙' : '蓝') + '）', 24, 144);

      const L = 92, R = 752, W = R - L;
      const draw = (yMid, hgt, fn, color, label, lw = 3.5) => {
        sg.strokeStyle = '#cbd5e1'; sg.lineWidth = 1.5;
        sg.beginPath(); sg.moveTo(L, yMid); sg.lineTo(R, yMid); sg.stroke();
        sg.strokeStyle = color; sg.lineWidth = lw; sg.beginPath();
        for (let i = 0; i <= 360; i++) {
          const u = i / 360;
          const v = fn(u * 2.2);
          const xx = L + u * W, yy = yMid - v * hgt;
          if (i === 0) sg.moveTo(xx, yy); else sg.lineTo(xx, yy);
        }
        sg.stroke();
        sg.fillStyle = '#64748b'; sg.font = '14px sans-serif';
        sg.fillText(label, L + 6, yMid - hgt - 8);
      };
      // 载波
      draw(255, 44, (t) => Math.sin(2 * Math.PI * FC * t), '#94a3b8', '载波（高频等幅）', 2.5);
      // 信号
      draw(360, 34, (t) => Math.sin(2 * Math.PI * FM * t), '#16a34a', '调制信号（低频）', 3);
      // 已调波
      const modCol = modeIdx === 0 ? '#d97706' : '#2563eb';
      draw(500, 60, (t) => (modeIdx === 0 ? amWave(1, FC, m, FM, t) : fmWave(1, FC, df(), FM, t)), modCol, modeIdx === 0 ? '调幅波（包络随信号变）' : '调频波（疏密随信号变）', 3.5);
      if (modeIdx === 0) {
        // 包络虚线
        sg.strokeStyle = '#f59e0b'; sg.lineWidth = 1.8; sg.setLineDash([6, 5]);
        for (const sgn of [1, -1]) {
          sg.beginPath();
          for (let i = 0; i <= 180; i++) {
            const u = i / 180, t = u * 2.2;
            const yy = 500 - sgn * (1 + m * Math.sin(2 * Math.PI * FM * t)) * 60;
            if (i === 0) sg.moveTo(L + u * W, yy); else sg.lineTo(L + u * W, yy);
          }
          sg.stroke();
        }
        sg.setLineDash([]);
      } else {
        sg.fillStyle = '#1d4ed8'; sg.font = 'bold 15px sans-serif';
        sg.fillText(`最大频偏 Δf ∝ m：β = Δf/fm = ${beta().toFixed(2)}`, 470, 640);
      }

      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 20px sans-serif'; sg.fillText('我的记录', 24, 586);
      sg.font = '16px sans-serif';
      [...records.values()].slice(-3).forEach((rec, i) => {
        sg.fillStyle = '#243447';
        sg.fillText(`${rec.mode}，m=${rec.m}：${rec.note}`, 24, 618 + i * 26);
      });
      sg.fillStyle = '#1e2c3c'; sg.fillText(`已记录 ${records.size} 组`, 24, 712);
      sh.flush();
    }

    function refreshReadout() {
      if (!readoutApi) return;
      readoutApi.set('mode', MODES[modeIdx]);
      readoutApi.set('m', m.toFixed(1));
      readoutApi.set('param', modeIdx === 0 ? `A=Ac(1±${m.toFixed(1)})` : `β=${beta().toFixed(2)}`);
      readoutApi.set('n', `${records.size} 组`);
    }

    function guideText() {
      return modeIdx === 0
        ? `调幅：m=${m.toFixed(1)}，载波振幅在 Ac(1±${m.toFixed(1)}) 之间随信号变化，频率不变。`
        : `调频：m=${m.toFixed(1)}，载波频率随信号变化，调制指数 β=${beta().toFixed(2)}，振幅不变。`;
    }

    function setM(val, sync = true) {
      m = clamp(Math.round(val / MSTEP) * MSTEP, MMIN, MMAX);
      if (sync) mSlider?.set(m, false);
      refreshLook(); drawScreen(); refreshReadout();
    }
    function setMode(i, sync = true) {
      modeIdx = i; if (sync) modeSeg?.set(i, false);
      refreshLook(); drawScreen(); refreshReadout();
    }

    function record() {
      const key = `${modeIdx}:${m.toFixed(1)}`;
      const noteTxt = modeIdx === 0 ? `包络 A=Ac(1±${m.toFixed(1)})` : `频偏 β=${beta().toFixed(2)}`;
      records.set(key, { mode: MODES[modeIdx], m: m.toFixed(1), note: noteTxt });
      rows.add([MODES[modeIdx], m.toFixed(1), modeIdx === 0 ? `A=Ac(1±${m.toFixed(1)})` : `β=${beta().toFixed(2)}`]);
      ui?.status(`已记录：${MODES[modeIdx]}，m=${m.toFixed(1)}，${noteTxt}。`);
      drawScreen(); refreshReadout();
      const rs = [...records.values()];
      const modes = new Set(rs.map((r) => r.mode));
      if (!done && rs.length >= 3 && modes.size >= 2 && rs.some((r) => Number(r.m) >= 0.85)) {
        done = true; ui?.unlock();
        ui?.observePrediction('使载波随信号改变的技术叫调制：调幅（AM）改变载波振幅，调频（FM）改变载波频率；接收时先调谐选台，再解调还原信号。');
      }
    }

    let modeSeg = null;

    function reset() {
      records.clear(); done = false; rows?.clear(); modeIdx = 0; m = 0.5;
      modeSeg?.set(0, false); mSlider?.set(0.5, false);
      refreshLook(); drawScreen(); refreshReadout(); ui?.status(guideText()); ui?.relock();
    }

    const pointer = draggable(root, [
      {
        obj: knobBody, plane: 'xy', offset: Z_HANDLE,
        hint: () => `左右拖：改信号幅度 m（当前 ${m.toFixed(1)}）`,
        onDrag(p) { setM(sh.valOfX(p.x)); },
        onEnd() { ui?.status(guideText()); },
      },
    ], {
      tip: ctx.tag('', 'pill'),
      taps: [{ obj: recBtn, hint: '点一下：记录当前调制', onTap: () => record() }],
    });

    refreshLook(); drawScreen();

    return {
      group: sh.group, card: false, toggles: [], reset,
      size: { w: 0.68, d: 0.32, h: 0.26 },
      view: { elev: 24, azim: 3, margin: 1.05 },
      pointer: {
        items: () => pointer.items(),
        down(ray, e) { const ok = pointer.down(ray, e); if (ok && ui?.step === 0) ui.go(1); return ok; },
        move: (ray, e) => pointer.move(ray, e),
        up: (ray, e) => pointer.up(ray, e),
      },
      mount(panel) {
        ui = panel;
        modeSeg = seg('调制方式', MODES, (val, i) => { setMode(i); panel.status(guideText()); }, { value: 0 });
        mSlider = slider('信号幅度 m（也可拖 3D 滑钮）', { min: MMIN, max: MMAX, step: MSTEP, value: m, fmt: (x) => x.toFixed(1), onInput(val) { setM(val, false); panel.status(guideText()); } });
        panel.controls.append(modeSeg.el, mSlider.el);
        panel.controls.append(buttons([
          { text: '记录当前调制', onClick: record },
          { text: '一键测三组', onClick() { setMode(0); setM(1.0, true); record(); setMode(1); record(); setMode(0); setM(0.5, true); record(); } },
          { text: '全部重做', ghost: true, onClick: reset },
        ]).el);
        panel.controls.append(note('用来携带信号的高频电磁波叫载波。使载波随信号改变的技术叫调制：调幅（AM）让高频载波的振幅随信号强弱变化；调频（FM）让高频载波的频率随信号强弱变化。接收时先调谐选出所需频率，再解调还原信号。'));
        readoutApi = readout([
          { key: 'mode', label: '调制方式' },
          { key: 'm', label: '信号幅度 m' },
          { key: 'param', label: '变化量' },
          { key: 'n', label: '记录组数' },
        ]);
        rows = table(['方式', 'm', '变化量']);
        panel.data.append(readoutApi.el, rows.el);
        const srcEl = panel.el.querySelector('.answer .src'); if (srcEl) { srcEl.style.minHeight = '64px'; srcEl.style.paddingRight = '76px'; }
        modeSeg.set(0, false); mSlider.set(0.5, false);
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
        get state() { return { modeIdx, m, nRec: records.size, done }; },
        qa: qaFlow(pointer, [
          { name: '真鼠标拖滑钮到 m=0.9', drag: knobBody, to: new THREE.Vector3(sh.xOfVal(0.9), 0.025, Z_HANDLE), wait: 0.8 },
          { name: '点绿钮记录（AM）', tap: recBtn, wait: 0.8 },
          { name: '补测 FM 与低幅度 AM', run() {
            setMode(1, true); record(); setMode(0, true); setM(0.5, true); record();
            if (!done) throw Error(`未解锁，记录 ${records.size}`);
          } },
          { name: '掀开课本结论', run() { ui.go(2); ui.el.querySelector('.flap-front').click(); if (!ui.el.querySelector('.flap.open')) throw Error('结论未打开'); } },
        ]),
      },
      dispose() { pointer.dispose(); sh.dispose(); },
    };
  },
};
