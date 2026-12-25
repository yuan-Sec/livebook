// 必修第二册第 35–38 页，图 6.4-4「汽车通过拱形桥」。
// 左侧：拱形桥（凸）/ 凹形路面与汽车，按 N=mg∓mv²/r 实时显示支持力箭头与失重/超重状态；
// 右侧：立式大屏画 N-v 直线与临界腾空速度 v=√(gr)。
// 学生改变车速与桥半径并记录，理解生活中的圆周运动与牛顿第二定律。

import * as THREE from 'three';
import { paint, inked } from '../live/ink.js';
import { G0, bridgeNormal, bridgeLoseContactSpeed } from './kit/circular.js';
import { clamp, draggable } from './kit/interact.js';
import { buttons, seg, slider, readout, table, note } from './kit/ui.js';
import { qaFlow } from './kit/chemlesson.js';

const RAIL_X0 = -0.27, RAIL_X1 = -0.03, Z_HANDLE = 0.112;
const SCR_X = 0.145, SCR_Y = 0.122, SCR_Z = -0.04;
const CX = -0.15, CZ = -0.02, RS = [20, 40, 80], MASS = 1000;
const xOfV = (v) => RAIL_X0 + (clamp(v, 0, 30) / 30) * (RAIL_X1 - RAIL_X0);
const vOfX = (x) => clamp((x - RAIL_X0) / (RAIL_X1 - RAIL_X0), 0, 1) * 30;

