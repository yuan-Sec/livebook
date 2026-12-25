// 必修第二册第 45–47 页，图 7.1-1「用细绳和两只图钉画椭圆」。
// 左侧：太阳在椭圆的一个焦点上，行星沿椭圆轨道运行，改变半长轴 a 与偏心率 e；
// 右侧：立式大屏画椭圆轨道与开普勒第三定律 a³/T² 核算表。
// 学生改变半长轴记录周期，验证所有行星 a³/T² 相同（以太阳为中心）。

import * as THREE from 'three';
import { paint, inked } from '../live/ink.js';
import {
  G_UNIV, M_SUN, AU, orbitalPeriod, semiMajorAxis, keplerRatio, ellipseRadius,
} from './kit/gravity.js';
import { clamp, draggable } from './kit/interact.js';
import { buttons, seg, slider, readout, table, note } from './kit/ui.js';
import { qaFlow } from './kit/chemlesson.js';

const RAIL_X0 = -0.27, RAIL_X1 = -0.03, Z_HANDLE = 0.112;
const SCR_X = 0.145, SCR_Y = 0.122, SCR_Z = -0.04;
const CX = -0.15, CZ = -0.02, ES = [0, 0.2, 0.5, 0.75];
const xOfA = (a) => RAIL_X0 + (clamp(a, 1, 4) - 1) / 3 * (RAIL_X1 - RAIL_X0);
const aOfX = (x) => 1 + clamp((x - RAIL_X0) / (RAIL_X1 - RAIL_X0), 0, 1) * 3;

