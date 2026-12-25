// 必修第三册第 119–122 页，图 13.4-1「电磁波的产生与传播示意图」。
// 左侧：沿传播方向交替变化的电场（竖直）与磁场（水平），拖滑钮改频率、切换介质；
// 右侧：大屏画波形并核算 v=λf，记录验证真空中 c=3.0×10⁸ m/s。
import * as THREE from 'three';
import { paint, inked } from '../live/ink.js';
import { C_LIGHT, wavelength } from './kit/electromag.js';
import { clamp, draggable } from './kit/interact.js';
import { buttons, seg, slider, readout, table, note } from './kit/ui.js';
import { qaFlow } from './kit/chemlesson.js';
import { createLabShell, screenBg, Z_HANDLE } from './kit/labShell.js';

const FMIN = 1, FMAX = 10, VAC = C_LIGHT, GLASS = 2.0e8;
const X0 = -0.15, Z0 = -0.02, Y0 = 0.062;

export default {
  id: 'emwaves',
  fig: '图13.4-1',
  title: '电磁波的产生与传播示意图',
  stampText: '模拟',
  predict: {
    q: '电磁波可以在真空中传播，靠的是什么？',
    options: ['空气作介质', '电场和磁场相互激发', '不需要任何条件'],
    answer: 1,
  },
  conclusion: {
    page: 124,
    rect: [216, 328, 534, 372],
    quote: '电磁波可以在真空中传播，这是因为电磁波的传播靠的是电场和磁场的相互“激发”。',
    why: '变化的磁场产生电场，变化的电场产生磁场；周期性变化的电场和磁场交替产生、由近及远传播，形成电磁波。电磁波不需要介质，在真空中速度等于光速 c=3.0×10⁸ m/s，满足 c=λf；进入介质后速度变小、频率不变、波长变短。麦克斯韦预言，赫兹用实验证实。',
    src: '课本第 120 页 · 第十三章 第4节 电磁波的发现及应用',
  },

  create(ctx) {
    const sh = createLabShell(ctx, { vMin: FMIN, vMax: FMAX, vInit: 3 });
    const { root, knobBody, recBtn, sg, tagV } = sh;
    const base = inked(new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.006, 0.20), paint(0xd9e1e8)), { width: 0.45 });
    base.position.set(X0, 0.009, Z0); root.add(base);
    // 传播轴
    const axis = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.003, 0.003), paint(0x64748b));
    axis.position.set(-0.15, Y0, Z0); root.add(axis);
    // E、B 采样棒
    const NE = 24;
    const eBars = [], bBars = [];
    for (let i = 0; i <= NE; i++) {
      const x = -0.29 + (0.28 * i) / NE;
      const e = new THREE.Mesh(new THREE.BoxGeometry(0.0035, 1, 0.0035), new THREE.MeshStandardMaterial({ color: 0xd9534f, emissive: 0x7a1f18, emissiveIntensity: 0.4 }));
      e.position.set(x, Y0, Z0); root.add(e); eBars.push(e);
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.0035, 0.0035, 1), new THREE.MeshStandardMaterial({ color: 0x3b82c4, emissive: 0x163a5c, emissiveIntensity: 0.4 }));
      b.position.set(x, Y0, Z0); root.add(b); bBars.push(b);
    }
    const tagE = ctx.tag('E（电场）', 'pill').loc(root, -0.30, 0.13, Z0);
    const tagB = ctx.tag('B（磁场）', 'pill').loc(root, -0.30, 0.028, Z0 + 0.05);

    let ui = null, f = 3, glass = false, done = false, phase = 0;
    let fSlider, medSeg, readoutApi, rows;
    const records = new Map();
    const v = () => (glass ? GLASS : VAC);
    const lam = () => wavelength(f * 1e8, v());
    const T = () => 1 / (f * 1e8);

    function drawScreen() {
      screenBg(sg, 'v = λf（电磁波）');
      sg.font = 'bold 19px sans-serif';
      sg.fillText(`f=${(f * 1e8).toExponential(2)} Hz，${glass ? '玻璃 v=2.0×10⁸ m/s' : '真空 v=c=3.0×10⁸ m/s'}`, 24, 78);
      sg.fillText(`λ=${(lam() * 100).toFixed(2)} cm，T=${(T() * 1e9).toFixed(2)} ns，λf=${(lam() * f * 1e8 / 1e8).toFixed(2)}×10⁸ m/s`, 24, 110);
      // 波形 E/B
      const L = 80, T0 = 180, W = 650, H = 120;
      sg.strokeStyle = '#2b3a4a'; sg.lineWidth = 2; sg.beginPath(); sg.moveTo(L, T0 + H / 2); sg.lineTo(L + W, T0 + H / 2); sg.stroke();
      sg.strokeStyle = '#d9534f'; sg.lineWidth = 3; sg.beginPath();
      for (let i = 0; i <= 160; i++) {
        const u = i / 160; const y = T0 + H / 2 - Math.sin(u * Math.PI * 6 + phase) * (H / 2 - 8);
        if (i === 0) sg.moveTo(L + u * W, y); else sg.lineTo(L + u * W, y);
      }
      sg.stroke();
      sg.strokeStyle = '#3b82c4'; sg.beginPath();
      for (let i = 0; i <= 160; i++) {
        const u = i / 160; const y = T0 + H / 2 - Math.sin(u * Math.PI * 6 + phase) * (H / 2 - 8) * 0.55;
        if (i === 0) sg.moveTo(L + u * W, y); else sg.lineTo(L + u * W, y);
      }
      sg.stroke();
      sg.fillStyle = '#1e2c3c'; sg.font = '16px sans-serif';
      sg.fillText('红：E（竖直）　蓝：B（水平）　二者同相、互相垂直、都垂直于传播方向', L, T0 + H + 26);
      sg.font = 'bold 20px sans-serif'; sg.fillText('我的记录', 24, 420);
      [...records.values()].slice(-6).forEach((rec, i) => {
        sg.font = '17px sans-serif';
        sg.fillText(`${rec.glass ? '玻璃' : '真空'} f=${(rec.f * 1e8).toExponential(2)} Hz → λ=${(rec.lam * 100).toFixed(2)} cm，λf=${(rec.v / 1e8).toFixed(1)}×10⁸ m/s`, 24, 452 + i * 30);
      });
      sg.fillStyle = '#1e2c3c'; sg.font = '17px sans-serif'; sg.fillText(`已记录 ${records.size} 组`, 24, 706);
      sh.flush();
    }

    function refreshLook() {
      knobBody.position.x = sh.xOfVal(f);
      tagV.text(`f=${(f * 1e8).toExponential(2)} Hz · λ=${(lam() * 100).toFixed(2)} cm`);
      tagE.text(`E 电场`); tagB.text(`B 磁场`);
    }

    function refreshReadout() {
      if (!readoutApi) return;
      readoutApi.set('f', `${(f * 1e8).toExponential(2)} Hz`);
      readoutApi.set('lam', `${(lam() * 100).toFixed(2)} cm`);
      readoutApi.set('v', `${(v() / 1e8).toFixed(1)}×10⁸ m/s`);
      readoutApi.set('T', `${(T() * 1e9).toFixed(2)} ns`);
      readoutApi.set('n', `${records.size} 组`);
    }

    function guideText() {
      return `当前频率 f=${(f * 1e8).toExponential(2)} Hz、${glass ? '玻璃' : '真空'}：λ=${(lam() * 100).toFixed(2)} cm。拖滑钮改频率、切换介质并记录，验证 v=λf。`;
    }

    function setF(val, sync = true) {
      f = clamp(val, FMIN, FMAX);
      if (sync) fSlider?.set(f, false);
      refreshLook(); drawScreen(); refreshReadout();
    }

    function setGlass(val, sync = true) {
      glass = !!val;
      if (sync) medSeg?.set(glass ? 1 : 0, false);
      refreshLook(); drawScreen(); refreshReadout();
    }

    function record() {
      records.set(`${glass}:${f.toFixed(1)}`, { glass, f, lam: lam(), v: v() });
      rows.add([glass ? '玻璃' : '真空', `${(f * 1e8).toExponential(2)} Hz`, `${(lam() * 100).toFixed(2)} cm`, `${(v() / 1e8).toFixed(1)}×10⁸ m/s`]);
      ui?.status(`已记录：${glass ? '玻璃' : '真空'} f=${(f * 1e8).toExponential(2)} Hz，λ=${(lam() * 100).toFixed(2)} cm，λf=${(v() / 1e8).toFixed(1)}×10⁸ m/s。`);
      drawScreen(); refreshReadout();
      const fs = new Set([...records.values()].map((r) => r.f));
      const ms = new Set([...records.values()].map((r) => r.glass));
      if (!done && records.size >= 3 && fs.size >= 2 && ms.size >= 2) {
        done = true; ui?.unlock();
        ui?.observePrediction('变化的磁场产生电场、变化的电场产生磁场，交替产生由近及远传播形成电磁波；电磁波不需要介质，真空中 c=3.0×10⁸ m/s，c=λf；介质中速度变小、频率不变、波长变短。');
      }
    }

    function reset() {
      records.clear(); done = false; rows?.clear(); f = 3; glass = false;
      fSlider?.set(3, false); medSeg?.set(0, false);
      refreshLook(); drawScreen(); refreshReadout(); ui?.status(guideText()); ui?.relock();
    }

    const pointer = draggable(root, [
      {
        obj: knobBody, plane: 'xy', offset: Z_HANDLE,
        hint: () => `左右拖：改频率 f（当前 ${(f * 1e8).toExponential(2)} Hz）`,
        onDrag(p) { setF(sh.valOfX(p.x)); },
        onEnd() { ui?.status(guideText()); },
      },
    ], {
      tip: ctx.tag('', 'pill'),
      taps: [{ obj: recBtn, hint: '点一下：记录 λ 与 v', onTap: () => record() }],
    });

    refreshLook(); drawScreen();

    return {
      group: sh.group, card: false, toggles: [], reset,
      size: { w: 0.70, d: 0.34, h: 0.26 },
      view: { elev: 26, azim: 6, margin: 1.05 },
      pointer: {
        items: () => pointer.items(),
        down(ray, e) { const ok = pointer.down(ray, e); if (ok && ui?.step === 0) ui.go(1); return ok; },
        move: (ray, e) => pointer.move(ray, e),
        up: (ray, e) => pointer.up(ray, e),
      },
      mount(panel) {
        ui = panel;
        medSeg = seg('传播介质', ['真空（v=c）', '玻璃（v=2.0×10⁸ m/s）'], (val, i) => { setGlass(i === 1); panel.status(guideText()); }, { value: 0 });
        fSlider = slider('频率 f（也可拖 3D 滑钮）', { min: FMIN, max: FMAX, step: 0.5, value: f, fmt: (x) => `${(x * 1e8).toExponential(2)} Hz`, onInput(val) { setF(val, false); panel.status(guideText()); } });
        panel.controls.append(medSeg.el, fSlider.el);
        panel.controls.append(buttons([
          { text: '记录当前 λ 与 v', onClick: record },
          { text: '一键对比真空与玻璃', onClick() {
            setGlass(false); setF(3); record(); setF(8); record(); setGlass(true); record();
          } },
          { text: '全部重做', ghost: true, onClick: reset },
        ]).el);
        panel.controls.append(note('麦克斯韦：变化的磁场产生电场，变化的电场产生磁场；周期性变化的电磁场交替产生、由近及远传播形成电磁波。电磁波不需要介质，真空中 c=3.0×10⁸ m/s；介质中速度变小，频率不变，λ=v/f。'));
        readoutApi = readout([
          { key: 'f', label: '频率 f' },
          { key: 'lam', label: '波长 λ' },
          { key: 'v', label: '波速 v' },
          { key: 'T', label: '周期 T' },
          { key: 'n', label: '记录组数' },
        ]);
        rows = table(['介质', '频率 f', '波长 λ', '波速 v']);
        panel.data.append(readoutApi.el, rows.el);
        const srcEl = panel.el.querySelector('.answer .src'); if (srcEl) { srcEl.style.minHeight = '64px'; srcEl.style.paddingRight = '76px'; }
        medSeg.set(0, false); fSlider.set(3, false);
        refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText());
      },
      update(dt) {
        pointer.update(dt);
        phase += dt * (1.5 + f * 0.35);
        // 空间波长按 λ 缩放：频率越高，屏幕上波越密
        const k = 2 * Math.PI * (0.6 + f * 0.28);
        const A = 0.045;
        for (let i = 0; i <= NE; i++) {
          const x = -0.29 + (0.28 * i) / NE;
          const s = Math.sin(k * (i / NE) * Math.PI * 2 - phase) * A;
          eBars[i].scale.y = Math.max(0.001, Math.abs(s) + 0.0005);
          eBars[i].position.y = Y0 + s / 2;
          bBars[i].scale.z = Math.max(0.001, Math.abs(s) * 0.8 + 0.0005);
          bBars[i].position.z = Z0 + (s * 0.8) / 2;
        }
      },
      debug: {
        get state() { return { f, glass, nRec: records.size, done }; },
        qa: qaFlow(pointer, [
          { name: '真鼠标拖滑钮到 f=8×10⁸ Hz', drag: knobBody, to: new THREE.Vector3(sh.xOfVal(8), 0.025, Z_HANDLE), wait: 0.8 },
          { name: '点绿钮记录', tap: recBtn, wait: 0.8 },
          { name: '补测频率与介质', run() {
            setF(4, true); record(); medSeg.set(1, true); record();
            if (!done) throw Error(`未解锁，记录 ${records.size}`);
          } },
          { name: '掀开课本结论', run() { ui.go(2); ui.el.querySelector('.flap-front').click(); if (!ui.el.querySelector('.flap.open')) throw Error('结论未打开'); } },
        ]),
      },
      dispose() { pointer.dispose(); sh.dispose(); },
    };
  },
};