export default {
  id: 'circularlife',
  fig: '图6.4-4',
  title: '汽车通过拱形桥',
  stampText: '模拟',
  predict: {
    q: '同一辆汽车以相同速度通过拱形桥顶与凹形路面最低点，哪处对路面的压力更大？',
    options: [
      '拱形桥顶更大',
      '凹形路面最低点更大',
      '两处一样大',
    ],
    answer: 1,
  },
  conclusion: {
    page: 41,
    rect: [67, 160, 380, 218],
    quote: '根据上面的分析，汽车速度越大，地面对它的支持力就越小。会不会出现这样的情况：速度大到一定程度时，地面对车的支持力是0？',
    why: '汽车过拱形桥顶时，向心加速度竖直向下：mg-N=mv²/r，故 N=mg-mv²/r<mg（失重），当 v≥√(gr) 时 N=0，汽车腾空。过凹形路面最低点时向心加速度向上：N-mg=mv²/r，故 N=mg+mv²/r>mg（超重）。航天器绕地球飞行正是持续处于这种“支持力为零”的完全失重状态。',
    src: '课本第 37 页 · 第六章 第4节 生活中的圆周运动',
  },

  create(ctx) {
    const group = new THREE.Group();
    const root = new THREE.Group();
    group.add(root);
    const plate = inked(new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.006, 0.31), paint(0x2f3e4f)), { width: 0.6 });
    plate.position.set(0, 0.003, 0); root.add(plate);

    // 圆弧桥面（7 段拼弧）
    const arcSegs = [];
    for (let i = 0; i < 7; i++) {
      const seg = inked(new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.008, 0.060), paint(0xd9e1e8)), { width: 0.4 });
      root.add(seg); arcSegs.push(seg);
    }
    // 汽车与力箭头
    const car = new THREE.Group(); root.add(car);
    const body = inked(new THREE.Mesh(new THREE.BoxGeometry(0.040, 0.020, 0.026), paint(0xe0912b)), { width: 0.4 });
    body.position.y = 0.012; car.add(body);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.012, 0.027), paint(0x26323f));
    cab.position.set(-0.004, 0.028, 0); car.add(cab);
    const nArrow = new THREE.Mesh(new THREE.CylinderGeometry(0.0025, 0.0025, 1, 8), paint(0x2f9e6e));
    const nHead = new THREE.Mesh(new THREE.ConeGeometry(0.006, 0.014, 12), paint(0x2f9e6e));
    const gArrow = new THREE.Mesh(new THREE.CylinderGeometry(0.0025, 0.0025, 1, 8), paint(0xc0392b));
    const gHead = new THREE.Mesh(new THREE.ConeGeometry(0.006, 0.014, 12), paint(0xc0392b));
    gHead.rotation.z = Math.PI;
    car.add(nArrow, nHead, gArrow, gHead);

    // 车速滑钮 + 记录钮
    const railBase = inked(new THREE.Mesh(new THREE.BoxGeometry(RAIL_X1 - RAIL_X0 + 0.03, 0.008, 0.036), paint(0xd9e1e8)), { width: 0.4 });
    railBase.position.set((RAIL_X0 + RAIL_X1) / 2, 0.010, Z_HANDLE); root.add(railBase);
    const railBar = new THREE.Mesh(new THREE.BoxGeometry(RAIL_X1 - RAIL_X0 + 0.01, 0.003, 0.008), paint(0x64748b));
    railBar.position.set((RAIL_X0 + RAIL_X1) / 2, 0.0155, Z_HANDLE); root.add(railBar);
    const knobBody = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.022, 24), new THREE.MeshStandardMaterial({ color: 0xff8c38, roughness: 0.35 })), { width: 0.5 });
    knobBody.position.set(xOfV(10), 0.025, Z_HANDLE); root.add(knobBody);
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
    const tagV = ctx.tag('', 'pill').loc(root, CX, 0.195, CZ);

    let ui = null, shapeIdx = 0, rIdx = 1, v = 10, done = false;
    let shapeSeg, rSeg, vSlider, readoutApi, rows;
    const records = new Map();
    const r = () => RS[rIdx], shape = () => (shapeIdx === 0 ? 'convex' : 'concave');
    const N = () => bridgeNormal(MASS, v, r(), G0, shape());
    const vc = () => bridgeLoseContactSpeed(r(), G0);

    function drawScreen() {
      const L = 80, T = 68, W = 690, H = 240;
      const nMax = MASS * G0 * 2.2;
      const X = (vv) => L + (vv / 30) * W;
      const Y = (nn) => T + H - ((nn + MASS * G0 * 0.3) / (nMax + MASS * G0 * 0.3)) * H;
      sg.clearRect(0, 0, 800, 720);
      sg.fillStyle = '#fcfaf3'; sg.fillRect(0, 0, 800, 720);
      sg.strokeStyle = '#243447'; sg.lineWidth = 4; sg.strokeRect(6, 6, 788, 708);
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 25px sans-serif'; sg.textAlign = 'left';
      sg.fillText(shapeIdx === 0 ? '拱形桥顶：N = mg - mv²/r（失重）' : '凹形路面：N = mg + mv²/r（超重）', 22, 40);
      sg.strokeStyle = '#2b3a4a'; sg.lineWidth = 2.5;
      sg.beginPath(); sg.moveTo(L, T - 4); sg.lineTo(L, T + H); sg.lineTo(L + W + 8, T + H); sg.stroke();
      sg.strokeStyle = '#e3e6ea'; sg.lineWidth = 1.5;
      sg.beginPath(); sg.moveTo(L, Y(MASS * G0)); sg.lineTo(L + W, Y(MASS * G0)); sg.stroke();
      sg.strokeStyle = '#d9534f'; sg.lineWidth = 4; sg.beginPath();
      sg.moveTo(X(0), Y(bridgeNormal(MASS, 0, r(), G0, shape())));
      sg.lineTo(X(30), Y(bridgeNormal(MASS, 30, r(), G0, shape()))); sg.stroke();
      sg.fillStyle = '#e0912b'; sg.beginPath(); sg.arc(X(v), Y(Math.max(-MASS * G0 * 0.3, N())), 9, 0, Math.PI * 2); sg.fill();
      sg.fillStyle = '#1e2c3c'; sg.font = '17px sans-serif';
      sg.fillText('0', L - 6, T + H + 22); sg.fillText('30 m/s', L + W - 30, T + H + 22);

      sg.font = 'bold 19px sans-serif';
      sg.fillText(`m=1000 kg，r=${r().toFixed(0)} m，mg=${(MASS * G0).toFixed(0)} N`, 24, 350);
      sg.fillText(`v=${v.toFixed(1)} m/s → 支持力 N=${N().toFixed(0)} N`, 24, 382);
      if (shapeIdx === 0) sg.fillText(`临界腾空速度 √(gr) = ${vc().toFixed(2)} m/s`, 24, 414);
      sg.fillStyle = shapeIdx === 0 && N() <= 0 ? '#c0392b' : (shapeIdx === 0 ? '#0f8a6a' : '#3b82c4');
      sg.font = 'bold 21px sans-serif';
      sg.fillText(shapeIdx === 0 && N() <= 0 ? 'N=0：汽车腾空，完全失重！' : (shapeIdx === 0 ? 'N<mg：失重（压力减小）' : 'N>mg：超重（压力增大）'), 24, 452);

      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 20px sans-serif'; sg.fillText('记录', 24, 500);
      [...records.values()].slice(-4).forEach((rec, i) => {
        sg.font = '18px sans-serif';
        sg.fillText(`${rec.shape === 'convex' ? '拱桥' : '凹路'} r=${rec.r}m v=${rec.v.toFixed(1)}m/s → N=${rec.N.toFixed(0)}N`, 24, 534 + i * 26);
      });
      sg.fillStyle = '#1e2c3c'; sg.font = '17px sans-serif';
      sg.fillText(`已记录 ${records.size} 组（需含拱桥腾空与凹路超重）`, 24, 690);
      scTex.needsUpdate = true;
    }

    function refreshLook() {
      const sign = shapeIdx === 0 ? 1 : -1; // 拱桥中间高，凹路中间低
      for (let i = 0; i < 7; i++) {
        const u = (i - 3) / 3;
        const x = CX + u * 0.115;
        const y = 0.028 + sign * 0.022 * (1 - u * u);
        arcSegs[i].position.set(x, y, CZ);
        arcSegs[i].rotation.z = sign * (-2 * u * 0.022 / 0.230);
      }
      const yMid = 0.028 + sign * 0.022 + 0.009;
      car.position.set(CX, yMid, CZ);
      car.rotation.z = 0;
      // 支持力 N（向上，长度 ∝ max(0,N)/mg），重力 G（向下，固定长）
      const nLen = clamp(Math.max(0, N()) / (MASS * G0) * 0.045, 0.006, 0.055);
      nArrow.scale.y = nLen; nArrow.position.set(0.022, 0.025 + nLen / 2, 0);
      nHead.position.set(0.022, 0.025 + nLen + 0.007, 0);
      const nColor = shapeIdx === 0 && N() <= 0 ? 0xc0392b : 0x2f9e6e;
      nArrow.material.color.setHex(nColor); nHead.material.color.setHex(nColor);
      gArrow.scale.y = 0.022; gArrow.position.set(-0.022, 0.025 - 0.011, 0);
      gHead.position.set(-0.022, 0.025 - 0.022 - 0.007, 0);
      knobBody.position.x = xOfV(v);
      tagV.text(`${shapeIdx === 0 ? '拱形桥顶' : '凹形路面'} · v=${v.toFixed(1)} m/s · N=${N().toFixed(0)} N`);
    }

    function refreshReadout() {
      if (!readoutApi) return;
      readoutApi.set('shape', shapeIdx === 0 ? '拱形桥顶' : '凹形路面');
      readoutApi.set('r', `${r().toFixed(0)} m`);
      readoutApi.set('v', `${v.toFixed(1)} m/s`);
      readoutApi.set('mg', `${(MASS * G0).toFixed(0)} N`);
      readoutApi.set('N', `${N().toFixed(0)} N`);
      readoutApi.set('vc', `${vc().toFixed(2)} m/s`);
      readoutApi.set('state', shapeIdx === 0 && N() <= 0 ? '腾空失重' : (shapeIdx === 0 ? '失重' : '超重'));
      readoutApi.set('n', `${records.size} 组`);
    }

    function setV(val, sync = true) {
      v = clamp(val, 0, 30);
      if (sync) vSlider?.set(v, false);
      refreshLook(); drawScreen(); refreshReadout();
    }

    function record() {
      records.set(`${shape()}:${r()}:${v}`, { shape: shape(), r: r(), v, N: N() });
      rows.add([shapeIdx === 0 ? '拱形桥顶' : '凹形路面', `${r().toFixed(0)} m`, `${v.toFixed(1)} m/s`, `${N().toFixed(0)} N`]);
      ui?.status(`已记录【${shapeIdx === 0 ? '拱形桥顶' : '凹形路面'}】r=${r().toFixed(0)} m、v=${v.toFixed(1)} m/s → 支持力 N=${N().toFixed(0)} N。`);
      drawScreen(); refreshReadout();
      const all = [...records.values()];
      const airborne = all.some((rec) => rec.shape === 'convex' && rec.N <= 0);
      const concave = all.some((rec) => rec.shape === 'concave' && rec.N > MASS * G0);
      if (!done && all.length >= 3 && airborne && concave) {
        done = true; ui?.unlock();
        ui?.observePrediction(`拱形桥顶 mg-N=mv²/r，速度越大支持力越小，v=√(gr) 时 N=0 汽车腾空；凹形路面 N-mg=mv²/r，N>mg 处于超重。向心力由重力与支持力的合力提供。`);
      }
    }

    function guideText() {
      return `当前【${shapeIdx === 0 ? '拱形桥顶' : '凹形路面'}】r=${r().toFixed(0)} m、v=${v.toFixed(1)} m/s → N=${N().toFixed(0)} N。拖车速滑钮、切换桥型与半径并点绿钮记录。目标：记到拱桥腾空（N≤0）与凹路超重（N>mg）。`;
    }

    function reset() {
      records.clear(); done = false; rows?.clear(); shapeIdx = 0; rIdx = 1; v = 10;
      shapeSeg?.set(0, false); rSeg?.set(1, false); vSlider?.set(10, false);
      refreshLook(); drawScreen(); refreshReadout(); ui?.status(guideText()); ui?.relock();
    }

    const pointer = draggable(root, [
      {
        obj: knobBody, plane: 'xy', offset: Z_HANDLE,
        hint: () => `左右拖：改车速（当前 ${v.toFixed(1)} m/s）`,
        onDrag(p) { setV(vOfX(p.x)); },
        onEnd() { ui?.status(guideText()); },
      },
    ], {
      tip: ctx.tag('', 'pill'),
      taps: [{ obj: recBtn, hint: '点一下：记录支持力与超失重状态', onTap: () => record() }],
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
        shapeSeg = seg('路面形状', ['拱形桥顶（凸）', '凹形路面（凹）'], (val, i) => { shapeIdx = i; refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText()); }, { value: 0 });
        rSeg = seg('圆弧半径 r', RS.map((x) => `${x} m`), (val, i) => { rIdx = i; refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText()); }, { value: 1 });
        vSlider = slider('汽车速度 v（也可拖 3D 滑钮）', { min: 0, max: 30, step: 0.5, value: v, fmt: (x) => `${x.toFixed(1)} m/s`, onInput(val) { setV(val, false); panel.status(guideText()); } });
        panel.controls.append(shapeSeg.el, rSeg.el, vSlider.el);
        panel.controls.append(buttons([
          { text: '记录当前工况', onClick: record },
          { text: '一键测拱桥腾空与凹路超重', onClick() {
            shapeSeg.set(0, true); setV(24, true); record();
            shapeSeg.set(1, true); setV(10, true); record(); setV(20, true); record();
          } },
          { text: '全部重做', ghost: true, onClick: reset },
        ]).el);
        panel.controls.append(note('汽车过拱形桥顶：重力与支持力的合力提供向下的向心力，mg-N=mv²/r，所以 N=mg-mv²/r<mg（失重）；当 v=√(gr) 时 N=0，再快就腾空。过凹形路面最低点：N-mg=mv²/r，N=mg+mv²/r>mg（超重）。'));
        readoutApi = readout([
          { key: 'shape', label: '路面形状' },
          { key: 'r', label: '圆弧半径' },
          { key: 'v', label: '车速 v' },
          { key: 'mg', label: '重力 mg' },
          { key: 'N', label: '支持力 N' },
          { key: 'vc', label: '拱桥临界速度' },
          { key: 'state', label: '超失重状态', span: true },
          { key: 'n', label: '记录组数' },
        ]);
        rows = table(['路面', '半径', '车速', '支持力 N']);
        panel.data.append(readoutApi.el, rows.el);
        const srcEl = panel.el.querySelector('.answer .src'); if (srcEl) { srcEl.style.minHeight = '64px'; srcEl.style.paddingRight = '76px'; }
        shapeSeg.set(0, false); rSeg.set(1, false); vSlider.set(10, false);
        refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText());
      },
      update(dt) { pointer.update(dt); },
      debug: {
        get state() { return { shapeIdx, rIdx, v, N: N(), nRec: records.size, done }; },
        qa: qaFlow(pointer, [
          { name: '真鼠标拖车速滑钮到 24 m/s', drag: knobBody, to: new THREE.Vector3(xOfV(24), 0.025, Z_HANDLE), wait: 1 },
          { name: '点绿钮记录拱桥腾空', tap: recBtn, wait: 1 },
          { name: '切凹形路面记录两组超重', run() {
            shapeSeg.set(1, true); setV(10, true); record(); setV(20, true); record();
            if (!done) throw Error(`未解锁，记录 ${records.size}`);
          } },
          { name: '掀开课本结论', run() { ui.go(2); ui.el.querySelector('.flap-front').click(); if (!ui.el.querySelector('.flap.open')) throw Error('结论未打开'); } },
        ]),
      },
      dispose() { pointer.dispose(); scTex.dispose(); },
    };
  },
};
