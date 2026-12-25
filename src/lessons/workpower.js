// 必修第二册第 74–78 页，图 8.1-1「物体在力F的作用下发生位移l」。
// 左侧：雪橇在水平面受斜向拉力 F，拖位移滑钮、调力大小与夹角，看 F₁/F₂ 分解与做功正负；
// 右侧：大屏画 W=Flcosα 随夹角变化曲线与功率 P=W/t=Fv，记录正功/零功/负功。
// 学生记录不同夹角，验证 W=Flcosα 与 P=Fvcosα。

import * as THREE from 'three';
import { paint, inked } from '../live/ink.js';
import { work, powerFromWork, powerFromForce } from './kit/workEnergy.js';
import { clamp, draggable } from './kit/interact.js';
import { buttons, seg, slider, readout, table, note } from './kit/ui.js';
import { qaFlow } from './kit/chemlesson.js';

const RAIL_X0 = -0.27, RAIL_X1 = -0.03, Z_HANDLE = 0.112;
const SCR_X = 0.145, SCR_Y = 0.122, SCR_Z = -0.04;
const Z0 = -0.02, LMIN = 1, LMAX = 10;
const xOfL = (l) => RAIL_X0 + (clamp(l, LMIN, LMAX) - LMIN) / (LMAX - LMIN) * (RAIL_X1 - RAIL_X0);
const lOfX = (x) => LMIN + clamp((x - RAIL_X0) / (RAIL_X1 - RAIL_X0), 0, 1) * (LMAX - LMIN);

