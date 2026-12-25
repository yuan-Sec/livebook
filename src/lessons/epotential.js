// 必修第三册第 26–28 页，图 10.1-1（重力场与匀强电场中沿不同路径做功的对照）。
// 左侧：匀强电场中电荷 q 沿直线/折线/曲线从 A 到 B，拖进度滑钮看静电力做功；
// 右侧：大屏画 W=qEd 与 Ep=qφ，验证静电力做功与路径无关、ΔEp=−W。
import * as THREE from 'three';
import { paint, inked } from '../live/ink.js';
import { fieldWork, electricPotentialEnergy } from './kit/electrostatics.js';
import { clamp, draggable } from './kit/interact.js';
import { buttons, seg, slider, readout, table, note } from './kit/ui.js';
import { qaFlow } from './kit/chemlesson.js';
import { createLabShell, screenBg, Z_HANDLE } from './kit/labShell.js';

const QS = [-3, -1, 1, 3]; // 单位 10⁻⁶ C
const X0 = -0.245, X1 = -0.055, Z0 = -0.02, Y0 = 0.014;

export default {
  id: 'epotential',
  fig: '图10.1-1',
  title: '重力场与匀强电场做功对照',
  stampText: '模拟',
  predict: {
    q: '匀强电场中把电荷从 A 移到 B，沿直线与沿曲线静电力做功是否相同？',
    options: ['直线更大', '曲线更大', '相同'],
    answer: 2,
  },
  conclusion: {
    page: 31,
    rect: [67, 725, 380, 765],
    quote: '静电力做功的多少与路径无关，只与电荷在电场中的始、末位置有关。',
    why: '把任意曲线分成许多小段，垂直电场方向移动时静电力不做功，沿电场方向位移之和为 d，故 WAB=qEd，只由初末位置决定。与重力做功类似，可定义电势能 Ep=qφ，静电力做功等于电势能的减少：WAB=EpA−EpB=−ΔEp。φ=Ep/q，与试探电荷无关。',
    src: '课本第 27 页 · 第十章 第1节 电势能和电势',
  },

  create(ctx) {
    const sh = createLabShell(ctx, { vMin: 0, vMax: 1, vInit: 0 });
    const { root, knobBody, recBtn, sg, tagV } = sh;
    const board = inked(new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.006, 0.15), paint(0xd9e1e8)), { width: 0.4 });
    board.position.set(-0.15, 0.009, Z0); root.add(board);
    for (let i = 0; i < 5; i++) {
      const arrow = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.002, 0.002), paint(0x8fa6bd));
      arrow.position.set(-0.20 + i * 0.03, 0.014, Z0 - 0.055); root.add(arrow);
    }
    const charge = inked(new THREE.Mesh(new THREE.SphereGeometry(0.009, 18, 14), new THREE.MeshStandardMaterial({ color: 0xe0912b, roughness: 0.4 })), { width: 0.4 });
    root.add(charge);
    const markA = new THREE.Mesh(new THREE.BoxGeometry(0.003, 0.012, 0.012), paint(0x2f9e6e));
    markA.position.set(X0, 0.016, Z0); root.add(markA);
    const markB = new THREE.Mesh(new THREE.BoxGeometry(0.003, 0.012, 0.012), paint(0xc0392b));
    markB.position.set(X1, 0.016, Z0); root.add(markB);
    const pathLine = new THREE.Mesh(new THREE.BufferGeometry(), paint(0x3b82c4));
    root.add(pathLine);

    let ui = null, pathIdx = 0, qIdx = 2, E = 300, d = 0.3, prog = 0, done = false;
    let pathSeg, qSeg, eSlider, dSlider, readoutApi, rows;
    const records = new Map();
    const q = () => QS[qIdx] * 1e-6;
    const W = () => fieldWork(q(), E, d);
    const phiA = 0, phiB = () => -E * d;
    const EpA = () => electricPotentialEnergy(q(), phiA);
    const EpB = () => electricPotentialEnergy(q(), phiB());

    function pathPoint(u) {
      const x = X0 + (X1 - X0) * u;
      const z = Z0 + (pathIdx === 0 ? 0 : pathIdx === 1
        ? (u < 0.5 ? -0.045 * (u * 2) : -0.045 * (2 - u * 2))
        : -0.05 * Math.sin(u * Math.PI));
      return new THREE.Vector3(x, Y0 + 0.012, z);
    }

    function rebuildPath() {
      const pts = [];
      for (let i = 0; i <= 40; i++) pts.push(pathPoint(i / 40));
      pathLine.geometry.dispose();
      pathLine.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 42, 0.0012, 6, false);
    }

    function drawScreen() {
      screenBg(sg, 'WAB = qEd = EpA − EpB（与路径无关）');
      sg.font = 'bold 19px sans-serif';
      sg.fillText(`q=${q() > 0 ? '+' : ''}${(q() / 1e-6).toFixed(0)} µC，E=${E} N/C，沿场方向 d=${d.toFixed(2)} m`, 24, 78);
      sg.fillText(`WAB = ${W().toFixed(4)} J；ΔEp = EpB − EpA = ${(EpB() - EpA()).toFixed(4)} J`, 24, 110);
      sg.fillText(`φA=${phiA} V，φB=${phiB().toFixed(1)} V；EpA=${EpA().toFixed(4)} J，EpB=${EpB().toFixed(4)} J`, 24, 142);
      // 三条路径示意
      const GX = 120, GY = 250, GW = 560;
      sg.strokeStyle = '#2b3a4a'; sg.lineWidth = 2.5;
      sg.beginPath(); sg.moveTo(GX, GY); sg.lineTo(GX + GW, GY); sg.stroke();
      sg.font = 'bold 17px sans-serif'; sg.fillText('A', GX - 28, GY + 6); sg.fillText('B', GX + GW + 8, GY + 6);
      sg.fillText('E →', GX + 20, GY - 86);
      [0, 1, 2].forEach((p) => {
        sg.strokeStyle = p === pathIdx ? '#d9534f' : '#a9b7c6'; sg.lineWidth = p === pathIdx ? 5 : 2;
        sg.beginPath();
        for (let i = 0; i <= 40; i++) {
          const u = i / 40;
          const off = p === 0 ? 0 : p === 1 ? Math.sin(u * Math.PI) * 70 : Math.sin(u * Math.PI) * 100;
          const x = GX + GW * u, y = GY - off;
          if (i === 0) sg.moveTo(x, y); else sg.lineTo(x, y);
        }
        sg.stroke();
      });
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 18px sans-serif'; sg.fillText('直线 / 折线 / 曲线：WAB 相同', 24, 385);
      sg.fillText('我的记录', 24, 440);
      [...records.values()].slice(-7).forEach((rec, i) => {
        sg.font = '17px sans-serif';
        sg.fillText(`${rec.path}：q=${rec.q} µC d=${rec.d.toFixed(2)} m → W=${rec.W.toFixed(4)} J，ΔEp=${(-rec.W).toFixed(4)} J`, 24, 470 + i * 28);
      });
      sg.fillStyle = '#1e2c3c'; sg.font = '17px sans-serif'; sg.fillText(`已记录 ${records.size} 组`, 24, 690);
      sh.flush();
    }

    function refreshLook() {
      charge.position.copy(pathPoint(prog));
      charge.material.color.set(q() > 0 ? 0xe0912b : 0x3b82c4);
      knobBody.position.x = sh.xOfVal(prog);
      tagV.text(`WAB = ${W().toFixed(4)} J · ΔEp = ${(-W()).toFixed(4)} J`);
    }

    function refreshReadout() {
      if (!readoutApi) return;
      readoutApi.set('W', `${W().toFixed(4)} J`);
      readoutApi.set('dEp', `${(-W()).toFixed(4)} J`);
      readoutApi.set('phiB', `${phiB().toFixed(1)} V`);
      readoutApi.set('Ep', `${EpB().toFixed(4)} J`);
      readoutApi.set('n', `${records.size} 组`);
    }

    function guideText() {
      return `当前${['直线', '折线', '曲线'][pathIdx]}路径，q=${(q() / 1e-6).toFixed(0)} µC，E=${E} N/C，d=${d.toFixed(2)} m。换路径与电荷正负并记录。`;
    }

    function setProg(val, sync = true) {
      prog = clamp(val, 0, 1);
      if (sync) knobBody.position.x = sh.xOfVal(prog);
      refreshLook();
    }
    function setPath(i) { pathIdx = i; pathSeg?.set(i, false); rebuildPath(); refreshLook(); drawScreen(); refreshReadout(); ui?.status(guideText()); }

    function record() {
      records.set(`${pathIdx}:${qIdx}:${E}:${d}`, { path: ['直线', '折线', '曲线'][pathIdx], q: QS[qIdx], d, W: W() });
      rows.add([['直线', '折线', '曲线'][pathIdx], `${QS[qIdx]} µC`, `${E} N/C`, `${d.toFixed(2)} m`, `${W().toFixed(4)} J`]);
      ui?.status(`已记录：WAB=${W().toFixed(4)} J，ΔEp=${(-W()).toFixed(4)} J。`);
      drawScreen(); refreshReadout();
      const ps = new Set([...records.values()].map((x) => x.path));
      const qs = new Set([...records.values()].map((x) => Math.sign(x.q)));
      if (!done && records.size >= 3 && ps.size >= 2 && qs.size >= 2) {
        done = true; ui?.unlock();
        ui?.observePrediction('静电力做功 WAB=qEd 只与电荷始末位置有关，与路径无关；静电力做功等于电势能的减少 WAB=EpA−EpB=−ΔEp。');
      }
    }

    function reset() {
      records.clear(); done = false; rows?.clear(); pathIdx = 0; qIdx = 2; E = 300; d = 0.3; prog = 0;
      pathSeg?.set(0, false); qSeg?.set(2, false); eSlider?.set(300, false); dSlider?.set(0.3, false);
      rebuildPath(); refreshLook(); drawScreen(); refreshReadout(); ui?.status(guideText()); ui?.relock();
    }

    const pointer = draggable(root, [
      {
        obj: knobBody, plane: 'xy', offset: Z_HANDLE,
        hint: () => `左右拖：推进电荷沿路径运动（当前 ${(prog * 100).toFixed(0)}%）`,
        onDrag(p) { setProg(sh.valOfX(p.x)); },
        onEnd() { ui?.status(guideText()); },
      },
    ], {
      tip: ctx.tag('', 'pill'),
      taps: [{ obj: recBtn, hint: '点一下：记录静电力做功与电势能变化', onTap: () => record() }],
    });

    rebuildPath(); refreshLook(); drawScreen();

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
        pathSeg = seg('运动路径', ['直线 AB', '折线 AMB', '曲线 ANB'], (val, i) => setPath(i), { value: 0 });
        qSeg = seg('试探电荷 q', QS.map((x) => `${x > 0 ? '+' : ''}${x} µC`), (val, i) => { qIdx = i; refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText()); }, { value: 2 });
        eSlider = slider('匀强电场强度 E', { min: 100, max: 500, step: 50, value: E, fmt: (x) => `${x} N/C`, onInput(val) { E = val; refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText()); } });
        dSlider = slider('A→B 沿场方向距离 d', { min: 0.1, max: 0.5, step: 0.05, value: d, fmt: (x) => `${x.toFixed(2)} m`, onInput(val) { d = val; refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText()); } });
        panel.controls.append(pathSeg.el, qSeg.el, eSlider.el, dSlider.el);
        panel.controls.append(buttons([
          { text: '记录当前做功与势能变化', onClick: record },
          { text: '一键对比三路径与正负电荷', onClick() {
            setPath(0); record(); setPath(1); record(); qSeg.set(0, true); setPath(2); record();
          } },
          { text: '全部重做', ghost: true, onClick: reset },
        ]).el);
        panel.controls.append(note('把曲线分成许多小段，垂直场强方向小段静电力不做功，沿场强方向位移之和为 d，所以 WAB=qEd，与路径无关。定义电势能 Ep=qφ，静电力做功等于电势能的减少：WAB=EpA−EpB=−ΔEp；电势 φ=Ep/q 由电场本身决定。'));
        readoutApi = readout([
          { key: 'W', label: '静电力做功 WAB' },
          { key: 'dEp', label: '电势能变化 ΔEp' },
          { key: 'phiB', label: 'B 点电势 φB' },
          { key: 'Ep', label: 'B 点电势能 EpB' },
          { key: 'n', label: '记录组数' },
        ]);
        rows = table(['路径', '电荷 q', '场强 E', '沿场距离 d', 'WAB']);
        panel.data.append(readoutApi.el, rows.el);
        const srcEl = panel.el.querySelector('.answer .src'); if (srcEl) { srcEl.style.minHeight = '64px'; srcEl.style.paddingRight = '76px'; }
        pathSeg.set(0, false); qSeg.set(2, false); eSlider.set(300, false); dSlider.set(0.3, false);
        rebuildPath(); refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText());
      },
      update(dt) { pointer.update(dt); },
      debug: {
        get state() { return { pathIdx, qIdx, E, d, prog, nRec: records.size, done }; },
        qa: qaFlow(pointer, [
          { name: '真鼠标拖进度滑钮到 100%', drag: knobBody, to: new THREE.Vector3(sh.xOfVal(1), 0.025, Z_HANDLE), wait: 1 },
          { name: '点绿钮记录直线路径', tap: recBtn, wait: 1 },
          { name: '补测折线路径与负电荷', run() {
            setPath(1); record(); qSeg.set(0, true); setPath(2); record();
            if (!done) throw Error(`未解锁，记录 ${records.size}`);
          } },
          { name: '掀开课本结论', run() { ui.go(2); ui.el.querySelector('.flap-front').click(); if (!ui.el.querySelector('.flap.open')) throw Error('结论未打开'); } },
        ]),
      },
      dispose() { pointer.dispose(); pathLine.geometry.dispose(); sh.dispose(); },
    };
  },
};
