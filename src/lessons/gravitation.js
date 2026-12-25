// 必修第二册第 50–53 页，图 7.2-1「太阳与行星间的引力」。
// 左侧：两质量球 m1、m2 相距 r，引力箭头随 r 与质量变化；拖距离滑钮、切换两球质量；
// 右侧：立式大屏画 F-r 反平方曲线，并核算 F·r²/(m1m2)=G 恒定。
// 学生记录多组数据，验证万有引力与质量乘积成正比、与距离平方成反比。

import * as THREE from 'three';
import { paint, inked } from '../live/ink.js';
import { G_UNIV, gravitationalForce } from './kit/gravity.js';
import { clamp, draggable } from './kit/interact.js';
import { buttons, seg, slider, readout, table, note } from './kit/ui.js';
import { qaFlow } from './kit/chemlesson.js';

const RAIL_X0 = -0.27, RAIL_X1 = -0.03, Z_HANDLE = 0.112;
const SCR_X = 0.145, SCR_Y = 0.122, SCR_Z = -0.04;
const X1 = -0.245, X2 = -0.055, Z0 = -0.02, RMIN = 1, RMAX = 5;
const MASS1 = [1, 2, 4], MASS2 = [1, 3, 5]; // 单位 10²⁴ kg
const xOfR = (r) => RAIL_X0 + (clamp(r, RMIN, RMAX) - RMIN) / (RMAX - RMIN) * (RAIL_X1 - RAIL_X0);
const rOfX = (x) => RMIN + clamp((x - RAIL_X0) / (RAIL_X1 - RAIL_X0), 0, 1) * (RMAX - RMIN);

