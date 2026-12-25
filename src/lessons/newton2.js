// 必修第一册第 94–97 页，图 4.3-1「探究加速度与力、质量的关系」。
// 左侧：水平轨道上的小车，拖 3D 拉力滑钮改合力 F，切换小车质量 m，实时 a=F/m；
// 右侧：立式大屏同时画 a-F 直线（斜率 1/m）与 a-1/m 直线（斜率 F）。
// 学生记录同质量不同力、同力不同质量的数据，验证牛顿第二定律。

import * as THREE from 'three';
import { paint, inked } from '../live/ink.js';
import { newtonAccel } from './kit/mechanics1.js';
import { clamp, draggable } from './kit/interact.js';
import { buttons, seg, slider, readout, table, note } from './kit/ui.js';
import { qaFlow } from './kit/chemlesson.js';

const RAIL_X0 = -0.27, RAIL_X1 = -0.03, Z_HANDLE = 0.112;
const SCR_X = 0.145, SCR_Y = 0.122, SCR_Z = -0.04;
const X0 = -0.15, FMAX = 60, MS = [2, 4, 6];
const xOfF = (f) => RAIL_X0 + (clamp(f, 0, FMAX) / FMAX) * (RAIL_X1 - RAIL_X0);
const fOfX = (x) => clamp((x - RAIL_X0) / (RAIL_X1 - RAIL_X0), 0, 1) * FMAX;

