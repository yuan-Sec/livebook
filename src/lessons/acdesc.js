// 选择性必修第二册第 54–56 页，图 3.2-1「交变电流的u-t图像」。
// 左侧：交流电源点亮小灯泡，亮度随瞬时电压的平方脉动；可调峰值与频率；
// 右侧：大屏画 u-t 正弦图像，标出峰值、有效值和周期，记录验证 U=Um/√2。
import * as THREE from 'three';
import { paint, inked } from '../live/ink.js';
import { acRms, acInstant, acOmega } from './kit/em2.js';
import { clamp, draggable } from './kit/interact.js';
import { buttons, seg, slider, readout, table, note } from './kit/ui.js';
import { qaFlow } from './kit/chemlesson.js';
import { createLabShell, screenBg, Z_HANDLE } from './kit/labShell.js';

const UMIN = 50, UMAX = 300, USTEP = 10;
const FREQS = [1, 2, 5];

export default {
  id: 'acdesc',
  fig: '图3.2-1',
  title: '交变电流的u-t图像',
  stampText: '模拟',
  predict: {
    q: '家庭电路电压 220 V 指的是交变电压的什么值？',
    options: ['峰值', '有效值', '平均值'],
    answer: 1,
  },
  conclusion: {
    page: 59,
    rect: [66, 356, 383, 438],
    quote: '让交变电流与恒定电流分别通过大小相同的电阻，如果在交变电流的一个周期内它们产生的热量相等，而这个恒定电流的电流与电压分别为 I、U，我们就把 I、U 叫作这一交变电流的有效值（effective value）。',
    why: '交变电流的有效值按“热效应等效”定义：一个周期内与某恒定电流产生相同热量。正弦式交变电流 U=Um/√2≈0.707Um，I=Im/√2≈0.707Im。周期 T 与频率 f 满足 f=1/T，角频率 ω=2πf；u=Um sin ωt。电容器耐压要看峰值，用电器铭牌和电表读数一般是有效值。',
    src: '课本第 55 页 · 第三章 第2节 交变电流的描述',
  },

  create(ctx) {
    const sh = createLabShell(ctx, { vMin: UMIN, vMax: UMAX, vInit: 220, tagX: -0.15, tagY: 0.19, tagZ: -0.02 });
    const { root, knobBody, recBtn, sg, tagV } = sh;

    // 交流电源盒
    const src = inked(new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.05, 0.06), paint(0x475569)), { width: 0.45 });
    src.position.set(-0.25, 0.031, -0.02); root.add(src);
    const mark = new THREE.Mesh(new THREE.TorusGeometry(0.011, 0.0022, 8, 24), paint(0xfbbf24));
    mark.rotation.x = Math.PI / 2; mark.position.set(-0.25, 0.058, -0.02); root.add(mark);
    // 导线
    const wire = inked(new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.004, 0.004), paint(0x94a3b8)), { width: 0.3 });
    wire.position.set(-0.195, 0.045, -0.02); root.add(wire);
    // 灯座
    const socket = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.015, 0.03, 18), paint(0x64748b)), { width: 0.35 });
    socket.position.set(-0.15, 0.036, -0.02); root.add(socket);
    // 小灯泡
    const bulbMat = new THREE.MeshStandardMaterial({ color: 0xfff3c4, emissive: 0xffc107, emissiveIntensity: 0.2, roughness: 0.2 });
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.024, 22, 16), bulbMat);
    bulb.position.set(-0.15, 0.075, -0.02); root.add(bulb);
    // 光晕
    const halo = new THREE.PointLight(0xffc107, 0, 0.6);
    halo.position.set(-0.15, 0.085, -0.02); root.add(halo);

    const tagAC = ctx.tag('~', 'pill').loc(root, -0.25, 0.095, -0.02);

    let ui = null, Um = 220, fIdx = 1, done = false, tt = 0, lastDraw = -1;
    let uSlider, readoutApi, rows;
    const records = new Map();
    const f = () => FREQS[fIdx];
    const T = () => 1 / f();
    const Ueff = () => acRms(Um);

    function refreshLook() {
      knobBody.position.x = sh.xOfVal(Um);
      const u = acInstant(Um, f(), tt);
      const rel = Math.abs(u) / UMAX;
      bulbMat.emissiveIntensity = 0.15 + 2.6 * rel * rel;
      halo.intensity = 0.5 * rel * rel;
      tagV.text(`Um=${Um.toFixed(0)} V · U=${Ueff().toFixed(1)} V · f=${f()} Hz · T=${T().toFixed(3)} s`);
    }

    function drawScreen() {
      screenBg(sg, '交变电流的描述：u = Um sin(2πft)');
      sg.textAlign = 'left';
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 19px sans-serif';
      sg.fillText(`峰值 Um = ${Um.toFixed(0)} V，频率 f = ${f()} Hz，周期 T = ${T().toFixed(3)} s`, 24, 82);
      sg.fillStyle = '#b45309';
      sg.fillText(`有效值 U = Um/√2 = ${Ueff().toFixed(1)} V，ω = 2πf = ${acOmega(f()).toFixed(2)} rad/s`, 24, 114);
      sg.fillStyle = '#475569'; sg.font = '16px sans-serif';
      sg.fillText('有效值按热效应等效定义：一个周期内与某恒定电流在同一电阻上产生相同热量。', 24, 146);

      // u-t 图
      const L = 92, R = 752, MID = 360, HH = 118;
      const tMax = 2 * T();
      const X = (t) => L + (t / tMax) * (R - L);
      const Y = (u) => MID - (u / UMAX) * HH;
      sg.strokeStyle = '#cbd5e1'; sg.lineWidth = 1.5;
      for (const k of [-1, -0.5, 0, 0.5, 1]) {
        const yy = MID - k * HH;
        sg.beginPath(); sg.moveTo(L, yy); sg.lineTo(R, yy); sg.stroke();
        sg.fillStyle = '#64748b'; sg.font = '13px sans-serif'; sg.textAlign = 'right';
        sg.fillText(`${Math.round(k * UMAX)}`, L - 8, yy + 5);
      }
      sg.textAlign = 'left';
      sg.strokeStyle = '#2b3a4a'; sg.lineWidth = 2.5;
      sg.beginPath(); sg.moveTo(L, MID - HH - 14); sg.lineTo(L, MID + HH + 14); sg.lineTo(R, MID + HH + 14); sg.stroke();
      sg.fillStyle = '#1e2c3c'; sg.font = '15px sans-serif';
      sg.fillText('u / V', L - 10, MID - HH - 20); sg.fillText('t / s', R - 34, MID + HH + 34);
      // 峰值 / 有效值参考线
      sg.strokeStyle = '#ef4444'; sg.lineWidth = 2; sg.setLineDash([8, 6]);
      sg.beginPath(); sg.moveTo(L, Y(Um)); sg.lineTo(R, Y(Um)); sg.stroke();
      sg.strokeStyle = '#2563eb';
      sg.beginPath(); sg.moveTo(L, Y(Ueff())); sg.lineTo(R, Y(Ueff())); sg.stroke();
      sg.setLineDash([]);
      sg.fillStyle = '#ef4444'; sg.font = 'bold 15px sans-serif'; sg.fillText(`Um=${Um.toFixed(0)} V`, R - 128, Y(Um) - 8);
      sg.fillStyle = '#2563eb'; sg.fillText(`U=${Ueff().toFixed(1)} V`, R - 128, Y(Ueff()) - 8);
      // 波形
      sg.strokeStyle = '#0f766e'; sg.lineWidth = 4; sg.beginPath();
      for (let k = 0; k <= 240; k++) {
        const t = (tMax * k) / 240;
        const u = Um * Math.sin(2 * Math.PI * f() * t);
        if (k === 0) sg.moveTo(X(t), Y(u)); else sg.lineTo(X(t), Y(u));
      }
      sg.stroke();
      // 周期标注
      sg.strokeStyle = '#7c3aed'; sg.lineWidth = 2.5;
      sg.beginPath(); sg.moveTo(X(0), MID + HH + 4); sg.lineTo(X(T()), MID + HH + 4); sg.stroke();
      sg.fillStyle = '#7c3aed'; sg.font = 'bold 15px sans-serif';
      sg.fillText(`T=${T().toFixed(3)} s`, (X(0) + X(T())) / 2 - 36, MID + HH + 26);

      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 20px sans-serif'; sg.fillText('我的记录', 24, 540);
      sg.font = '16px sans-serif';
      [...records.values()].slice(-4).forEach((rec, i) => {
        sg.fillStyle = '#243447';
        sg.fillText(`Um=${rec.Um} V → U=${rec.Ueff.toFixed(1)} V，U/Um=${(rec.Ueff / rec.Um).toFixed(3)}`, 24, 572 + i * 27);
      });
      sg.fillStyle = '#1e2c3c'; sg.fillText(`已记录 ${records.size} 组`, 24, 702);
      sh.flush();
    }

    function refreshReadout() {
      if (!readoutApi) return;
      readoutApi.set('um', `${Um.toFixed(0)} V`);
      readoutApi.set('ueff', `${Ueff().toFixed(1)} V`);
      readoutApi.set('f', `${f()} Hz`);
      readoutApi.set('t', `${T().toFixed(3)} s`);
      readoutApi.set('n', `${records.size} 组`);
    }

    function guideText() {
      return `峰值 Um=${Um.toFixed(0)} V、f=${f()} Hz：有效值 U=${Ueff().toFixed(1)} V（约为峰值的 0.707 倍），T=${T().toFixed(3)} s。拖滑钮改峰值、换频率并记录。`;
    }

    function setUm(val, sync = true) {
      Um = clamp(Math.round(val / USTEP) * USTEP, UMIN, UMAX);
      if (sync) uSlider?.set(Um, false);
      refreshLook(); drawScreen(); refreshReadout();
    }
    function setF(i, sync = true) {
      fIdx = i; if (sync) fSeg?.set(i, false);
      refreshLook(); drawScreen(); refreshReadout();
    }

    function record() {
      records.set(Um, { Um, Ueff: Ueff(), f: f() });
      rows.add([`${Um} V`, `${Ueff().toFixed(1)} V`, `${f()} Hz`, `${T().toFixed(3)} s`]);
      ui?.status(`已记录 Um=${Um} V：有效值 U=${Ueff().toFixed(1)} V，U/Um=${(Ueff() / Um).toFixed(3)}。`);
      drawScreen(); refreshReadout();
      const us = [...records.keys()];
      if (!done && records.size >= 3 && Math.max(...us) >= 280 && Math.min(...us) <= 150) {
        done = true; ui?.unlock();
        ui?.observePrediction('正弦式交变电流的有效值 U=Um/√2≈0.707Um，按热效应等效定义；周期 T=1/f，ω=2πf。用电器铭牌与电表读数一般指有效值，电容器耐压要看峰值。');
      }
    }

    let fSeg = null;

    function reset() {
      records.clear(); done = false; rows?.clear(); Um = 220; fIdx = 1;
      fSeg?.set(1, false); uSlider?.set(220, false);
      refreshLook(); drawScreen(); refreshReadout(); ui?.status(guideText()); ui?.relock();
    }

    const pointer = draggable(root, [
      {
        obj: knobBody, plane: 'xy', offset: Z_HANDLE,
        hint: () => `左右拖：改电压峰值 Um（当前 ${Um.toFixed(0)} V）`,
        onDrag(p) { setUm(sh.valOfX(p.x)); },
        onEnd() { ui?.status(guideText()); },
      },
    ], {
      tip: ctx.tag('', 'pill'),
      taps: [{ obj: recBtn, hint: '点一下：记录 Um 与有效值', onTap: () => record() }],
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
        fSeg = seg('频率 f', FREQS.map((x) => `${x} Hz`), (val, i) => { setF(i); panel.status(guideText()); }, { value: 1 });
        uSlider = slider('电压峰值 Um（也可拖 3D 滑钮）', { min: UMIN, max: UMAX, step: USTEP, value: Um, fmt: (x) => `${x.toFixed(0)} V`, onInput(val) { setUm(val, false); panel.status(guideText()); } });
        panel.controls.append(fSeg.el, uSlider.el);
        panel.controls.append(buttons([
          { text: '记录 Um 与有效值', onClick: record },
          { text: '一键测三组', onClick() { setUm(300, true); record(); setUm(200, true); record(); setUm(100, true); record(); } },
          { text: '全部重做', ghost: true, onClick: reset },
        ]).el);
        panel.controls.append(note('有效值：让交变电流与恒定电流分别通过相同电阻，若一个周期内产生热量相等，这个恒定电流（电压）就是有效值。正弦式：U=Um/√2≈0.707Um，I=Im/√2。周期 T=1/f，ω=2πf，u=Um sin ωt。'));
        readoutApi = readout([
          { key: 'um', label: '峰值 Um' },
          { key: 'ueff', label: '有效值 U' },
          { key: 'f', label: '频率 f' },
          { key: 't', label: '周期 T' },
          { key: 'n', label: '记录组数' },
        ]);
        rows = table(['Um', 'U', 'f', 'T']);
        panel.data.append(readoutApi.el, rows.el);
        const srcEl = panel.el.querySelector('.answer .src'); if (srcEl) { srcEl.style.minHeight = '64px'; srcEl.style.paddingRight = '76px'; }
        fSeg.set(1, false); uSlider.set(220, false);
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
        get state() { return { Um, fIdx, nRec: records.size, done }; },
        qa: qaFlow(pointer, [
          { name: '真鼠标拖滑钮到 Um=290 V', drag: knobBody, to: new THREE.Vector3(sh.xOfVal(290), 0.025, Z_HANDLE), wait: 0.8 },
          { name: '点绿钮记录', tap: recBtn, wait: 0.8 },
          { name: '补测 100 V 与 200 V', run() {
            setUm(100, true); record(); setUm(200, true); record();
            if (!done) throw Error(`未解锁，记录 ${records.size}`);
          } },
          { name: '掀开课本结论', run() { ui.go(2); ui.el.querySelector('.flap-front').click(); if (!ui.el.querySelector('.flap.open')) throw Error('结论未打开'); } },
        ]),
      },
      dispose() { pointer.dispose(); sh.dispose(); },
    };
  },
};
