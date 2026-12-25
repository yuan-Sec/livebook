// 必修第二册第 90–94 页，图 8.4-3「物体沿光滑曲面滑下」。
// 左侧：小球沿曲面从高度 h₁ 滑到地面，切换光滑/有阻力、拖释放高度滑钮；
// 右侧：大屏实时画重力势能 Ep、动能 Ek、耗散 Q 的堆叠柱，验证只有重力做功时机械能守恒。
// 学生记录光滑与有阻力两种工况，理解守恒条件与能量转化。

import * as THREE from 'three';
import { paint, inked } from '../live/ink.js';
import { slideWithFriction, potentialEnergy, kineticEnergy } from './kit/workEnergy.js';
import { clamp, draggable } from './kit/interact.js';
import { buttons, seg, slider, readout, table, note } from './kit/ui.js';
import { qaFlow } from './kit/chemlesson.js';

const RAIL_X0 = -0.27, RAIL_X1 = -0.03, Z_HANDLE = 0.112;
const SCR_X = 0.145, SCR_Y = 0.122, SCR_Z = -0.04;
const X0 = -0.255, X1 = -0.055, Z0 = -0.02, HMIN = 2, HMAX = 8;
const xOfH = (h) => RAIL_X0 + (clamp(h, HMIN, HMAX) - HMIN) / (HMAX - HMIN) * (RAIL_X1 - RAIL_X0);
const hOfX = (x) => HMIN + clamp((x - RAIL_X0) / (RAIL_X1 - RAIL_X0), 0, 1) * (HMAX - HMIN);

