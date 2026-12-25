// 选择性必修第一册第 43–45 页，图 2.3-1「简谐运动的回复力」。
// 左侧：弹簧振子偏离平衡位置 x，回复力 F=−kx 指向平衡位置；拖滑钮改位移、切换振幅；
// 右侧：大屏画 F-x 直线与 Ek/Ep 能量条，记录验证 F=−kx 与机械能守恒。
import * as THREE from 'three';
import { paint, inked } from '../live/ink.js';
import { shmEnergy } from './kit/vibrations.js';
import { clamp, draggable } from './kit/interact.js';
import { buttons, seg, slider, readout, table, note } from './kit/ui.js';
import { qaFlow } from './kit/chemlesson.js';
import { createLabShell, screenBg, Z_HANDLE } from './kit/labShell.js';

const XMIN = -8, XMAX = 8, AS = [4, 6, 8], K = 20, M = 0.5;
const X0 = -0.15, Z0 = -0.02, EQUI = -0.16;

export default {
  id: 'shmenergy',
  fig: '图2.3-1',
  title: '简谐运动的回复力',
  stampText: '模拟',
  predict: {
    q: '简谐运动的回复力与位移是什么关系？',
    options: ['F 与 x 同向且成正比', 'F 与 x 反向且成正比', 'F 与 x 无关'],
    answer: 1,
  },
  conclusion: {
    page: 48,
    rect: [220, 184, 530, 244],
    quote: '如果物体在运动方向上所受的力与它偏离平衡位置位移的大小成正比，并且总是指向平衡位置，物体的运动就是简谐运动。',
    why: '回复力 F=−kx，负号表示方向与位移相反、总指向平衡位置。弹簧振子动能与势能相互转化：Ep=½kx²，Ek=½mv²，E=½kA² 恒定（机械能守恒）。平衡位置 x=0 时 Ek 最大、Ep=0；最大位移 x=±A 时 Ek=0、Ep 最大。',
    src: '课本第 44 页 · 第二章 第3节 简谐运动的回复力和能量',
  },

  create(ctx) {
    const sh = createLabShell(ctx, { vMin: XMIN, vMax: XMAX, vInit: 3 });
    const { root, knobBody, recBtn, sg, tagV } = sh;
    const base = inked(new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.006, 0.10), paint(0xd9e1e8)), { width: 0.45 });
    base.position.set(X0, 0.009, Z0); root.add(base);
    const track = inked(new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.008, 0.024), paint(0x64748b)), { width: 0.45 });
    track.position.set(-0.15, 0.016, Z0); root.add(track);
    const wall = inked(new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.070, 0.040), paint(0x55606e)), { width: 0.45 });
    wall.position.set(-0.30, 0.042, Z0); root.add(wall);
    const spring = new THREE.Group(); root.add(spring);
    for (let i = 0; i < 12; i++) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.010, 0.0016, 6, 14), paint(0x8a94a3));
      ring.rotation.y = Math.PI / 2; ring.position.set(i * 0.008, 0.034, Z0); spring.add(ring);
    }
    const ball = inked(new THREE.Mesh(new THREE.SphereGeometry(0.018, 22, 18), new THREE.MeshStandardMaterial({ color: 0xe0912b, roughness: 0.4 })), { width: 0.45 });
    ball.position.set(EQUI, 0.036, Z0); root.add(ball);
    // 平衡位置标尺
    const eqMark = new THREE.Mesh(new THREE.BoxGeometry(0.003, 0.003, 0.036), paint(0x2f9e6e));
    eqMark.position.set(EQUI, 0.021, Z0); root.add(eqMark);
    // 回复力箭头
    const arrow = new THREE.Group(); root.add(arrow);
    const shaft = new THREE.Mesh(new THREE.BoxGeometry(1, 0.006, 0.006), paint(0xc0392b));
    shaft.position.x = 0.5; arrow.add(shaft);
    const head = new THREE.Mesh(new THREE.ConeGeometry(0.010, 0.022, 14), paint(0xc0392b));
    head.rotation.z = Math.PI / 2; head.position.x = 1.0; arrow.add(head);

    let ui = null, aIdx = 2, x = 3, done = false;
    let aSeg, xSlider, readoutApi, rows;
    const records = new Map();
    const A = () => AS[aIdx];
    const F = () => -K * (x * 0.01);
    const en = () => shmEnergy(M, K, A() * 0.01, x * 0.01);

    function drawScreen() {
      screenBg(sg, 'F = −kx（回复力指向平衡位置）');
      const e = en();
      sg.font = 'bold 19px sans-serif';
      sg.fillText(`k=${K} N/m，A=${A()} cm，x=${x.toFixed(1)} cm`, 24, 78);
      sg.fillText(`F=−kx=${F().toFixed(2)} N，Ek=${(e.Ek * 1000).toFixed(1)} mJ，Ep=${(e.Ep * 1000).toFixed(1)} mJ`, 24, 110);
      sg.fillText(`总机械能 E=${(e.E * 1000).toFixed(1)} mJ（守恒）`, 24, 142);
      // F-x 图
      const L = 80, T0 = 190, W = 300, H = 190;
      const midY = T0 + H / 2, midX = L + W / 2;
      sg.strokeStyle = '#2b3a4a'; sg.lineWidth = 2.5;
      sg.beginPath(); sg.moveTo(L, midY); sg.lineTo(L + W, midY); sg.moveTo(midX, T0); sg.lineTo(midX, T0 + H); sg.stroke();
      sg.fillStyle = '#1e2c3c'; sg.font = '15px sans-serif';
      sg.fillText('F', L - 6, T0 + 6); sg.fillText('x', L + W - 4, midY + 20);
      const X = (xx) => midX + (xx / 8) * (W / 2 - 12);
      const Y = (ff) => midY - (ff / (K * 0.08)) * (H / 2 - 12);
      sg.strokeStyle = '#3b82c4'; sg.lineWidth = 4;
      sg.beginPath(); sg.moveTo(X(-8), Y(K * 0.08)); sg.lineTo(X(8), Y(-K * 0.08)); sg.stroke();
      sg.fillStyle = '#e0912b'; sg.beginPath(); sg.arc(X(x), Y(F()), 8, 0, Math.PI * 2); sg.fill();
      // 能量条
      const bx = 430, bw = 260;
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 17px sans-serif'; sg.fillText('能量（mJ）', bx, 180);
      sg.fillStyle = '#e8edf3'; sg.fillRect(bx, 200, bw, 28);
      sg.fillStyle = '#2f9e6e'; sg.fillRect(bx, 200, (e.Ek / e.E) * bw, 28);
      sg.fillStyle = '#e0912b'; sg.fillRect(bx, 236, (e.Ep / e.E) * bw, 28);
      sg.fillStyle = '#1e2c3c'; sg.font = '15px sans-serif';
      sg.fillText(`Ek ${(e.Ek * 1000).toFixed(1)}`, bx + 6, 220);
      sg.fillText(`Ep ${(e.Ep * 1000).toFixed(1)}`, bx + 6, 256);
      sg.fillStyle = '#243447'; sg.font = '17px sans-serif';
      sg.fillText('x=0：Ek 最大、Ep=0；x=±A：Ek=0、Ep 最大；Ek+Ep 不变', 24, 400);
      sg.font = 'bold 20px sans-serif'; sg.fillText('我的记录', 24, 450);
      [...records.values()].slice(-5).forEach((rec, i) => {
        sg.font = '17px sans-serif';
        sg.fillText(`A=${rec.A} cm x=${rec.x.toFixed(1)} cm → F=${rec.F.toFixed(2)} N，Ek+Ep=${(rec.E * 1000).toFixed(1)} mJ`, 24, 482 + i * 30);
      });
      sg.fillStyle = '#1e2c3c'; sg.font = '17px sans-serif'; sg.fillText(`已记录 ${records.size} 组`, 24, 706);
      sh.flush();
    }

    function refreshLook() {
      const xm = x * 0.01;
      ball.position.x = EQUI + xm;
      spring.position.x = -0.292;
      spring.scale.x = (0.10 + xm) / (11 * 0.008);
      // 回复力箭头：x>0 时向左，x<0 时向右
      const f = F();
      const len = Math.min(0.09, 0.012 + Math.abs(f) * 0.0045);
      if (Math.abs(f) < 1e-6) { arrow.visible = false; }
      else {
        arrow.visible = true;
        arrow.scale.set(len, 1, 1);
        arrow.position.set(EQUI + xm - Math.sign(f) * (len + 0.024), 0.036, Z0);
        arrow.rotation.y = f > 0 ? 0 : Math.PI;
      }
      knobBody.position.x = sh.xOfVal(x);
      tagV.text(`x=${x.toFixed(1)} cm · F=${F().toFixed(2)} N · E=${(en().E * 1000).toFixed(1)} mJ`);
    }

    function refreshReadout() {
      if (!readoutApi) return;
      const e = en();
      readoutApi.set('F', `${F().toFixed(2)} N`);
      readoutApi.set('Ek', `${(e.Ek * 1000).toFixed(1)} mJ`);
      readoutApi.set('Ep', `${(e.Ep * 1000).toFixed(1)} mJ`);
      readoutApi.set('E', `${(e.E * 1000).toFixed(1)} mJ`);
      readoutApi.set('n', `${records.size} 组`);
    }

    function guideText() {
      return `当前 A=${A()} cm、x=${x.toFixed(1)} cm：回复力 F=${F().toFixed(2)} N（指向平衡位置），Ek+Ep=${(en().E * 1000).toFixed(1)} mJ。拖滑钮改位移、切振幅并记录。`;
    }

    function setX(val, sync = true) {
      x = clamp(val, -A(), A());
      if (sync) xSlider?.set(x, false);
      refreshLook(); drawScreen(); refreshReadout();
    }

    function setA(i, sync = true) {
      aIdx = i;
      if (Math.abs(x) > A()) x = Math.sign(x || 1) * A();
      if (sync) { aSeg?.set(i, false); xSlider?.set(x, false); }
      refreshLook(); drawScreen(); refreshReadout();
    }

    function record() {
      const e = en();
      records.set(`${aIdx}:${x.toFixed(1)}`, { A: A(), x, F: F(), E: e.E });
      rows.add([`${A()} cm`, `${x.toFixed(1)} cm`, `${F().toFixed(2)} N`, `${(e.Ek * 1000).toFixed(1)} mJ`, `${(e.Ep * 1000).toFixed(1)} mJ`]);
      ui?.status(`已记录：x=${x.toFixed(1)} cm，F=${F().toFixed(2)} N，Ek=${(e.Ek * 1000).toFixed(1)} mJ，Ep=${(e.Ep * 1000).toFixed(1)} mJ，E=${(e.E * 1000).toFixed(1)} mJ。`);
      drawScreen(); refreshReadout();
      const xs = new Set([...records.values()].map((r) => r.x.toFixed(1)));
      const As = new Set([...records.values()].map((r) => r.A));
      if (!done && records.size >= 3 && xs.size >= 3 && As.size >= 2) {
        done = true; ui?.unlock();
        ui?.observePrediction('回复力 F=−kx，与位移反向、指向平衡位置；振动中 Ek 与 Ep 相互转化，总机械能 E=½kA² 守恒。');
      }
    }

    function reset() {
      records.clear(); done = false; rows?.clear(); aIdx = 2; x = 3;
      aSeg?.set(2, false); xSlider?.set(3, false);
      refreshLook(); drawScreen(); refreshReadout(); ui?.status(guideText()); ui?.relock();
    }

    const pointer = draggable(root, [
      {
        obj: knobBody, plane: 'xy', offset: Z_HANDLE,
        hint: () => `左右拖：改位移 x（当前 ${x.toFixed(1)} cm）`,
        onDrag(p) { setX(sh.valOfX(p.x)); },
        onEnd() { ui?.status(guideText()); },
      },
    ], {
      tip: ctx.tag('', 'pill'),
      taps: [{ obj: recBtn, hint: '点一下：记录 F 与能量', onTap: () => record() }],
    });

    refreshLook(); drawScreen();

    return {
      group: sh.group, card: false, toggles: [], reset,
      size: { w: 0.68, d: 0.32, h: 0.26 },
      view: { elev: 24, azim: 4, margin: 1.05 },
      pointer: {
        items: () => pointer.items(),
        down(ray, e) { const ok = pointer.down(ray, e); if (ok && ui?.step === 0) ui.go(1); return ok; },
        move: (ray, e) => pointer.move(ray, e),
        up: (ray, e) => pointer.up(ray, e),
      },
      mount(panel) {
        ui = panel;
        aSeg = seg('振幅 A', AS.map((v) => `${v} cm`), (val, i) => { setA(i); panel.status(guideText()); }, { value: 2 });
        xSlider = slider('位移 x（也可拖 3D 滑钮）', { min: XMIN, max: XMAX, step: 0.5, value: x, fmt: (v) => `${v.toFixed(1)} cm`, onInput(val) { setX(val, false); panel.status(guideText()); } });
        panel.controls.append(aSeg.el, xSlider.el);
        panel.controls.append(buttons([
          { text: '记录 F 与能量', onClick: record },
          { text: '一键测三组', onClick() {
            setA(2); setX(0); record(); setX(6); record(); setA(1); setX(2); record();
          } },
          { text: '全部重做', ghost: true, onClick: reset },
        ]).el);
        panel.controls.append(note('回复力 F=−kx：与位移大小成正比、方向相反、总指向平衡位置。Ep=½kx²、Ek=½mv²、E=½kA² 守恒。x=0 时 Ek 最大；x=±A 时 Ep 最大、Ek=0。'));
        readoutApi = readout([
          { key: 'F', label: '回复力 F' },
          { key: 'Ek', label: '动能 Ek' },
          { key: 'Ep', label: '弹性势能 Ep' },
          { key: 'E', label: '总机械能 E' },
          { key: 'n', label: '记录组数' },
        ]);
        rows = table(['振幅 A', '位移 x', '回复力 F', 'Ek', 'Ep']);
        panel.data.append(readoutApi.el, rows.el);
        const srcEl = panel.el.querySelector('.answer .src'); if (srcEl) { srcEl.style.minHeight = '64px'; srcEl.style.paddingRight = '76px'; }
        aSeg.set(2, false); xSlider.set(3, false);
        refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText());
      },
      update(dt) { pointer.update(dt); },
      debug: {
        get state() { return { aIdx, x, nRec: records.size, done }; },
        qa: qaFlow(pointer, [
          { name: '真鼠标拖滑钮到 x=6.0 cm', drag: knobBody, to: new THREE.Vector3(sh.xOfVal(6), 0.025, Z_HANDLE), wait: 0.8 },
          { name: '点绿钮记录', tap: recBtn, wait: 0.8 },
          { name: '补测位移与振幅', run() {
            setX(0, true); record(); setA(1, true); setX(-3, true); record();
            if (!done) throw Error(`未解锁，记录 ${records.size}`);
          } },
          { name: '掀开课本结论', run() { ui.go(2); ui.el.querySelector('.flap-front').click(); if (!ui.el.querySelector('.flap.open')) throw Error('结论未打开'); } },
        ]),
      },
      dispose() { pointer.dispose(); sh.dispose(); },
    };
  },
};
