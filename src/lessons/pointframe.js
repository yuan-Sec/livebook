// 必修第一册第 10–14 页，图 1.1-2「香蕉球」示意图、参考系定义。
// 左侧：一维轨道上列车 A 与行人/另一列车 B 按真实匀速公式运动，切换「地面 / 列车 A」参考系，
// 观察同一运动在不同参考系下的位置、速度与 x-t 图；右侧：立式大屏画 x-t 图与质点判定情境。
// 学生分别在其他参考系下记录相对速度，并判定能否视为质点，理解运动的相对性与质点条件。

import * as THREE from 'three';
import { paint, inked } from '../live/ink.js';
import {
  relativePosition, relativeVelocity, relativeSpeed, meetTime,
  POINT_CASES, FRAME_SCENES, canTreatAsPoint,
} from './kit/frameMotion.js';
import { clamp, draggable } from './kit/interact.js';
import { buttons, seg, slider, readout, table, note } from './kit/ui.js';
import { qaFlow } from './kit/chemlesson.js';

const RAIL_X0 = -0.27, RAIL_X1 = -0.03, Z_HANDLE = 0.112;
const SCR_X = 0.145, SCR_Y = 0.122, SCR_Z = -0.04;
const X0 = -0.15, SCALE = 0.0145; // 地面坐标 x∈[-8,8] -> 场景局部 [-0.266, -0.034]
const sx = (x) => X0 + x * SCALE;
const tOfX = (x) => clamp((x - RAIL_X0) / (RAIL_X1 - RAIL_X0), 0, 1) * 2.0;
const xOfT = (t) => RAIL_X0 + (clamp(t, 0, 2.0) / 2.0) * (RAIL_X1 - RAIL_X0);

