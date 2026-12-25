// 选择性必修第一册第 21–24 页，图 1.5-3「对心碰撞」。
// 左侧：小球 m₁ 以 v₁ 正碰静止小球 m₂，切弹性/一般非弹性/完全非弹性与质量比；
// 右侧：大屏对比碰前后动量与动能，记录验证动量守恒而弹性碰撞动能不变、非弹性碰撞动能减少。
import * as THREE from 'three';
import { paint, inked } from '../live/ink.js';
import { collisionEnergy } from './kit/momentumLaw.js';
import { clamp, draggable } from './kit/interact.js';
import { buttons, seg, slider, readout, table, note } from './kit/ui.js';
import { qaFlow } from './kit/chemlesson.js';
import { createLabShell, screenBg, Z_HANDLE } from './kit/labShell.js';

const VMIN = 1, VMAX = 6, RATIOS = [[1, 1], [2, 1], [1, 2]], ES = [1, 0.5, 0];
const X0 = -0.15, Z0 = -0.02;

export default {
  id: 'collisions',
  fig: '图1.5-3',
  title: '对心碰撞',
  stampText: '模拟',
  predict: {
    q: '弹性碰撞和非弹性碰撞的区别是什么？',
    options: ['动量是否守恒', '碰撞前后动能是否不变', '速度是否反向'],
    answer: 1,
  },
  conclusion: {
    page: 26,
    rect: [64, 60, 536, 120],
    quote: '如果系统在碰撞前后动能不变，这类碰撞叫作弹性碰撞（elastic collision）。如果系统在碰撞后动能减少，这类碰撞叫作非弹性碰撞（inelastic collision）。',
    why: '两类碰撞动量都守恒（内力远大于外力）。弹性碰撞动能守恒：m₁v₁=m₁v₁′+m₂v₂′，½m₁v₁²=½m₁v₁′²+½m₂v₂′²，碰后 v₁′=(m₁−m₂)v₁/(m₁+m₂)，v₂′=2m₁v₁/(m₁+m₂)；等质量弹性正碰交换速度。非弹性碰撞动能减少，完全非弹性碰撞（粘在一起）动能损失最大，共同速度 v′=m₁v₁/(m₁+m₂)。',
    src: '课本第 22 页 · 第一章 第5节 弹性碰撞和非弹性碰撞',
  },

  create(ctx) {
    const sh = createLabShell(ctx, { vMin: VMIN, vMax: VMAX, vInit: 3 });
    const { root, knobBody, recBtn, sg, tagV } = sh;
    const base = inked(new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.006, 0.11), paint(0xd9e1e8)), { width: 0.45 });
    base.position.set(X0, 0.009, Z0); root.add(base);
    const track = inked(new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.008, 0.026), paint(0x64748b)), { width: 0.45 });
    track.position.set(-0.15, 0.020, Z0); root.add(track);
    const ballA = inked(new THREE.Mesh(new THREE.SphereGeometry(0.018, 22, 18), new THREE.MeshStandardMaterial({ color: 0xe0912b, roughness: 0.4 })), { width: 0.45 });
    const ballB = inked(new THREE.Mesh(new THREE.SphereGeometry(0.018, 22, 18), new THREE.MeshStandardMaterial({ color: 0x3b82c4, roughness: 0.4 })), { width: 0.45 });
    root.add(ballA, ballB);
    const tagA = ctx.tag('m₁', 'pill').loc(ballA, 0, 0.042, 0);
    const tagB = ctx.tag('m₂', 'pill').loc(ballB, 0, 0.042, 0);

    let ui = null, ratioIdx = 0, eIdx = 0, v1 = 3, done = false, ph = 0;
    let ratioSeg, typeSeg, vSlider, readoutApi, rows;
    const records = new Map();
    const m1 = () => RATIOS[ratioIdx][0], m2 = () => RATIOS[ratioIdx][1];
    const res = () => collisionEnergy(m1(), v1, m2(), 0, ES[eIdx]);

    function drawScreen() {
      screenBg(sg, '弹性碰撞 Ek 不变 · 非弹性碰撞 Ek 减少');
      const r = res();
      const kind = eIdx === 0 ? '弹性碰撞' : eIdx === 2 ? '完全非弹性' : '一般非弹性';
      sg.font = 'bold 19px sans-serif';
      sg.fillText(`${kind}（e=${ES[eIdx].toFixed(1)}）：m₁=${m1()}，m₂=${m2()}，v₁=${v1.toFixed(1)} m/s`, 24, 78);
      sg.fillText(`碰后：v₁′=${r.v1.toFixed(2)} m/s，v₂′=${r.v2.toFixed(2)} m/s`, 24, 110);
      sg.fillText(`动量：p=${(m1() * v1).toFixed(2)} → p′=${(m1() * r.v1 + m2() * r.v2).toFixed(2)} kg·m/s`, 24, 142);
      sg.fillText(`动能：Ek=${r.before.toFixed(2)} J → Ek′=${r.after.toFixed(2)} J，损失 ${r.loss.toFixed(2)} J`, 24, 174);
      // 动能条
      const L = 110, W = 520, y = 240;
      sg.fillStyle = '#3b82c4'; sg.fillRect(L, y, W, 34);
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 16px sans-serif';
      sg.fillText(`碰前 Ek ${r.before.toFixed(2)} J`, L + 10, y + 23);
      const wAfter = r.before > 0 ? (r.after / r.before) * W : 0;
      sg.fillStyle = '#e8edf3'; sg.fillRect(L, y + 48, W, 34);
      sg.fillStyle = '#2f9e6e'; sg.fillRect(L, y + 48, wAfter, 34);
      sg.fillStyle = '#d9534f'; sg.fillRect(L + wAfter, y + 48, W - wAfter, 34);
      sg.fillStyle = '#1e2c3c'; sg.fillText(`碰后 Ek′ ${r.after.toFixed(2)} J（红 = 损失 ${r.loss.toFixed(2)} J）`, L + 10, y + 71);
      sg.fillStyle = '#243447'; sg.font = '17px sans-serif';
      sg.fillText('两类碰撞动量都守恒；只有弹性碰撞动能守恒', 24, 360);
      sg.font = 'bold 20px sans-serif'; sg.fillText('我的记录', 24, 420);
      [...records.values()].slice(-5).forEach((rec, i) => {
        sg.font = '17px sans-serif';
        sg.fillText(`${rec.kind} m₁:m₂=${rec.m1}:${rec.m2} v₁=${rec.v1.toFixed(1)} → v₁′=${rec.v1p.toFixed(2)}，v₂′=${rec.v2p.toFixed(2)}，损失 ${rec.loss.toFixed(2)} J`, 24, 452 + i * 30);
      });
      sg.fillStyle = '#1e2c3c'; sg.font = '17px sans-serif'; sg.fillText(`已记录 ${records.size} 组`, 24, 706);
      sh.flush();
    }

    function refreshLook() {
      ballA.scale.setScalar(0.75 + 0.35 * m1() / 2);
      ballB.scale.setScalar(0.75 + 0.35 * m2() / 2);
      knobBody.position.x = sh.xOfVal(v1);
      tagA.text(`m₁=${m1()}`); tagB.text(`m₂=${m2()}`);
      tagV.text(`v₁′=${res().v1.toFixed(2)} m/s · v₂′=${res().v2.toFixed(2)} m/s`);
    }

    function refreshReadout() {
      if (!readoutApi) return;
      const r = res();
      readoutApi.set('p', `${(m1() * v1).toFixed(2)} → ${(m1() * r.v1 + m2() * r.v2).toFixed(2)} kg·m/s`);
      readoutApi.set('ek', `${r.before.toFixed(2)} → ${r.after.toFixed(2)} J`);
      readoutApi.set('loss', `${r.loss.toFixed(2)} J`);
      readoutApi.set('v', `${r.v1.toFixed(2)} / ${r.v2.toFixed(2)} m/s`);
      readoutApi.set('n', `${records.size} 组`);
    }

    function guideText() {
      return `当前${eIdx === 0 ? '弹性碰撞' : eIdx === 2 ? '完全非弹性碰撞' : '一般非弹性碰撞'}，m₁:m₂=${m1()}:${m2()}，v₁=${v1.toFixed(1)} m/s。拖滑钮改速度、切类型与质量比并记录，验证动量守恒与动能变化。`;
    }

    function setV(val, sync = true) {
      v1 = clamp(val, VMIN, VMAX);
      if (sync) vSlider?.set(v1, false);
      refreshLook(); drawScreen(); refreshReadout();
    }

    function setType(i, sync = true) {
      eIdx = i; if (sync) typeSeg?.set(i, false);
      refreshLook(); drawScreen(); refreshReadout();
    }

    function setRatio(i, sync = true) {
      ratioIdx = i; if (sync) ratioSeg?.set(i, false);
      refreshLook(); drawScreen(); refreshReadout();
    }

    function record() {
      const r = res();
      const kind = eIdx === 0 ? '弹性' : eIdx === 2 ? '完全非弹性' : '一般非弹性';
      records.set(`${eIdx}:${ratioIdx}:${v1.toFixed(1)}`, { kind, m1: m1(), m2: m2(), v1, v1p: r.v1, v2p: r.v2, loss: r.loss });
      rows.add([kind, `${m1()}:${m2()}`, `${v1.toFixed(1)} m/s`, `${r.v1.toFixed(2)} m/s`, `${r.v2.toFixed(2)} m/s`, `${r.loss.toFixed(2)} J`]);
      ui?.status(`已记录：${kind}碰撞，v₁′=${r.v1.toFixed(2)} m/s、v₂′=${r.v2.toFixed(2)} m/s，动能损失 ${r.loss.toFixed(2)} J。`);
      drawScreen(); refreshReadout();
      const kinds = new Set([...records.values()].map((x) => x.kind));
      const ratios = new Set([...records.values()].map((x) => `${x.m1}:${x.m2}`));
      if (!done && records.size >= 3 && kinds.size >= 2 && ratios.size >= 2) {
        done = true; ui?.unlock();
        ui?.observePrediction('弹性碰撞：动量守恒、动能守恒，等质量正碰交换速度；非弹性碰撞：动量守恒、动能减少；完全非弹性碰撞粘在一起，动能损失最大。');
      }
    }

    function reset() {
      records.clear(); done = false; rows?.clear(); ratioIdx = 0; eIdx = 0; v1 = 3;
      ratioSeg?.set(0, false); typeSeg?.set(0, false); vSlider?.set(3, false);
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
      taps: [{ obj: recBtn, hint: '点一下：记录这次碰撞', onTap: () => record() }],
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
        typeSeg = seg('碰撞类型', ['弹性（e=1）', '一般非弹性（e=0.5）', '完全非弹性（e=0）'], (val, i) => { setType(i); panel.status(guideText()); }, { value: 0 });
        ratioSeg = seg('质量比 m₁:m₂', RATIOS.map(([a, b]) => `${a}:${b}`), (val, i) => { setRatio(i); panel.status(guideText()); }, { value: 0 });
        vSlider = slider('碰前速度 v₁（也可拖 3D 滑钮）', { min: VMIN, max: VMAX, step: 0.5, value: v1, fmt: (x) => `${x.toFixed(1)} m/s`, onInput(val) { setV(val, false); panel.status(guideText()); } });
        panel.controls.append(typeSeg.el, ratioSeg.el, vSlider.el);
        panel.controls.append(buttons([
          { text: '记录这次碰撞', onClick: record },
          { text: '一键对比三种碰撞', onClick() {
            setType(0); setRatio(0); setV(3); record(); setType(1); record(); setType(2); record(); setRatio(1); record();
          } },
          { text: '全部重做', ghost: true, onClick: reset },
        ]).el);
        panel.controls.append(note('弹性碰撞：动量守恒、动能守恒；等质量弹性正碰交换速度。非弹性碰撞：动量守恒、动能减少。完全非弹性碰撞：碰后粘在一起，共同速度 v′=m₁v₁/(m₁+m₂)，动能损失最大。'));
        readoutApi = readout([
          { key: 'p', label: '总动量 p → p′' },
          { key: 'ek', label: '动能 Ek → Ek′' },
          { key: 'loss', label: '动能损失' },
          { key: 'v', label: '碰后 v₁′ / v₂′' },
          { key: 'n', label: '记录组数' },
        ]);
        rows = table(['类型', 'm₁:m₂', 'v₁', 'v₁′', 'v₂′', '损失']);
        panel.data.append(readoutApi.el, rows.el);
        const srcEl = panel.el.querySelector('.answer .src'); if (srcEl) { srcEl.style.minHeight = '64px'; srcEl.style.paddingRight = '76px'; }
        typeSeg.set(0, false); ratioSeg.set(0, false); vSlider.set(3, false);
        refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText());
      },
      update(dt) {
        pointer.update(dt);
        ph = (ph + dt * 0.32) % 1;
        const r = res();
        // 0..0.5 碰前 A 匀速靠近 B；0.5 后按碰后速度运动（完全非弹性时粘在一起）
        const xA0 = -0.27, xB = -0.10, gap = 0.044;
        let xA, xBv;
        if (ph < 0.5) {
          const u = ph / 0.5;
          xA = xA0 + (xB - gap - xA0) * u; xBv = xB;
        } else {
          const u = (ph - 0.5) / 0.5;
          const k = 0.045 / Math.max(0.5, Math.abs(r.v2) + 0.5);
          xA = (xB - gap) + r.v1 * k * u;
          xBv = xB + r.v2 * k * u;
        }
        ballA.position.set(xA, 0.038, Z0);
        ballB.position.set(xBv, 0.038, Z0);
      },
      debug: {
        get state() { return { eIdx, ratioIdx, v1, nRec: records.size, done }; },
        qa: qaFlow(pointer, [
          { name: '真鼠标拖滑钮到 v₁=5.0 m/s', drag: knobBody, to: new THREE.Vector3(sh.xOfVal(5), 0.025, Z_HANDLE), wait: 0.8 },
          { name: '点绿钮记录弹性碰撞', tap: recBtn, wait: 0.8 },
          { name: '补测非弹性与质量比', run() {
            typeSeg.set(2, true); record(); ratioSeg.set(1, true); record();
            if (!done) throw Error(`未解锁，记录 ${records.size}`);
          } },
          { name: '掀开课本结论', run() { ui.go(2); ui.el.querySelector('.flap-front').click(); if (!ui.el.querySelector('.flap.open')) throw Error('结论未打开'); } },
        ]),
      },
      dispose() { pointer.dispose(); sh.dispose(); },
    };
  },
};
