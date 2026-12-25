// 选择性必修第一册第 6–9 页，图 1.2-1「力改变物体的动量」。
// 左侧：光滑水平面上滑块受恒力 F 作用 Δt，拖滑钮改 F、切换作用时间；
// 右侧：大屏画 F-t 图（矩形面积即冲量）并核算 I=FΔt 与 Δp，记录验证动量定理。
import * as THREE from 'three';
import { paint, inked } from '../live/ink.js';
import { impulse, momentumChange, averageForce } from './kit/momentumLaw.js';
import { clamp, draggable } from './kit/interact.js';
import { buttons, seg, slider, readout, table, note } from './kit/ui.js';
import { qaFlow } from './kit/chemlesson.js';
import { createLabShell, screenBg, Z_HANDLE } from './kit/labShell.js';

const FMIN = 2, FMAX = 20, DTS = [0.05, 0.1, 0.2], M = 0.5;
const X0 = -0.15, Z0 = -0.02;

export default {
  id: 'momentumtheorem',
  fig: '图1.2-1',
  title: '力改变物体的动量',
  stampText: '模拟',
  predict: {
    q: '同样从高处落下，落在软垫上为什么不容易碎？',
    options: ['冲量变小了', '作用时间变长、作用力变小', '动量变化量变小'],
    answer: 1,
  },
  conclusion: {
    page: 11,
    rect: [64, 220, 380, 262],
    quote: '物体在一个过程中所受力的冲量等于它在这个过程始末的动量变化量。',
    why: '动量定理 I=FΔt=p′−p（变力时 F 取平均力）。恒力 F 作用 Δt：冲量 I=FΔt，动量变化 Δp=mv′−mv=m·(FΔt/m)=FΔt，两者相等。缓冲（软垫、屈腿、安全气囊）在 Δp 一定时延长作用时间 Δt，从而减小作用力 F=Δp/Δt。',
    src: '课本第 7 页 · 第一章 第2节 动量定理',
  },

  create(ctx) {
    const sh = createLabShell(ctx, { vMin: FMIN, vMax: FMAX, vInit: 10 });
    const { root, knobBody, recBtn, sg, tagV } = sh;
    const base = inked(new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.006, 0.11), paint(0xd9e1e8)), { width: 0.45 });
    base.position.set(X0, 0.009, Z0); root.add(base);
    const surface = inked(new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.008, 0.050), paint(0xcbd5e1)), { width: 0.45 });
    surface.position.set(-0.15, 0.016, Z0); root.add(surface);
    const block = inked(new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.036, 0.036), new THREE.MeshStandardMaterial({ color: 0xe0912b, roughness: 0.45 })), { width: 0.45 });
    block.position.set(-0.26, 0.039, Z0); root.add(block);
    // 力箭头
    const arrow = new THREE.Group(); root.add(arrow);
    const shaft = new THREE.Mesh(new THREE.BoxGeometry(1, 0.006, 0.006), paint(0xc0392b));
    shaft.position.x = 0.5; arrow.add(shaft);
    const head = new THREE.Mesh(new THREE.ConeGeometry(0.011, 0.024, 14), paint(0xc0392b));
    head.rotation.z = -Math.PI / 2; head.position.x = 1.0; arrow.add(head);

    let ui = null, dtIdx = 1, F = 10, done = false, ph = 0;
    let dtSeg, fSlider, readoutApi, rows;
    const records = new Map();
    const dt = () => DTS[dtIdx];
    const I = () => impulse(F, dt());
    const vEnd = () => I() / M;
    const dp = () => momentumChange(M, 0, vEnd());
    const Favg = () => averageForce(M, 0, vEnd(), dt());

    function drawScreen() {
      screenBg(sg, 'I = FΔt = p′ − p（动量定理）');
      sg.font = 'bold 19px sans-serif';
      sg.fillText(`m=${M} kg，v₀=0，F=${F.toFixed(1)} N，Δt=${dt().toFixed(2)} s`, 24, 78);
      sg.fillText(`I=FΔt=${I().toFixed(3)} N·s，v′=${vEnd().toFixed(2)} m/s，Δp=mv′=${dp().toFixed(3)} kg·m/s`, 24, 110);
      // F-t 矩形
      const L = 100, T = 190, W = 560, H = 200;
      const X = (t) => L + (t / 0.25) * W;
      const Y = (f) => T + H - (f / FMAX) * H;
      sg.strokeStyle = '#2b3a4a'; sg.lineWidth = 2.5;
      sg.beginPath(); sg.moveTo(L, T - 6); sg.lineTo(L, T + H); sg.lineTo(L + W + 8, T + H); sg.stroke();
      sg.fillStyle = '#1e2c3c'; sg.font = '16px sans-serif';
      sg.fillText('F / N', L - 8, T - 14); sg.fillText('t / s', L + W - 10, T + H + 24);
      sg.fillText(`${FMAX}`, L - 30, Y(FMAX) + 5); sg.fillText('0.25', X(0.25) - 14, T + H + 22);
      sg.fillStyle = 'rgba(59,130,196,0.25)'; sg.fillRect(X(0), Y(F), X(dt()) - X(0), T + H - Y(F));
      sg.strokeStyle = '#3b82c4'; sg.lineWidth = 4;
      sg.strokeRect(X(0), Y(F), X(dt()) - X(0), T + H - Y(F));
      sg.fillStyle = '#243447'; sg.font = 'bold 18px sans-serif';
      sg.fillText(`矩形面积 = I = ${I().toFixed(3)} N·s`, X(0) + 12, Y(F) - 12);
      // 对比条
      const y0 = 440, maxI = Math.max(I(), 1e-6);
      sg.fillStyle = '#3b82c4'; sg.fillRect(L, y0, 260, 22);
      sg.fillStyle = '#1e2c3c'; sg.font = '16px sans-serif'; sg.fillText(`冲量 I = ${I().toFixed(3)} N·s`, L + 270, y0 + 17);
      sg.fillStyle = '#2f9e6e'; sg.fillRect(L, y0 + 34, 260, 22);
      sg.fillStyle = '#1e2c3c'; sg.fillText(`动量变化 Δp = ${dp().toFixed(3)} kg·m/s`, L + 270, y0 + 51);
      sg.fillStyle = '#243447'; sg.font = '17px sans-serif';
      sg.fillText(`平均力 F=Δp/Δt=${Favg().toFixed(1)} N：Δt 越大，所需力越小（缓冲原理）`, 24, 520);
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 20px sans-serif'; sg.fillText('我的记录', 24, 560);
      [...records.values()].slice(-4).forEach((rec, i) => {
        sg.font = '17px sans-serif';
        sg.fillText(`F=${rec.F.toFixed(1)} N Δt=${rec.dt.toFixed(2)} s → I=${rec.I.toFixed(3)} N·s，Δp=${rec.dp.toFixed(3)} kg·m/s`, 24, 590 + i * 28);
      });
      sg.fillStyle = '#1e2c3c'; sg.font = '17px sans-serif'; sg.fillText(`已记录 ${records.size} 组`, 24, 706);
      sh.flush();
    }

    function refreshLook() {
      const len = 0.02 + (F / FMAX) * 0.06;
      arrow.scale.set(len, 1, 1);
      arrow.position.set(block.position.x + 0.024, 0.039, Z0);
      knobBody.position.x = sh.xOfVal(F);
      tagV.text(`F=${F.toFixed(1)} N · Δt=${dt().toFixed(2)} s · I=${I().toFixed(2)} N·s`);
    }

    function refreshReadout() {
      if (!readoutApi) return;
      readoutApi.set('I', `${I().toFixed(3)} N·s`);
      readoutApi.set('dp', `${dp().toFixed(3)} kg·m/s`);
      readoutApi.set('v', `${vEnd().toFixed(2)} m/s`);
      readoutApi.set('n', `${records.size} 组`);
    }

    function guideText() {
      return `当前 F=${F.toFixed(1)} N、Δt=${dt().toFixed(2)} s：I=${I().toFixed(3)} N·s，Δp=${dp().toFixed(3)} kg·m/s。拖滑钮改力、切作用时间并记录，验证 I=Δp。`;
    }

    function setF(val, sync = true) {
      F = clamp(val, FMIN, FMAX);
      if (sync) fSlider?.set(F, false);
      refreshLook(); drawScreen(); refreshReadout();
    }

    function setDt(i, sync = true) {
      dtIdx = i; if (sync) dtSeg?.set(i, false);
      refreshLook(); drawScreen(); refreshReadout();
    }

    function record() {
      records.set(`${dtIdx}:${F.toFixed(1)}`, { F, dt: dt(), I: I(), dp: dp() });
      rows.add([`${F.toFixed(1)} N`, `${dt().toFixed(2)} s`, `${I().toFixed(3)} N·s`, `${dp().toFixed(3)} kg·m/s`, `${vEnd().toFixed(2)} m/s`]);
      ui?.status(`已记录：I=${I().toFixed(3)} N·s，Δp=${dp().toFixed(3)} kg·m/s，I=Δp。`);
      drawScreen(); refreshReadout();
      const fs = new Set([...records.values()].map((x) => x.F));
      const dts = new Set([...records.values()].map((x) => x.dt));
      if (!done && records.size >= 3 && fs.size >= 2 && dts.size >= 2) {
        done = true; ui?.unlock();
        ui?.observePrediction('动量定理 I=FΔt=Δp；缓冲时 Δp 一定，延长作用时间 Δt 可减小作用力 F=Δp/Δt。');
      }
    }

    function reset() {
      records.clear(); done = false; rows?.clear(); dtIdx = 1; F = 10;
      dtSeg?.set(1, false); fSlider?.set(10, false);
      refreshLook(); drawScreen(); refreshReadout(); ui?.status(guideText()); ui?.relock();
    }

    const pointer = draggable(root, [
      {
        obj: knobBody, plane: 'xy', offset: Z_HANDLE,
        hint: () => `左右拖：改恒力 F（当前 ${F.toFixed(1)} N）`,
        onDrag(p) { setF(sh.valOfX(p.x)); },
        onEnd() { ui?.status(guideText()); },
      },
    ], {
      tip: ctx.tag('', 'pill'),
      taps: [{ obj: recBtn, hint: '点一下：记录冲量与动量变化', onTap: () => record() }],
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
        dtSeg = seg('力的作用时间 Δt', DTS.map((x) => `${x.toFixed(2)} s`), (val, i) => { setDt(i); panel.status(guideText()); }, { value: 1 });
        fSlider = slider('恒力 F（也可拖 3D 滑钮）', { min: FMIN, max: FMAX, step: 1, value: F, fmt: (x) => `${x.toFixed(1)} N`, onInput(val) { setF(val, false); panel.status(guideText()); } });
        panel.controls.append(dtSeg.el, fSlider.el);
        panel.controls.append(buttons([
          { text: '记录冲量与 Δp', onClick: record },
          { text: '一键对比短/长时间', onClick() {
            setDt(0); setF(10); record(); setDt(1); record(); setDt(2); record(); setF(16); record();
          } },
          { text: '全部重做', ghost: true, onClick: reset },
        ]).el);
        panel.controls.append(note('冲量 I=FΔt 是力对时间的累积效应；动量定理 I=p′−p。恒力作用下 I=FΔt，Δp=mv′−mv=FΔt。缓冲：Δp 一定时，作用时间越长，平均作用力越小。'));
        readoutApi = readout([
          { key: 'I', label: '冲量 I' },
          { key: 'dp', label: '动量变化 Δp' },
          { key: 'v', label: '末速度 v′' },
          { key: 'n', label: '记录组数' },
        ]);
        rows = table(['F', 'Δt', '冲量 I', 'Δp', 'v′']);
        panel.data.append(readoutApi.el, rows.el);
        const srcEl = panel.el.querySelector('.answer .src'); if (srcEl) { srcEl.style.minHeight = '64px'; srcEl.style.paddingRight = '76px'; }
        dtSeg.set(1, false); fSlider.set(10, false);
        refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText());
      },
      update(dt) {
        pointer.update(dt);
        ph = (ph + dt * 0.45) % 1;
        // 前 45%：匀加速推；之后匀速；循环回起点
        const a = F / M * 0.004; // 缩放后的演示加速度
        const tPush = 0.45;
        let x;
        if (ph < tPush) {
          x = -0.26 + 0.5 * a * (ph / tPush) ** 2 * 1.2;
        } else {
          const xEnd = -0.26 + 0.5 * a * 1.2;
          x = xEnd + a * tPush * 1.2 * ((ph - tPush) / tPush) * 0.6;
        }
        block.position.x = Math.min(-0.04, x);
        refreshLook();
      },
      debug: {
        get state() { return { dtIdx, F, nRec: records.size, done }; },
        qa: qaFlow(pointer, [
          { name: '真鼠标拖滑钮到 F=16 N', drag: knobBody, to: new THREE.Vector3(sh.xOfVal(16), 0.025, Z_HANDLE), wait: 0.8 },
          { name: '点绿钮记录', tap: recBtn, wait: 0.8 },
          { name: '补测力与时间', run() {
            setF(6, true); record(); dtSeg.set(2, true); record();
            if (!done) throw Error(`未解锁，记录 ${records.size}`);
          } },
          { name: '掀开课本结论', run() { ui.go(2); ui.el.querySelector('.flap-front').click(); if (!ui.el.querySelector('.flap.open')) throw Error('结论未打开'); } },
        ]),
      },
      dispose() { pointer.dispose(); sh.dispose(); },
    };
  },
};