export default {
  id: 'pointframe',
  fig: '图1.1-2',
  title: '“香蕉球”示意图',
  stampText: '模拟',
  predict: {
    q: '列车以 8 m/s 向右行驶，站台上的人静止不动。站在列车上的旅客看这个人，会怎样运动？',
    options: [
      '静止不动',
      '以 8 m/s 向左运动',
      '以 8 m/s 向右运动',
    ],
    answer: 1,
  },
  conclusion: {
    page: 18,
    rect: [222, 58, 534, 140],
    quote: '可见，要描述一个物体的运动，首先要选定某个其他物体作为参考，观察物体的位置相对于这个“其他物体”是否随时间变化，以及怎样变化。……这种用来作为参考的物体叫作参考系',
    why: '同一个物体，选地面作参考系与选运动的列车作参考系，得到的位置、速度和 x-t 图都不同：v′=v-vF。地球的公转、列车的行驶说明运动是绝对的；而描述位置变化总要相对于某个参考系，这就是运动的相对性。一个物体能否视为质点，也不看它绝对大小，而看它的大小和形状在所研究问题中能否忽略：研究“香蕉球”的旋转不能视为质点，研究它的飞行落点则可以。',
    src: '课本第 14 页 · 第一章 第1节 质点 参考系',
  },

  create(ctx) {
    const group = new THREE.Group();
    const root = new THREE.Group();
    group.add(root);

    const plate = inked(new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.006, 0.31), paint(0x2f3e4f)), { width: 0.6 });
    plate.position.set(0, 0.003, 0); root.add(plate);

    // 左：参考系轨道与两运动物体
    const track = inked(new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.008, 0.048), paint(0xd9e1e8)), { width: 0.4 });
    track.position.set(X0, 0.010, -0.02); root.add(track);
    for (let x = -8; x <= 8; x += 2) {
      const tick = new THREE.Mesh(new THREE.BoxGeometry(0.002, 0.005, 0.006), paint(0x64748b));
      tick.position.set(sx(x), 0.0165, -0.040); root.add(tick);
    }
    // 列车 A（橙色）与物体 B（蓝色小人/车）
    const trainA = inked(new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.032, 0.028), paint(0xe0912b)), { width: 0.4 });
    trainA.position.set(sx(-6), 0.030, -0.02); root.add(trainA);
    const winA = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.011, 0.029), new THREE.MeshStandardMaterial({ color: 0x26323f }));
    winA.position.set(0, 0.004, 0); trainA.add(winA);
    const bodyB = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.010, 0.032, 16), paint(0x3b82c4)), { width: 0.4 });
    bodyB.position.set(sx(0), 0.030, -0.02); root.add(bodyB);
    const headB = new THREE.Mesh(new THREE.SphereGeometry(0.009, 16, 12), paint(0x3b82c4));
    headB.position.set(sx(0), 0.052, -0.02); root.add(headB);
    // 参考系底板（选中列车时随列车平移的虚线框）
    const frameBox = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.002, 0.052), new THREE.MeshStandardMaterial({ color: 0xff8c38, transparent: true, opacity: 0.25 }));
    frameBox.position.set(sx(-6), 0.016, -0.02); root.add(frameBox);

    // 时间滑钮轨道 + 记录圆钮
    const railBase = inked(new THREE.Mesh(new THREE.BoxGeometry(RAIL_X1 - RAIL_X0 + 0.03, 0.008, 0.036), paint(0xd9e1e8)), { width: 0.4 });
    railBase.position.set((RAIL_X0 + RAIL_X1) / 2, 0.010, Z_HANDLE); root.add(railBase);
    const railBar = new THREE.Mesh(new THREE.BoxGeometry(RAIL_X1 - RAIL_X0 + 0.01, 0.003, 0.008), paint(0x64748b));
    railBar.position.set((RAIL_X0 + RAIL_X1) / 2, 0.0155, Z_HANDLE); root.add(railBar);
    for (let i = 0; i <= 4; i++) {
      const tick = new THREE.Mesh(new THREE.BoxGeometry(0.0018, 0.005, 0.002), paint(0x475569));
      tick.position.set(xOfT(i * 0.5), 0.019, Z_HANDLE - 0.013); root.add(tick);
    }
    const knobBody = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.022, 24), new THREE.MeshStandardMaterial({ color: 0xff8c38, roughness: 0.35 })), { width: 0.5 });
    knobBody.position.set(xOfT(0.6), 0.025, Z_HANDLE); root.add(knobBody);
    const recBase = inked(new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.012, 0.034), paint(0x44546a)), { width: 0.4 });
    recBase.position.set(0.09, 0.012, 0.114); root.add(recBase);
    const recBtn = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.008, 24), new THREE.MeshStandardMaterial({ color: 0x2f9e6e, emissive: 0x145c3c, emissiveIntensity: 0.3 })), { width: 0.4 });
    recBtn.position.set(0.078, 0.0235, 0.114); root.add(recBtn);

    // 右：立式大屏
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

    // ---------- 状态 ----------
    let ui = null, frameIdx = 0, sceneIdx = 0, tNow = 0, caseIdx = 0, done = false;
    let tSlider, frameSeg, sceneSeg, caseSeg, readoutApi, rows;
    const records = new Map();
    const judged = new Set();
    const scene = () => FRAME_SCENES[sceneIdx];

    function coords() {
      const s = scene();
      if (frameIdx === 0) return { xA: s.xA0 + s.vA * tNow, xB: s.xB0 + s.vB * tNow, vB: s.vB };
      return {
        xA: 0,
        xB: relativePosition(s.xB0, s.vB, tNow, s.xA0, s.vA),
        vB: relativeVelocity(s.vB, s.vA),
      };
    }

    function drawScreen() {
      sg.clearRect(0, 0, 800, 720);
      sg.fillStyle = '#fcfaf3'; sg.fillRect(0, 0, 800, 720);
      sg.strokeStyle = '#243447'; sg.lineWidth = 4; sg.strokeRect(6, 6, 788, 708);
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 25px sans-serif'; sg.textAlign = 'left';
      sg.fillText(`x-t 图 · ${frameIdx === 0 ? '地面参考系' : '列车 A 参考系'}`, 22, 40);

      const L = 78, R = 30, T = 64, H = 270, W = 800 - L - R;
      const X = (t) => L + (t / 2.0) * W;
      const Y = (x) => T + H / 2 - (x / 16) * (H / 2);
      sg.strokeStyle = '#e3e6ea'; sg.lineWidth = 1.5;
      for (let x = -16; x <= 16; x += 8) { sg.beginPath(); sg.moveTo(L, Y(x)); sg.lineTo(L + W, Y(x)); sg.stroke(); }
      sg.strokeStyle = '#2b3a4a'; sg.lineWidth = 2.5;
      sg.beginPath(); sg.moveTo(L, T - 6); sg.lineTo(L, T + H); sg.lineTo(L + W + 10, T + H); sg.stroke();
      sg.fillStyle = '#2b3a4a'; sg.font = '17px sans-serif'; sg.textAlign = 'right';
      for (let x = -16; x <= 16; x += 8) sg.fillText(`${x}`, L - 8, Y(x) + 6);
      sg.textAlign = 'center'; sg.fillText('t / s', L + W, T + H + 28);
      sg.save(); sg.translate(26, T + H / 2); sg.rotate(-Math.PI / 2); sg.fillText('位置 x / m', 0, 0); sg.restore();

      const s = scene();
      const xA = (t) => frameIdx === 0 ? s.xA0 + s.vA * t : 0;
      const xB = (t) => frameIdx === 0 ? s.xB0 + s.vB * t : relativePosition(s.xB0, s.vB, t, s.xA0, s.vA);
      for (const [fn, color, name] of [[xA, '#d9534f', '列车 A'], [xB, '#3b82c4', '物体 B']]) {
        sg.strokeStyle = color; sg.lineWidth = 4; sg.beginPath();
        sg.moveTo(X(0), Y(fn(0))); sg.lineTo(X(2), Y(fn(2))); sg.stroke();
        sg.fillStyle = color; sg.beginPath(); sg.arc(X(tNow), Y(fn(tNow)), 8, 0, Math.PI * 2); sg.fill();
        void name;
      }
      sg.strokeStyle = '#7b2cbf'; sg.lineWidth = 2; sg.setLineDash([5, 5]);
      sg.beginPath(); sg.moveTo(X(tNow), T); sg.lineTo(X(tNow), T + H); sg.stroke(); sg.setLineDash([]);
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 19px sans-serif'; sg.textAlign = 'left';
      sg.fillText(`v(A) = ${frameIdx === 0 ? s.vA.toFixed(1) : '0.0'} m/s   v(B) = ${coords().vB.toFixed(1)} m/s`, 24, 388);
      sg.fillText(`t = ${tNow.toFixed(2)} s：x(A)=${coords().xA.toFixed(1)} m，x(B)=${coords().xB.toFixed(1)} m`, 24, 420);

      // 下半：质点判定情境
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 21px sans-serif';
      sg.fillText('质点判定（能否忽略大小、形状与转动）', 24, 470);
      const c = POINT_CASES[caseIdx];
      const ok = canTreatAsPoint(c.sizeM, c.travelM, c.rotation);
      sg.font = '18px sans-serif';
      sg.fillText(`情境 ${caseIdx + 1}/${POINT_CASES.length}：${c.name}`, 24, 510);
      sg.fillText(`物体线度 ${c.sizeM.toExponential(1)} m / 运动尺度 ${c.travelM.toExponential(1)} m`, 24, 544);
      sg.fillStyle = ok ? '#0f8a6a' : '#c0392b';
      sg.font = 'bold 22px sans-serif';
      sg.fillText(ok ? '✔ 可以看作质点' : '✘ 不能看作质点', 24, 588);
      sg.fillStyle = '#1e2c3c'; sg.font = '17px sans-serif';
      sg.fillText(`判断要点：${c.rotation ? '要研究转动/姿态，形状不可忽略' : (c.sizeM / c.travelM <= 0.05 ? '线度远小于研究尺度，可忽略' : '线度与尺度可比，不可忽略')}`, 24, 626);
      sg.fillText(`已正确判定 ${judged.size} 个情境 · 已记录 ${records.size} 组`, 24, 676);
      scTex.needsUpdate = true;
    }

    function refreshLook() {
      const c = coords();
      const ax = sx(c.xA), bx = sx(c.xB);
      trainA.position.x = clamp(ax, -0.28, 0.02);
      bodyB.position.x = clamp(bx, -0.28, 0.02);
      headB.position.x = bodyB.position.x;
      frameBox.visible = frameIdx === 1;
      frameBox.position.x = trainA.position.x;
      knobBody.position.x = xOfT(tNow);
      tagV.text(`${frameIdx === 0 ? '地面系' : '列车系'} ${scene().name} · v(B)=${c.vB.toFixed(1)} m/s`);
    }

    function refreshReadout() {
      if (!readoutApi) return;
      const c = coords();
      readoutApi.set('frame', frameIdx === 0 ? '地面' : '列车 A');
      readoutApi.set('scene', scene().name);
      readoutApi.set('t', `${tNow.toFixed(2)} s`);
      readoutApi.set('va', `${frameIdx === 0 ? scene().vA.toFixed(1) : '0.0'} m/s`);
      readoutApi.set('vb', `${c.vB.toFixed(1)} m/s`);
      readoutApi.set('meet', `${meetTime(scene().xA0, scene().vA, scene().xB0, scene().vB).toFixed(2)} s`);
      readoutApi.set('n', `${records.size} 组 / ${judged.size} 判定`);
    }

    function setT(t, syncSlider = true) {
      tNow = clamp(t, 0, 2.0);
      if (syncSlider) tSlider?.set(tNow, false);
      refreshLook(); drawScreen(); refreshReadout();
    }

    function record() {
      const c = coords();
      const key = `${sceneIdx}:${frameIdx}:${caseIdx}:${Math.round(tNow * 100)}`;
      records.set(key, { frame: frameIdx, scene: scene().name, t: tNow, vRel: c.vB, xRel: c.xB });
      rows.add([frameIdx === 0 ? '地面' : '列车 A', scene().name, `${tNow.toFixed(2)} s`, `${c.vB.toFixed(1)} m/s`, `${c.xB.toFixed(1)} m`]);
      const cse = POINT_CASES[caseIdx];
      const ok = canTreatAsPoint(cse.sizeM, cse.travelM, cse.rotation);
      judged.add(caseIdx);
      ui?.status(`已记录【${frameIdx === 0 ? '地面' : '列车 A'}】在「${scene().name}」中物体 B 的速度 ${c.vB.toFixed(1)} m/s；质点情境「${cse.name}」：${ok ? '可以' : '不能'}看作质点。`);
      refreshReadout(); drawScreen();
      const frames = new Set([...records.values()].map((r) => r.frame));
      if (!done && records.size >= 3 && frames.size === 2 && judged.size >= 3) {
        done = true; ui?.unlock();
        ui?.observePrediction(`同一个人/物体在地面系与列车系的速度不同（v′=v-vF），说明描述运动必须选定参考系；同时质点与否取决于所研究的问题，而不是物体绝对大小。`);
      }
    }

    function guideText() {
      return `当前【${frameIdx === 0 ? '地面参考系' : '列车 A 参考系'}】· ${scene().name} · t=${tNow.toFixed(2)} s。拖橙色滑钮改时刻、切换参考系与场景并点绿色圆钮记录；切换质点情境并判断。目标：两种参考系各记录、共 ≥3 组，且正确判定 ≥3 个质点情境。`;
    }

    function reset() {
      records.clear(); judged.clear(); done = false;
      rows?.clear(); frameIdx = 0; sceneIdx = 0; tNow = 0.6; caseIdx = 0;
      frameSeg?.set(0, false); sceneSeg?.set(0, false); tSlider?.set(0.6, false); caseSeg?.set(0, false);
      refreshLook(); drawScreen(); refreshReadout();
      ui?.status(guideText()); ui?.relock();
    }

    const pointer = draggable(root, [
      {
        obj: knobBody, plane: 'xy', offset: Z_HANDLE,
        hint: () => `左右拖：改时刻（当前 ${tNow.toFixed(2)} s）`,
        onDrag(p) { setT(tOfX(p.x)); },
        onEnd() { ui?.status(guideText()); },
      },
    ], {
      tip: ctx.tag('', 'pill'),
      taps: [
        { obj: recBtn, hint: '点一下：记录当前参考系与质点判定', onTap: () => record() },
      ],
    });

    const canvas = document.getElementById('c');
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
        frameSeg = seg('参考系', ['地面（站台）', '运动的列车 A'], (v, i) => { frameIdx = i; refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText()); }, { value: 0 });
        sceneSeg = seg('运动情境', FRAME_SCENES.map((s) => s.name), (v, i) => { sceneIdx = i; refreshLook(); drawScreen(); refreshReadout(); }, { value: 0 });
        caseSeg = seg('质点判定情境', POINT_CASES.map((c, i) => `${i + 1}.${c.name.slice(0, 12)}`), (v, i) => { caseIdx = i; drawScreen(); }, { value: 0 });
        tSlider = slider('时刻 t（也可拖 3D 滑钮）', { min: 0, max: 2.0, step: 0.05, value: tNow, fmt: (v) => `${v.toFixed(2)} s`, onInput(v) { setT(v, false); panel.status(guideText()); } });
        panel.controls.append(frameSeg.el, sceneSeg.el, caseSeg.el, tSlider.el);
        panel.controls.append(buttons([
          { text: '记录当前参考系 + 判定', onClick: record },
          { text: '两种参考系各测一次', onClick() {
            sceneIdx = 0; sceneSeg.set(0, false); setT(1.0);
            frameSeg.set(0, true); record();
            frameSeg.set(1, true); record();
            frameSeg.set(1, false); sceneIdx = 1; sceneSeg.set(1, false); setT(1.0); record();
            for (let i = 0; i < 3; i++) { caseSeg.set(i, true); record(); }
          } },
          { text: '全部重做', ghost: true, onClick: reset },
        ]).el);
        panel.controls.append(note('运动是绝对的：自然界一切物体都在运动。描述某个物体的位置随时间变化却总是相对于其他物体而言，这就是运动的相对性。同一运动选不同参考系，位置、速度与 x-t 图都不同；换乘参考系时 v′=v-vF，两点间距离不变（伽利略变换）。质点不是“很小的物体”，而是大小和形状在所研究问题中可以忽略的理想化模型。'));
        readoutApi = readout([
          { key: 'frame', label: '所选参考系' },
          { key: 'scene', label: '运动情境', span: true },
          { key: 't', label: '时刻' },
          { key: 'va', label: '列车 A 速度' },
          { key: 'vb', label: '物体 B 速度' },
          { key: 'meet', label: 'A、B 相遇时刻' },
          { key: 'n', label: '记录/判定' },
        ]);
        rows = table(['参考系', '情境', '时刻', 'B 的速度', 'B 的位置']);
        panel.data.append(readoutApi.el, rows.el);
        const srcEl = panel.el.querySelector('.answer .src'); if (srcEl) { srcEl.style.minHeight = '64px'; srcEl.style.paddingRight = '76px'; }
        frameSeg.set(0, false); sceneSeg.set(0, false); caseSeg.set(0, false); tSlider.set(0, false);
        refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText());
      },
      update(dt) { pointer.update(dt); },
      debug: {
        get state() { return { frameIdx, sceneIdx, tNow, nRec: records.size, nJudged: judged.size, done }; },
        qa: qaFlow(pointer, [
          { name: '真鼠标拖时间滑钮到 1.00 s', drag: knobBody, to: new THREE.Vector3(xOfT(1.0), 0.025, Z_HANDLE), wait: 1 },
          { name: '地面系记录', tap: recBtn, wait: 1 },
          { name: '切到列车 A 参考系记录，再补三组质点判定', run() {
            frameSeg.set(1, true); record();
            for (let i = 0; i < 3; i++) { caseSeg.set(i, true); record(); }
            if (!done) throw Error(`未解锁：记录 ${records.size}，判定 ${judged.size}`);
          } },
          { name: '掀开课本结论', run() { ui.go(2); ui.el.querySelector('.flap-front').click(); if (!ui.el.querySelector('.flap.open')) throw Error('结论未打开'); } },
        ]),
      },
      dispose() { pointer.dispose(); scTex.dispose(); },
    };
  },
};
