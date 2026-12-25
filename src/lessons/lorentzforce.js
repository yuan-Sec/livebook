// 选择性必修第二册第 8–10 页，图 1.2-1「电子束在磁场中受力偏转」。
// 左侧：玻璃管内一束带电粒子沿直线射入磁场区，磁场向外/向里、粒子正负可换；
// 右侧：大屏画侧视径迹、核算 F=qvB 与 r=mv/(qB)，记录四组对照。
import * as THREE from 'three';
import { paint, inked } from '../live/ink.js';
import { lorentzForce, cyclotronRadius } from './kit/em2.js';
import { clamp, draggable } from './kit/interact.js';
import { buttons, seg, slider, readout, table, note } from './kit/ui.js';
import { qaFlow } from './kit/chemlesson.js';
import { createLabShell, screenBg, Z_HANDLE } from './kit/labShell.js';

const QE = 1.602e-19, VEL = 2.0e6;
const BMIN = 0, BMAX = 0.4;
const PARTS = ['正电荷', '电子'];
const BNAMES = ['向外（+z）', '向里（−z）'];
const X0 = -0.28, X1 = 0.02, XF0 = -0.10, XF1 = 0.02, Y0 = 0.062, Z0 = -0.02;

export default {
  id: 'lorentzforce',
  fig: '图1.2-1',
  title: '电子束在磁场中受力偏转',
  stampText: '模拟',
  predict: {
    q: '正电荷向右运动，磁场向外（朝向你），它受到的洛伦兹力方向是？',
    options: ['向上', '向下', '沿运动方向'],
    answer: 1,
  },
  conclusion: {
    page: 12,
    rect: [220, 551, 532, 593],
    quote: '运动电荷在磁场中受到的力称为洛伦兹力（Lorentz force）。',
    why: '洛伦兹力 F=qvB（v⊥B 时），方向由左手定则判断：磁感线穿入掌心，四指指向正电荷运动方向，拇指指向受力方向；负电荷受力方向相反。F 始终与速度垂直，只改变速度方向、不做功；带电粒子垂直射入匀强磁场后做匀速圆周运动，半径 r=mv/(qB)。',
    src: '课本第 8 页 · 第一章 第2节 磁场对运动电荷的作用力',
  },

  create(ctx) {
    const sh = createLabShell(ctx, { vMin: BMIN, vMax: BMAX, vInit: 0.2, tagX: -0.15, tagY: 0.20, tagZ: -0.02 });
    const { root, knobBody, recBtn, sg, tagV } = sh;

    // 玻璃管
    const glass = new THREE.Mesh(
      new THREE.CylinderGeometry(0.034, 0.034, 0.32, 28, 1, true),
      new THREE.MeshPhysicalMaterial({ color: 0xcfe8f5, transparent: true, opacity: 0.16, roughness: 0.1, metalness: 0, side: THREE.DoubleSide })
    );
    glass.rotation.z = Math.PI / 2;
    glass.position.set((X0 + X1) / 2, Y0, Z0); root.add(glass);
    // 两端管座
    for (const x of [X0 - 0.015, X1 + 0.015]) {
      const cap = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.022, 20), paint(0x8fa3b5)), { width: 0.35 });
      cap.rotation.z = Math.PI / 2; cap.position.set(x, Y0, Z0); root.add(cap);
    }
    // 粒子源
    const src = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.020, 0.03, 16), new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.4 })), { width: 0.4 });
    src.rotation.z = Math.PI / 2; src.position.set(X0 - 0.05, Y0, Z0); root.add(src);

    // 束流：一串小球
    const NB = 26;
    const beamMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0c4a6e, emissiveIntensity: 0.7, roughness: 0.3 });
    const beam = [];
    for (let i = 0; i < NB; i++) {
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.0038, 10, 8), beamMat);
      b.position.set(X0 + ((X1 - X0) * i) / (NB - 1), Y0, Z0); root.add(b); beam.push(b);
    }

    // 磁场箭头（网格）
    const bArrows = [];
    for (const x of [-0.085, -0.04, 0.005]) {
      for (const y of [0.042, 0.062, 0.082]) {
        const a = new THREE.Mesh(new THREE.ConeGeometry(0.0045, 0.016, 10), paint(0x8b5cf6));
        a.position.set(x, y, Z0); root.add(a); bArrows.push(a);
      }
    }
    // 受力箭头（放在偏转区中部）
    const fArrow = new THREE.Mesh(new THREE.ConeGeometry(0.007, 0.022, 12), paint(0xf59e0b));
    fArrow.position.set(-0.05, Y0, Z0 + 0.03); root.add(fArrow);
    const tagF = ctx.tag('F', 'pill').loc(root, -0.05, Y0 + 0.035, Z0 + 0.03);
    const tagB = ctx.tag('B', 'pill').loc(root, -0.04, 0.125, Z0);

    let ui = null, partIdx = 0, bDirIdx = 0, B = 0.2, done = false, tt = 0, lastDraw = -1;
    let bSlider, readoutApi, rows;
    const records = new Map();
    const sign = () => (partIdx === 0 ? 1 : -1);
    const bSign = () => (bDirIdx === 0 ? 1 : -1);
    const mass = () => (partIdx === 0 ? 1.6726e-27 : 9.109e-31);
    const force = () => lorentzForce(QE, VEL, B);
    const radiusMm = () => (B > 1e-6 ? cyclotronRadius(mass(), VEL, QE, B) * 1000 : Infinity);
    // v=+x，B 向外(+z)时 v×B=-y；负电荷反向
    const dir = () => -(sign() * bSign()); // +1 向上，-1 向下，0 不偏

    function pathY(x) {
      if (B <= 1e-6) return Y0;
      const u = clamp((x - XF0) / (XF1 - XF0), 0, 1);
      return Y0 + dir() * 0.048 * (B / BMAX) * u * u;
    }

    function refreshLook() {
      knobBody.position.x = sh.xOfVal(B);
      for (let i = 0; i < NB; i++) {
        const x = beam[i].position.x;
        beam[i].position.y = pathY(x);
      }
      for (const a of bArrows) a.rotation.x = bDirIdx === 0 ? Math.PI / 2 : -Math.PI / 2;
      const d = dir();
      fArrow.visible = B > 1e-6;
      if (d !== 0) {
        fArrow.position.y = Y0 + (B / BMAX) * 0.048 + d * 0.035;
        fArrow.rotation.z = d > 0 ? 0 : Math.PI;
        tagF.loc(root, -0.05, fArrow.position.y + d * 0.03, Z0 + 0.03);
      }
      tagF.show(B > 1e-6);
      tagB.text(`B ${BNAMES[bDirIdx]}`);
      const dTxt = B <= 1e-6 ? '不偏转' : d > 0 ? '向上偏' : '向下偏';
      tagV.text(`B=${B.toFixed(2)} T · F=${force().toExponential(2)} N · ${dTxt}`);
    }

    function drawScreen() {
      screenBg(sg, '洛伦兹力（v⊥B，F = qvB）');
      sg.textAlign = 'left';
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 19px sans-serif';
      sg.fillText(`粒子：${PARTS[partIdx]}（q=${partIdx === 0 ? '+' : '−'}1.6×10⁻¹⁹ C），v=2.0×10⁶ m/s`, 24, 80);
      sg.fillText(`磁场：${BNAMES[bDirIdx]}，B=${B.toFixed(2)} T`, 24, 110);
      sg.fillStyle = '#b45309'; sg.font = 'bold 19px sans-serif';
      sg.fillText(`F = qvB = ${force().toExponential(3)} N`, 24, 146);
      sg.fillStyle = '#1d4ed8';
      const rTxt = B > 1e-6 ? `${radiusMm().toPrecision(3)} mm` : '∞（直线）';
      sg.fillText(`r = mv/(qB) = ${rTxt}`, 24, 176);

      // 侧视图
      const L = 60, R = 740, CY = 330, HH = 150;
      sg.fillStyle = '#f1f5f9'; sg.fillRect(L, CY - HH / 2, R - L, HH);
      sg.strokeStyle = '#cbd5e1'; sg.lineWidth = 1.5; sg.strokeRect(L, CY - HH / 2, R - L, HH);
      // 磁场符号
      sg.fillStyle = '#7c3aed'; sg.strokeStyle = '#7c3aed'; sg.lineWidth = 2.5;
      const fx0 = L + 190, fx1 = R - 20;
      for (let x = fx0; x <= fx1; x += 70) {
        for (const yy of [CY - 45, CY, CY + 45]) {
          if (bDirIdx === 0) {
            sg.beginPath(); sg.arc(x, yy, 4.5, 0, Math.PI * 2); sg.fill();
          } else {
            sg.beginPath(); sg.moveTo(x - 4, yy - 4); sg.lineTo(x + 4, yy + 4);
            sg.moveTo(x + 4, yy - 4); sg.lineTo(x - 4, yy + 4); sg.stroke();
          }
        }
      }
      // 束流路径
      sg.strokeStyle = '#0ea5e9'; sg.lineWidth = 4; sg.beginPath();
      for (let k = 0; k <= 120; k++) {
        const xx = L + ((R - L) * k) / 120;
        const u = clamp((xx - fx0) / (fx1 - fx0), 0, 1);
        const yy = CY - dir() * (B / BMAX) * 46 * u * u;
        if (k === 0) sg.moveTo(xx, yy); else sg.lineTo(xx, yy);
      }
      sg.stroke();
      sg.fillStyle = '#64748b'; sg.font = '15px sans-serif';
      sg.fillText('粒子源', L + 6, CY - HH / 2 + 20);
      sg.fillText('磁场区', fx0 - 6, CY + HH / 2 - 10);
      const dTxt = B <= 1e-6 ? '沿直线传播' : dir() > 0 ? '向上偏转' : '向下偏转';
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 18px sans-serif';
      sg.fillText(`偏转情况：${dTxt}`, 24, 452);
      sg.font = '16px sans-serif'; sg.fillStyle = '#475569';
      sg.fillText('左手定则：磁感线穿入掌心，四指指向正电荷运动方向，拇指指向洛伦兹力方向。', 24, 482);
      sg.fillText('洛伦兹力始终与速度垂直，只改变速度方向、不做功。', 24, 508);

      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 20px sans-serif'; sg.fillText('我的记录', 24, 552);
      sg.font = '16px sans-serif';
      [...records.values()].slice(-4).forEach((rec, i) => {
        sg.fillStyle = '#243447';
        sg.fillText(`${rec.part}，B${rec.bdir}，${rec.B.toFixed(2)} T → ${rec.dTxt}`, 24, 584 + i * 27);
      });
      sg.fillStyle = '#1e2c3c'; sg.fillText(`已记录 ${records.size} 组`, 24, 702);
      sh.flush();
    }

    function refreshReadout() {
      if (!readoutApi) return;
      const dTxt = B <= 1e-6 ? '不偏转' : dir() > 0 ? '向上' : '向下';
      readoutApi.set('F', `${force().toExponential(2)} N`);
      readoutApi.set('r', B > 1e-6 ? `${radiusMm().toPrecision(3)} mm` : '∞');
      readoutApi.set('dir', dTxt);
      readoutApi.set('n', `${records.size} 组`);
    }

    function guideText() {
      const dTxt = B <= 1e-6 ? '不偏转' : dir() > 0 ? '向上偏' : '向下偏';
      return `${PARTS[partIdx]}以 2.0×10⁶ m/s 射入，B=${B.toFixed(2)} T（${BNAMES[bDirIdx]}）：${dTxt}。换粒子、换磁场方向、调 B 并记录。`;
    }

    function setB(val, sync = true) {
      B = clamp(Math.round(val / 0.05) * 0.05, BMIN, BMAX);
      if (sync) bSlider?.set(B, false);
      refreshLook(); drawScreen(); refreshReadout();
    }
    function setPart(i, sync = true) {
      partIdx = i; if (sync) partSeg?.set(i, false);
      refreshLook(); drawScreen(); refreshReadout();
    }
    function setBDir(i, sync = true) {
      bDirIdx = i; if (sync) bDirSeg?.set(i, false);
      refreshLook(); drawScreen(); refreshReadout();
    }

    function record() {
      const dTxt = B <= 1e-6 ? '不偏转' : dir() > 0 ? '向上' : '向下';
      const key = `${partIdx}:${bDirIdx}:${B.toFixed(2)}`;
      records.set(key, { part: PARTS[partIdx], bdir: BNAMES[bDirIdx], B, dTxt });
      rows.add([PARTS[partIdx], BNAMES[bDirIdx], `${B.toFixed(2)} T`, dTxt]);
      ui?.status(`已记录：${PARTS[partIdx]}，${BNAMES[bDirIdx]}，B=${B.toFixed(2)} T → ${dTxt}。`);
      drawScreen(); refreshReadout();
      const rs = [...records.values()];
      const parts = new Set(rs.map((r) => r.part));
      const dirs = new Set(rs.map((r) => r.bdir));
      if (!done && rs.length >= 3 && parts.size >= 2 && dirs.size >= 2 && rs.some((r) => r.B >= 0.34)) {
        done = true; ui?.unlock();
        ui?.observePrediction('洛伦兹力 F=qvB，方向由左手定则判断：正电荷用左手定则，负电荷受力方向相反；F 与 v 垂直，不做功。');
      }
    }

    let partSeg = null, bDirSeg = null;

    function reset() {
      records.clear(); done = false; rows?.clear(); partIdx = 0; bDirIdx = 0; B = 0.2;
      partSeg?.set(0, false); bDirSeg?.set(0, false); bSlider?.set(0.2, false);
      refreshLook(); drawScreen(); refreshReadout(); ui?.status(guideText()); ui?.relock();
    }

    const pointer = draggable(root, [
      {
        obj: knobBody, plane: 'xy', offset: Z_HANDLE,
        hint: () => `左右拖：改磁感应强度 B（当前 ${B.toFixed(2)} T）`,
        onDrag(p) { setB(sh.valOfX(p.x)); },
        onEnd() { ui?.status(guideText()); },
      },
    ], {
      tip: ctx.tag('', 'pill'),
      taps: [{ obj: recBtn, hint: '点一下：记录这次偏转', onTap: () => record() }],
    });

    refreshLook(); drawScreen();

    return {
      group: sh.group, card: false, toggles: [], reset,
      size: { w: 0.68, d: 0.32, h: 0.28 },
      view: { elev: 22, azim: 2, margin: 1.05 },
      pointer: {
        items: () => pointer.items(),
        down(ray, e) { const ok = pointer.down(ray, e); if (ok && ui?.step === 0) ui.go(1); return ok; },
        move: (ray, e) => pointer.move(ray, e),
        up: (ray, e) => pointer.up(ray, e),
      },
      mount(panel) {
        ui = panel;
        partSeg = seg('粒子（电荷正负）', PARTS, (val, i) => { setPart(i); panel.status(guideText()); }, { value: 0 });
        bDirSeg = seg('磁场方向', BNAMES, (val, i) => { setBDir(i); panel.status(guideText()); }, { value: 0 });
        bSlider = slider('磁感应强度 B（也可拖 3D 滑钮）', { min: BMIN, max: BMAX, step: 0.05, value: B, fmt: (x) => `${x.toFixed(2)} T`, onInput(val) { setB(val, false); panel.status(guideText()); } });
        panel.controls.append(partSeg.el, bDirSeg.el, bSlider.el);
        panel.controls.append(buttons([
          { text: '记录这次偏转', onClick: record },
          { text: '一键测三组', onClick() {
            setB(0.4, true); record(); setPart(1, true); record(); setBDir(1, true); record();
          } },
          { text: '全部重做', ghost: true, onClick: reset },
        ]).el);
        panel.controls.append(note('洛伦兹力 F=qvB（v 与 B 垂直时）；方向用左手定则：磁感线穿入掌心，四指指向正电荷运动方向，拇指指向受力方向，负电荷相反。洛伦兹力始终垂直于速度，只改变运动方向、不做功。垂直射入匀强磁场后做匀速圆周运动，r=mv/(qB)。'));
        readoutApi = readout([
          { key: 'F', label: '洛伦兹力 F' },
          { key: 'r', label: '轨迹半径 r' },
          { key: 'dir', label: '偏转方向' },
          { key: 'n', label: '记录组数' },
        ]);
        rows = table(['粒子', '磁场方向', 'B', '偏转']);
        panel.data.append(readoutApi.el, rows.el);
        const srcEl = panel.el.querySelector('.answer .src'); if (srcEl) { srcEl.style.minHeight = '64px'; srcEl.style.paddingRight = '76px'; }
        partSeg.set(0, false); bDirSeg.set(0, false); bSlider.set(0.2, false);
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
        get state() { return { partIdx, bDirIdx, B, nRec: records.size, done }; },
        qa: qaFlow(pointer, [
          { name: '真鼠标拖滑钮到 B=0.35 T', drag: knobBody, to: new THREE.Vector3(sh.xOfVal(0.35), 0.025, Z_HANDLE), wait: 0.8 },
          { name: '点绿钮记录', tap: recBtn, wait: 0.8 },
          { name: '补测电子与反向磁场', run() {
            setPart(1, true); record(); setBDir(1, true); record();
            if (!done) throw Error(`未解锁，记录 ${records.size}`);
          } },
          { name: '掀开课本结论', run() { ui.go(2); ui.el.querySelector('.flap-front').click(); if (!ui.el.querySelector('.flap.open')) throw Error('结论未打开'); } },
        ]),
      },
      dispose() { pointer.dispose(); sh.dispose(); },
    };
  },
};
