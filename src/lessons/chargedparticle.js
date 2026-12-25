// 必修第三册第 44–47 页，图 10.5-2「带电粒子在电场中的偏转」。
// 左侧：电子/正离子以 v₀ 垂直射入偏转电场，沿类平抛抛物线运动，拖进度观察轨迹；
// 右侧：大屏画偏转轨迹与 y=qUl²/(2mdv₀²)、tanθ=qUl/(mdv₀²)，记录验证偏转规律。
import * as THREE from 'three';
import { paint, inked } from '../live/ink.js';
import { deflection, E_CHARGE } from './kit/electrostatics.js';
import { clamp, draggable } from './kit/interact.js';
import { buttons, seg, slider, readout, table, note } from './kit/ui.js';
import { qaFlow } from './kit/chemlesson.js';
import { createLabShell, screenBg, Z_HANDLE } from './kit/labShell.js';

const X0 = -0.255, X1 = -0.055, Z0 = -0.02, BEAM_Z = 0.022, Y0 = 0.038;
const M_E = 9.1093837e-31;

export default {
  id: 'chargedparticle',
  fig: '图10.5-2',
  title: '带电粒子在电场中的偏转',
  stampText: '模拟',
  predict: {
    q: '电子垂直射入匀强偏转电场，运动轨迹与哪种运动最相似？',
    options: ['匀速直线', '平抛运动（抛物线）', '匀速圆周'],
    answer: 1,
  },
  conclusion: {
    page: 50,
    rect: [220, 158, 535, 200],
    quote: '在匀强电场中，带电粒子的运动轨迹是一条抛物线，类似平抛运动的轨迹。',
    why: '垂直电场方向不受力做匀速运动 l=v₀t；沿电场方向受恒力 qE=qU/d 做匀加速运动 a=qU/(md)，故 y=½at²=qUl²/(2mdv₀²)，tanθ=v⊥/v₀=qUl/(mdv₀²)。与平抛运动只差把重力换成静电力；加速电场中 qU=½mv²。示波管就利用偏转电极控制电子束在荧光屏上的位置。',
    src: '课本第 46 页 · 第十章 第5节 带电粒子在电场中的运动',
  },

  create(ctx) {
    const sh = createLabShell(ctx, { vMin: 0, vMax: 1, vInit: 0 });
    const { root, knobBody, recBtn, sg, tagV } = sh;
    const base = inked(new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.006, 0.12), paint(0xd9e1e8)), { width: 0.4 });
    base.position.set(-0.15, 0.009, Z0); root.add(base);
    const plateTop = inked(new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.004, 0.070), new THREE.MeshStandardMaterial({ color: 0xc0392b, transparent: true, opacity: 0.42, roughness: 0.45 })), { width: 0.4 });
    const plateBot = inked(new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.004, 0.070), paint(0x3b82c4)), { width: 0.4 });
    plateTop.position.set(-0.155, 0.058, Z0); plateBot.position.set(-0.155, 0.018, Z0); root.add(plateTop, plateBot);
    const beam = inked(new THREE.Mesh(new THREE.SphereGeometry(0.008, 18, 14), new THREE.MeshStandardMaterial({ color: 0xe0912b, emissive: 0x6b3a08, emissiveIntensity: 0.4 })), { width: 0.4 });
    root.add(beam);
    const trajGeo = new THREE.BufferGeometry();
    const traj = new THREE.Line(trajGeo, new THREE.LineBasicMaterial({ color: 0x2f9e6e }));
    root.add(traj);

    let ui = null, U = 200, v0 = 3, signIdx = 0, prog = 0, done = false;
    let uSlider, v0Slider, signSeg, readoutApi, rows;
    const records = new Map();
    const q = () => (signIdx === 0 ? -1 : 1) * E_CHARGE;
    const d = () => 0.02;
    const l = () => 0.06;
    const res = () => deflection(q(), U, l(), d(), M_E, v0 * 1e7);
    const yAt = (u) => {
      const a = (q() * U / d()) / M_E;
      const t = (u * l()) / (v0 * 1e7);
      return 0.5 * a * t * t;
    };

    function drawScreen() {
      const r = res();
      screenBg(sg, 'y = qUl²/(2mdv₀²)（类平抛偏转）');
      sg.font = 'bold 19px sans-serif';
      sg.fillText(`U=${U} V，v₀=${v0.toFixed(1)}×10⁷ m/s，q=${signIdx === 0 ? '−e' : '+e'}`, 24, 78);
      sg.fillText(`出口偏移 y=${(r.y * 100).toFixed(3)} cm，tanθ=${Math.abs(r.tanTheta).toFixed(4)}，θ=${(Math.atan(Math.abs(r.tanTheta)) * 180 / Math.PI).toFixed(1)}°`, 24, 110);
      // 极板与抛物线
      const X = 90, Y = 260, W = 560, H = 220;
      sg.strokeStyle = '#c0392b'; sg.lineWidth = 8;
      sg.beginPath(); sg.moveTo(X, Y - H / 2); sg.lineTo(X + W, Y - H / 2); sg.stroke();
      sg.strokeStyle = '#3b82c4';
      sg.beginPath(); sg.moveTo(X, Y + H / 2); sg.lineTo(X + W, Y + H / 2); sg.stroke();
      sg.fillStyle = '#1e2c3c'; sg.font = '16px sans-serif'; sg.fillText('A (+)', X, Y - H / 2 - 12); sg.fillText('B (−)', X, Y + H / 2 + 24);
      sg.strokeStyle = '#d9534f'; sg.lineWidth = 4; sg.beginPath();
      for (let i = 0; i <= 60; i++) {
        const u = i / 60;
        const px = X + W * u;
        const py = Y - (yAt(u) / 0.01) * 90;
        if (i === 0) sg.moveTo(px, py); else sg.lineTo(px, py);
      }
      sg.stroke();
      sg.fillStyle = '#e0912b';
      sg.beginPath(); sg.arc(X + W * prog, Y - (yAt(prog) / 0.01) * 90, 8, 0, Math.PI * 2); sg.fill();
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 18px sans-serif';
      sg.fillText('沿场方向匀加速，垂直场方向匀速 → 抛物线', 24, 420);
      sg.font = 'bold 20px sans-serif'; sg.fillText('我的记录', 24, 465);
      [...records.values()].slice(-7).forEach((rec, i) => {
        sg.font = '17px sans-serif';
        sg.fillText(`U=${rec.U} V v₀=${rec.v0.toFixed(1)}×10⁷ → y=${rec.y.toFixed(3)} cm，tanθ=${rec.tan.toFixed(4)}`, 24, 496 + i * 27);
      });
      sg.fillStyle = '#1e2c3c'; sg.font = '17px sans-serif'; sg.fillText(`已记录 ${records.size} 组`, 24, 690);
      sh.flush();
    }

    function refreshLook() {
      const arr = [];
      for (let i = 0; i <= 40; i++) {
        const u = i / 40;
        arr.push(X0 + (X1 - X0) * u, Y0 + clamp(yAt(u) * 14, -0.010, 0.010), BEAM_Z);
      }
      trajGeo.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3));
      trajGeo.computeBoundingSphere();
      const idx = Math.min(40, Math.round(prog * 40));
      beam.position.set(X0 + (X1 - X0) * prog, Y0 + clamp(yAt(prog) * 14, -0.010, 0.010), BEAM_Z);
      void idx;
      knobBody.position.x = sh.xOfVal(prog);
      tagV.text(`y = ${(res().y * 100).toFixed(3)} cm · tanθ = ${Math.abs(res().tanTheta).toFixed(4)}`);
    }

    function refreshReadout() {
      if (!readoutApi) return;
      const r = res();
      readoutApi.set('y', `${(r.y * 100).toFixed(3)} cm`);
      readoutApi.set('tan', `${r.tanTheta.toFixed(4)}`);
      readoutApi.set('t', `${(r.t * 1e9).toFixed(2)} ns`);
      readoutApi.set('vy', `${r.vy.toExponential(2)} m/s`);
      readoutApi.set('n', `${records.size} 组`);
    }

    function guideText() {
      return `当前 U=${U} V、v₀=${v0.toFixed(1)}×10⁷ m/s、粒子=${signIdx === 0 ? '电子(−e)' : '正电子(+e)'}。拖 3D 进度滑钮、调 U 与 v₀ 并记录。`;
    }

    function setProg(val) {
      prog = clamp(val, 0, 1);
      knobBody.position.x = sh.xOfVal(prog);
      refreshLook(); drawScreen();
    }

    function record() {
      const r = res();
      records.set(`${signIdx}:${U}:${v0}`, { U, v0, y: r.y, tan: r.tanTheta });
      rows.add([signIdx === 0 ? '电子' : '正电子', `${U} V`, `${v0.toFixed(1)}×10⁷ m/s`, `${(r.y * 100).toFixed(3)} cm`, `${r.tanTheta.toFixed(4)}`]);
      ui?.status(`已记录：y=${(r.y * 100).toFixed(3)} cm，tanθ=${r.tanTheta.toFixed(4)}。`);
      drawScreen(); refreshReadout();
      const us = new Set([...records.values()].map((x) => x.U));
      const vs = new Set([...records.values()].map((x) => x.v0));
      if (!done && records.size >= 3 && us.size >= 2 && vs.size >= 2) {
        done = true; ui?.unlock();
        ui?.observePrediction('带电粒子垂直进入匀强电场做类平抛运动，轨迹是抛物线：y=qUl²/(2mdv₀²)，tanθ=qUl/(mdv₀²)；正负电荷偏转方向相反。加速电场中 qU=½mv²。');
      }
    }

    function reset() {
      records.clear(); done = false; rows?.clear(); U = 200; v0 = 3; signIdx = 0; prog = 0;
      uSlider?.set(200, false); v0Slider?.set(3, false); signSeg?.set(0, false);
      refreshLook(); drawScreen(); refreshReadout(); ui?.status(guideText()); ui?.relock();
    }

    const pointer = draggable(root, [
      {
        obj: knobBody, plane: 'xy', offset: Z_HANDLE,
        hint: () => `左右拖：推进粒子穿过偏转极板（当前 ${(prog * 100).toFixed(0)}%）`,
        onDrag(p) { setProg(sh.valOfX(p.x)); },
        onEnd() { ui?.status(guideText()); },
      },
    ], {
      tip: ctx.tag('', 'pill'),
      taps: [{ obj: recBtn, hint: '点一下：记录偏转距离与偏转角', onTap: () => record() }],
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
        signSeg = seg('粒子电性', ['电子 −e', '正电子 +e'], (val, i) => { signIdx = i; refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText()); }, { value: 0 });
        uSlider = slider('偏转电压 U', { min: 50, max: 400, step: 50, value: U, fmt: (x) => `${x} V`, onInput(val) { U = val; refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText()); } });
        v0Slider = slider('入射速度 v₀', { min: 1, max: 5, step: 0.5, value: v0, fmt: (x) => `${x.toFixed(1)}×10⁷ m/s`, onInput(val) { v0 = val; refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText()); } });
        panel.controls.append(signSeg.el, uSlider.el, v0Slider.el);
        panel.controls.append(buttons([
          { text: '记录当前偏转结果', onClick: record },
          { text: '一键验证电压与速度的影响', onClick() {
            setProg(1); record(); uSlider.set(300, true); record(); v0Slider.set(4.5, true); record();
          } },
          { text: '全部重做', ghost: true, onClick: reset },
        ]).el);
        panel.controls.append(note('带电粒子垂直电场方向射入时：垂直场方向匀速 l=v₀t，沿场方向匀加速 a=qU/(md)，故 y=qUl²/(2mdv₀²)，tanθ=qUl/(mdv₀²)，轨迹是抛物线（类平抛）。沿电场加速时 qU=½mv²。示波管、电子枪都利用这两个规律。'));
        readoutApi = readout([
          { key: 'y', label: '出口偏移 y' },
          { key: 'tan', label: 'tanθ' },
          { key: 't', label: '飞行时间 t' },
          { key: 'vy', label: '垂直分速度 v⊥' },
          { key: 'n', label: '记录组数' },
        ]);
        rows = table(['粒子', 'U', 'v₀', '偏移 y', 'tanθ']);
        panel.data.append(readoutApi.el, rows.el);
        const srcEl = panel.el.querySelector('.answer .src'); if (srcEl) { srcEl.style.minHeight = '64px'; srcEl.style.paddingRight = '76px'; }
        signSeg.set(0, false); uSlider.set(200, false); v0Slider.set(3, false);
        refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText());
      },
      update(dt) { pointer.update(dt); },
      debug: {
        get state() { return { U, v0, signIdx, prog, nRec: records.size, done }; },
        qa: qaFlow(pointer, [
          { name: '真鼠标推进粒子到出口（100%）', drag: knobBody, to: new THREE.Vector3(sh.xOfVal(1), 0.025, Z_HANDLE), wait: 1 },
          { name: '点绿钮记录偏转结果', tap: recBtn, wait: 1 },
          { name: '补测 U=300 V 与 v₀=4.5', run() {
            uSlider.set(300, true); record(); v0Slider.set(4.5, true); record();
            if (!done) throw Error(`未解锁，记录 ${records.size}`);
          } },
          { name: '掀开课本结论', run() { ui.go(2); ui.el.querySelector('.flap-front').click(); if (!ui.el.querySelector('.flap.open')) throw Error('结论未打开'); } },
        ]),
      },
      dispose() { pointer.dispose(); trajGeo.dispose(); sh.dispose(); },
    };
  },
};
