// 选择性必修第二册第 35–36 页，图 2.3-2「导体中产生涡流」。
// 左侧：交变电流通过线圈，下方铁芯中感应出漩涡状涡流；可切换整块铁芯与叠片铁芯；
// 右侧：大屏画涡流损耗随频率的曲线并比较整块/叠片的发热功率。
import * as THREE from 'three';
import { paint, inked } from '../live/ink.js';
import { eddyPower, laminationFactor } from './kit/em2.js';
import { clamp, draggable } from './kit/interact.js';
import { buttons, seg, slider, readout, table, note } from './kit/ui.js';
import { qaFlow } from './kit/chemlesson.js';
import { createLabShell, screenBg, Z_HANDLE } from './kit/labShell.js';

const FMIN = 10, FMAX = 100, FSTEP = 10, B0 = 0.6;
const CORES = ['整块铁芯', '叠片铁芯（4 片）'];
const BX = -0.14, BZ = -0.02;

export default {
  id: 'eddycurrent',
  fig: '图2.3-2',
  title: '导体中产生涡流',
  stampText: '模拟',
  predict: {
    q: '把整块铁芯换成互相绝缘的叠片铁芯，涡流损耗会怎样？',
    options: ['变大', '变小', '不变'],
    answer: 1,
  },
  conclusion: {
    page: 40,
    rect: [220, 159, 530, 221],
    quote: '如果用图表示这样的感应电流，看起来就像水中的漩涡，所以把它叫作涡电流，简称涡流（eddy current）。',
    why: '穿过导体的磁通量变化时，导体内会产生感应电流，形似漩涡，叫涡流。涡流会发热：P 随磁场强弱和交变频率增大而增大（定性 P∝B²f²）。利用涡流可冶炼金属、做电磁炉、探雷；减小涡流可增大铁芯电阻率（用硅钢）或把铁芯做成互相绝缘的叠片，使涡流路径变窄、损耗大幅减小。',
    src: '课本第 36 页 · 第二章 第3节 涡流、电磁阻尼和电磁驱动',
  },

  create(ctx) {
    const sh = createLabShell(ctx, { vMin: FMIN, vMax: FMAX, vInit: 50, tagX: -0.15, tagY: 0.20, tagZ: -0.02 });
    const { root, knobBody, recBtn, sg, tagV } = sh;

    // 整块铁芯
    const solidMat = new THREE.MeshStandardMaterial({ color: 0xc97c4a, roughness: 0.45, emissive: 0xff3b1f, emissiveIntensity: 0 });
    const solid = inked(new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.03, 0.09), solidMat), { width: 0.4 });
    solid.position.set(BX, 0.021, BZ); root.add(solid);

    // 叠片铁芯（4 片，片间留缝）
    const lamMat = new THREE.MeshStandardMaterial({ color: 0xc97c4a, roughness: 0.45, emissive: 0xff3b1f, emissiveIntensity: 0 });
    const slabs = [];
    for (let i = 0; i < 4; i++) {
      const s = inked(new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.006, 0.09), lamMat), { width: 0.4 });
      s.position.set(BX, 0.009 + i * 0.008, BZ); root.add(s); slabs.push(s);
    }
    slabs.forEach((s) => { s.visible = false; });

    // 上方线圈（三匝）
    const coilMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.35, metalness: 0.3 });
    for (const y of [0.072, 0.090, 0.108]) {
      const ring = inked(new THREE.Mesh(new THREE.TorusGeometry(0.046, 0.0055, 10, 40), coilMat), { width: 0.35 });
      ring.rotation.x = Math.PI / 2; ring.position.set(BX, y, BZ); root.add(ring);
    }
    // 铁芯中的涡流圈（俯视的漩涡）
    const eddyMat = new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.2 });
    const eddies = [];
    for (const r of [0.048, 0.032, 0.017]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.0024, 8, 40), eddyMat);
      ring.rotation.x = Math.PI / 2; ring.position.set(BX, 0.0385, BZ); root.add(ring); eddies.push(ring);
    }

    let ui = null, f = 50, coreIdx = 0, done = false, tt = 0, lastDraw = -1;
    let fSlider, readoutApi, rows;
    const records = new Map();
    const lam = () => (coreIdx === 1 ? laminationFactor(4) : 1);
    const relPower = () => (f / FMAX) * (f / FMAX) * lam();       // 以整块、100 Hz 为 1
    const fullPower = () => (f / FMAX) * (f / FMAX);
    const lamPower = () => fullPower() * laminationFactor(4);

    function refreshLook() {
      knobBody.position.x = sh.xOfVal(f);
      solid.visible = coreIdx === 0;
      slabs.forEach((s) => { s.visible = coreIdx === 1; });
      const p = relPower();
      solidMat.emissiveIntensity = coreIdx === 0 ? 1.2 * p : 0;
      lamMat.emissiveIntensity = coreIdx === 1 ? 1.2 * p : 0;
      // 涡流圈：整块时三圈都亮；叠片时只剩小圈（路径受限）
      eddies.forEach((e, i) => {
        const on = coreIdx === 0 || i === 2;
        e.visible = on;
        e.material.opacity = 0.18 + 0.7 * p * (on ? 1 : 0);
      });
      eddyMat.opacity = 0.18 + 0.7 * p;
      tagV.text(`f=${f.toFixed(0)} Hz · ${CORES[coreIdx]} · 相对损耗 ${p.toFixed(2)}`);
    }

    function drawScreen() {
      screenBg(sg, '涡流：P ∝ B²f²');
      sg.textAlign = 'left';
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 19px sans-serif';
      sg.fillText(`交变频率 f = ${f.toFixed(0)} Hz，磁感应强度 B = ${B0.toFixed(1)} T`, 24, 82);
      sg.fillStyle = coreIdx === 0 ? '#b45309' : '#1d4ed8';
      sg.fillText(`铁芯：${CORES[coreIdx]}，相对发热功率 = ${relPower().toFixed(3)}`, 24, 112);
      sg.fillStyle = '#475569'; sg.font = '16px sans-serif';
      sg.fillText('以“整块铁芯、100 Hz”的涡流损耗为 1；叠成 4 片后约为整块的 1/16。', 24, 142);

      // P-f 曲线
      const L = 90, R = 750, BASE = 470, TOP = 210;
      const X = (ff) => L + ((ff - FMIN) / (FMAX - FMIN)) * (R - L);
      const Y = (p) => BASE - p * (BASE - TOP);
      sg.strokeStyle = '#cbd5e1'; sg.lineWidth = 1.5;
      for (let k = 0; k <= 4; k++) {
        const yy = BASE - ((BASE - TOP) * k) / 4;
        sg.beginPath(); sg.moveTo(L, yy); sg.lineTo(R, yy); sg.stroke();
        sg.fillStyle = '#64748b'; sg.font = '13px sans-serif'; sg.textAlign = 'right';
        sg.fillText((k / 4).toFixed(2), L - 8, yy + 5);
      }
      sg.textAlign = 'left';
      sg.strokeStyle = '#2b3a4a'; sg.lineWidth = 2.5;
      sg.beginPath(); sg.moveTo(L, TOP); sg.lineTo(L, BASE); sg.lineTo(R, BASE); sg.stroke();
      sg.fillStyle = '#1e2c3c'; sg.font = '15px sans-serif';
      sg.fillText('相对损耗', L - 6, TOP - 10); sg.fillText('f / Hz', R - 46, BASE + 26);
      // 整块曲线
      sg.strokeStyle = '#d97706'; sg.lineWidth = 3.5; sg.beginPath();
      for (let k = 0; k <= 60; k++) {
        const ff = FMIN + ((FMAX - FMIN) * k) / 60;
        const p = (ff / FMAX) ** 2;
        if (k === 0) sg.moveTo(X(ff), Y(p)); else sg.lineTo(X(ff), Y(p));
      }
      sg.stroke();
      // 叠片曲线
      sg.strokeStyle = '#2563eb'; sg.lineWidth = 3.5; sg.beginPath();
      for (let k = 0; k <= 60; k++) {
        const ff = FMIN + ((FMAX - FMIN) * k) / 60;
        const p = ((ff / FMAX) ** 2) * laminationFactor(4);
        if (k === 0) sg.moveTo(X(ff), Y(p)); else sg.lineTo(X(ff), Y(p));
      }
      sg.stroke();
      // 当前点
      const dot = (p, c) => { sg.fillStyle = c; sg.beginPath(); sg.arc(X(f), Y(p), 6, 0, Math.PI * 2); sg.fill(); };
      dot(fullPower(), '#b45309'); dot(lamPower(), '#1d4ed8');
      sg.fillStyle = '#b45309'; sg.font = 'bold 15px sans-serif'; sg.fillText('整块铁芯', 600, 240);
      sg.fillStyle = '#1d4ed8'; sg.fillText('叠片铁芯', 600, 264);
      // 当前两柱对比
      const bx = 90, bw = 70, by = 700, bh = 110;
      const drawBar = (x, p, col, label) => {
        const hh = Math.max(2, p * bh);
        sg.fillStyle = col; sg.fillRect(x, by - hh, bw, hh);
        sg.fillStyle = '#243447'; sg.font = '14px sans-serif';
        sg.fillText(label, x - 6, by + 18);
        sg.fillText(p.toFixed(3), x + 6, by - hh - 6);
      };
      drawBar(bx, fullPower(), '#f59e0b', '整块');
      drawBar(bx + 130, lamPower(), '#60a5fa', '叠片4片');
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 18px sans-serif';
      sg.fillText(`记录：${records.size} 组`, 400, 660);
      [...records.values()].slice(-3).forEach((rec, i) => {
        sg.font = '15px sans-serif'; sg.fillStyle = '#243447';
        sg.fillText(`${rec.core} f=${rec.f} Hz → 相对损耗 ${rec.p.toFixed(3)}`, 400, 690 + i * 22);
      });
      sh.flush();
    }

    function refreshReadout() {
      if (!readoutApi) return;
      readoutApi.set('f', `${f.toFixed(0)} Hz`);
      readoutApi.set('core', CORES[coreIdx]);
      readoutApi.set('p', relPower().toFixed(3));
      readoutApi.set('n', `${records.size} 组`);
    }

    function guideText() {
      return `f=${f.toFixed(0)} Hz，${CORES[coreIdx]}：相对涡流损耗 ${relPower().toFixed(3)}。拖滑钮改频率、切换铁芯并记录。`;
    }

    function setF(val, sync = true) {
      f = clamp(Math.round(val / FSTEP) * FSTEP, FMIN, FMAX);
      if (sync) fSlider?.set(f, false);
      refreshLook(); drawScreen(); refreshReadout();
    }
    function setCore(i, sync = true) {
      coreIdx = i; if (sync) coreSeg?.set(i, false);
      refreshLook(); drawScreen(); refreshReadout();
    }

    function record() {
      records.set(`${coreIdx}:${f}`, { core: CORES[coreIdx], f, p: relPower() });
      rows.add([CORES[coreIdx], `${f} Hz`, relPower().toFixed(3)]);
      ui?.status(`已记录：${CORES[coreIdx]}，f=${f} Hz，相对损耗 ${relPower().toFixed(3)}。`);
      drawScreen(); refreshReadout();
      const rs = [...records.values()];
      const cores = new Set(rs.map((r) => r.core));
      if (!done && rs.length >= 3 && cores.size >= 2 && rs.some((r) => r.f >= 85) && rs.some((r) => r.f <= 60)) {
        done = true; ui?.unlock();
        ui?.observePrediction('涡流损耗随磁场和交变频率增大而增大（P∝B²f²）；用互相绝缘的叠片铁芯可使涡流路径变窄、损耗大幅减小。');
      }
    }

    let coreSeg = null;

    function reset() {
      records.clear(); done = false; rows?.clear(); f = 50; coreIdx = 0;
      coreSeg?.set(0, false); fSlider?.set(50, false);
      refreshLook(); drawScreen(); refreshReadout(); ui?.status(guideText()); ui?.relock();
    }

    const pointer = draggable(root, [
      {
        obj: knobBody, plane: 'xy', offset: Z_HANDLE,
        hint: () => `左右拖：改交变频率 f（当前 ${f.toFixed(0)} Hz）`,
        onDrag(p) { setF(sh.valOfX(p.x)); },
        onEnd() { ui?.status(guideText()); },
      },
    ], {
      tip: ctx.tag('', 'pill'),
      taps: [{ obj: recBtn, hint: '点一下：记录当前损耗', onTap: () => record() }],
    });

    refreshLook(); drawScreen();

    return {
      group: sh.group, card: false, toggles: [], reset,
      size: { w: 0.68, d: 0.32, h: 0.28 },
      view: { elev: 24, azim: 3, margin: 1.05 },
      pointer: {
        items: () => pointer.items(),
        down(ray, e) { const ok = pointer.down(ray, e); if (ok && ui?.step === 0) ui.go(1); return ok; },
        move: (ray, e) => pointer.move(ray, e),
        up: (ray, e) => pointer.up(ray, e),
      },
      mount(panel) {
        ui = panel;
        coreSeg = seg('铁芯', CORES, (val, i) => { setCore(i); panel.status(guideText()); }, { value: 0 });
        fSlider = slider('交变频率 f（也可拖 3D 滑钮）', { min: FMIN, max: FMAX, step: FSTEP, value: f, fmt: (x) => `${x.toFixed(0)} Hz`, onInput(val) { setF(val, false); panel.status(guideText()); } });
        panel.controls.append(coreSeg.el, fSlider.el);
        panel.controls.append(buttons([
          { text: '记录当前损耗', onClick: record },
          { text: '一键测三组', onClick() { setCore(0); setF(100, true); record(); setCore(1); record(); setCore(0); setF(50, true); record(); } },
          { text: '全部重做', ghost: true, onClick: reset },
        ]).el);
        panel.controls.append(note('穿过导体的磁通量变化时，导体内会产生漩涡状的感应电流——涡流。涡流损耗随磁场强弱和交变频率增大而增大；把整块铁芯换成互相绝缘的叠片（或用电阻率大的硅钢），涡流路径变窄，损耗大幅减小。'));
        readoutApi = readout([
          { key: 'f', label: '交变频率 f' },
          { key: 'core', label: '铁芯' },
          { key: 'p', label: '相对损耗' },
          { key: 'n', label: '记录组数' },
        ]);
        rows = table(['铁芯', 'f', '相对损耗']);
        panel.data.append(readoutApi.el, rows.el);
        const srcEl = panel.el.querySelector('.answer .src'); if (srcEl) { srcEl.style.minHeight = '64px'; srcEl.style.paddingRight = '76px'; }
        coreSeg.set(0, false); fSlider.set(50, false);
        refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText());
      },
      update(dt) {
        pointer.update(dt);
        tt += dt;
        refreshLook();
        const k = Math.floor(tt * 20);
        if (k !== lastDraw) { lastDraw = k; drawScreen(); refreshReadout(); }
      },
      debug: {
        get state() { return { f, coreIdx, nRec: records.size, done }; },
        qa: qaFlow(pointer, [
          { name: '真鼠标拖滑钮到 f=90 Hz', drag: knobBody, to: new THREE.Vector3(sh.xOfVal(90), 0.025, Z_HANDLE), wait: 0.8 },
          { name: '点绿钮记录（整块）', tap: recBtn, wait: 0.8 },
          { name: '补测叠片与低频', run() {
            setCore(1, true); record(); setCore(0, true); setF(50, true); record();
            if (!done) throw Error(`未解锁，记录 ${records.size}`);
          } },
          { name: '掀开课本结论', run() { ui.go(2); ui.el.querySelector('.flap-front').click(); if (!ui.el.querySelector('.flap.open')) throw Error('结论未打开'); } },
        ]),
      },
      dispose() { pointer.dispose(); sh.dispose(); },
    };
  },
};