export default {
  id: 'kepler',
  fig: '图7.1-1',
  title: '用细绳和两只图钉画椭圆',
  stampText: '模拟',
  predict: {
    q: '行星绕太阳运动的轨道是什么形状？太阳位于轨道的什么位置？',
    options: [
      '正圆，太阳在圆心',
      '椭圆，太阳在一个焦点上',
      '椭圆，太阳在椭圆中心',
    ],
    answer: 1,
  },
  conclusion: {
    page: 49,
    rect: [67, 118, 380, 160],
    quote: '所有行星绕太阳运动的轨道都是椭圆，太阳处在椭圆的一个焦点上。',
    why: '开普勒第一定律（轨道定律）：所有行星绕太阳运动的轨道都是椭圆，太阳处在椭圆的一个焦点上。第二定律（面积定律）：太阳与行星的连线在相等时间内扫过相等面积，近日点快、远日点慢。第三定律（周期定律）：所有行星轨道半长轴 a 的三次方与公转周期 T 的二次方之比相等，a³/T²=GM/(4π²)，只由中心天体质量决定。',
    src: '课本第 45 页 · 第七章 第1节 行星的运动',
  },

  create(ctx) {
    const group = new THREE.Group();
    const root = new THREE.Group();
    group.add(root);
    const plate = inked(new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.006, 0.31), paint(0x2f3e4f)), { width: 0.6 });
    plate.position.set(0, 0.003, 0); root.add(plate);

    const sun = inked(new THREE.Mesh(new THREE.SphereGeometry(0.012, 20, 16), new THREE.MeshStandardMaterial({ color: 0xffb732, emissive: 0xd97706, emissiveIntensity: 0.7 })), { width: 0.4 });
    root.add(sun);
    const orbitLine = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0x3b82c4 }));
    root.add(orbitLine);
    const planet = inked(new THREE.Mesh(new THREE.SphereGeometry(0.008, 16, 12), paint(0x3b82c4)), { width: 0.4 });
    root.add(planet);
    const radiusLine = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0xe0912b }));
    root.add(radiusLine);

    const railBase = inked(new THREE.Mesh(new THREE.BoxGeometry(RAIL_X1 - RAIL_X0 + 0.03, 0.008, 0.036), paint(0xd9e1e8)), { width: 0.4 });
    railBase.position.set((RAIL_X0 + RAIL_X1) / 2, 0.010, Z_HANDLE); root.add(railBase);
    const railBar = new THREE.Mesh(new THREE.BoxGeometry(RAIL_X1 - RAIL_X0 + 0.01, 0.003, 0.008), paint(0x64748b));
    railBar.position.set((RAIL_X0 + RAIL_X1) / 2, 0.0155, Z_HANDLE); root.add(railBar);
    const knobBody = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.022, 24), new THREE.MeshStandardMaterial({ color: 0xff8c38, roughness: 0.35 })), { width: 0.5 });
    knobBody.position.set(xOfA(1), 0.025, Z_HANDLE); root.add(knobBody);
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
    const tagV = ctx.tag('', 'pill').loc(root, CX, 0.19, CZ);

    let ui = null, aAU = 1, eIdx = 1, nu = 0, done = false;
    let aSlider, eSeg, readoutApi, rows;
    const records = new Map();
    const e = () => ES[eIdx], aM = () => aAU * AU;
    const T = () => orbitalPeriod(aM(), G_UNIV * M_SUN);
    const bM = () => aM() * Math.sqrt(1 - e() * e());
    const scale = 0.046 / AU;

    function planPos(nuVal) {
      const r = ellipseRadius(aM(), e(), nuVal);
      // 焦点在原点：x = r cosν - a·e
      return { x: CX + (r * Math.cos(nuVal) - aM() * e()) * scale, z: CZ + r * Math.sin(nuVal) * scale, r };
    }

    function drawScreen() {
      sg.clearRect(0, 0, 800, 720);
      sg.fillStyle = '#fcfaf3'; sg.fillRect(0, 0, 800, 720);
      sg.strokeStyle = '#243447'; sg.lineWidth = 4; sg.strokeRect(6, 6, 788, 708);
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 25px sans-serif'; sg.textAlign = 'left';
      sg.fillText('开普勒椭圆轨道与第三定律', 22, 40);
      const cx = 240, cy = 245, sc = 55;
      const rx = aAU * sc, ry = aAU * Math.sqrt(1 - e() * e()) * sc;
      const fx = cx - aAU * e() * sc;
      sg.strokeStyle = '#3b82c4'; sg.lineWidth = 4;
      sg.beginPath(); sg.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); sg.stroke();
      sg.fillStyle = '#e0912b'; sg.beginPath(); sg.arc(fx, cy, 11, 0, Math.PI * 2); sg.fill();
      const p = planPos(nu);
      const px = cx + (p.x - CX) / scale * (sc / AU);
      const py = cy - (p.z - CZ) / scale * (sc / AU);
      sg.fillStyle = '#3b82c4'; sg.beginPath(); sg.arc(px, py, 8, 0, Math.PI * 2); sg.fill();
      sg.strokeStyle = '#e0912b'; sg.lineWidth = 2;
      sg.beginPath(); sg.moveTo(fx, cy); sg.lineTo(px, py); sg.stroke();

      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 19px sans-serif';
      sg.fillText(`a = ${aAU.toFixed(2)} AU，e = ${e().toFixed(2)}，b = ${(aAU * Math.sqrt(1 - e() * e())).toFixed(2)} AU`, 24, 440);
      sg.fillText(`周期 T = ${(T() / 86400 / 365.25).toFixed(3)} 年（${(T() / 86400).toFixed(1)} 天）`, 24, 472);
      sg.fillText(`a³/T² = ${(keplerRatio(aM(), T())).toExponential(4)} m³/s²（只由太阳质量决定）`, 24, 504);
      sg.font = 'bold 20px sans-serif'; sg.fillText('记录（验证 a³/T² 恒定）', 24, 552);
      [...records.values()].slice(-4).forEach((rec, i) => {
        sg.font = '18px sans-serif';
        sg.fillText(`a=${rec.a.toFixed(2)} AU  T=${rec.Ty.toFixed(3)} 年  a³/T²=${rec.ratio.toExponential(3)}`, 24, 586 + i * 26);
      });
      scTex.needsUpdate = true;
    }

    function refreshLook() {
      sun.position.set(CX - aM() * e() * scale, 0.024, CZ);
      const pts = [];
      for (let i = 0; i <= 96; i++) {
        const th = (i / 96) * Math.PI * 2;
        const p = planPos(th);
        pts.push(new THREE.Vector3(p.x, 0.024, p.z));
      }
      orbitLine.geometry.dispose();
      orbitLine.geometry = new THREE.BufferGeometry().setFromPoints(pts);
      const pp = planPos(nu);
      planet.position.set(pp.x, 0.024, pp.z);
      radiusLine.geometry.dispose();
      radiusLine.geometry = new THREE.BufferGeometry().setFromPoints([sun.position.clone(), planet.position.clone()]);
      knobBody.position.x = xOfA(aAU);
      tagV.text(`a=${aAU.toFixed(2)} AU · e=${e().toFixed(2)} · T=${(T() / 86400 / 365.25).toFixed(2)} 年`);
    }

    function refreshReadout() {
      if (!readoutApi) return;
      readoutApi.set('a', `${aAU.toFixed(2)} AU`);
      readoutApi.set('e', e().toFixed(2));
      readoutApi.set('T', `${(T() / 86400 / 365.25).toFixed(3)} 年`);
      readoutApi.set('ratio', `${keplerRatio(aM(), T()).toExponential(3)} m³/s²`);
      readoutApi.set('r', `${(ellipseRadius(aM(), e(), nu) / AU).toFixed(2)} AU`);
      readoutApi.set('n', `${records.size} 组`);
    }

    function setA(v, sync = true) {
      aAU = clamp(v, 1, 4);
      if (sync) aSlider?.set(aAU, false);
      refreshLook(); drawScreen(); refreshReadout();
    }

    function record() {
      const ratio = keplerRatio(aM(), T());
      records.set(`${aAU}:${e()}`, { a: aAU, e: e(), Ty: T() / 86400 / 365.25, ratio });
      rows.add([`${aAU.toFixed(2)} AU`, e().toFixed(2), `${(T() / 86400 / 365.25).toFixed(3)} 年`, `${ratio.toExponential(3)}`]);
      ui?.status(`已记录 a=${aAU.toFixed(2)} AU：T=${(T() / 86400 / 365.25).toFixed(3)} 年，a³/T²=${ratio.toExponential(3)} m³/s²。`);
      drawScreen(); refreshReadout();
      const all = [...records.values()];
      const rs = all.map((r) => r.ratio);
      const spread = Math.max(...rs) / Math.min(...rs) - 1;
      if (!done && all.length >= 3 && spread < 0.01) {
        done = true; ui?.unlock();
        ui?.observePrediction(`所有行星轨道都是椭圆，太阳位于一个焦点；半长轴 a 不同的行星，a³/T² 都等于 GM/(4π²)≈2.96×10³⁴ m³/s²，只由太阳质量决定。`);
      }
    }

    function guideText() {
      return `当前 a=${aAU.toFixed(2)} AU、e=${e().toFixed(2)}。拖半长轴滑钮、切换偏心率并点绿钮记录。目标：≥3 组不同 a 的数据，验证 a³/T² 恒定。`;
    }

    function reset() {
      records.clear(); done = false; rows?.clear(); aAU = 1; eIdx = 1;
      aSlider?.set(1, false); eSeg?.set(1, false);
      refreshLook(); drawScreen(); refreshReadout(); ui?.status(guideText()); ui?.relock();
    }

    const pointer = draggable(root, [
      {
        obj: knobBody, plane: 'xy', offset: Z_HANDLE,
        hint: () => `左右拖：改半长轴（当前 ${aAU.toFixed(2)} AU）`,
        onDrag(p) { setA(aOfX(p.x)); },
        onEnd() { ui?.status(guideText()); },
      },
    ], {
      tip: ctx.tag('', 'pill'),
      taps: [{ obj: recBtn, hint: '点一下：记录开普勒第三定律数据', onTap: () => record() }],
    });

    refreshLook(); drawScreen();

    return {
      group, card: false, toggles: [], reset,
      size: { w: 0.66, d: 0.32, h: 0.26 },
      view: { elev: 30, azim: 4, margin: 1.05 },
      pointer: {
        items: () => pointer.items(),
        down(ray, e) { const ok = pointer.down(ray, e); if (ok && ui?.step === 0) ui.go(1); return ok; },
        move: (ray, e) => pointer.move(ray, e),
        up: (ray, e) => pointer.up(ray, e),
      },
      mount(panel) {
        ui = panel;
        eSeg = seg('偏心率 e', ES.map((x) => x.toFixed(2)), (val, i) => { eIdx = i; refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText()); }, { value: 1 });
        aSlider = slider('半长轴 a（也可拖 3D 滑钮）', { min: 1, max: 4, step: 0.25, value: aAU, fmt: (x) => `${x.toFixed(2)} AU`, onInput(val) { setA(val, false); panel.status(guideText()); } });
        panel.controls.append(eSeg.el, aSlider.el);
        panel.controls.append(buttons([
          { text: '记录当前轨道', onClick: record },
          { text: '一键测 1 / 2 / 3 AU', onClick() {
            for (const a of [1, 2, 3]) { setA(a); record(); }
          } },
          { text: '全部重做', ghost: true, onClick: reset },
        ]).el);
        panel.controls.append(note('开普勒三定律：①所有行星绕太阳运动的轨道都是椭圆，太阳在一个焦点上；②太阳与行星连线在相等时间内扫过相等面积（近日点快、远日点慢）；③所有行星轨道半长轴 a 的三次方与公转周期 T 的二次方之比相等：a³/T²=GM/(4π²)，只与中心天体质量有关。'));
        readoutApi = readout([
          { key: 'a', label: '半长轴 a' },
          { key: 'e', label: '偏心率 e' },
          { key: 'T', label: '公转周期 T' },
          { key: 'ratio', label: 'a³/T²' },
          { key: 'r', label: '当前日心距' },
          { key: 'n', label: '记录组数' },
        ]);
        rows = table(['半长轴 a', '偏心率 e', '周期 T', 'a³/T²']);
        panel.data.append(readoutApi.el, rows.el);
        const srcEl = panel.el.querySelector('.answer .src'); if (srcEl) { srcEl.style.minHeight = '64px'; srcEl.style.paddingRight = '76px'; }
        eSeg.set(1, false); aSlider.set(1, false);
        refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText());
      },
      update(dt) {
        pointer.update(dt);
        nu = (nu + (window.__lbTimeScale || 1) * dt * 0.9) % (Math.PI * 2);
        const pp = planPos(nu);
        planet.position.set(pp.x, 0.024, pp.z);
        radiusLine.geometry.dispose();
        radiusLine.geometry = new THREE.BufferGeometry().setFromPoints([sun.position.clone(), planet.position.clone()]);
      },
      debug: {
        get state() { return { aAU, eIdx, nRec: records.size, done }; },
        qa: qaFlow(pointer, [
          { name: '真鼠标拖半长轴滑钮到 2.00 AU', drag: knobBody, to: new THREE.Vector3(xOfA(2), 0.025, Z_HANDLE), wait: 1 },
          { name: '点绿钮记录 a=2 AU', tap: recBtn, wait: 1 },
          { name: '补测 1 AU 与 3 AU', run() { setA(1); record(); setA(3); record(); if (!done) throw Error(`未解锁，记录 ${records.size}`); } },
          { name: '掀开课本结论', run() { ui.go(2); ui.el.querySelector('.flap-front').click(); if (!ui.el.querySelector('.flap.open')) throw Error('结论未打开'); } },
        ]),
      },
      dispose() { pointer.dispose(); scTex.dispose(); },
    };
  },
};
