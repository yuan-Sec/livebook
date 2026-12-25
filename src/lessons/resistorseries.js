// 必修第三册第 68–70 页，图 11.4-3「电阻的串联」。
// 左侧：两个电阻 R₁、R₂ 可按串联/并联接线，拖滑钮改 R₂，切换 R₁ 阻值；
// 右侧：大屏画等效电路并核算 R总、分压/分流比，记录验证串并联规律。
import * as THREE from 'three';
import { paint, inked } from '../live/ink.js';
import { seriesResistance, parallelResistance, seriesDivider, parallelSplit } from './kit/circuits.js';
import { clamp, draggable } from './kit/interact.js';
import { buttons, seg, slider, readout, table, note } from './kit/ui.js';
import { qaFlow } from './kit/chemlesson.js';
import { createLabShell, screenBg, Z_HANDLE } from './kit/labShell.js';

const R2MIN = 1, R2MAX = 10, R1S = [2, 4, 6], U = 6;
const X0 = -0.15, Z0 = -0.02;

export default {
  id: 'resistorseries',
  fig: '图11.4-3',
  title: '电阻的串联',
  stampText: '模拟',
  predict: {
    q: '两个电阻 R₁、R₂ 并联，总电阻与任一支路电阻相比怎样？',
    options: ['比两个都大', '比两个都小', '介于两者之间'],
    answer: 1,
  },
  conclusion: {
    page: 73,
    rect: [63, 538, 336, 562],
    quote: '即，串联电路的总电阻等于各部分电路电阻之和。',
    why: '串联：电流处处相等 I=I₁=I₂，总电压 U=U₁+U₂，得 R=R₁+R₂，电压按电阻正比分配；并联：各支路电压相等 U=U₁=U₂，总电流 I=I₁+I₂，得 1/R=1/R₁+1/R₂，并联总电阻小于任一支路电阻，电流按电阻反比分配。',
    src: '课本第 69 页 · 第十一章 第4节 串联电路和并联电路',
  },

  create(ctx) {
    const sh = createLabShell(ctx, { vMin: R2MIN, vMax: R2MAX, vInit: 3 });
    const { root, knobBody, recBtn, sg, tagV } = sh;
    const base = inked(new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.006, 0.12), paint(0xd9e1e8)), { width: 0.45 });
    base.position.set(X0, 0.009, Z0); root.add(base);
    const mkR = (x, color) => {
      const m = inked(new THREE.Mesh(new THREE.BoxGeometry(0.070, 0.024, 0.026), new THREE.MeshStandardMaterial({ color, roughness: 0.5 })), { width: 0.45 });
      m.position.set(x, 0.030, Z0); root.add(m); return m;
    };
    const r1Mesh = mkR(-0.225, 0x3b82c4), r2Mesh = mkR(-0.085, 0xe0912b);
    const wireMat = paint(0x8a94a3);
    const seriesGroup = new THREE.Group(), parallelGroup = new THREE.Group();
    root.add(seriesGroup, parallelGroup);
    const addWire = (g, w, h, d, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wireMat); m.position.set(x, y, z); g.add(m); };
    // 串联：左端 → R₁ → 中间连线 → R₂ → 右端
    addWire(seriesGroup, 0.055, 0.004, 0.004, -0.30, 0.030, Z0);
    addWire(seriesGroup, 0.070, 0.004, 0.004, -0.155, 0.030, Z0);
    addWire(seriesGroup, 0.055, 0.004, 0.004, -0.005, 0.030, Z0);
    // 并联：两条侧轨 + 四个竖直引线
    for (const dz of [-0.042, 0.042]) addWire(parallelGroup, 0.30, 0.004, 0.004, -0.155, 0.030, Z0 + dz);
    for (const x of [-0.225, -0.085]) {
      addWire(parallelGroup, 0.004, 0.004, 0.042, x, 0.030, Z0 - 0.021);
      addWire(parallelGroup, 0.004, 0.004, 0.042, x, 0.030, Z0 + 0.021);
    }
    const tagR1 = ctx.tag('R₁ = 2 Ω', 'pill').loc(root, -0.225, 0.078, Z0);
    const tagR2 = ctx.tag('R₂ = 3 Ω', 'pill').loc(root, -0.085, 0.078, Z0);

    let ui = null, mode = 0, r1Idx = 0, r2 = 3, done = false;
    let modeSeg, r1Seg, r2Slider, readoutApi, rows;
    const records = new Map();
    const R1 = () => R1S[r1Idx];
    const Rtot = () => (mode === 0 ? seriesResistance([R1(), r2]) : parallelResistance([R1(), r2]));
    const detail = () => (mode === 0 ? seriesDivider(R1(), r2, U) : parallelSplit(R1(), r2, U / Rtot()));

    function drawScreen() {
      screenBg(sg, mode === 0 ? '串联：R = R₁ + R₂' : '并联：1/R = 1/R₁ + 1/R₂');
      sg.font = 'bold 19px sans-serif';
      const d = detail();
      sg.fillText(`R₁=${R1()} Ω，R₂=${r2.toFixed(1)} Ω，U=${U} V`, 24, 78);
      sg.fillText(mode === 0
        ? `R总=${Rtot().toFixed(2)} Ω，I=${d.I.toFixed(3)} A，U₁=${d.U1.toFixed(2)} V，U₂=${d.U2.toFixed(2)} V`
        : `R总=${Rtot().toFixed(2)} Ω，I总=${(d.I1 + d.I2).toFixed(3)} A，I₁=${d.I1.toFixed(3)} A，I₂=${d.I2.toFixed(3)} A`, 24, 110);
      // 电路示意
      const Y = 220;
      sg.strokeStyle = '#243447'; sg.lineWidth = 3;
      sg.strokeRect(110, Y - 34, 150, 68); sg.strokeRect(440, Y - 34, 150, 68);
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 18px sans-serif';
      sg.fillText(`R₁=${R1()} Ω`, 145, Y + 6); sg.fillText(`R₂=${r2.toFixed(1)} Ω`, 475, Y + 6);
      if (mode === 0) {
        sg.beginPath(); sg.moveTo(70, Y); sg.lineTo(110, Y); sg.moveTo(260, Y); sg.lineTo(440, Y); sg.moveTo(590, Y); sg.lineTo(630, Y); sg.stroke();
        sg.fillStyle = '#2f9e6e'; sg.font = '17px sans-serif';
        sg.fillText(`I=${d.I.toFixed(3)} A`, 300, Y - 14);
      } else {
        sg.beginPath(); sg.moveTo(70, Y - 50); sg.lineTo(70, Y + 50); sg.moveTo(70, Y - 50); sg.lineTo(110, Y - 50);
        sg.moveTo(70, Y + 50); sg.lineTo(110, Y + 50); sg.moveTo(260, Y - 50); sg.lineTo(440, Y - 50);
        sg.moveTo(260, Y + 50); sg.lineTo(440, Y + 50); sg.moveTo(590, Y - 50); sg.lineTo(630, Y - 50);
        sg.moveTo(590, Y + 50); sg.lineTo(630, Y + 50); sg.moveTo(630, Y - 50); sg.lineTo(630, Y + 50); sg.stroke();
        sg.fillStyle = '#2f9e6e'; sg.font = '17px sans-serif';
        sg.fillText(`I₁=${d.I1.toFixed(3)} A`, 130, Y - 60); sg.fillText(`I₂=${d.I2.toFixed(3)} A`, 470, Y + 80);
      }
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 20px sans-serif'; sg.fillText('我的记录', 24, 380);
      [...records.values()].slice(-7).forEach((rec, i) => {
        sg.font = '17px sans-serif';
        sg.fillText(`${rec.mode === 0 ? '串联' : '并联'} R₁=${rec.r1} Ω R₂=${rec.r2.toFixed(1)} Ω → R总=${rec.rt.toFixed(2)} Ω`, 24, 412 + i * 30);
      });
      sg.fillStyle = '#1e2c3c'; sg.font = '17px sans-serif'; sg.fillText(`已记录 ${records.size} 组`, 24, 700);
      sh.flush();
    }

    function refreshLook() {
      seriesGroup.visible = mode === 0; parallelGroup.visible = mode === 1;
      tagR1.text(`R₁ = ${R1()} Ω`); tagR2.text(`R₂ = ${r2.toFixed(1)} Ω`);
      knobBody.position.x = sh.xOfVal(r2);
      tagV.text(`${mode === 0 ? '串联' : '并联'} · R总 = ${Rtot().toFixed(2)} Ω`);
    }

    function refreshReadout() {
      if (!readoutApi) return;
      const d = detail();
      readoutApi.set('rt', `${Rtot().toFixed(2)} Ω`);
      readoutApi.set('i', mode === 0 ? `${d.I.toFixed(3)} A` : `${(d.I1 + d.I2).toFixed(3)} A`);
      readoutApi.set('split', mode === 0 ? `U₁/U₂=${d.U1.toFixed(2)}/${d.U2.toFixed(2)} V` : `I₁/I₂=${d.I1.toFixed(3)}/${d.I2.toFixed(3)} A`);
      readoutApi.set('n', `${records.size} 组`);
    }

    function guideText() {
      return `当前${mode === 0 ? '串联' : '并联'}：R₁=${R1()} Ω、R₂=${r2.toFixed(1)} Ω，R总=${Rtot().toFixed(2)} Ω。拖 3D 滑钮改 R₂、切换接法并记录，验证串并联电阻规律。`;
    }

    function setR2(val, sync = true) {
      r2 = clamp(val, R2MIN, R2MAX);
      if (sync) r2Slider?.set(r2, false);
      refreshLook(); drawScreen(); refreshReadout();
    }

    function setMode(i, sync = true) {
      mode = i;
      if (sync) modeSeg?.set(i, false);
      refreshLook(); drawScreen(); refreshReadout();
    }

    function setR1(i, sync = true) {
      r1Idx = i;
      if (sync) r1Seg?.set(i, false);
      refreshLook(); drawScreen(); refreshReadout();
    }

    function record() {
      const key = `${mode}:${r1Idx}:${r2.toFixed(1)}`;
      const d = detail();
      records.set(key, { mode, r1: R1(), r2, rt: Rtot() });
      rows.add([mode === 0 ? '串联' : '并联', `${R1()} Ω`, `${r2.toFixed(1)} Ω`, `${Rtot().toFixed(2)} Ω`]);
      ui?.status(`已记录：${mode === 0 ? '串联' : '并联'} R总=${Rtot().toFixed(2)} Ω${mode === 0 ? `，U₁=${d.U1.toFixed(2)} V、U₂=${d.U2.toFixed(2)} V` : `，I₁=${d.I1.toFixed(3)} A、I₂=${d.I2.toFixed(3)} A`}。`);
      drawScreen(); refreshReadout();
      const s = [...records.values()].filter((r) => r.mode === 0);
      const p = [...records.values()].filter((r) => r.mode === 1);
      if (!done && s.length >= 2 && p.length >= 2) {
        done = true; ui?.unlock();
        ui?.observePrediction('串联 R=R₁+R₂，电流处处相等、电压按电阻分配；并联 1/R=1/R₁+1/R₂，各支路电压相等、电流按电阻反比分配，总电阻小于任一支路。');
      }
    }

    function reset() {
      records.clear(); done = false; rows?.clear(); mode = 0; r1Idx = 0; r2 = 3;
      modeSeg?.set(0, false); r1Seg?.set(0, false); r2Slider?.set(3, false);
      refreshLook(); drawScreen(); refreshReadout(); ui?.status(guideText()); ui?.relock();
    }

    const pointer = draggable(root, [
      {
        obj: knobBody, plane: 'xy', offset: Z_HANDLE,
        hint: () => `左右拖：改 R₂（当前 ${r2.toFixed(1)} Ω）`,
        onDrag(p) { setR2(sh.valOfX(p.x)); },
        onEnd() { ui?.status(guideText()); },
      },
    ], {
      tip: ctx.tag('', 'pill'),
      taps: [{ obj: recBtn, hint: '点一下：记录当前接法', onTap: () => record() }],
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
        modeSeg = seg('连接方式', ['串联', '并联'], (val, i) => { setMode(i); panel.status(guideText()); }, { value: 0 });
        r1Seg = seg('电阻 R₁', R1S.map((x) => `${x} Ω`), (val, i) => { setR1(i); panel.status(guideText()); }, { value: 0 });
        r2Slider = slider('电阻 R₂（也可拖 3D 滑钮）', { min: R2MIN, max: R2MAX, step: 0.5, value: r2, fmt: (x) => `${x.toFixed(1)} Ω`, onInput(val) { setR2(val, false); panel.status(guideText()); } });
        panel.controls.append(modeSeg.el, r1Seg.el, r2Slider.el);
        panel.controls.append(buttons([
          { text: '记录当前接法', onClick: record },
          { text: '一键对比串/并联', onClick() {
            setMode(0); setR1(0); setR2(3); record(); setR2(6); record(); setMode(1); record(); setR1(1); record();
          } },
          { text: '全部重做', ghost: true, onClick: reset },
        ]).el);
        panel.controls.append(note('串联：I 处处相等，U=U₁+U₂，R=R₁+R₂，电压按电阻正比分配；并联：U 相等，I=I₁+I₂，1/R=1/R₁+1/R₂，电流按电阻反比分配。并联总电阻比任一支路都小。'));
        readoutApi = readout([
          { key: 'rt', label: '总电阻 R总' },
          { key: 'i', label: '总电流 I' },
          { key: 'split', label: '分压 / 分流' },
          { key: 'n', label: '记录组数' },
        ]);
        rows = table(['接法', 'R₁', 'R₂', 'R总']);
        panel.data.append(readoutApi.el, rows.el);
        const srcEl = panel.el.querySelector('.answer .src'); if (srcEl) { srcEl.style.minHeight = '64px'; srcEl.style.paddingRight = '76px'; }
        modeSeg.set(0, false); r1Seg.set(0, false); r2Slider.set(3, false);
        refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText());
      },
      update(dt) { pointer.update(dt); },
      debug: {
        get state() { return { mode, r1Idx, r2, nRec: records.size, done }; },
        qa: qaFlow(pointer, [
          { name: '真鼠标拖滑钮到 R₂=8 Ω', drag: knobBody, to: new THREE.Vector3(sh.xOfVal(8), 0.025, Z_HANDLE), wait: 0.8 },
          { name: '点绿钮记录串联', tap: recBtn, wait: 0.8 },
          { name: '补测串联与并联', run() {
            setR2(3, true); record();
            setMode(1, true); record();
            setR1(1, true); record();
            if (!done) throw Error(`未解锁，记录 ${records.size}`);
          } },
          { name: '掀开课本结论', run() { ui.go(2); ui.el.querySelector('.flap-front').click(); if (!ui.el.querySelector('.flap.open')) throw Error('结论未打开'); } },
        ]),
      },
      dispose() { pointer.dispose(); sh.dispose(); },
    };
  },
};
