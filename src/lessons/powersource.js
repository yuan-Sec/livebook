// 必修第三册第 54–56 页，图 11.1-2「电源」。
// 左侧：电源 P 给 A、B 两电极补充电荷，外电路接小灯泡；切有/无电源看持续/瞬间电流；
// 右侧：大屏画 I-t 图线并核算 q=It，记录验证恒定电流大小、方向不随时间变化。
import * as THREE from 'three';
import { paint, inked } from '../live/ink.js';
import { chargeFromCurrent } from './kit/circuits.js';
import { clamp, draggable } from './kit/interact.js';
import { buttons, seg, slider, readout, table, note } from './kit/ui.js';
import { qaFlow } from './kit/chemlesson.js';
import { createLabShell, screenBg, Z_HANDLE } from './kit/labShell.js';

const IMIN = 0.2, IMAX = 2.0, T_OBS = 10;
const X0 = -0.15, Z0 = -0.02;

export default {
  id: 'powersource',
  fig: '图11.1-2',
  title: '电源',
  stampText: '模拟',
  predict: {
    q: '导线直接连接带正、负电荷的导体 A、B，导线中的电流会怎样？',
    options: ['一直持续', '瞬间就消失', '越来越大'],
    answer: 1,
  },
  conclusion: {
    page: 58,
    rect: [218, 498, 534, 560],
    quote: '我们把大小、方向都不随时间变化的电流叫作恒定电流（steady current）。',
    why: 'A、B 之间直接连导线时，自由电子只做瞬间定向移动，电势差很快消失；接入电源 P 后，电源不断把电子从 A 搬运到 B，维持两电极的电势差，外电路中才有持续电流。恒定电场由稳定分布的电荷产生，恒定电流的大小和方向都不随时间变化，定义式 I=q/t。',
    src: '课本第 54 页 · 第十一章 第1节 电源和电流',
  },

  create(ctx) {
    const sh = createLabShell(ctx, { vMin: IMIN, vMax: IMAX, vInit: 1.0 });
    const { root, knobBody, recBtn, sg, tagV } = sh;
    const base = inked(new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.006, 0.11), paint(0xd9e1e8)), { width: 0.45 });
    base.position.set(X0, 0.009, Z0); root.add(base);
    // 电源 P
    const box = inked(new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.050, 0.046), paint(0x3b4a5c)), { width: 0.45 });
    box.position.set(-0.20, 0.037, Z0); root.add(box);
    const postA = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.014, 16), paint(0xc0392b)), { width: 0.4 });
    const postB = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.014, 16), paint(0x3b82c4)), { width: 0.4 });
    postA.position.set(-0.225, 0.069, Z0); postB.position.set(-0.175, 0.069, Z0); root.add(postA, postB);
    // 灯泡
    const lampBase = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.014, 20), paint(0x8a94a3)), { width: 0.4 });
    lampBase.position.set(-0.04, 0.019, Z0); root.add(lampBase);
    const bulbMat = new THREE.MeshStandardMaterial({ color: 0xfff1c9, emissive: 0xffc94d, emissiveIntensity: 0.0, roughness: 0.3 });
    const bulb = inked(new THREE.Mesh(new THREE.SphereGeometry(0.018, 22, 18), bulbMat), { width: 0.4 });
    bulb.position.set(-0.04, 0.046, Z0); root.add(bulb);
    // 导线（上：正极→灯；下：灯→负极）
    const wireMat = paint(0x8a94a3);
    const wires = [
      [0.004, 0.010, 0.004, -0.225, 0.075, Z0],
      [0.185, 0.004, 0.004, -0.1325, 0.080, Z0],
      [0.004, 0.022, 0.004, -0.04, 0.070, Z0],
      [0.004, 0.056, 0.004, -0.175, 0.041, Z0],
      [0.135, 0.004, 0.004, -0.1075, 0.014, Z0],
    ];
    for (const [w, h, d, x, y, z] of wires) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wireMat);
      m.position.set(x, y, z); root.add(m);
    }
    // 电子
    const electrons = [];
    for (let i = 0; i < 7; i++) {
      const e = new THREE.Mesh(new THREE.SphereGeometry(0.0042, 12, 10), new THREE.MeshStandardMaterial({ color: 0xffd166, emissive: 0xffb703, emissiveIntensity: 0.7 }));
      root.add(e); electrons.push({ mesh: e, u: i / 7 });
    }

    let ui = null, on = true, I = 1.0, done = false, phase = 0;
    let iSlider, onSeg, readoutApi, rows;
    const records = new Map();
    const cur = () => (on ? I : 0);
    const qAt = (t) => (on ? chargeFromCurrent(I, t) : 0);

    function drawScreen() {
      screenBg(sg, 'I = q/t（恒定电流）');
      sg.font = 'bold 19px sans-serif';
      sg.fillText(`状态：${on ? '有电源 P，持续电流' : '无电源，仅瞬间电流'}`, 24, 78);
      sg.fillText(`I = ${cur().toFixed(2)} A，10 s 内通过横截面 q = ${qAt(T_OBS).toFixed(1)} C`, 24, 110);
      const L = 84, T = 200, W = 660, H = 210;
      const X = (t) => L + (t / 3) * W;
      const Y = (v) => T + H - (clamp(v, 0, IMAX) / IMAX) * H;
      sg.strokeStyle = '#2b3a4a'; sg.lineWidth = 2.5;
      sg.beginPath(); sg.moveTo(L, T - 4); sg.lineTo(L, T + H); sg.lineTo(L + W + 8, T + H); sg.stroke();
      sg.fillStyle = '#1e2c3c'; sg.font = '16px sans-serif';
      sg.fillText('I / A', L - 8, T - 14); sg.fillText('t / s', L + W - 10, T + H + 24);
      for (let k = 1; k <= 3; k++) sg.fillText(`${k}`, X(k) - 4, T + H + 22);
      sg.fillText(`${IMAX.toFixed(1)}`, L - 34, Y(IMAX) + 5);
      sg.strokeStyle = on ? '#2f9e6e' : '#d9534f'; sg.lineWidth = 4;
      sg.beginPath();
      for (let i = 0; i <= 120; i++) {
        const t = (3 * i) / 120;
        const v = on ? I : I * Math.exp(-t / 0.18);
        if (i === 0) sg.moveTo(X(t), Y(v)); else sg.lineTo(X(t), Y(v));
      }
      sg.stroke();
      if (on) { sg.fillStyle = '#e0912b'; sg.beginPath(); sg.arc(X(1.5), Y(I), 8, 0, Math.PI * 2); sg.fill(); }
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 20px sans-serif'; sg.fillText('我的记录', 24, 470);
      [...records.values()].slice(-5).forEach((rec, i) => {
        sg.font = '17px sans-serif';
        sg.fillText(`${rec.on ? '有电源' : '无电源'}  I=${rec.I.toFixed(2)} A  t=10 s → q=${rec.q.toFixed(1)} C  q/t=${(rec.q / 10).toFixed(2)} A`, 24, 500 + i * 30);
      });
      sg.fillStyle = '#1e2c3c'; sg.font = '17px sans-serif'; sg.fillText(`已记录 ${records.size} 组`, 24, 700);
      sh.flush();
    }

    function refreshLook() {
      bulbMat.emissiveIntensity = on ? 0.35 + 0.55 * (I / IMAX) : 0;
      knobBody.position.x = sh.xOfVal(I);
      tagV.text(on ? `I = ${I.toFixed(2)} A · 持续` : '无电源 · 瞬间电流');
    }

    function refreshReadout() {
      if (!readoutApi) return;
      readoutApi.set('I', `${cur().toFixed(2)} A`);
      readoutApi.set('q', `${qAt(T_OBS).toFixed(1)} C`);
      readoutApi.set('state', on ? '持续（恒定电流）' : '瞬间后消失');
      readoutApi.set('n', `${records.size} 组`);
    }

    function guideText() {
      return `当前${on ? '接有电源 P' : '无电源'}、电流 ${I.toFixed(2)} A。拖 3D 滑钮调电流、切换有无电源并记录，验证 I=q/t 与恒定电流。`;
    }

    function setI(val, sync = true) {
      I = clamp(val, IMIN, IMAX);
      if (sync) iSlider?.set(I, false);
      refreshLook(); drawScreen(); refreshReadout();
    }

    function setOn(val, sync = true) {
      on = !!val;
      if (sync) onSeg?.set(on ? 1 : 0, false);
      refreshLook(); drawScreen(); refreshReadout();
    }

    function record() {
      records.set(`${on}:${I.toFixed(2)}`, { on, I: on ? I : I, q: qAt(T_OBS) });
      rows.add([on ? '有电源' : '无电源', `${I.toFixed(2)} A`, `${T_OBS} s`, `${qAt(T_OBS).toFixed(1)} C`]);
      ui?.status(`已记录：${on ? '持续电流' : '瞬间电流'}，I=${cur().toFixed(2)} A，q=It=${qAt(T_OBS).toFixed(1)} C。`);
      drawScreen(); refreshReadout();
      const ons = [...records.values()].filter((r) => r.on).map((r) => r.I);
      const offs = [...records.values()].filter((r) => !r.on);
      if (!done && ons.length >= 2 && offs.length >= 1) {
        done = true; ui?.unlock();
        ui?.observePrediction('恒定电流：大小、方向都不随时间变化，I=q/t；无电源时电流瞬间消失，电源维持电极间电势差才有持续电流。');
      }
    }

    function reset() {
      records.clear(); done = false; rows?.clear(); on = true; I = 1.0;
      onSeg?.set(1, false); iSlider?.set(1.0, false);
      refreshLook(); drawScreen(); refreshReadout(); ui?.status(guideText()); ui?.relock();
    }

    const pointer = draggable(root, [
      {
        obj: knobBody, plane: 'xy', offset: Z_HANDLE,
        hint: () => `左右拖：改电流 I（当前 ${I.toFixed(2)} A）`,
        onDrag(p) { setI(sh.valOfX(p.x)); },
        onEnd() { ui?.status(guideText()); },
      },
    ], {
      tip: ctx.tag('', 'pill'),
      taps: [{ obj: recBtn, hint: '点一下：记录当前电流', onTap: () => record() }],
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
        onSeg = seg('电路状态', ['无电源（瞬间）', '有电源（持续）'], (val, i) => { setOn(i === 1); panel.status(guideText()); }, { value: 1 });
        iSlider = slider('电流 I（也可拖 3D 滑钮）', { min: IMIN, max: IMAX, step: 0.1, value: I, fmt: (x) => `${x.toFixed(2)} A`, onInput(val) { setI(val, false); panel.status(guideText()); } });
        panel.controls.append(onSeg.el, iSlider.el);
        panel.controls.append(buttons([
          { text: '记录当前电流', onClick: record },
          { text: '一键对比有/无电源', onClick() {
            setOn(true); setI(1.5); record(); setI(0.6); record(); setOn(false); record();
          } },
          { text: '全部重做', ghost: true, onClick: reset },
        ]).el);
        panel.controls.append(note('电源 P 不断把电子从 A 搬到 B，维持两电极间的电势差；恒定电场由稳定分布的电荷产生。恒定电流大小、方向都不随时间变化，I=q/t，1 A=1 C/s。'));
        readoutApi = readout([
          { key: 'I', label: '电流 I' },
          { key: 'q', label: '10 s 内电荷量 q' },
          { key: 'state', label: '电流性质' },
          { key: 'n', label: '记录组数' },
        ]);
        rows = table(['电源', '电流 I', '时间 t', '电荷量 q']);
        panel.data.append(readoutApi.el, rows.el);
        const srcEl = panel.el.querySelector('.answer .src'); if (srcEl) { srcEl.style.minHeight = '64px'; srcEl.style.paddingRight = '76px'; }
        onSeg.set(1, false); iSlider.set(1.0, false);
        refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText());
      },
      update(dt) {
        pointer.update(dt);
        // 电子沿外电路回路移动：有电源时持续流动，无电源时停下
        const speed = on ? (0.22 + 0.30 * I) : 0;
        for (const e of electrons) {
          if (on) e.u = (e.u + dt * speed) % 1;
          const u = e.u;
          let x, y;
          if (u < 0.5) { const s = u / 0.5; x = -0.225 + s * 0.185; y = 0.080; }
          else { const s = (u - 0.5) / 0.5; x = -0.04 - s * 0.135; y = 0.014; }
          e.mesh.position.set(x, y, Z0 + 0.006);
          e.mesh.visible = on;
        }
      },
      debug: {
        get state() { return { on, I, nRec: records.size, done }; },
        qa: qaFlow(pointer, [
          { name: '真鼠标拖滑钮到 I=1.5 A', drag: knobBody, to: new THREE.Vector3(sh.xOfVal(1.5), 0.025, Z_HANDLE), wait: 0.8 },
          { name: '点绿钮记录持续电流', tap: recBtn, wait: 0.8 },
          { name: '切无电源记录瞬间电流并补测', run() {
            setI(0.6, true); record();
            onSeg.set(0, true); record();
            if (!done) throw Error(`未解锁，记录 ${records.size}`);
          } },
          { name: '掀开课本结论', run() { ui.go(2); ui.el.querySelector('.flap-front').click(); if (!ui.el.querySelector('.flap.open')) throw Error('结论未打开'); } },
        ]),
      },
      dispose() { pointer.dispose(); sh.dispose(); },
    };
  },
};
