// 选择性必修第二册第 77 页，图 4.2-3「沿z轴传播的电磁波」。
// 左侧：红色 E 波在竖直面内、蓝色 B 波在水平面内，同相且互相垂直，沿 x 方向传播；
// 右侧：大屏画出 E、B 随位置的变化并核算 c=λf。
import * as THREE from 'three';
import { paint, inked } from '../live/ink.js';
import { emWavelength } from './kit/em2.js';
import { clamp, draggable } from './kit/interact.js';
import { buttons, slider, readout, table, note } from './kit/ui.js';
import { qaFlow } from './kit/chemlesson.js';
import { createLabShell, screenBg, Z_HANDLE } from './kit/labShell.js';

const FMIN = 1.0, FMAX = 3.0, FSTEP = 0.2;   // ×10^8 Hz
const YC = 0.078, ZC = -0.02, X0 = -0.255, X1 = 0.0, AE = 0.045, AB = 0.032;
const NP = 44;

export default {
  id: 'emfield',
  fig: '图4.2-3',
  title: '沿z轴传播的电磁波',
  stampText: '模拟',
  predict: {
    q: '电磁波中电场 E、磁感应强度 B 与传播方向三者的关系是？',
    options: ['E、B 都与传播方向平行', 'E⊥B，且都与传播方向垂直', 'E∥B，都与传播方向垂直'],
    answer: 1,
  },
  conclusion: {
    page: 81,
    rect: [68, 100, 378, 181],
    quote: '如果在空间某区域有周期性变化的电场，就会在周围引起变化的磁场，变化的电场和磁场又会在较远的空间引起新的变化的电场和磁场。这样变化的电场和磁场由近及远地向周围传播，形成了电磁波。',
    why: '变化的磁场产生电场，变化的电场产生磁场，二者相互激发、由近及远传播形成电磁波。电磁波不需要介质，在真空中也能传播，真空波速 c=3.0×10⁸ m/s；E 与 B 互相垂直，且都与传播方向垂直，同相变化；c=λf。',
    src: '课本第 77 页 · 第四章 第2节 电磁场与电磁波',
  },

  create(ctx) {
    const sh = createLabShell(ctx, { vMin: FMIN, vMax: FMAX, vInit: 2.0, tagX: -0.15, tagY: 0.175, tagZ: -0.02 });
    const { root, knobBody, recBtn, sg, tagV } = sh;

    // 传播轴
    const axis = new THREE.Mesh(new THREE.CylinderGeometry(0.0018, 0.0018, X1 - X0 + 0.02, 10), paint(0x64748b));
    axis.rotation.z = Math.PI / 2; axis.position.set((X0 + X1) / 2, YC, ZC); root.add(axis);
    const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.006, 0.018, 12), paint(0x475569));
    arrow.rotation.z = -Math.PI / 2; arrow.position.set(X1 + 0.012, YC, ZC); root.add(arrow);

    // E 波（竖直，红）与 B 波（水平，蓝）采样球
    const eMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, emissive: 0x7f1d1d, emissiveIntensity: 0.5, roughness: 0.35 });
    const bMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, emissive: 0x1e3a8a, emissiveIntensity: 0.5, roughness: 0.35 });
    const eDots = [], bDots = [];
    for (let i = 0; i < NP; i++) {
      const x = X0 + ((X1 - X0) * i) / (NP - 1);
      const e = new THREE.Mesh(new THREE.SphereGeometry(0.0038, 10, 8), eMat);
      e.position.set(x, YC, ZC); root.add(e); eDots.push(e);
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.0034, 10, 8), bMat);
      b.position.set(x, YC, ZC); root.add(b); bDots.push(b);
    }
    const tagE = ctx.tag('E（竖直）', 'pill').loc(root, X0 + 0.02, YC + 0.075, ZC);
    const tagB = ctx.tag('B（水平）', 'pill').loc(root, X0 + 0.02, YC - 0.012, ZC + 0.075);
    const tagC = ctx.tag('c →', 'pill').loc(root, X1 - 0.03, YC + 0.018, ZC);

    let ui = null, f = 2.0, done = false, tt = 0, lastDraw = -1;
    let fSlider, readoutApi, rows;
    const records = new Map();
    const lamReal = () => emWavelength(f * 1e8);
    const lamW = () => 0.25 / f;   // 世界坐标里的波长

    function refreshLook() {
      knobBody.position.x = sh.xOfVal(f);
      const k = (2 * Math.PI) / lamW();
      const w = 2 * Math.PI * 0.55;
      for (let i = 0; i < NP; i++) {
        const x = eDots[i].position.x;
        const s = Math.sin(k * (x - X0) - w * tt);
        eDots[i].position.set(x, YC + AE * s, ZC);
        bDots[i].position.set(x, YC, ZC + AB * s);
      }
      tagV.text(`f=${f.toFixed(1)}×10⁸ Hz · λ=${lamReal().toFixed(2)} m · c=λf=3.0×10⁸ m/s`);
    }

    function drawScreen() {
      screenBg(sg, '电磁波：E ⊥ B ⊥ 传播方向');
      sg.textAlign = 'left';
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 19px sans-serif';
      sg.fillText(`频率 f = ${f.toFixed(1)}×10⁸ Hz，波长 λ = c/f = ${lamReal().toFixed(2)} m`, 24, 82);
      sg.fillStyle = '#475569'; sg.font = '16px sans-serif';
      sg.fillText('c = 3.0×10⁸ m/s，λf = c；E 与 B 同相、互相垂直，且都垂直于传播方向。', 24, 112);
      sg.fillText('电磁波的传播靠电和磁相互“感应”，不需要介质，在真空中也能传播。', 24, 140);

      // 上下两幅波形图
      const drawWave = (title, color, yMid, hgt, label) => {
        const L = 92, R = 752, X = (xx) => L + ((xx - X0) / (X1 - X0)) * (R - L);
        sg.strokeStyle = '#cbd5e1'; sg.lineWidth = 1.5;
        sg.beginPath(); sg.moveTo(L, yMid); sg.lineTo(R, yMid); sg.stroke();
        sg.strokeStyle = '#2b3a4a'; sg.lineWidth = 2.5;
        sg.beginPath(); sg.moveTo(L, yMid - hgt - 16); sg.lineTo(L, yMid + hgt + 16); sg.lineTo(R, yMid + hgt + 16); sg.stroke();
        sg.fillStyle = color; sg.font = 'bold 16px sans-serif';
        sg.fillText(title, L + 8, yMid - hgt - 22);
        sg.fillStyle = '#1e2c3c'; sg.font = '15px sans-serif';
        sg.fillText('x', R - 16, yMid + hgt + 32);
        sg.strokeStyle = color; sg.lineWidth = 4; sg.beginPath();
        const kw = (2 * Math.PI) / lamW();
        const ww = 2 * Math.PI * 0.55 * tt;
        for (let i = 0; i <= 200; i++) {
          const xx = X0 + ((X1 - X0) * i) / 200;
          const s = Math.sin(kw * (xx - X0) - ww);
          const yy = yMid - s * hgt;
          if (i === 0) sg.moveTo(X(xx), yy); else sg.lineTo(X(xx), yy);
        }
        sg.stroke();
        sg.fillStyle = '#64748b'; sg.font = '14px sans-serif';
        sg.fillText(label, L + 12, yMid + hgt + 32);
      };
      drawWave('E（竖直方向振动）', '#dc2626', 290, 70, 'E 与 B 同相：同时达到最大、同时为零');
      drawWave('B（水平方向振动）', '#2563eb', 500, 62, 'E ⊥ B，且都与传播方向垂直');

      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 20px sans-serif'; sg.fillText('我的记录', 24, 592);
      sg.font = '16px sans-serif';
      [...records.values()].slice(-3).forEach((rec, i) => {
        sg.fillStyle = '#243447';
        sg.fillText(`f=${rec.f.toFixed(1)}×10⁸ Hz → λ=${rec.lam.toFixed(2)} m，λf=${(rec.lam * rec.f * 1e8 / 1e8).toFixed(2)}×10⁸ m/s`, 24, 624 + i * 26);
      });
      sg.fillStyle = '#1e2c3c'; sg.fillText(`已记录 ${records.size} 组`, 24, 712);
      sh.flush();
    }

    function refreshReadout() {
      if (!readoutApi) return;
      readoutApi.set('f', `${f.toFixed(1)}×10⁸ Hz`);
      readoutApi.set('lam', `${lamReal().toFixed(2)} m`);
      readoutApi.set('c', '3.0×10⁸ m/s');
      readoutApi.set('n', `${records.size} 组`);
    }

    function guideText() {
      return `f=${f.toFixed(1)}×10⁸ Hz 时 λ=c/f=${lamReal().toFixed(2)} m。红色 E 在竖直面内、蓝色 B 在水平面内，同相且互相垂直，沿轴向右传播。拖滑钮改频率并记录。`;
    }

    function setF(val, sync = true) {
      f = clamp(Math.round(val / FSTEP) * FSTEP, FMIN, FMAX);
      if (sync) fSlider?.set(f, false);
      refreshLook(); drawScreen(); refreshReadout();
    }

    function record() {
      records.set(f.toFixed(1), { f, lam: lamReal() });
      rows.add([`${f.toFixed(1)}×10⁸ Hz`, `${lamReal().toFixed(2)} m`, `${(lamReal() * f * 1e8).toExponential(2)} m/s`]);
      ui?.status(`已记录 f=${f.toFixed(1)}×10⁸ Hz：λ=${lamReal().toFixed(2)} m，λf=${(lamReal() * f * 1e8).toExponential(2)} m/s。`);
      drawScreen(); refreshReadout();
      const fs = [...records.keys()].map(Number);
      if (!done && records.size >= 3 && Math.max(...fs) >= 2.7 && Math.min(...fs) <= 1.2) {
        done = true; ui?.unlock();
        ui?.observePrediction('电磁波中 E 与 B 互相垂直，且都垂直于传播方向；真空中 c=λf=3.0×10⁸ m/s。电磁波不需要介质，靠电场和磁场相互激发传播。');
      }
    }

    function reset() {
      records.clear(); done = false; rows?.clear(); f = 2.0;
      fSlider?.set(2.0, false);
      refreshLook(); drawScreen(); refreshReadout(); ui?.status(guideText()); ui?.relock();
    }

    const pointer = draggable(root, [
      {
        obj: knobBody, plane: 'xy', offset: Z_HANDLE,
        hint: () => `左右拖：改电磁波频率 f（当前 ${f.toFixed(1)}×10⁸ Hz）`,
        onDrag(p) { setF(sh.valOfX(p.x)); },
        onEnd() { ui?.status(guideText()); },
      },
    ], {
      tip: ctx.tag('', 'pill'),
      taps: [{ obj: recBtn, hint: '点一下：记录 f 与 λ', onTap: () => record() }],
    });

    refreshLook(); drawScreen();

    return {
      group: sh.group, card: false, toggles: [], reset,
      size: { w: 0.68, d: 0.32, h: 0.28 },
      view: { elev: 24, azim: 4, margin: 1.05 },
      pointer: {
        items: () => pointer.items(),
        down(ray, e) { const ok = pointer.down(ray, e); if (ok && ui?.step === 0) ui.go(1); return ok; },
        move: (ray, e) => pointer.move(ray, e),
        up: (ray, e) => pointer.up(ray, e),
      },
      mount(panel) {
        ui = panel;
        fSlider = slider('频率 f（也可拖 3D 滑钮）', { min: FMIN, max: FMAX, step: FSTEP, value: f, fmt: (x) => `${x.toFixed(1)}×10⁸ Hz`, onInput(val) { setF(val, false); panel.status(guideText()); } });
        panel.controls.append(fSlider.el);
        panel.controls.append(buttons([
          { text: '记录 f 与 λ', onClick: record },
          { text: '一键测三组', onClick() { setF(1.0, true); record(); setF(2.0, true); record(); setF(3.0, true); record(); } },
          { text: '全部重做', ghost: true, onClick: reset },
        ]).el);
        panel.controls.append(note('变化的磁场产生电场，变化的电场产生磁场；二者相互激发、由近及远传播形成电磁波。电磁波不需要介质，真空中波速 c=3.0×10⁸ m/s。E 与 B 互相垂直、同相变化，且都垂直于传播方向；c=λf。'));
        readoutApi = readout([
          { key: 'f', label: '频率 f' },
          { key: 'lam', label: '波长 λ' },
          { key: 'c', label: '真空波速 c' },
          { key: 'n', label: '记录组数' },
        ]);
        rows = table(['f', 'λ', 'λf']);
        panel.data.append(readoutApi.el, rows.el);
        const srcEl = panel.el.querySelector('.answer .src'); if (srcEl) { srcEl.style.minHeight = '64px'; srcEl.style.paddingRight = '76px'; }
        fSlider.set(2.0, false);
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
        get state() { return { f, nRec: records.size, done }; },
        qa: qaFlow(pointer, [
          { name: '真鼠标拖滑钮到 f=2.8×10⁸ Hz', drag: knobBody, to: new THREE.Vector3(sh.xOfVal(2.8), 0.025, Z_HANDLE), wait: 0.8 },
          { name: '点绿钮记录', tap: recBtn, wait: 0.8 },
          { name: '补测低频与中频', run() {
            setF(1.0, true); record(); setF(2.0, true); record();
            if (!done) throw Error(`未解锁，记录 ${records.size}`);
          } },
          { name: '掀开课本结论', run() { ui.go(2); ui.el.querySelector('.flap-front').click(); if (!ui.el.querySelector('.flap.open')) throw Error('结论未打开'); } },
        ]),
      },
      dispose() { pointer.dispose(); sh.dispose(); },
    };
  },
};
