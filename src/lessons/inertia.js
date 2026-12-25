// 必修第一册第 84–86 页，图 4.1-1「伽利略斜面实验的频闪照片」。
// 左侧：伽利略双斜面装置，左坡固定 45°、右坡倾角可调，摩擦系数可调；
// 小球从左坡高 h0 释放，按能量守恒与摩擦耗散算出右坡上升高度 hUp 与滑行距离 s2；
// 右侧：立式大屏画双斜面高度对比与理想实验外推。逐步减小摩擦并放平右坡，
// 看到上升高度越来越接近原高度、滑行距离趋于无穷，理解牛顿第一定律与惯性。

import * as THREE from 'three';
import { paint, inked } from '../live/ink.js';
import { galileoIncline } from './kit/mechanics1.js';
import { draggable } from './kit/interact.js';
import { buttons, seg, readout, table, note } from './kit/ui.js';
import { qaFlow } from './kit/chemlesson.js';

const SCR_X = 0.145, SCR_Y = 0.122, SCR_Z = -0.04;
const LEFT_X = -0.23, LOW_Y = 0.028, MID_X = -0.125, H0 = 0.10;
const THETAS = [30, 15, 0], MUS = [0.15, 0.05, 0];

export default {
  id: 'inertia',
  fig: '图4.1-1',
  title: '现代人所做伽利略斜面实验的频闪照片（组合图）',
  stampText: '模拟',
  predict: {
    q: '把伽利略斜面实验的右斜面放平，并设想摩擦力完全消失，小球会怎样？',
    options: [
      '很快停下来',
      '以恒定速度永远运动下去',
      '慢慢加速',
    ],
    answer: 1,
  },
  conclusion: {
    page: 89,
    rect: [67, 243, 380, 300],
    quote: '一切物体总保持匀速直线运动状态或静止状态，除非作用在它上面的力迫使它改变这种状态。这就是牛顿第一定律',
    why: '伽利略理想实验：左坡释放小球，若无摩擦，它在右坡总能升到原来的高度；减小右坡倾角，为达到同样高度必须走更远；当右坡完全水平且无摩擦时，小球永远达不到原高度，于是以恒定速度一直运动下去。这说明力不是维持运动的原因，而是改变运动状态的原因。牛顿第一定律又称惯性定律，一切物体都有保持原有运动状态的固有属性——惯性。',
    src: '课本第 85 页 · 第四章 第1节 牛顿第一定律',
  },

  create(ctx) {
    const group = new THREE.Group();
    const root = new THREE.Group();
    group.add(root);
    const plate = inked(new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.006, 0.31), paint(0x2f3e4f)), { width: 0.6 });
    plate.position.set(0, 0.003, 0); root.add(plate);

    // 左斜面（固定 45°，长度使高度 H0）
    const leftLen = H0 * Math.SQRT2;
    const leftSlope = inked(new THREE.Mesh(new THREE.BoxGeometry(leftLen, 0.010, 0.055), paint(0xd9e1e8)), { width: 0.4 });
    leftSlope.position.set(LEFT_X, LOW_Y + H0 / 2, -0.025);
    leftSlope.rotation.z = -Math.PI / 4;
    root.add(leftSlope);
    const leftStart = new THREE.Vector3(LEFT_X - H0 / 2, LOW_Y + H0 + 0.012, -0.025);
    const valley = new THREE.Vector3(MID_X - 0.005, LOW_Y + 0.008, -0.025);
    // 右斜面（可绕谷底旋转）
    const rightPivot = new THREE.Group();
    rightPivot.position.set(valley.x, valley.y, valley.z); root.add(rightPivot);
    const rightSlope = inked(new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.010, 0.055), paint(0xd9e1e8)), { width: 0.4 });
    rightSlope.position.set(0.10, 0, 0); rightPivot.add(rightSlope);
    // 原高度参考虚线柱
    const refLine = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.002, 0.002), paint(0x7b2cbf));
    refLine.position.set(MID_X + 0.065, LOW_Y + H0, -0.025); root.add(refLine);
    // 小球与最高点标记
    const ball = inked(new THREE.Mesh(new THREE.SphereGeometry(0.011, 18, 14), new THREE.MeshStandardMaterial({ color: 0xe0912b, roughness: 0.3 })), { width: 0.4 });
    root.add(ball);
    const peakMark = new THREE.Mesh(new THREE.SphereGeometry(0.007, 14, 10), paint(0x2f9e6e));
    root.add(peakMark);

    // 记录圆钮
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
    const tagV = ctx.tag('', 'pill').loc(root, LEFT_X, 0.195, -0.025);

    let ui = null, thIdx = 0, muIdx = 0, done = false, phase = 0;
    let thSeg, muSeg, readoutApi, rows;
    const records = new Map();
    const TH0 = 45;
    const theta = () => THETAS[thIdx], mu = () => MUS[muIdx];
    const res = () => galileoIncline(1, theta(), mu(), TH0);

    function drawScreen() {
      const r = res();
      sg.clearRect(0, 0, 800, 720);
      sg.fillStyle = '#fcfaf3'; sg.fillRect(0, 0, 800, 720);
      sg.strokeStyle = '#243447'; sg.lineWidth = 4; sg.strokeRect(6, 6, 788, 708);
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 25px sans-serif'; sg.textAlign = 'left';
      sg.fillText('伽利略理想斜面实验：外推到无摩擦水平面', 22, 40);

      // 双斜面示意
      const vx = 400, vy = 300, scale = 220;
      const th = (theta() * Math.PI) / 180;
      sg.strokeStyle = '#475569'; sg.lineWidth = 6;
      sg.beginPath(); sg.moveTo(vx - scale, vy - scale); sg.lineTo(vx, vy); sg.stroke();
      const rightLen = Number.isFinite(r.s2) ? Math.min(360, r.s2 * scale) : 360;
      sg.beginPath(); sg.moveTo(vx, vy); sg.lineTo(vx + rightLen * Math.cos(th), vy - rightLen * Math.sin(th)); sg.stroke();
      // 原高度虚线
      sg.strokeStyle = '#7b2cbf'; sg.lineWidth = 2; sg.setLineDash([8, 6]);
      sg.beginPath(); sg.moveTo(vx - scale, vy - scale); sg.lineTo(vx + 360, vy - scale); sg.stroke(); sg.setLineDash([]);
      sg.fillStyle = '#e0912b'; sg.beginPath(); sg.arc(vx - scale, vy - scale, 10, 0, Math.PI * 2); sg.fill();
      sg.fillStyle = '#2f9e6e'; sg.beginPath();
      sg.arc(vx + rightLen * Math.cos(th), vy - rightLen * Math.sin(th), 9, 0, Math.PI * 2); sg.fill();

      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 20px sans-serif';
      sg.fillText(`右坡倾角 ${theta().toFixed(0)}°，摩擦 μ = ${mu().toFixed(2)}`, 24, 400);
      sg.fillText(`上升高度 h = ${r.hUp.toFixed(3)} m（初高 1.000 m）`, 24, 434);
      sg.fillText(`右坡滑行距离 s = ${Number.isFinite(r.s2) ? r.s2.toFixed(2) + ' m' : '∞（永不停止）'}`, 24, 468);
      sg.fillStyle = r.forever ? '#0f8a6a' : '#c0392b';
      sg.font = 'bold 21px sans-serif';
      sg.fillText(r.forever ? '理想外推：水平且无摩擦 → 永远匀速直线运动' : (mu() === 0 ? '无摩擦：上升到与释放点相同高度' : '有摩擦：上升高度低于原高度，最终停下'), 24, 510);

      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 21px sans-serif'; sg.fillText('实验记录', 24, 558);
      [...records.values()].slice(-4).forEach((rec, i) => {
        sg.font = '18px sans-serif';
        sg.fillText(`θ=${rec.theta.toFixed(0)}° μ=${rec.mu.toFixed(2)} → h=${rec.hUp.toFixed(3)} m, s=${rec.s} `, 24, 594 + i * 26);
      });
      sg.fillStyle = '#1e2c3c'; sg.font = '17px sans-serif';
      sg.fillText(`已记录 ${records.size} 组（需含 μ=0 与 θ=0 的理想外推）`, 24, 690);
      scTex.needsUpdate = true;
    }

    function refreshLook() {
      const r = res();
      const th = (theta() * Math.PI) / 180;
      rightPivot.rotation.z = th;
      // 右坡上的最高点（按真实上升高度，限制在画面长度内）
      const sVis = Number.isFinite(r.s2) ? Math.min(0.19, r.s2 * 0.10) : 0.19;
      peakMark.position.set(valley.x + sVis * Math.cos(th), valley.y + sVis * Math.sin(th) + 0.012, valley.z);
      peakMark.visible = !r.forever;
      knobBodyPos();
      tagV.text(`μ=${mu().toFixed(2)} · 右坡 ${theta().toFixed(0)}° · h=${r.hUp.toFixed(2)} m · ${r.forever ? '永远匀速' : '最终停下'}`);
    }
    function knobBodyPos() { /* 本活页用面板分段切换，无 3D 滑钮 */ }

    function refreshReadout() {
      if (!readoutApi) return;
      const r = res();
      readoutApi.set('theta', `${theta().toFixed(0)}°`);
      readoutApi.set('mu', mu().toFixed(2));
      readoutApi.set('h', `${r.hUp.toFixed(3)} m`);
      readoutApi.set('s', Number.isFinite(r.s2) ? `${r.s2.toFixed(2)} m` : '∞');
      readoutApi.set('vB', `${r.vBottom.toFixed(2)} m/s`);
      readoutApi.set('state', r.forever ? '永远匀速' : (mu() === 0 ? '等高回升' : '摩擦停下'));
      readoutApi.set('n', `${records.size} 组`);
    }

    function record() {
      const r = res();
      records.set(`${theta()}:${mu()}`, { theta: theta(), mu: mu(), hUp: r.hUp, s: Number.isFinite(r.s2) ? r.s2.toFixed(2) : '∞', forever: r.forever });
      rows.add([`${theta().toFixed(0)}°`, mu().toFixed(2), `${r.hUp.toFixed(3)} m`, Number.isFinite(r.s2) ? `${r.s2.toFixed(2)} m` : '∞']);
      ui?.status(`已记录 θ=${theta().toFixed(0)}°、μ=${mu().toFixed(2)}：上升 ${r.hUp.toFixed(3)} m，滑行 ${Number.isFinite(r.s2) ? r.s2.toFixed(2) + ' m' : '∞'}。`);
      drawScreen(); refreshReadout();
      const all = [...records.values()];
      if (!done && all.length >= 3 && all.some((r) => r.mu === 0) && all.some((r) => r.theta === 0)) {
        done = true; ui?.unlock();
        ui?.observePrediction(`摩擦越小，小球越接近原高度；右坡放平且无摩擦时，为达到原高度需要滑行无穷远，因此将以恒定速度永远运动下去——力不是维持运动的原因，而是改变运动状态的原因。`);
      }
    }

    function guideText() {
      return `当前右坡 ${theta().toFixed(0)}°、μ=${mu().toFixed(2)}。切换倾角与摩擦并点绿色圆钮记录。目标：≥3 组，且包含 μ=0（无摩擦）与 θ=0（水平）的理想外推。`;
    }

    function reset() {
      records.clear(); done = false; rows?.clear(); thIdx = 0; muIdx = 0;
      thSeg?.set(0, false); muSeg?.set(0, false);
      refreshLook(); drawScreen(); refreshReadout(); ui?.status(guideText()); ui?.relock();
    }

    const pointer = draggable(root, [], {
      tip: ctx.tag('', 'pill'),
      taps: [{ obj: recBtn, hint: '点一下：记录当前斜面工况', onTap: () => record() }],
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
        thSeg = seg('右斜面倾角', THETAS.map((t) => `${t}°`), (v, i) => { thIdx = i; refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText()); }, { value: 0 });
        muSeg = seg('斜面摩擦系数 μ', MUS.map((m) => m.toFixed(2)), (v, i) => { muIdx = i; refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText()); }, { value: 0 });
        panel.controls.append(thSeg.el, muSeg.el);
        panel.controls.append(buttons([
          { text: '记录当前工况', onClick: record },
          { text: '一键完成理想实验外推', onClick() {
            for (const [ti, mi] of [[0, 0], [1, 0], [2, 0], [2, 2]]) {
              thIdx = ti; muIdx = mi; thSeg.set(ti, false); muSeg.set(mi, false); record();
            }
          } },
          { text: '全部重做', ghost: true, onClick: reset },
        ]).el);
        panel.controls.append(note('伽利略斜面理想实验：右坡无摩擦时小球总能升到释放时的高度；右坡越平，要达到原高度所需滑行距离越长；当右坡水平且完全无摩擦，小球永远达不到原高度，将以恒定速度一直运动下去。牛顿第一定律指出：一切物体总保持匀速直线运动或静止状态，除非有力迫使它改变；这种保持原有状态的属性叫惯性，质量是惯性大小的量度。'));
        readoutApi = readout([
          { key: 'theta', label: '右坡倾角' },
          { key: 'mu', label: '摩擦 μ' },
          { key: 'h', label: '上升高度' },
          { key: 's', label: '右坡滑行距离' },
          { key: 'vB', label: '谷底速度(按1m)' },
          { key: 'state', label: '理想外推结论', span: true },
          { key: 'n', label: '记录组数' },
        ]);
        rows = table(['右坡倾角', '摩擦 μ', '上升高度', '滑行距离']);
        panel.data.append(readoutApi.el, rows.el);
        const srcEl = panel.el.querySelector('.answer .src'); if (srcEl) { srcEl.style.minHeight = '64px'; srcEl.style.paddingRight = '76px'; }
        thSeg.set(0, false); muSeg.set(0, false);
        refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText());
      },
      update(dt) {
        pointer.update(dt);
        // 小球在双斜面间周期性往复，仅作示意；定量结论以记录数据为准
        phase += (window.__lbTimeScale || 1) * dt * 0.9;
        const r = res();
        const period = r.forever ? 3.2 : 3.0;
        const p = (phase % period) / period;
        if (p < 0.35) {
          const f = p / 0.35;
          ball.position.set(leftStart.x + (valley.x - leftStart.x) * f, leftStart.y + (valley.y - leftStart.y) * f, valley.z);
        } else {
          const f = (p - 0.35) / 0.65;
          const sVis = Number.isFinite(r.s2) ? Math.min(0.19, r.s2 * 0.10) : 0.19;
          const th = (theta() * Math.PI) / 180;
          const u = r.forever ? Math.min(f * 1.6, 1) : Math.sin(Math.PI * f);
          ball.position.set(valley.x + sVis * u * Math.cos(th), valley.y + sVis * u * Math.sin(th) + 0.012, valley.z);
        }
      },
      debug: {
        get state() { return { thIdx, muIdx, nRec: records.size, done }; },
        qa: qaFlow(pointer, [
          { name: '点绿钮记录有摩擦工况', tap: recBtn, wait: 1 },
          { name: '切到无摩擦，记录 30° 与 15°', run() {
            muSeg.set(2, true); record(); thSeg.set(1, true); record();
          } },
          { name: '放平右坡 θ=0°，记录理想外推', run() {
            thSeg.set(2, true); record();
            if (!done) throw Error(`未解锁，记录 ${records.size}`);
          } },
          { name: '掀开课本结论', run() { ui.go(2); ui.el.querySelector('.flap-front').click(); if (!ui.el.querySelector('.flap.open')) throw Error('结论未打开'); } },
        ]),
      },
      dispose() { pointer.dispose(); scTex.dispose(); },
    };
  },
};