export default {
  id: 'mechanicalenergy',
  fig: '图8.4-3',
  title: '物体沿光滑曲面滑下',
  stampText: '模拟',
  predict: {
    q: '小球沿光滑曲面从高处滑下，重力势能减少后变成什么？总机械能怎样？',
    options: ['全部变成动能，总机械能不变', '全部消失，总机械能减少', '变成热能，总机械能增加'],
    answer: 0,
  },
  conclusion: {
    page: 96,
    rect: [220, 55, 532, 100],
    quote: '动能与势能可以互相转化，而总的机械能保持不变。',
    why: '光滑曲面上支持力与运动方向垂直不做功，只有重力做功：由动能定理 W=½mv₂²−½mv₁²，又 W=mgh₁−mgh₂，移项得 ½mv₂²+mgh₂=½mv₁²+mgh₁，即机械能 E=Ek+Ep 守恒。若存在摩擦，摩擦力做负功，一部分机械能转化为内能 Q，E末=E初−Q，机械能不再守恒但总能量仍守恒。单摆最低点速度 v=√(2gl(1−cosθ))。',
    src: '课本第 92 页 · 第八章 第4节 机械能守恒定律',
  },

  create(ctx) {
    const group = new THREE.Group();
    const root = new THREE.Group();
    group.add(root);
    const plate = inked(new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.006, 0.31), paint(0x2f3e4f)), { width: 0.6 });
    plate.position.set(0, 0.003, 0); root.add(plate);

    const ground = inked(new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.006, 0.11), paint(0xd9e1e8)), { width: 0.4 });
    ground.position.set(-0.15, 0.009, Z0); root.add(ground);
    const ball = inked(new THREE.Mesh(new THREE.SphereGeometry(0.010, 20, 16), new THREE.MeshStandardMaterial({ color: 0xe0912b, roughness: 0.4 })), { width: 0.4 });
    ball.position.set(X0, 0.03, Z0); root.add(ball);
    const rampMesh = new THREE.Mesh(new THREE.BufferGeometry(), paint(0x3b82c4));
    root.add(rampMesh);
    const tagV = ctx.tag('', 'pill').loc(root, -0.15, 0.19, Z0);

    const railBase = inked(new THREE.Mesh(new THREE.BoxGeometry(RAIL_X1 - RAIL_X0 + 0.03, 0.008, 0.036), paint(0xd9e1e8)), { width: 0.4 });
    railBase.position.set((RAIL_X0 + RAIL_X1) / 2, 0.010, Z_HANDLE); root.add(railBase);
    const railBar = new THREE.Mesh(new THREE.BoxGeometry(RAIL_X1 - RAIL_X0 + 0.01, 0.003, 0.008), paint(0x64748b));
    railBar.position.set((RAIL_X0 + RAIL_X1) / 2, 0.0155, Z_HANDLE); root.add(railBar);
    const knobBody = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.022, 24), new THREE.MeshStandardMaterial({ color: 0xff8c38, roughness: 0.35 })), { width: 0.5 });
    knobBody.position.set(xOfH(6), 0.025, Z_HANDLE); root.add(knobBody);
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

    let ui = null, h1 = 6, m = 2, roughIdx = 0, prog = 0, done = false;
    let roughSeg, mSlider, hSlider, readoutApi, rows;
    const records = new Map();
    const fVal = () => (roughIdx === 0 ? 0 : 2);
    const pathLen = () => h1 * 2.0; // 曲面路径长度（m），模型设值
    const finalState = () => slideWithFriction(m, h1, 0, pathLen(), fVal());
    const curState = () => {
      const h = h1 * (1 - prog);
      const Q = fVal() * pathLen() * prog;
      const Ep = potentialEnergy(m, h);
      const Ek = Math.max(0, finalState().Ep1 - Ep - Q);
      return { Ep, Ek, Q, E: Ek + Ep };
    };

    function drawScreen() {
      const s = curState(), fin = finalState();
      sg.clearRect(0, 0, 800, 720);
      sg.fillStyle = '#fcfaf3'; sg.fillRect(0, 0, 800, 720);
      sg.strokeStyle = '#243447'; sg.lineWidth = 4; sg.strokeRect(6, 6, 788, 708);
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 25px sans-serif'; sg.textAlign = 'left';
      sg.fillText('Ek + Ep = 常量（只有重力做功）', 22, 40);
      sg.font = 'bold 19px sans-serif';
      sg.fillText(`m=${m} kg，h₁=${h1.toFixed(1)} m，${roughIdx === 0 ? '光滑（f=0）' : '有阻力（f=2 N）'}`, 24, 78);
      sg.fillText(`此刻 Ep=${s.Ep.toFixed(1)} J，Ek=${s.Ek.toFixed(1)} J，E=${s.E.toFixed(1)} J`, 24, 110);
      sg.fillText(`滑到底：Ep₂=0，Ek₂=${fin.Ek.toFixed(1)} J，耗散 Q=${fin.Q.toFixed(1)} J`, 24, 142);
      // 堆叠柱：初态 / 此刻 / 末态
      const vmax = Math.max(1, fin.Ep1) * 1.15;
      const y0 = 390, maxH = 190;
      const stack = (x, Ep, Ek, Q, label) => {
        const hEp = Ep / vmax * maxH, hEk = Ek / vmax * maxH, hQ = Q / vmax * maxH;
        sg.fillStyle = '#3b82c4'; sg.fillRect(x, y0 - hEp, 110, hEp);
        sg.fillStyle = '#e0912b'; sg.fillRect(x, y0 - hEp - hEk, 110, hEk);
        sg.fillStyle = '#c0392b'; sg.fillRect(x, y0 - hEp - hEk - hQ, 110, hQ);
        sg.fillStyle = '#1e2c3c'; sg.font = '17px sans-serif'; sg.fillText(label, x, y0 + 26);
      };
      stack(90, fin.Ep1, 0, 0, '初态（最高点）');
      stack(320, s.Ep, s.Ek, s.Q, '此刻');
      stack(550, 0, fin.Ek, fin.Q, '末态（最低点）');
      sg.strokeStyle = '#2b3a4a'; sg.lineWidth = 2.5; sg.beginPath(); sg.moveTo(50, y0); sg.lineTo(750, y0); sg.stroke();
      sg.font = 'bold 17px sans-serif';
      sg.fillText('蓝=Ep  橙=Ek  红=耗散 Q', 24, 452);
      sg.fillText(roughIdx === 0 ? '光滑：E 始终不变，重力势能全部转化为动能' : '有阻力：E 减少，减少的部分变成内能 Q', 24, 482);
      sg.font = 'bold 20px sans-serif'; sg.fillText('我的记录', 24, 530);
      [...records.values()].slice(-5).forEach((rec, i) => {
        sg.font = '17px sans-serif';
        sg.fillText(`${rec.cond}：h₁=${rec.h1.toFixed(1)} m → E初=${rec.E0.toFixed(1)} J，E末=${rec.Ef.toFixed(1)} J，Q=${rec.Q.toFixed(1)} J`, 24, 560 + i * 26);
      });
      sg.fillStyle = '#1e2c3c'; sg.font = '17px sans-serif'; sg.fillText(`已记录 ${records.size} 组`, 24, 690);
      scTex.needsUpdate = true;
    }

    function rebuildRamp() {
      const pts = [];
      const N = 40;
      for (let i = 0; i <= N; i++) {
        const u = i / N;
        const px = X0 + (X1 - X0) * u;
        const py = 0.014 + h1 * 0.007 * Math.pow(1 - u, 1.6);
        pts.push(new THREE.Vector3(px, py, Z0));
      }
      rampMesh.geometry.dispose();
      rampMesh.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 44, 0.0012, 6, false);
    }

    function refreshLook() {
      const idx = Math.min(40, Math.floor(prog * 40));
      const u = idx / 40;
      ball.position.set(X0 + (X1 - X0) * u, 0.014 + h1 * 0.007 * Math.pow(1 - u, 1.6) + 0.009, Z0);
      knobBody.position.x = xOfH(h1);
      tagV.text(`E = ${curState().E.toFixed(1)} J · Q = ${curState().Q.toFixed(1)} J`);
    }

    function refreshReadout() {
      if (!readoutApi) return;
      const s = curState(), fin = finalState();
      readoutApi.set('Ep', `${s.Ep.toFixed(1)} J`);
      readoutApi.set('Ek', `${s.Ek.toFixed(1)} J`);
      readoutApi.set('E', `${s.E.toFixed(1)} J`);
      readoutApi.set('Q', `${fin.Q.toFixed(1)} J`);
      readoutApi.set('Ef', `${fin.E.toFixed(1)} J`);
    }

    function guideText() {
      return `当前 h₁=${h1.toFixed(1)} m、m=${m} kg、${roughIdx === 0 ? '光滑曲面' : '有阻力 f=2 N'}。换释放高度与阻力条件，记录机械能是否守恒。`;
    }

    function setH(val, sync = true) {
      h1 = clamp(val, HMIN, HMAX);
      if (sync) hSlider?.set(h1, false);
      rebuildRamp(); refreshLook(); drawScreen(); refreshReadout();
    }
    function setRough(i) { roughIdx = i; roughSeg?.set(i, false); refreshLook(); drawScreen(); refreshReadout(); ui?.status(guideText()); }

    function record() {
      const fin = finalState();
      records.set(`${roughIdx}:${h1}:${m}`, { cond: roughIdx === 0 ? '光滑' : '有阻力', h1, E0: fin.Ep1, Ef: fin.E, Q: fin.Q });
      rows.add([roughIdx === 0 ? '光滑' : '有阻力', `${h1.toFixed(1)} m`, `${fin.Ep1.toFixed(1)} J`, `${fin.E.toFixed(1)} J`, `${fin.Q.toFixed(1)} J`]);
      ui?.status(`已记录：E初=${fin.Ep1.toFixed(1)} J，E末=${fin.E.toFixed(1)} J，耗散 Q=${fin.Q.toFixed(1)} J。`);
      drawScreen(); refreshReadout();
      const conds = new Set([...records.values()].map((x) => x.cond));
      const hs = new Set([...records.values()].map((x) => x.h1));
      if (!done && records.size >= 3 && conds.size >= 2 && hs.size >= 2) {
        done = true; ui?.unlock();
        ui?.observePrediction('只有重力或弹力做功时，动能与势能互相转化而总机械能守恒：½mv₂²+mgh₂=½mv₁²+mgh₁。有摩擦时机械能减少，减少量等于摩擦生热 Q，总能量仍守恒。');
      }
    }

    function reset() {
      records.clear(); done = false; rows?.clear(); h1 = 6; m = 2; roughIdx = 0; prog = 0;
      roughSeg?.set(0, false); mSlider?.set(2, false); hSlider?.set(6, false);
      rebuildRamp(); refreshLook(); drawScreen(); refreshReadout(); ui?.status(guideText()); ui?.relock();
    }

    const pointer = draggable(root, [
      {
        obj: knobBody, plane: 'xy', offset: Z_HANDLE,
        hint: () => `左右拖：改释放高度 h₁（当前 ${h1.toFixed(1)} m）`,
        onDrag(p) { setH(hOfX(p.x)); },
        onEnd() { ui?.status(guideText()); },
      },
    ], {
      tip: ctx.tag('', 'pill'),
      taps: [{ obj: recBtn, hint: '点一下：记录初末机械能与耗散', onTap: () => record() }],
    });

    rebuildRamp(); refreshLook(); drawScreen();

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
        roughSeg = seg('曲面条件', ['光滑（仅重力做功）', '有阻力 f=2 N'], (val, i) => setRough(i), { value: 0 });
        mSlider = slider('小球质量 m', { min: 1, max: 5, step: 0.5, value: m, fmt: (x) => `${x.toFixed(1)} kg`, onInput(val) { m = val; refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText()); } });
        hSlider = slider('释放高度 h₁（也可拖 3D 滑钮）', { min: HMIN, max: HMAX, step: 0.5, value: h1, fmt: (x) => `${x.toFixed(1)} m`, onInput(val) { setH(val, false); panel.status(guideText()); } });
        panel.controls.append(roughSeg.el, mSlider.el, hSlider.el);
        panel.controls.append(buttons([
          { text: '记录当前机械能', onClick: record },
          { text: '一键对比光滑与有阻力', onClick() {
            setRough(0); setH(6); record(); setH(8); record(); setRough(1); record();
          } },
          { text: '全部重做', ghost: true, onClick: reset },
        ]).el);
        panel.controls.append(note('光滑曲面上支持力不做功，只有重力做功：由动能定理与 WG=Ep1−Ep2 得 ½mv₂²+mgh₂=½mv₁²+mgh₁，机械能守恒。有摩擦时摩擦力做负功，一部分机械能转化为内能 Q，E末=E初−Q，机械能不守恒但总能量守恒。单摆、弹簧振子在只有重力或弹力做功时同样守恒。'));
        readoutApi = readout([
          { key: 'Ep', label: '此刻势能 Ep' },
          { key: 'Ek', label: '此刻动能 Ek' },
          { key: 'E', label: '此刻机械能 E', span: true },
          { key: 'Q', label: '滑到底耗散 Q' },
          { key: 'Ef', label: '末态机械能' },
        ]);
        rows = table(['条件', 'h₁', 'E初', 'E末', '耗散 Q']);
        panel.data.append(readoutApi.el, rows.el);
        const srcEl = panel.el.querySelector('.answer .src'); if (srcEl) { srcEl.style.minHeight = '64px'; srcEl.style.paddingRight = '76px'; }
        roughSeg.set(0, false); mSlider.set(2, false); hSlider.set(6, false);
        rebuildRamp(); refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText());
      },
      update(dt) {
        prog = (prog + dt * (window.__lbTimeScale || 1) * 0.32) % 1;
        refreshLook(); drawScreen(); pointer.update(dt);
      },
      debug: {
        get state() { return { h1, m, roughIdx, nRec: records.size, done }; },
        qa: qaFlow(pointer, [
          { name: '真鼠标拖释放高度滑钮到 8 m', drag: knobBody, to: new THREE.Vector3(xOfH(8), 0.025, Z_HANDLE), wait: 1 },
          { name: '点绿钮记录光滑工况', tap: recBtn, wait: 1 },
          { name: '补测另一高度与有阻力工况', run() {
            setH(5); record(); setRough(1); record();
            if (!done) throw Error(`未解锁，记录 ${records.size}`);
          } },
          { name: '掀开课本结论', run() { ui.go(2); ui.el.querySelector('.flap-front').click(); if (!ui.el.querySelector('.flap.open')) throw Error('结论未打开'); } },
        ]),
      },
      dispose() { pointer.dispose(); rampMesh.geometry.dispose(); scTex.dispose(); },
    };
  },
};