export default {
  id: 'gravitation',
  fig: '图7.2-1',
  title: '太阳与行星间的引力',
  stampText: '模拟',
  predict: {
    q: '两个物体间的距离增大到原来的 2 倍，万有引力变为原来的多少？',
    options: [
      '1/2',
      '1/4',
      '不变',
    ],
    answer: 1,
  },
  conclusion: {
    page: 55,
    rect: [67, 720, 380, 780],
    quote: '自然界中任何两个物体都相互吸引，引力的方向在它们的连线上，引力的大小与物体的质量m1和m2的乘积成正比、与它们之间距离r的二次方成反比',
    why: '牛顿把天上行星运动与地上苹果下落统一为同一种力：F=G·m₁m₂/r²，方向沿两物体连线，G=6.67×10⁻¹¹ N·m²/kg²（卡文迪什扭秤首次测得）。由此可解释开普勒第三定律：GMm/r²=m·4π²r/T² ⇒ r³/T²=GM/(4π²)。距离加倍，引力减为 1/4；任一质量加倍，引力也加倍。',
    src: '课本第 51 页 · 第七章 第2节 万有引力定律',
  },

  create(ctx) {
    const group = new THREE.Group();
    const root = new THREE.Group();
    group.add(root);
    const plate = inked(new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.006, 0.31), paint(0x2f3e4f)), { width: 0.6 });
    plate.position.set(0, 0.003, 0); root.add(plate);

    const track = inked(new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.006, 0.030), paint(0xd9e1e8)), { width: 0.4 });
    track.position.set(-0.15, 0.009, Z0); root.add(track);
    const m1Ball = inked(new THREE.Mesh(new THREE.SphereGeometry(0.016, 20, 16), paint(0xe0912b)), { width: 0.4 });
    m1Ball.position.set(X1, 0.026, Z0); root.add(m1Ball);
    const m2Ball = inked(new THREE.Mesh(new THREE.SphereGeometry(0.016, 20, 16), paint(0x3b82c4)), { width: 0.4 });
    m2Ball.position.set(X2, 0.026, Z0); root.add(m2Ball);
    const f1Arrow = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.004, 0.004), paint(0xc0392b));
    const f2Arrow = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.004, 0.004), paint(0xc0392b));
    root.add(f1Arrow, f2Arrow);

    const railBase = inked(new THREE.Mesh(new THREE.BoxGeometry(RAIL_X1 - RAIL_X0 + 0.03, 0.008, 0.036), paint(0xd9e1e8)), { width: 0.4 });
    railBase.position.set((RAIL_X0 + RAIL_X1) / 2, 0.010, Z_HANDLE); root.add(railBase);
    const railBar = new THREE.Mesh(new THREE.BoxGeometry(RAIL_X1 - RAIL_X0 + 0.01, 0.003, 0.008), paint(0x64748b));
    railBar.position.set((RAIL_X0 + RAIL_X1) / 2, 0.0155, Z_HANDLE); root.add(railBar);
    const knobBody = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.022, 24), new THREE.MeshStandardMaterial({ color: 0xff8c38, roughness: 0.35 })), { width: 0.5 });
    knobBody.position.set(xOfR(2), 0.025, Z_HANDLE); root.add(knobBody);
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
    const tagV = ctx.tag('', 'pill').loc(root, -0.15, 0.19, Z0);

    let ui = null, m1Idx = 0, m2Idx = 0, r = 2, done = false;
    let m1Seg, m2Seg, rSlider, readoutApi, rows;
    const records = new Map();
    const m1 = () => MASS1[m1Idx] * 1e24, m2 = () => MASS2[m2Idx] * 1e24;
    const F = () => gravitationalForce(m1(), m2(), r * 1e7);
    const Gcalc = () => (F() * (r * 1e7) ** 2) / (m1() * m2());

    function drawScreen() {
      const L = 78, T = 68, W = 690, H = 230;
      const fMax = gravitationalForce(m1(), m2(), RMIN * 1e7); // 按当前质量自适应纵轴
      const yMax = fMax * 1.05;
      const X = (rr) => L + ((rr - RMIN) / (RMAX - RMIN)) * W;
      const Y = (ff) => T + H - (ff / yMax) * H;
      sg.clearRect(0, 0, 800, 720);
      sg.fillStyle = '#fcfaf3'; sg.fillRect(0, 0, 800, 720);
      sg.strokeStyle = '#243447'; sg.lineWidth = 4; sg.strokeRect(6, 6, 788, 708);
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 25px sans-serif'; sg.textAlign = 'left';
      sg.fillText('F = G·m₁m₂/r²（与距离平方成反比）', 22, 40);
      sg.strokeStyle = '#2b3a4a'; sg.lineWidth = 2.5;
      sg.beginPath(); sg.moveTo(L, T - 4); sg.lineTo(L, T + H); sg.lineTo(L + W + 8, T + H); sg.stroke();
      sg.strokeStyle = '#d9534f'; sg.lineWidth = 4; sg.beginPath();
      for (let i = 0; i <= 100; i++) {
        const rr = RMIN + ((RMAX - RMIN) * i) / 100;
        const ff = gravitationalForce(m1(), m2(), rr * 1e7);
        if (i === 0) sg.moveTo(X(rr), Y(ff)); else sg.lineTo(X(rr), Y(ff));
      }
      sg.stroke();
      sg.fillStyle = '#e0912b'; sg.beginPath(); sg.arc(X(r), Y(F()), 9, 0, Math.PI * 2); sg.fill();
      sg.fillStyle = '#1e2c3c'; sg.font = '16px sans-serif';
      for (let rr = RMIN; rr <= RMAX; rr++) sg.fillText(`${rr}`, X(rr), T + H + 22);
      sg.font = 'bold 19px sans-serif';
      sg.fillText(`m₁=${(m1() / 1e24).toFixed(0)}×10²⁴ kg，m₂=${(m2() / 1e24).toFixed(0)}×10²⁴ kg，r=${r.toFixed(1)}×10⁷ m`, 24, 348);
      sg.fillText(`F = ${F().toExponential(4)} N`, 24, 380);
      sg.fillText(`G 核算 = F·r²/(m₁m₂) = ${Gcalc().toExponential(4)} N·m²/kg²`, 24, 412);
      sg.font = 'bold 20px sans-serif'; sg.fillText('记录（验证距离平方反比与质量乘积正比）', 24, 458);
      [...records.values()].slice(-4).forEach((rec, i) => {
        sg.font = '18px sans-serif';
        sg.fillText(`m₁m₂=${rec.prod.toFixed(0)}×10⁴⁸  r=${rec.r.toFixed(1)}×10⁷ → F=${rec.F.toExponential(3)} N`, 24, 492 + i * 26);
      });
      sg.fillStyle = '#1e2c3c'; sg.font = '17px sans-serif';
      sg.fillText(`已记录 ${records.size} 组`, 24, 690);
      scTex.needsUpdate = true;
    }

    function refreshLook() {
      const sep = 0.032 + ((r - RMIN) / (RMAX - RMIN)) * 0.118;
      const xA = -0.15 - sep / 2, xB = -0.15 + sep / 2;
      m1Ball.position.x = xA; m2Ball.position.x = xB;
      m1Ball.scale.setScalar(0.7 + m1Idx * 0.25);
      m2Ball.scale.setScalar(0.7 + m2Idx * 0.22);
      const len = clamp(0.014 + Math.log10(F() / 1e19 + 1) * 0.006, 0.014, 0.036);
      f1Arrow.scale.x = len / 0.03; f1Arrow.position.set(xA + 0.018 + len / 2, 0.026, Z0);
      f2Arrow.scale.x = len / 0.03; f2Arrow.position.set(xB - 0.018 - len / 2, 0.026, Z0);
      knobBody.position.x = xOfR(r);
      tagV.text(`F = ${F().toExponential(2)} N · r=${r.toFixed(1)}×10⁷ m`);
    }

    function refreshReadout() {
      if (!readoutApi) return;
      readoutApi.set('m1', `${(m1() / 1e24).toFixed(0)}×10²⁴ kg`);
      readoutApi.set('m2', `${(m2() / 1e24).toFixed(0)}×10²⁴ kg`);
      readoutApi.set('r', `${r.toFixed(1)}×10⁷ m`);
      readoutApi.set('F', `${F().toExponential(4)} N`);
      readoutApi.set('G', `${Gcalc().toExponential(4)}`);
      readoutApi.set('n', `${records.size} 组`);
    }

    function setR(val, sync = true) {
      r = clamp(val, RMIN, RMAX);
      if (sync) rSlider?.set(r, false);
      refreshLook(); drawScreen(); refreshReadout();
    }

    function record() {
      const prod = (m1() * m2()) / 1e48;
      records.set(`${m1Idx}:${m2Idx}:${r}`, { prod, r, F: F() });
      rows.add([`${(m1() / 1e24).toFixed(0)}`, `${(m2() / 1e24).toFixed(0)}`, `${r.toFixed(1)}×10⁷ m`, `${F().toExponential(3)} N`]);
      ui?.status(`已记录：m₁m₂=${prod.toFixed(0)}×10⁴⁸，r=${r.toFixed(1)}×10⁷ m → F=${F().toExponential(3)} N。`);
      drawScreen(); refreshReadout();
      const byProd = new Map(), byR = new Map();
      for (const rec of records.values()) { byProd.set(rec.prod, (byProd.get(rec.prod) || 0) + 1); byR.set(rec.r, (byR.get(rec.r) || 0) + 1); }
      if (!done && records.size >= 3 && [...byProd.values()].some((c) => c >= 2) && [...byR.values()].some((c) => c >= 2)) {
        done = true; ui?.unlock();
        ui?.observePrediction(`任意两个物体都相互吸引，F=G·m₁m₂/r²：与质量乘积成正比、与距离平方成反比，方向沿连线；F·r²/(m₁m₂)=G=6.67×10⁻¹¹ N·m²/kg² 对任何物体都相同。`);
      }
    }

    function guideText() {
      return `当前 m₁=${(m1() / 1e24).toFixed(0)}、m₂=${(m2() / 1e24).toFixed(0)}（×10²⁴ kg）、r=${r.toFixed(1)}×10⁷ m。拖距离滑钮、切换质量并点绿钮记录。目标：同质量下测 ≥2 个 r、同 r 下换一次质量。`;
    }

    function reset() {
      records.clear(); done = false; rows?.clear(); m1Idx = 0; m2Idx = 0; r = 2;
      m1Seg?.set(0, false); m2Seg?.set(0, false); rSlider?.set(2, false);
      refreshLook(); drawScreen(); refreshReadout(); ui?.status(guideText()); ui?.relock();
    }

    const pointer = draggable(root, [
      {
        obj: knobBody, plane: 'xy', offset: Z_HANDLE,
        hint: () => `左右拖：改间距（当前 ${r.toFixed(1)}×10⁷ m）`,
        onDrag(p) { setR(rOfX(p.x)); },
        onEnd() { ui?.status(guideText()); },
      },
    ], {
      tip: ctx.tag('', 'pill'),
      taps: [{ obj: recBtn, hint: '点一下：记录万有引力数据', onTap: () => record() }],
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
        m1Seg = seg('质量 m₁（×10²⁴ kg）', MASS1.map((x) => `${x}`), (val, i) => { m1Idx = i; refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText()); }, { value: 0 });
        m2Seg = seg('质量 m₂（×10²⁴ kg）', MASS2.map((x) => `${x}`), (val, i) => { m2Idx = i; refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText()); }, { value: 0 });
        rSlider = slider('球心间距 r（也可拖 3D 滑钮）', { min: RMIN, max: RMAX, step: 0.5, value: r, fmt: (x) => `${x.toFixed(1)}×10⁷ m`, onInput(val) { setR(val, false); panel.status(guideText()); } });
        panel.controls.append(m1Seg.el, m2Seg.el, rSlider.el);
        panel.controls.append(buttons([
          { text: '记录当前引力', onClick: record },
          { text: '一键验证距离平方反比与质量正比', onClick() {
            setR(2); record(); setR(4); record(); m1Seg.set(1, true); setR(2); record();
          } },
          { text: '全部重做', ghost: true, onClick: reset },
        ]).el);
        panel.controls.append(note('万有引力定律：自然界中任何两个物体都相互吸引，F=G·m₁m₂/r²，方向沿两物体连线，G=6.67×10⁻¹¹ N·m²/kg² 由卡文迪什扭秤测出。距离加倍引力变为 1/4，任一质量加倍引力也加倍；天体质量远大于普通物体，因此天体间引力主导了宇宙运动。'));
        readoutApi = readout([
          { key: 'm1', label: '质量 m₁' },
          { key: 'm2', label: '质量 m₂' },
          { key: 'r', label: '间距 r' },
          { key: 'F', label: '万有引力 F' },
          { key: 'G', label: '核算引力常量 G', span: true },
          { key: 'n', label: '记录组数' },
        ]);
        rows = table(['m₁ (10²⁴kg)', 'm₂ (10²⁴kg)', '间距 r', '引力 F']);
        panel.data.append(readoutApi.el, rows.el);
        const srcEl = panel.el.querySelector('.answer .src'); if (srcEl) { srcEl.style.minHeight = '64px'; srcEl.style.paddingRight = '76px'; }
        m1Seg.set(0, false); m2Seg.set(0, false); rSlider.set(2, false);
        refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText());
      },
      update(dt) { pointer.update(dt); },
      debug: {
        get state() { return { m1Idx, m2Idx, r, nRec: records.size, done }; },
        qa: qaFlow(pointer, [
          { name: '真鼠标拖间距滑钮到 4×10⁷ m', drag: knobBody, to: new THREE.Vector3(xOfR(4), 0.025, Z_HANDLE), wait: 1 },
          { name: '点绿钮记录 r=4 的引力', tap: recBtn, wait: 1 },
          { name: '补测 r=2 与换质量 m₁=2', run() {
            setR(2); record(); m1Seg.set(1, true); record();
            if (!done) throw Error(`未解锁，记录 ${records.size}`);
          } },
          { name: '掀开课本结论', run() { ui.go(2); ui.el.querySelector('.flap-front').click(); if (!ui.el.querySelector('.flap.open')) throw Error('结论未打开'); } },
        ]),
      },
      dispose() { pointer.dispose(); scTex.dispose(); },
    };
  },
};
