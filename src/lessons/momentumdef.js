// 选择性必修第一册第 2–5 页，图 1.1-2「碰撞实验」。
// 左侧：滑轨上运动小车 m₁ 撞静止小车 m₂ 并粘在一起，拖滑钮改 v₁、切换 m₁；
// 右侧：大屏对比碰前碰后 mv 之和与动能之和，记录验证 p=mv 是矢量、碰撞前后 mv 之和不变。
import * as THREE from 'three';
import { paint, inked } from '../live/ink.js';
import { momentum, collisionEnergy } from './kit/momentumLaw.js';
import { clamp, draggable } from './kit/interact.js';
import { buttons, seg, slider, readout, table, note } from './kit/ui.js';
import { qaFlow } from './kit/chemlesson.js';
import { createLabShell, screenBg, Z_HANDLE } from './kit/labShell.js';

const VMIN = 0.5, VMAX = 2.5, M1S = [0.2, 0.4, 0.6], M2 = 0.5;
const X0 = -0.15, Z0 = -0.02, TRACK_X0 = -0.29, TRACK_X1 = -0.01;

export default {
  id: 'momentumdef',
  fig: '图1.1-2',
  title: '碰撞实验',
  stampText: '模拟',
  predict: {
    q: '两辆小车碰撞前后，什么量之和保持不变？',
    options: ['动能之和', '质量与速度的乘积之和', '速度之和'],
    answer: 1,
  },
  conclusion: {
    page: 8,
    rect: [216, 398, 534, 442],
    quote: '动量是矢量，动量的方向与速度的方向相同。',
    why: '质量与速度的乘积 mv 定义为动量 p=mv，单位 kg·m/s，是矢量，方向与速度方向相同。碰撞实验中两车动能之和并不相等（粘在一起时减少），但 mv 之和基本不变，因此用动量描述碰撞更合适。动量变化 Δp=p′−p 需按矢量运算（先定正方向）。',
    src: '课本第 4 页 · 第一章 第1节 动量',
  },

  create(ctx) {
    const sh = createLabShell(ctx, { vMin: VMIN, vMax: VMAX, vInit: 1.2 });
    const { root, knobBody, recBtn, sg, tagV } = sh;
    const base = inked(new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.006, 0.11), paint(0xd9e1e8)), { width: 0.45 });
    base.position.set(X0, 0.009, Z0); root.add(base);
    const track = inked(new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.010, 0.030), paint(0x64748b)), { width: 0.45 });
    track.position.set(-0.15, 0.017, Z0); root.add(track);
    const mkCart = (color) => {
      const g = new THREE.Group();
      const body = inked(new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.026, 0.040), new THREE.MeshStandardMaterial({ color, roughness: 0.45 })), { width: 0.45 });
      body.position.y = 0.017; g.add(body);
      for (const dx of [-0.018, 0.018]) for (const dz of [-0.016, 0.016]) {
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.006, 12), paint(0x2b3440));
        wheel.rotation.x = Math.PI / 2; wheel.position.set(dx, 0.006, dz); g.add(wheel);
      }
      root.add(g); return g;
    };
    const cartA = mkCart(0xe0912b), cartB = mkCart(0x3b82c4);
    const tagA = ctx.tag('m₁', 'pill').loc(cartA, 0, 0.045, 0);
    const tagB = ctx.tag('m₂', 'pill').loc(cartB, 0, 0.045, 0);

    let ui = null, m1Idx = 1, v1 = 1.2, done = false, ph = 0;
    let mSeg, vSlider, readoutApi, rows;
    const records = new Map();
    const m1 = () => M1S[m1Idx];
    const res = () => collisionEnergy(m1(), v1, M2, 0, 0);
    const pBefore = () => momentum(m1(), v1);
    const pAfter = () => momentum(m1() + M2, res().v1);

    function drawScreen() {
      screenBg(sg, 'p = mv（动量是矢量）');
      const r = res();
      sg.font = 'bold 19px sans-serif';
      sg.fillText(`m₁=${m1().toFixed(1)} kg，v₁=${v1.toFixed(1)} m/s；m₂=${M2.toFixed(1)} kg 静止`, 24, 78);
      sg.fillText(`碰前：p=${pBefore().toFixed(2)} kg·m/s，Ek=${r.before.toFixed(2)} J`, 24, 110);
      sg.fillText(`碰后（粘连）：v′=${r.v1.toFixed(2)} m/s，p′=${pAfter().toFixed(2)} kg·m/s，Ek′=${r.after.toFixed(2)} J`, 24, 142);
      // 柱状对比
      const L = 120, T0 = 380, Wd = 110, gap = 100;
      const maxV = Math.max(pBefore(), r.before, 1);
      const bars = [
        { label: '碰前 p', v: pBefore(), c: '#3b82c4' },
        { label: '碰后 p′', v: pAfter(), c: '#2f9e6e' },
        { label: '碰前 Ek', v: r.before, c: '#e0912b' },
        { label: '碰后 Ek′', v: r.after, c: '#d9534f' },
      ];
      sg.strokeStyle = '#243447'; sg.lineWidth = 2.5;
      sg.beginPath(); sg.moveTo(70, 190); sg.lineTo(70, T0); sg.lineTo(690, T0); sg.stroke();
      bars.forEach((b, i) => {
        const h = (b.v / maxV) * 170;
        const x = L + i * (Wd + gap);
        sg.fillStyle = b.c; sg.fillRect(x, T0 - h, Wd, h);
        sg.fillStyle = '#1e2c3c'; sg.font = 'bold 16px sans-serif';
        sg.fillText(b.v.toFixed(2), x + 20, T0 - h - 8);
        sg.font = '16px sans-serif'; sg.fillText(b.label, x + 12, T0 + 24);
      });
      sg.fillStyle = '#243447'; sg.font = '17px sans-serif';
      sg.fillText('p 之和基本不变，Ek 之和减少 → 用动量描述碰撞', 70, 445);
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 20px sans-serif'; sg.fillText('我的记录', 24, 500);
      [...records.values()].slice(-5).forEach((rec, i) => {
        sg.font = '17px sans-serif';
        sg.fillText(`m₁=${rec.m1.toFixed(1)} kg v₁=${rec.v1.toFixed(1)} m/s → p=${rec.p.toFixed(2)}，p′=${rec.pa.toFixed(2)} kg·m/s`, 24, 532 + i * 30);
      });
      sg.fillStyle = '#1e2c3c'; sg.font = '17px sans-serif'; sg.fillText(`已记录 ${records.size} 组`, 24, 706);
      sh.flush();
    }

    function refreshLook() {
      knobBody.position.x = sh.xOfVal(v1);
      tagA.text(`m₁=${m1().toFixed(1)} kg`);
      tagB.text(`m₂=${M2.toFixed(1)} kg`);
      tagV.text(`v₁=${v1.toFixed(1)} m/s · p=${pBefore().toFixed(2)} kg·m/s`);
    }

    function refreshReadout() {
      if (!readoutApi) return;
      const r = res();
      readoutApi.set('p', `${pBefore().toFixed(2)} kg·m/s`);
      readoutApi.set('pa', `${pAfter().toFixed(2)} kg·m/s`);
      readoutApi.set('ek', `${r.before.toFixed(2)} → ${r.after.toFixed(2)} J`);
      readoutApi.set('n', `${records.size} 组`);
    }

    function guideText() {
      return `当前 m₁=${m1().toFixed(1)} kg、v₁=${v1.toFixed(1)} m/s，碰后粘在一起 v′=${res().v1.toFixed(2)} m/s。拖滑钮改速度、切质量并记录，比较碰前碰后 p 与 Ek。`;
    }

    function setV(val, sync = true) {
      v1 = clamp(val, VMIN, VMAX);
      if (sync) vSlider?.set(v1, false);
      refreshLook(); drawScreen(); refreshReadout();
    }

    function setM(i, sync = true) {
      m1Idx = i; if (sync) mSeg?.set(i, false);
      refreshLook(); drawScreen(); refreshReadout();
    }

    function record() {
      const r = res();
      records.set(`${m1Idx}:${v1.toFixed(1)}`, { m1: m1(), v1, p: pBefore(), pa: pAfter(), ek: r.after });
      rows.add([`${m1().toFixed(1)} kg`, `${v1.toFixed(1)} m/s`, `${pBefore().toFixed(2)} kg·m/s`, `${pAfter().toFixed(2)} kg·m/s`, `${r.before.toFixed(2)}→${r.after.toFixed(2)} J`]);
      ui?.status(`已记录：p=${pBefore().toFixed(2)} kg·m/s，p′=${pAfter().toFixed(2)} kg·m/s（守恒），Ek 从 ${r.before.toFixed(2)} J 变为 ${r.after.toFixed(2)} J（减少）。`);
      drawScreen(); refreshReadout();
      const ms = new Set([...records.values()].map((x) => x.m1));
      const vs = new Set([...records.values()].map((x) => x.v1));
      if (!done && records.size >= 3 && ms.size >= 2 && vs.size >= 2) {
        done = true; ui?.unlock();
        ui?.observePrediction('动量 p=mv 是矢量，方向与速度相同；碰撞前后 mv 之和基本不变，动能之和减少，所以用动量描述碰撞。');
      }
    }

    function reset() {
      records.clear(); done = false; rows?.clear(); m1Idx = 1; v1 = 1.2;
      mSeg?.set(1, false); vSlider?.set(1.2, false);
      refreshLook(); drawScreen(); refreshReadout(); ui?.status(guideText()); ui?.relock();
    }

    const pointer = draggable(root, [
      {
        obj: knobBody, plane: 'xy', offset: Z_HANDLE,
        hint: () => `左右拖：改碰前速度 v₁（当前 ${v1.toFixed(1)} m/s）`,
        onDrag(p) { setV(sh.valOfX(p.x)); },
        onEnd() { ui?.status(guideText()); },
      },
    ], {
      tip: ctx.tag('', 'pill'),
      taps: [{ obj: recBtn, hint: '点一下：记录碰前碰后', onTap: () => record() }],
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
        mSeg = seg('运动小车质量 m₁', M1S.map((x) => `${x.toFixed(1)} kg`), (val, i) => { setM(i); panel.status(guideText()); }, { value: 1 });
        vSlider = slider('碰前速度 v₁（也可拖 3D 滑钮）', { min: VMIN, max: VMAX, step: 0.1, value: v1, fmt: (x) => `${x.toFixed(1)} m/s`, onInput(val) { setV(val, false); panel.status(guideText()); } });
        panel.controls.append(mSeg.el, vSlider.el);
        panel.controls.append(buttons([
          { text: '记录碰前碰后', onClick: record },
          { text: '一键测三组', onClick() {
            setM(1); setV(1.2); record(); setV(2.0); record(); setM(2); setV(1.2); record();
          } },
          { text: '全部重做', ghost: true, onClick: reset },
        ]).el);
        panel.controls.append(note('动量 p=mv，单位 kg·m/s，矢量，方向与速度相同。实验中两车粘连后动能之和减少，但 mv 之和不变；动量变化 Δp=p′−p 要先规定正方向再按矢量运算。'));
        readoutApi = readout([
          { key: 'p', label: '碰前总动量 p' },
          { key: 'pa', label: '碰后总动量 p′' },
          { key: 'ek', label: '动能 Ek → Ek′' },
          { key: 'n', label: '记录组数' },
        ]);
        rows = table(['m₁', 'v₁', '碰前 p', '碰后 p′', 'Ek 变化']);
        panel.data.append(readoutApi.el, rows.el);
        const srcEl = panel.el.querySelector('.answer .src'); if (srcEl) { srcEl.style.minHeight = '64px'; srcEl.style.paddingRight = '76px'; }
        mSeg.set(1, false); vSlider.set(1.2, false);
        refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText());
      },
      update(dt) {
        pointer.update(dt);
        ph = (ph + dt * (0.22 + v1 * 0.12)) % 1;
        // 0..0.55：A 以 v₁ 匀速靠近；0.55 碰撞后两者一起缓慢右移
        const xa0 = TRACK_X0 + 0.04, xb = -0.10, gap = 0.065;
        let xa, xbv;
        if (ph < 0.55) {
          const u = ph / 0.55;
          xa = xa0 + (xb - gap - xa0) * u;
          xbv = xb;
        } else {
          const u = (ph - 0.55) / 0.45;
          const xColl = xb - gap;
          const dx = (res().v1 / Math.max(0.1, v1)) * 0.045 * u;
          xa = xColl + dx; xbv = xb + dx;
        }
        cartA.position.set(xa, 0, Z0); cartB.position.set(xbv, 0, Z0);
      },
      debug: {
        get state() { return { m1Idx, v1, nRec: records.size, done }; },
        qa: qaFlow(pointer, [
          { name: '真鼠标拖滑钮到 v₁=2.0 m/s', drag: knobBody, to: new THREE.Vector3(sh.xOfVal(2.0), 0.025, Z_HANDLE), wait: 0.8 },
          { name: '点绿钮记录', tap: recBtn, wait: 0.8 },
          { name: '补测质量与速度', run() {
            setV(0.8, true); record(); mSeg.set(2, true); record();
            if (!done) throw Error(`未解锁，记录 ${records.size}`);
          } },
          { name: '掀开课本结论', run() { ui.go(2); ui.el.querySelector('.flap-front').click(); if (!ui.el.querySelector('.flap.open')) throw Error('结论未打开'); } },
        ]),
      },
      dispose() { pointer.dispose(); sh.dispose(); },
    };
  },
};