export default {
  id: 'newton2',
  fig: '图4.3-1',
  title: '探究加速度与力、质量的关系',
  stampText: '模拟',
  predict: {
    q: '同一小车受到的合外力增大为原来的 2 倍，加速度怎样变化？若合力不变、质量增大为 2 倍呢？',
    options: [
      '加速度也变为 2 倍；加速度变为原来的 1/2',
      '两次加速度都不变',
      '加速度都变为 2 倍',
    ],
    answer: 0,
  },
  conclusion: {
    page: 99,
    rect: [67, 124, 379, 180],
    quote: '物体加速度的大小跟它受到的作用力成正比，跟它的质量成反比，加速度的方向跟作用力的方向相同。这就是牛顿第二定律',
    why: '实验表明：质量一定时 a∝F，a-F 图像是过原点的直线；合力一定时 a∝1/m，a-1/m 图像是过原点的直线。合起来即 a=F/m，或 F=ma。加速度是瞬时量，与合力同方向、同生同灭同变；1 N 定义为使 1 kg 物体产生 1 m/s² 加速度的力。',
    src: '课本第 95 页 · 第四章 第3节 牛顿第二定律',
  },

  create(ctx) {
    const group = new THREE.Group();
    const root = new THREE.Group();
    group.add(root);
    const plate = inked(new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.006, 0.31), paint(0x2f3e4f)), { width: 0.6 });
    plate.position.set(0, 0.003, 0); root.add(plate);

    const track = inked(new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.008, 0.048), paint(0xd9e1e8)), { width: 0.4 });
    track.position.set(X0, 0.010, -0.02); root.add(track);
    for (let i = -5; i <= 5; i++) {
      const tick = new THREE.Mesh(new THREE.BoxGeometry(0.002, 0.005, 0.006), paint(0x64748b));
      tick.position.set(X0 + i * 0.028, 0.0165, -0.040); root.add(tick);
    }
    // 小车（高度随质量增加）
    const car = inked(new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.024, 0.028), paint(0xe0912b)), { width: 0.4 });
    car.position.set(X0 - 0.08, 0.028, -0.02); root.add(car);
    const load = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.014, 0.024), paint(0x94a3b8));
    load.position.set(0, 0.019, 0); car.add(load);
    // 拉力箭头
    const pullShaft = new THREE.Mesh(new THREE.BoxGeometry(1, 0.005, 0.005), paint(0x3b82c4));
    const pullHead = new THREE.Mesh(new THREE.ConeGeometry(0.008, 0.018, 12), paint(0x3b82c4));
    pullHead.rotation.z = -Math.PI / 2; root.add(pullShaft, pullHead);

    // 拉力滑钮 + 记录圆钮
    const railBase = inked(new THREE.Mesh(new THREE.BoxGeometry(RAIL_X1 - RAIL_X0 + 0.03, 0.008, 0.036), paint(0xd9e1e8)), { width: 0.4 });
    railBase.position.set((RAIL_X0 + RAIL_X1) / 2, 0.010, Z_HANDLE); root.add(railBase);
    const railBar = new THREE.Mesh(new THREE.BoxGeometry(RAIL_X1 - RAIL_X0 + 0.01, 0.003, 0.008), paint(0x64748b));
    railBar.position.set((RAIL_X0 + RAIL_X1) / 2, 0.0155, Z_HANDLE); root.add(railBar);
    const knobBody = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.022, 24), new THREE.MeshStandardMaterial({ color: 0xff8c38, roughness: 0.35 })), { width: 0.5 });
    knobBody.position.set(xOfF(20), 0.025, Z_HANDLE); root.add(knobBody);
    const recBase = inked(new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.012, 0.034), paint(0x44546a)), { width: 0.4 });
    recBase.position.set(0.09, 0.012, 0.114); root.add(recBase);
    const recBtn = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.008, 24), new THREE.MeshStandardMaterial({ color: 0x2f9e6e, emissive: 0x145c3c, emissiveIntensity: 0.3 })), { width: 0.4 });
    recBtn.position.set(0.078, 0.0235, 0.114); root.add(recBtn);

    // 立式大屏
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
    const tagV = ctx.tag('', 'pill').loc(root, X0, 0.19, -0.02);

    let ui = null, forceN = 20, mIdx = 1, simT = 0, done = false;
    let fSlider, mSeg, readoutApi, rows, ch;
    const records = new Map();
    const m = () => MS[mIdx], a = () => newtonAccel(forceN, m());

    function graph(sg, x0, y0, w, h, xLabel, yLabel, maxX, maxY, lineEnd, curX, curY, color) {
      sg.strokeStyle = '#e3e6ea'; sg.lineWidth = 1.2;
      for (let i = 1; i <= 4; i++) {
        const yy = y0 + h - (i / 4) * h;
        sg.beginPath(); sg.moveTo(x0, yy); sg.lineTo(x0 + w, yy); sg.stroke();
      }
      sg.strokeStyle = '#2b3a4a'; sg.lineWidth = 2;
      sg.beginPath(); sg.moveTo(x0, y0 - 5); sg.lineTo(x0, y0 + h); sg.lineTo(x0 + w + 8, y0 + h); sg.stroke();
      sg.strokeStyle = color; sg.lineWidth = 4;
      sg.beginPath(); sg.moveTo(x0, y0 + h); sg.lineTo(x0 + w * (lineEnd[0] / maxX), y0 + h - h * (lineEnd[1] / maxY)); sg.stroke();
      sg.fillStyle = '#e0912b'; sg.beginPath();
      sg.arc(x0 + w * (curX / maxX), y0 + h - h * (curY / maxY), 7, 0, Math.PI * 2); sg.fill();
      sg.fillStyle = '#2b3a4a'; sg.font = '15px sans-serif'; sg.textAlign = 'center';
      sg.fillText(xLabel, x0 + w, y0 + h + 22);
      sg.textAlign = 'right'; sg.fillText(maxY.toFixed(0), x0 - 6, y0 + 10); sg.fillText('0', x0 - 6, y0 + h + 4);
      sg.textAlign = 'left';
    }

    function drawScreen() {
      sg.clearRect(0, 0, 800, 720);
      sg.fillStyle = '#fcfaf3'; sg.fillRect(0, 0, 800, 720);
      sg.strokeStyle = '#243447'; sg.lineWidth = 4; sg.strokeRect(6, 6, 788, 708);
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 25px sans-serif'; sg.textAlign = 'left';
      sg.fillText('F = ma 的两条正比直线', 22, 40);

      sg.font = 'bold 18px sans-serif'; sg.fillText(`a-F 图（质量 m=${m()} kg 固定，斜率 1/m）`, 24, 74);
      graph(sg, 64, 88, 310, 215, 'F / N', 'a', 60, 30, [60, 60 / m()], forceN, a(), '#0f8a6a');
      sg.font = 'bold 18px sans-serif'; sg.fillText(`a-1/m 图（合力 F=${forceN.toFixed(0)} N 固定，斜率 F）`, 420, 74);
      graph(sg, 460, 88, 300, 215, '1/m (kg⁻¹)', 'a', 0.55, 30, [1 / 2, forceN / 2], 1 / m(), a(), '#3b82c4');

      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 20px sans-serif';
      sg.fillText(`当前：F = ${forceN.toFixed(0)} N，m = ${m()} kg → a = F/m = ${a().toFixed(2)} m/s²`, 24, 378);
      sg.fillText(`a-F 斜率 = ${(1 / m()).toFixed(3)} kg⁻¹，a-(1/m) 斜率 = ${forceN.toFixed(0)} N`, 24, 410);

      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 21px sans-serif'; sg.fillText('数据记录', 24, 458);
      [...records.values()].slice(-5).forEach((r, i) => {
        sg.font = '18px sans-serif';
        sg.fillText(`F=${r.F.toFixed(0)} N  m=${r.m} kg  →  a=${r.a.toFixed(2)} m/s²`, 24, 496 + i * 28);
      });
      sg.fillStyle = '#1e2c3c'; sg.font = '17px sans-serif';
      sg.fillText(`已记录 ${records.size} 组（需验证同 m 时 a∝F、同 F 时 a∝1/m）`, 24, 690);
      scTex.needsUpdate = true;
    }

    function refreshLook() {
      const len = 0.025 + (forceN / FMAX) * 0.055;
      pullShaft.scale.x = len;
      pullShaft.position.set(car.position.x + 0.026 + len / 2, 0.034, -0.02);
      pullHead.position.set(car.position.x + 0.026 + len + 0.007, 0.034, -0.02);
      load.scale.y = m() / 2;
      load.position.y = 0.012 + 0.007 * (m() / 2);
      knobBody.position.x = xOfF(forceN);
      tagV.text(`F=${forceN.toFixed(0)} N · m=${m()} kg → a=${a().toFixed(2)} m/s²`);
    }

    function refreshReadout() {
      if (!readoutApi) return;
      readoutApi.set('F', `${forceN.toFixed(0)} N`);
      readoutApi.set('m', `${m()} kg`);
      readoutApi.set('a', `${a().toFixed(2)} m/s²`);
      readoutApi.set('invM', `${(1 / m()).toFixed(3)} kg⁻¹`);
      readoutApi.set('s', `${(0.5 * a() * simT * simT).toFixed(2)} m`);
      readoutApi.set('n', `${records.size} 组`);
    }

    function setF(v, sync = true) {
      forceN = clamp(v, 0, FMAX);
      if (sync) fSlider?.set(forceN, false);
      refreshLook(); drawScreen(); refreshReadout();
    }

    function record() {
      records.set(`${forceN}:${m()}`, { F: forceN, m: m(), a: a() });
      rows.add([`${forceN.toFixed(0)} N`, `${m()} kg`, `${a().toFixed(2)} m/s²`]);
      ui?.status(`已记录 F=${forceN.toFixed(0)} N、m=${m()} kg → a=${a().toFixed(2)} m/s²。`);
      drawScreen(); refreshReadout();
      const all = [...records.values()];
      const byM = new Map(), byF = new Map();
      for (const r of all) { byM.set(r.m, (byM.get(r.m) || 0) + 1); byF.set(r.F, (byF.get(r.F) || 0) + 1); }
      const aVsF = [...byM.values()].some((c) => c >= 2), aVsInvM = [...byF.values()].some((c) => c >= 2);
      if (!done && all.length >= 3 && aVsF && aVsInvM) {
        done = true; ui?.unlock();
        ui?.observePrediction(`质量一定时 a∝F（a-F 过原点直线，斜率 1/m）；合力一定时 a∝1/m（a-1/m 过原点直线，斜率 F）；加速度方向始终与合力方向相同，即 F=ma。`);
      }
    }

    function guideText() {
      return `当前 F=${forceN.toFixed(0)} N、m=${m()} kg → a=${a().toFixed(2)} m/s²。拖橙色拉力滑钮、切换质量并点绿钮记录。目标：同质量下测 ≥2 个不同 F，同 F 下测 ≥2 个不同 m。`;
    }

    function reset() {
      records.clear(); done = false; rows?.clear(); forceN = 20; mIdx = 1; simT = 0;
      fSlider?.set(20, false); mSeg?.set(1, false);
      refreshLook(); drawScreen(); refreshReadout(); ui?.status(guideText()); ui?.relock();
    }

    const pointer = draggable(root, [
      {
        obj: knobBody, plane: 'xy', offset: Z_HANDLE,
        hint: () => `左右拖：改合外力（当前 ${forceN.toFixed(0)} N）`,
        onDrag(p) { setF(fOfX(p.x)); },
        onEnd() { ui?.status(guideText()); },
      },
    ], {
      tip: ctx.tag('', 'pill'),
      taps: [{ obj: recBtn, hint: '点一下：记录 F、m、a', onTap: () => record() }],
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
        mSeg = seg('小车质量 m', MS.map((v) => `${v} kg`), (v, i) => { mIdx = i; refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText()); }, { value: 1 });
        fSlider = slider('合外力 F（也可拖 3D 滑钮）', { min: 0, max: FMAX, step: 5, value: forceN, fmt: (v) => `${v} N`, onInput(v) { setF(v, false); panel.status(guideText()); } });
        panel.controls.append(mSeg.el, fSlider.el);
        panel.controls.append(buttons([
          { text: '记录当前数据', onClick: record },
          { text: '一键验证两条正比关系', onClick() {
            for (const f of [20, 40]) { setF(f, true); record(); }
            mSeg.set(1, true); setF(40, true); record();
            mSeg.set(2, true); setF(40, true); record();
          } },
          { text: '全部重做', ghost: true, onClick: reset },
        ]).el);
        panel.controls.append(note('牛顿第二定律：物体加速度大小跟所受合外力成正比、跟质量成反比，方向与合力相同，即 F=ma（或 a=F/m）。质量一定时 a-F 是过原点的直线，斜率 1/m；合力一定时 a-1/m 是过原点的直线，斜率 F。加速度与合力瞬时对应，同向、同时产生、同时变化、同时消失。'));
        readoutApi = readout([
          { key: 'F', label: '合外力 F' },
          { key: 'm', label: '质量 m' },
          { key: 'a', label: '加速度 a' },
          { key: 'invM', label: '质量倒数 1/m' },
          { key: 's', label: '2 s 内位移（示意）' },
          { key: 'n', label: '记录组数' },
        ]);
        rows = table(['合外力 F', '质量 m', '加速度 a']);
        panel.data.append(readoutApi.el, rows.el);
        const srcEl = panel.el.querySelector('.answer .src'); if (srcEl) { srcEl.style.minHeight = '64px'; srcEl.style.paddingRight = '76px'; }
        mSeg.set(1, false); fSlider.set(20, false);
        refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText());
      },
      update(dt) {
        pointer.update(dt);
        simT = (simT + (window.__lbTimeScale || 1) * dt) % 2;
        const x = X0 - 0.11 + 0.5 * a() * simT * simT * 0.004;
        car.position.x = clamp(x, X0 - 0.12, X0 + 0.11);
        pullShaft.position.x = car.position.x + 0.026 + (0.025 + (forceN / FMAX) * 0.055) / 2;
        pullHead.position.x = car.position.x + 0.026 + (0.025 + (forceN / FMAX) * 0.055) + 0.007;
      },
      debug: {
        get state() { return { forceN, mIdx, nRec: records.size, done }; },
        qa: qaFlow(pointer, [
          { name: '真鼠标拖拉力滑钮到 40 N', drag: knobBody, to: new THREE.Vector3(xOfF(40), 0.025, Z_HANDLE), wait: 1 },
          { name: '点绿钮记录 m=4 kg、F=40 N', tap: recBtn, wait: 1 },
          { name: '补测同质量 F=20 N 与同力 m=6 kg', run() {
            setF(20, true); record();
            mSeg.set(1, true); setF(40, true); record();
            mSeg.set(2, true); record();
            if (!done) throw Error(`未解锁，记录 ${records.size}`);
          } },
          { name: '掀开课本结论', run() { ui.go(2); ui.el.querySelector('.flap-front').click(); if (!ui.el.querySelector('.flap.open')) throw Error('结论未打开'); } },
        ]),
      },
      dispose() { pointer.dispose(); scTex.dispose(); },
    };
  },
};