export default {
  id: 'workpower',
  fig: '图8.1-1',
  title: '物体在力F的作用下发生位移l',
  stampText: '模拟',
  predict: {
    q: '拉力与位移方向垂直时，这个拉力对物体做的功是多少？',
    options: ['Fl', '0', '−Fl'],
    answer: 1,
  },
  conclusion: {
    page: 79,
    rect: [67, 72, 380, 115],
    quote: '这就是说，力对物体所做的功，等于力的大小、位移的大小、力与位移夹角的余弦这三者的乘积。',
    why: '把斜向力 F 分解为沿位移方向 F₁=Fcosα 与垂直位移方向 F₂=Fsinα，F₂ 不做功，故 W=Flcosα。α<90° 做正功，α=90° 不做功，α>90° 做负功；总功等于各力做功的代数和，也等于合力做功。功率 P=W/t=Fvcosα，发动机功率一定时牵引力与速度成反比（汽车上坡换低速挡）。',
    src: '课本第 75 页 · 第八章 第1节 功与功率',
  },

  create(ctx) {
    const group = new THREE.Group();
    const root = new THREE.Group();
    group.add(root);
    const plate = inked(new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.006, 0.31), paint(0x2f3e4f)), { width: 0.6 });
    plate.position.set(0, 0.003, 0); root.add(plate);

    const ground = inked(new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.006, 0.060), paint(0xd9e1e8)), { width: 0.4 });
    ground.position.set(-0.15, 0.009, Z0); root.add(ground);
    const sled = inked(new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.020, 0.030), paint(0x8a6a4b)), { width: 0.4 });
    sled.position.set(-0.255, 0.022, Z0); root.add(sled);
    const fArrow = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.004, 0.004), paint(0xc0392b));
    const f1Arrow = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.004, 0.004), paint(0x2f9e6e));
    const f2Arrow = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.04, 0.004), paint(0x3b82c4));
    root.add(fArrow, f1Arrow, f2Arrow);
    const dispBar = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.003, 0.004), paint(0xe0912b));
    root.add(dispBar);

    const railBase = inked(new THREE.Mesh(new THREE.BoxGeometry(RAIL_X1 - RAIL_X0 + 0.03, 0.008, 0.036), paint(0xd9e1e8)), { width: 0.4 });
    railBase.position.set((RAIL_X0 + RAIL_X1) / 2, 0.010, Z_HANDLE); root.add(railBase);
    const railBar = new THREE.Mesh(new THREE.BoxGeometry(RAIL_X1 - RAIL_X0 + 0.01, 0.003, 0.008), paint(0x64748b));
    railBar.position.set((RAIL_X0 + RAIL_X1) / 2, 0.0155, Z_HANDLE); root.add(railBar);
    const knobBody = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.022, 24), new THREE.MeshStandardMaterial({ color: 0xff8c38, roughness: 0.35 })), { width: 0.5 });
    knobBody.position.set(xOfL(5), 0.025, Z_HANDLE); root.add(knobBody);
    const recBase = inked(new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.012, 0.034), paint(0x44546a)), { width: 0.4 });
    recBase.position.set(0.09, 0.012, 0.114); root.add(recBase);
    const recBtn = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.008, 24), new THREE.MeshStandardMaterial({ color: 0x2f9e6e, emissive: 0x145c3c, emissiveIntensity: 0.3 })), { width: 0.4 });
    recBtn.position.set(0.078, 0.0235, 0.114); root.add(recBtn);

    const frame = inked(new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.226, 0.008), paint(0x26323f)), { width: 0.5 });
    frame.position.set(SCR_X, SCR_Y, SCR_Z); root.add(frame);
    for (const dx of [-0.078, 0.078]) {
      const legTop = SCR_Y - 0.113, legH = Math.max(0.006, legTop - 0.006);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.005, legH, 12), paint(0x556475));
      leg.position.set(SCR_X + dx, 0.006 + legH / 2, SCR_Z); root.add(leg);
    }
    const scCanvas = document.createElement('canvas');
    scCanvas.width = 800; scCanvas.height = 720;
    const sg = scCanvas.getContext('2d');
    const scTex = new THREE.CanvasTexture(scCanvas);
    scTex.colorSpace = THREE.SRGBColorSpace;
    const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.238, 0.214), new THREE.MeshBasicMaterial({ map: scTex }));
    screenMesh.position.set(SCR_X, SCR_Y, SCR_Z + 0.0045); root.add(screenMesh);
    const tagV = ctx.tag('', 'pill').loc(root, -0.15, 0.19, Z0);

    let ui = null, F = 100, alpha = 37, l = 5, tSec = 5, done = false;
    let fSlider, aSeg, aSlider, lSlider, tSlider, readoutApi, rows;
    const records = new Map();
    const W = () => work(F, l, alpha);
    const P = () => powerFromWork(W(), tSec);

    function drawScreen() {
      sg.clearRect(0, 0, 800, 720);
      sg.fillStyle = '#fcfaf3'; sg.fillRect(0, 0, 800, 720);
      sg.strokeStyle = '#243447'; sg.lineWidth = 4; sg.strokeRect(6, 6, 788, 708);
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 25px sans-serif'; sg.textAlign = 'left';
      sg.fillText('W = F·l·cosα（功是标量，单位 J）', 22, 40);
      sg.font = 'bold 19px sans-serif';
      sg.fillText(`F=${F} N，l=${l.toFixed(1)} m，α=${alpha}° → W=${W().toFixed(1)} J`, 24, 78);
      sg.fillText(`P = W/t = ${P().toFixed(1)} W = F·v·cosα`, 24, 110);
      // W - α 曲线
      const L = 66, T = 150, Wd = 690, H = 190;
      const X = (a) => L + (a / 180) * Wd;
      const Y = (w) => T + H / 2 - (w / (F * l * 1.08)) * (H / 2);
      sg.strokeStyle = '#2b3a4a'; sg.lineWidth = 2.5;
      sg.beginPath(); sg.moveTo(L, T - 4); sg.lineTo(L, T + H + 4); sg.moveTo(L, T + H / 2); sg.lineTo(L + Wd, T + H / 2); sg.stroke();
      sg.strokeStyle = '#d9534f'; sg.lineWidth = 4; sg.beginPath();
      for (let a = 0; a <= 180; a += 2) {
        const w = work(F, l, a);
        if (a === 0) sg.moveTo(X(a), Y(w)); else sg.lineTo(X(a), Y(w));
      }
      sg.stroke();
      sg.fillStyle = '#e0912b'; sg.beginPath(); sg.arc(X(alpha), Y(W()), 9, 0, Math.PI * 2); sg.fill();
      sg.fillStyle = '#1e2c3c'; sg.font = '16px sans-serif';
      [0, 90, 180].forEach((a) => sg.fillText(`${a}°`, X(a) - 12, T + H + 24));
      sg.font = 'bold 17px sans-serif';
      sg.fillText('α<90° 正功', 90, T + 26); sg.fillText('α=90° 不做功', 350, T + 26); sg.fillText('α>90° 负功', 620, T + 26);
      sg.font = 'bold 19px sans-serif'; sg.fillText('我的记录（正功 / 零功 / 负功）', 24, 398);
      [...records.values()].slice(-8).forEach((rec, i) => {
        sg.font = '17px sans-serif';
        sg.fillText(`F=${rec.F}N l=${rec.l.toFixed(1)}m α=${rec.alpha}° → W=${rec.W.toFixed(1)} J，P=${rec.P.toFixed(1)} W`, 24, 430 + i * 28);
      });
      sg.fillStyle = '#1e2c3c'; sg.font = '17px sans-serif'; sg.fillText(`已记录 ${records.size} 组`, 24, 690);
      scTex.needsUpdate = true;
    }

    function refreshLook() {
      const xStart = -0.255, xEnd = xStart + (l / LMAX) * 0.24;
      sled.position.x = xEnd;
      dispBar.scale.x = Math.max(0.01, (xEnd - xStart) / 0.10);
      dispBar.position.set((xStart + xEnd) / 2, 0.015, Z0 + 0.022);
      const rad = (alpha * Math.PI) / 180;
      const len = 0.026 + (F / 100) * 0.042;
      const fx = Math.cos(rad) * len, fy = Math.sin(rad) * len;
      fArrow.scale.x = Math.max(0.01, len / 0.06);
      fArrow.rotation.z = rad;
      fArrow.position.set(xEnd + fx / 2, 0.022 + fy / 2, Z0);
      f1Arrow.scale.x = Math.max(0.01, Math.abs(fx) / 0.05);
      f1Arrow.position.set(xEnd + fx / 2, 0.026, Z0 + 0.010);
      f2Arrow.scale.y = Math.max(0.01, Math.abs(fy) / 0.04);
      f2Arrow.position.set(xEnd + fx, 0.022 + Math.min(0.05, Math.abs(fy) / 2), Z0 + 0.010);
      knobBody.position.x = xOfL(l);
      tagV.text(`W = ${W().toFixed(1)} J · P = ${P().toFixed(1)} W`);
    }

    function refreshReadout() {
      if (!readoutApi) return;
      readoutApi.set('W', `${W().toFixed(1)} J`);
      readoutApi.set('sign', W() > 0.1 ? '正功' : (W() < -0.1 ? '负功' : '不做功'));
      readoutApi.set('P', `${P().toFixed(1)} W`);
      readoutApi.set('F1', `${(F * Math.cos(alpha * Math.PI / 180)).toFixed(1)} N`);
      readoutApi.set('n', `${records.size} 组`);
    }

    function guideText() {
      return `当前 F=${F} N、l=${l.toFixed(1)} m、α=${alpha}° → W=${W().toFixed(1)} J。拖 3D 位移滑钮、改夹角与力，记录正功、零功、负功。`;
    }

    function setL(val, sync = true) {
      l = clamp(val, LMIN, LMAX);
      if (sync) lSlider?.set(l, false);
      refreshLook(); drawScreen(); refreshReadout();
    }

    function record() {
      const w = W();
      const kind = w > 0.1 ? 1 : (w < -0.1 ? -1 : 0);
      records.set(`${F}:${alpha}:${l.toFixed(1)}`, { F, alpha, l, W: w, P: P(), kind });
      rows.add([`${F} N`, `${l.toFixed(1)} m`, `${alpha}°`, `${w.toFixed(1)} J`, `${P().toFixed(1)} W`]);
      ui?.status(`已记录：W=${w.toFixed(1)} J（${kind > 0 ? '正功' : kind < 0 ? '负功' : '不做功'}），P=${P().toFixed(1)} W。`);
      drawScreen(); refreshReadout();
      const kinds = new Set([...records.values()].map((x) => x.kind));
      if (!done && records.size >= 3 && kinds.size >= 3) {
        done = true; ui?.unlock();
        ui?.observePrediction('W=Flcosα：α<90° 正功，α=90° 力与位移垂直不做功，α>90° 负功；功率 P=W/t=Fvcosα，总功等于各力做功的代数和。');
      }
    }

    function reset() {
      records.clear(); done = false; rows?.clear(); F = 100; alpha = 37; l = 5; tSec = 5;
      fSlider?.set(100, false); aSeg?.set(0, false); aSlider?.set(37, false); lSlider?.set(5, false); tSlider?.set(5, false);
      refreshLook(); drawScreen(); refreshReadout(); ui?.status(guideText()); ui?.relock();
    }

    const pointer = draggable(root, [
      {
        obj: knobBody, plane: 'xy', offset: Z_HANDLE,
        hint: () => `左右拖：改位移 l（当前 ${l.toFixed(1)} m）`,
        onDrag(p) { setL(lOfX(p.x)); },
        onEnd() { ui?.status(guideText()); },
      },
    ], {
      tip: ctx.tag('', 'pill'),
      taps: [{ obj: recBtn, hint: '点一下：记录功与功率', onTap: () => record() }],
    });

    refreshLook(); drawScreen();

    return {
      group, card: false, toggles: [], reset,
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
        fSlider = slider('拉力大小 F', { min: 20, max: 200, step: 10, value: F, fmt: (x) => `${x} N`, onInput(val) { F = val; refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText()); } });
        aSeg = seg('夹角快捷档', ['37° 正功', '90° 零功', '150° 负功'], (val, i) => {
          alpha = [37, 90, 150][i]; aSlider.set(alpha, false);
          refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText());
        }, { value: 0 });
        aSlider = slider('拉力与位移夹角 α', { min: 0, max: 180, step: 1, value: alpha, fmt: (x) => `${x}°`, onInput(val) { alpha = val; refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText()); } });
        lSlider = slider('位移 l（也可拖 3D 滑钮）', { min: LMIN, max: LMAX, step: 0.5, value: l, fmt: (x) => `${x.toFixed(1)} m`, onInput(val) { setL(val, false); panel.status(guideText()); } });
        tSlider = slider('做功时间 t', { min: 1, max: 10, step: 1, value: tSec, fmt: (x) => `${x} s`, onInput(val) { tSec = val; drawScreen(); refreshReadout(); panel.status(guideText()); } });
        panel.controls.append(fSlider.el, aSeg.el, aSlider.el, lSlider.el, tSlider.el);
        panel.controls.append(buttons([
          { text: '记录当前功与功率', onClick: record },
          { text: '一键测正功 / 零功 / 负功', onClick() {
            alpha = 37; aSeg.set(0, false); aSlider.set(37, false); record();
            alpha = 90; aSeg.set(1, false); aSlider.set(90, false); record();
            alpha = 150; aSeg.set(2, false); aSlider.set(150, false); record();
          } },
          { text: '全部重做', ghost: true, onClick: reset },
        ]).el);
        panel.controls.append(note('力 F 与位移 l 成夹角 α 时，把 F 分解为沿位移的 F₁=Fcosα 与垂直位移的 F₂=Fsinα：F₂ 不做功，所以 W=Flcosα。α<90° 做正功，α=90° 不做功，α>90° 做负功。功率 P=W/t=Fvcosα；汽车上坡换低速挡，就是在功率一定时减小速度以增大牵引力。'));
        readoutApi = readout([
          { key: 'W', label: '拉力做功 W' },
          { key: 'sign', label: '做功性质' },
          { key: 'P', label: '功率 P' },
          { key: 'F1', label: '沿位移分力 F₁' },
          { key: 'n', label: '记录组数' },
        ]);
        rows = table(['拉力 F', '位移 l', '夹角 α', '功 W', '功率 P']);
        panel.data.append(readoutApi.el, rows.el);
        const srcEl = panel.el.querySelector('.answer .src'); if (srcEl) { srcEl.style.minHeight = '64px'; srcEl.style.paddingRight = '76px'; }
        fSlider.set(100, false); aSeg.set(0, false); aSlider.set(37, false); lSlider.set(5, false); tSlider.set(5, false);
        refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText());
      },
      update(dt) { pointer.update(dt); },
      debug: {
        get state() { return { F, alpha, l, tSec, nRec: records.size, done }; },
        qa: qaFlow(pointer, [
          { name: '真鼠标拖位移滑钮到 8 m', drag: knobBody, to: new THREE.Vector3(xOfL(8), 0.025, Z_HANDLE), wait: 1 },
          { name: '点绿钮记录正功', tap: recBtn, wait: 1 },
          { name: '补测零功与负功', run() {
            alpha = 90; aSeg.set(1, true); record();
            alpha = 150; aSeg.set(2, true); record();
            if (!done) throw Error(`未解锁，记录 ${records.size}`);
          } },
          { name: '掀开课本结论', run() { ui.go(2); ui.el.querySelector('.flap-front').click(); if (!ui.el.querySelector('.flap.open')) throw Error('结论未打开'); } },
        ]),
      },
      dispose() { pointer.dispose(); scTex.dispose(); },
    };
  },
};
