// 选择性必修第一册第 79–82 页，图 3.5-2「多普勒效应的模拟实验」。
// 左侧：水面上的波源沿直线匀速前进，每过一个周期发出一圈水波；
// 前方波面被挤密、后方波面被拉疏。右侧大屏画 f'-u 曲线并核算公式。
import * as THREE from 'three';
import { paint, inked } from '../live/ink.js';
import { dopplerFreq } from './kit/vibrations.js';
import { clamp, draggable } from './kit/interact.js';
import { buttons, slider, readout, table, note } from './kit/ui.js';
import { qaFlow } from './kit/chemlesson.js';
import { createLabShell, screenBg, Z_HANDLE } from './kit/labShell.js';

const VS = 340, F0 = 500;
const UMIN = 0, UMAX = 200, USTEP = 10;
const VW = 0.085;                    // 3D 世界里的波速（单位/秒）
const EMIT = 0.26;                   // 每 0.26 s 发一圈（对应波源周期）
const RMAX = 0.15;
const SX0 = -0.155, SX1 = 0.065, SZ = -0.02, SY = 0.018;
const WY = 0.012;                    // 水波环所在高度

export default {
  id: 'doppler',
  fig: '图3.5-2',
  title: '多普勒效应的模拟实验',
  stampText: '模拟',
  predict: {
    q: '波源朝观察者运动时，观察者接收到的频率会怎样？',
    options: ['变高', '变低', '不变'],
    answer: 0,
  },
  conclusion: {
    page: 84,
    rect: [220, 413, 530, 494],
    quote: '当波源与观察者相互接近时，1 s 内通过观察者的波峰（或密部）的数目增加，观测到的频率增加；反之，当波源与观察者相互远离时，观测到的频率变小。',
    why: '波源相对介质以速度 u 运动时，前方波长被压缩为 λ′=(v−u)/f0，后方被拉长为 λ″=(v+u)/f0；波速 v 由介质决定不变，所以前方接收频率 f′=f0·v/(v−u) 变高，后方 f″=f0·v/(v+u) 变低。波源与观察者相互接近（无论谁在动）时接收频率变高，相互远离时变低。',
    src: '课本第 80 页 · 第三章 第5节 多普勒效应',
  },

  create(ctx) {
    const sh = createLabShell(ctx, { vMin: UMIN, vMax: UMAX, vInit: 0, tagX: -0.15, tagY: 0.20, tagZ: -0.02 });
    const { root, knobBody, recBtn, sg, tagV } = sh;

    // 水面（水波槽）
    const water = inked(new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.006, 0.18), paint(0x9fc9e8)), { width: 0.45 });
    water.position.set(-0.075, 0.0095, SZ); root.add(water);
    // 波源轨道
    const track = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.0022, 0.006), paint(0x64748b));
    track.position.set((SX0 + SX1) / 2, 0.0135, SZ); root.add(track);

    // 波源（红色小球 + 小杆）
    const srcMat = new THREE.MeshStandardMaterial({ color: 0xd9534f, roughness: 0.35 });
    const source = inked(new THREE.Mesh(new THREE.SphereGeometry(0.010, 18, 14), srcMat), { width: 0.45 });
    source.position.set(SX0, SY, SZ); root.add(source);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.0022, 0.0022, 0.012, 10), paint(0x7f1d1d));
    stem.position.set(0, -0.012, 0); source.add(stem);

    // 两位观察者：前方（右）与后方（左）
    const mkObs = (x, color) => {
      const m = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.007, 0.030, 14), new THREE.MeshStandardMaterial({ color, roughness: 0.4 })), { width: 0.35 });
      m.position.set(x, 0.021, SZ); root.add(m); return m;
    };
    const obsFront = mkObs(0.100, 0x2f9e6e);
    const obsBack = mkObs(-0.205, 0x3b82c4);
    const tagF = ctx.tag('前方观察者', 'pill').loc(root, 0.100, 0.052, SZ);
    const tagB = ctx.tag('后方观察者', 'pill').loc(root, -0.205, 0.052, SZ);

    const rings = [];   // { mesh, x0, born }
    let ui = null, u = 0, sx = SX0, tt = 0, nextEmit = 0.15, done = false, lastDraw = -1;
    let uSlider, readoutApi, rows;
    const records = new Map();

    const mach = () => u / VS;
    const fFront = () => dopplerFreq(F0, VS, 0, u);
    const fBack = () => dopplerFreq(F0, VS, 0, -u);
    const lamFront = () => ((VS - u) / F0);
    const lamBack = () => ((VS + u) / F0);

    function ringMesh() {
      const geo = new THREE.TorusGeometry(1, 0.018, 8, 48);
      const mat = new THREE.MeshBasicMaterial({ color: 0x2563eb, transparent: true, opacity: 0.72 });
      const m = new THREE.Mesh(geo, mat);
      m.rotation.x = -Math.PI / 2;
      return m;
    }

    function clearRings() {
      for (const r of rings) { root.remove(r.mesh); r.mesh.geometry.dispose(); r.mesh.material.dispose(); }
      rings.length = 0;
    }

    function spawnRing() {
      const r = ringMesh();
      r.position.set(sx, WY, SZ);
      r.scale.set(0.004, 0.004, 0.004);
      root.add(r);
      rings.push({ mesh: r, x0: sx, born: tt });
    }

    function stepWorld(dt) {
      const uW = (u / VS) * VW;
      sx += uW * dt;
      if (sx > SX1) { sx = SX0; clearRings(); nextEmit = tt + 0.18; }
      source.position.x = sx;
      if (tt >= nextEmit) { spawnRing(); nextEmit = tt + EMIT; }
      for (let i = rings.length - 1; i >= 0; i--) {
        const r = rings[i];
        const rad = VW * (tt - r.born);
        if (rad > RMAX) {
          root.remove(r.mesh); r.mesh.geometry.dispose(); r.mesh.material.dispose();
          rings.splice(i, 1); continue;
        }
        const sc = Math.max(0.003, rad); r.mesh.scale.set(sc, sc, sc);
        r.mesh.material.opacity = 0.75 * (1 - rad / RMAX) + 0.15;
      }
    }

    function drawScreen() {
      screenBg(sg, '多普勒效应（声波 v=340 m/s）');
      sg.textAlign = 'left';
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 20px sans-serif';
      sg.fillText(`波源频率 f0 = ${F0} Hz，波源速度 u = ${u.toFixed(0)} m/s（u/v=${mach().toFixed(2)}）`, 24, 82);
      sg.fillStyle = '#b03a2e'; sg.font = 'bold 19px sans-serif';
      sg.fillText(`前方 f′ = f0·v/(v−u) = ${fFront().toFixed(1)} Hz（变高）`, 24, 118);
      sg.fillStyle = '#1d4ed8';
      sg.fillText(`后方 f″ = f0·v/(v+u) = ${fBack().toFixed(1)} Hz（变低）`, 24, 150);
      sg.fillStyle = '#243447'; sg.font = '16px sans-serif';
      sg.fillText(`前方波长 λ′=(v−u)/f0=${lamFront().toFixed(3)} m；后方 λ″=(v+u)/f0=${lamBack().toFixed(3)} m`, 24, 182);

      // 曲线图：f'-u
      const L = 86, R = 770, T0 = 232, H = 250, B = T0 + H;
      const FMIN = 250, FMAX = 1300;
      const X = (uu) => L + (uu / UMAX) * (R - L);
      const Y = (ff) => B - ((ff - FMIN) / (FMAX - FMIN)) * H;
      sg.strokeStyle = '#cbd5e1'; sg.lineWidth = 1.5;
      for (let k = 0; k <= 4; k++) {
        const ff = FMIN + ((FMAX - FMIN) * k) / 4;
        sg.beginPath(); sg.moveTo(L, Y(ff)); sg.lineTo(R, Y(ff)); sg.stroke();
        sg.fillStyle = '#64748b'; sg.font = '14px sans-serif'; sg.textAlign = 'right';
        sg.fillText(`${Math.round(ff)}`, L - 8, Y(ff) + 5);
      }
      sg.textAlign = 'left';
      sg.strokeStyle = '#2b3a4a'; sg.lineWidth = 2.5;
      sg.beginPath(); sg.moveTo(L, T0); sg.lineTo(L, B); sg.lineTo(R, B); sg.stroke();
      sg.fillStyle = '#1e2c3c'; sg.font = '16px sans-serif';
      sg.fillText('f / Hz', L - 6, T0 - 10); sg.fillText('u / (m·s⁻¹)', R - 96, B + 28);
      sg.fillStyle = '#64748b'; sg.font = '15px sans-serif';
      sg.fillText(`f0=${F0} Hz（虚线）`, 92, Y(F0) - 8);
      // f0 参考线
      sg.strokeStyle = '#94a3b8'; sg.lineWidth = 2; sg.setLineDash([7, 6]);
      sg.beginPath(); sg.moveTo(L, Y(F0)); sg.lineTo(R, Y(F0)); sg.stroke(); sg.setLineDash([]);
      // 前方曲线（红）
      sg.strokeStyle = '#d9534f'; sg.lineWidth = 3.5; sg.beginPath();
      for (let k = 0; k <= 100; k++) {
        const uu = (UMAX * k) / 100; const ff = dopplerFreq(F0, VS, 0, uu);
        if (k === 0) sg.moveTo(X(uu), Y(ff)); else sg.lineTo(X(uu), Y(ff));
      }
      sg.stroke();
      // 后方曲线（蓝）
      sg.strokeStyle = '#2563eb'; sg.lineWidth = 3.5; sg.beginPath();
      for (let k = 0; k <= 100; k++) {
        const uu = (UMAX * k) / 100; const ff = dopplerFreq(F0, VS, 0, -uu);
        if (k === 0) sg.moveTo(X(uu), Y(ff)); else sg.lineTo(X(uu), Y(ff));
      }
      sg.stroke();
      // 当前点
      const dot = (ff, color) => {
        sg.fillStyle = color; sg.beginPath(); sg.arc(X(u), Y(clamp(ff, FMIN, FMAX)), 6, 0, Math.PI * 2); sg.fill();
      };
      dot(fFront(), '#b03a2e'); dot(fBack(), '#1d4ed8');
      sg.fillStyle = '#b03a2e'; sg.font = 'bold 15px sans-serif'; sg.fillText('前方（接近）', 610, 262);
      sg.fillStyle = '#1d4ed8'; sg.fillText('后方（远离）', 610, 286);

      // 记录
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 20px sans-serif'; sg.fillText('我的记录', 24, 530);
      sg.font = '16px sans-serif';
      [...records.values()].slice(-4).forEach((rec, i) => {
        sg.fillStyle = '#243447';
        sg.fillText(`u=${rec.u} m/s：f′=${rec.ff.toFixed(0)} Hz，f″=${rec.fb.toFixed(0)} Hz`, 24, 562 + i * 27);
      });
      sg.fillStyle = '#1e2c3c'; sg.fillText(`已记录 ${records.size} 组（含静止与高速）`, 24, 682);
      sg.fillStyle = '#64748b'; sg.font = '15px sans-serif';
      sg.fillText('波速 v 由介质决定不变；波源前进使前方波面挤密、后方波面拉疏。', 24, 712);
      sh.flush();
    }

    function refreshLook() {
      knobBody.position.x = sh.xOfVal(u);
      tagV.text(`u=${u.toFixed(0)} m/s · f′=${fFront().toFixed(0)} Hz · f″=${fBack().toFixed(0)} Hz`);
    }

    function refreshReadout() {
      if (!readoutApi) return;
      readoutApi.set('u', `${u.toFixed(0)} m/s`);
      readoutApi.set('mach', `${mach().toFixed(2)}`);
      readoutApi.set('ff', `${fFront().toFixed(1)} Hz`);
      readoutApi.set('fb', `${fBack().toFixed(1)} Hz`);
      readoutApi.set('n', `${records.size} 组`);
    }

    function guideText() {
      return `波源 f0=${F0} Hz 向右运动，u=${u.toFixed(0)} m/s：前方 f′=${fFront().toFixed(1)} Hz 变高，后方 f″=${fBack().toFixed(1)} Hz 变低。拖滑钮改波源速度并记录。`;
    }

    function setU(val, sync = true) {
      u = clamp(val, UMIN, UMAX);
      if (sync) uSlider?.set(u, false);
      refreshLook(); drawScreen(); refreshReadout();
    }

    function record() {
      records.set(u, { u, ff: fFront(), fb: fBack() });
      rows.add([`${u.toFixed(0)} m/s`, mach().toFixed(2), `${fFront().toFixed(0)} Hz`, `${fBack().toFixed(0)} Hz`]);
      ui?.status(`已记录 u=${u.toFixed(0)} m/s：f′=${fFront().toFixed(1)} Hz，f″=${fBack().toFixed(1)} Hz。`);
      drawScreen(); refreshReadout();
      const us = [...records.keys()];
      if (!done && records.size >= 3 && Math.max(...us) >= 160 && us.includes(0)) {
        done = true; ui?.unlock();
        ui?.observePrediction('波源靠近时接收频率变高（f′=f0·v/(v−u)），远离时变低（f″=f0·v/(v+u)）；波速由介质决定不变，变化的是波长与接收频率。');
      }
    }

    function reset() {
      records.clear(); done = false; rows?.clear(); u = 0; sx = SX0; tt = 0; nextEmit = 0.15;
      clearRings(); uSlider?.set(0, false);
      refreshLook(); drawScreen(); refreshReadout(); ui?.status(guideText()); ui?.relock();
    }

    const pointer = draggable(root, [
      {
        obj: knobBody, plane: 'xy', offset: Z_HANDLE,
        hint: () => `左右拖：改波源速度 u（当前 ${u.toFixed(0)} m/s）`,
        onDrag(p) { setU(sh.valOfX(p.x)); },
        onEnd() { ui?.status(guideText()); },
      },
    ], {
      tip: ctx.tag('', 'pill'),
      taps: [{ obj: recBtn, hint: '点一下：记录 f′ 与 f″', onTap: () => record() }],
    });

    refreshLook(); drawScreen();

    return {
      group: sh.group, card: false, toggles: [], reset,
      size: { w: 0.68, d: 0.32, h: 0.26 },
      view: { elev: 26, azim: 4, margin: 1.05 },
      pointer: {
        items: () => pointer.items(),
        down(ray, e) { const ok = pointer.down(ray, e); if (ok && ui?.step === 0) ui.go(1); return ok; },
        move: (ray, e) => pointer.move(ray, e),
        up: (ray, e) => pointer.up(ray, e),
      },
      mount(panel) {
        ui = panel;
        uSlider = slider('波源速度 u（也可拖 3D 滑钮）', { min: UMIN, max: UMAX, step: USTEP, value: u, fmt: (x) => `${x.toFixed(0)} m/s`, onInput(val) { setU(val, false); panel.status(guideText()); } });
        panel.controls.append(uSlider.el);
        panel.controls.append(buttons([
          { text: '记录 f′ 与 f″', onClick: record },
          { text: '一键测三组', onClick() { setU(0, true); record(); setU(100, true); record(); setU(200, true); record(); } },
          { text: '全部重做', ghost: true, onClick: reset },
        ]).el);
        panel.controls.append(note('波源相对介质运动时，前方波长 λ′=(v−u)/f0 被压缩，后方 λ″=(v+u)/f0 被拉长；介质中波速 v 不变。所以前方接收频率 f′=f0·v/(v−u) 变高、后方 f″=f0·v/(v+u) 变低。相互接近时变高、相互远离时变低，与谁在运动无关。'));
        readoutApi = readout([
          { key: 'u', label: '波源速度 u' },
          { key: 'mach', label: 'u/v' },
          { key: 'ff', label: '前方 f′' },
          { key: 'fb', label: '后方 f″' },
          { key: 'n', label: '记录组数' },
        ]);
        rows = table(['u', 'u/v', '前方 f′', '后方 f″']);
        panel.data.append(readoutApi.el, rows.el);
        const srcEl = panel.el.querySelector('.answer .src'); if (srcEl) { srcEl.style.minHeight = '64px'; srcEl.style.paddingRight = '76px'; }
        uSlider.set(0, false);
        refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText());
      },
      update(dt) {
        pointer.update(dt);
        tt += dt;
        stepWorld(dt);
        refreshLook();
        const k = Math.floor(tt * 20);
        if (k !== lastDraw) { lastDraw = k; drawScreen(); refreshReadout(); }
      },
      debug: {
        get state() { return { u, nRec: records.size, done }; },
        qa: qaFlow(pointer, [
          { name: '真鼠标拖滑钮到 u=200 m/s', drag: knobBody, to: new THREE.Vector3(sh.xOfVal(200), 0.025, Z_HANDLE), wait: 0.8 },
          { name: '点绿钮记录', tap: recBtn, wait: 0.8 },
          { name: '补测静止与中速', run() {
            setU(0, true); record(); setU(100, true); record();
            if (!done) throw Error(`未解锁，记录 ${records.size}`);
          } },
          { name: '掀开课本结论', run() { ui.go(2); ui.el.querySelector('.flap-front').click(); if (!ui.el.querySelector('.flap.open')) throw Error('结论未打开'); } },
        ]),
      },
      dispose() { clearRings(); pointer.dispose(); sh.dispose(); },
    };
  },
};
