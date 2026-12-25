// 选择性必修第三册第 92–93 页，图 4.5-1 电子束穿过铝箔后的衍射图样、图 4.5-2 电子干涉条纹。
// 左侧：电子枪（加速电压 U 可调）→ 双缝挡板 → 荧光屏（CanvasTexture 实时画干涉条纹，间距按真实 λ 计算）；
// 可切「电子 / 质子 / 子弹」对比，调 U 看 λ=h/√(2meU) 与条纹间距 Δx=Lλ/d 同步变化。
// 学生记录 ≥4 个电压点的 λ，亲手验证 λ·√U ≈ 1.226 nm·√V（即 λ ∝ 1/√U），并对比子弹 λ≈2.2×10⁻³⁴ m 无从观察波动性。

import * as THREE from 'three';
import { paint, inked } from '../live/ink.js';
import {
  electronLambdaNm, electronLambda, particleLambda, fringeSpacing, interferenceIntensity,
  M_E, M_P, E_CHARGE, H_PLANCK,
} from './kit/matterWave.js';
import { clamp, draggable } from './kit/interact.js';
import { buttons, seg, slider, readout, table, chart, note } from './kit/ui.js';
import { qaFlow } from './kit/chemlesson.js';

const U_LO = 10, U_HI = 900;
const RAIL_X0 = -0.265, RAIL_X1 = -0.075, Z_HANDLE = 0.112;
const SCR_X = 0.155, SCR_Y = 0.118, SCR_Z = -0.03;
const L_M = 0.1, D_M = 1e-8, SCREEN_HALF_M = 6e-3; // 双缝到屏 L=0.1 m、缝距 d=10 nm、屏半宽 6 mm
const GUN_X = -0.2, SLIT_X = 0.03, SCR_W = 0.20, SCR_H = 0.19;
const xForU = (U) => RAIL_X0 + ((clamp(U, U_LO, U_HI) - U_LO) / (U_HI - U_LO)) * (RAIL_X1 - RAIL_X0);
const uForX = (x) => U_LO + (clamp(x, RAIL_X0, RAIL_X1) - RAIL_X0) / (RAIL_X1 - RAIL_X0) * (U_HI - U_LO);

// 当前粒子种类的德布罗意波长（m）：电子/质子经同电压 U 加速（同动能 eU），子弹 0.01 kg、300 m/s
function lambdaOf(kind, U) {
  if (kind === 0) return electronLambda(U);
  if (kind === 1) {
    const p = Math.sqrt(2 * M_P * E_CHARGE * U);
    return H_PLANCK / p;
  }
  return particleLambda(0.01, 300);
}

export default {
  id: 'matterwave',
  fig: '图4.5-2',
  title: '电子干涉条纹',
  stampText: '模拟',
  predict: {
    q: '把电子加速电压 U 调高（电子动量变大），经双缝后荧光屏上的干涉条纹间距会怎样变化？',
    options: [
      '变宽（动量越大波长越长）',
      '变窄（动量越大德布罗意波长越短，λ=h/p，条纹间距 Δx=Lλ/d 随之变小）',
      '不变（条纹间距只由缝距决定）',
    ],
    answer: 1,
  },
  conclusion: {
    page: 97,
    rect: [63, 698, 385, 762],
    quote: '德布罗意提出物质波的观念被实验证实，表明电子、质子、原子等粒子不但具有粒子的性质，而且具有波动的性质。换句话说，它们和光一样，也具有波粒二象性。',
    why: '德布罗意假设实物粒子也伴随波动：ε=hν，λ=h/p。电子经电压 U 加速后 p=√(2meU)，λ=h/√(2meU)≈1.226/√U (nm)，100 V 时约 0.12 nm，与 X 射线同量级，能被晶体衍射、被双缝干涉（戴维森–G. P. 汤姆孙实验）。条纹间距 Δx=Lλ/d 随 λ 减小而变窄。宏观子弹（0.01 kg、300 m/s）的 λ≈2.2×10⁻³⁴ m，远小于任何尺度，波动性根本无法观察。',
    src: '课本第 93 页 · 第四章 第5节 粒子的波动性和量子力学的建立',
  },

  create(ctx) {
    const group = new THREE.Group();
    const root = new THREE.Group();
    group.add(root);

    const plate = inked(new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.006, 0.31), paint(0x2f3e4f)), { width: 0.6 });
    plate.position.set(0, 0.003, 0); root.add(plate);

    // ---------- 左：电子枪 + 双缝挡板 + 荧光屏 ----------
    const gun = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.072, 24).rotateZ(Math.PI / 2), paint(0x8a97a6)), { width: 0.5 });
    gun.position.set(GUN_X, 0.05, -0.03); root.add(gun);
    const tip = inked(new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.028, 20).rotateZ(-Math.PI / 2), paint(0xe0912b)), { width: 0.4 });
    tip.position.set(GUN_X + 0.05, 0.05, -0.03); root.add(tip);
    // 双缝挡板：左右两块中间留窄缝
    for (const dz of [-0.026, 0.026]) {
      const bar = inked(new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.085, 0.026), paint(0x5c6b7a)), { width: 0.4 });
      bar.position.set(SLIT_X, 0.049, -0.03 + dz); root.add(bar);
    }
    // 电子束示意（枪 → 双缝 → 屏，半透明锥）
    const beamMat = new THREE.MeshBasicMaterial({ color: 0x62d0ff, transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide });
    const beam1 = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.004, SLIT_X - (GUN_X + 0.06), 16, 1, true).rotateZ(Math.PI / 2), beamMat);
    beam1.position.set((GUN_X + 0.06 + SLIT_X) / 2, 0.05, -0.03); root.add(beam1);
    const beam2 = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.008, SCR_X - SCR_W / 2 - SLIT_X, 20, 1, true).rotateZ(Math.PI / 2), beamMat);
    beam2.position.set((SLIT_X + SCR_X - SCR_W / 2) / 2, 0.05, -0.03); root.add(beam2);
    // 立式荧光屏
    const sFrame = inked(new THREE.Mesh(new THREE.BoxGeometry(SCR_W + 0.012, SCR_H + 0.012, 0.008), paint(0x26323f)), { width: 0.5 });
    sFrame.position.set(SCR_X, SCR_Y, SCR_Z); root.add(sFrame);
    for (const dx of [-0.07, 0.07]) {
      const legTop = SCR_Y - SCR_H / 2, legH = Math.max(0.006, legTop - 0.006);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.005, legH, 12), paint(0x556475));
      leg.position.set(SCR_X + dx, 0.006 + legH / 2, SCR_Z); root.add(leg);
    }
    const scCanvas = document.createElement('canvas');
    scCanvas.width = 640; scCanvas.height = 600;
    const sg = scCanvas.getContext('2d');
    const scTex = new THREE.CanvasTexture(scCanvas);
    scTex.colorSpace = THREE.SRGBColorSpace;
    const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(SCR_W, SCR_H), new THREE.MeshBasicMaterial({ map: scTex }));
    screenMesh.position.set(SCR_X, SCR_Y, SCR_Z + 0.0045); root.add(screenMesh);

    // 电压滑钮轨道 + 绿色记录圆钮
    const railBase = inked(new THREE.Mesh(new THREE.BoxGeometry(RAIL_X1 - RAIL_X0 + 0.03, 0.008, 0.036), paint(0xd9e1e8)), { width: 0.4 });
    railBase.position.set((RAIL_X0 + RAIL_X1) / 2, 0.010, Z_HANDLE); root.add(railBase);
    const railBar = new THREE.Mesh(new THREE.BoxGeometry(RAIL_X1 - RAIL_X0 + 0.01, 0.003, 0.008), paint(0x64748b));
    railBar.position.set((RAIL_X0 + RAIL_X1) / 2, 0.0155, Z_HANDLE); root.add(railBar);
    for (let i = 0; i <= 4; i++) {
      const tick = new THREE.Mesh(new THREE.BoxGeometry(0.0018, 0.005, 0.002), paint(0x475569));
      tick.position.set(xForU(U_LO + i * (U_HI - U_LO) / 4), 0.019, Z_HANDLE - 0.013); root.add(tick);
    }
    const knobBody = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.022, 24), new THREE.MeshStandardMaterial({ color: 0xff8c38, roughness: 0.35 })), { width: 0.5 });
    knobBody.position.set(xForU(100), 0.025, Z_HANDLE); root.add(knobBody);
    const recBase = inked(new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.012, 0.034), paint(0x44546a)), { width: 0.4 });
    recBase.position.set(-0.01, 0.012, 0.114); root.add(recBase);
    const recBtn = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.008, 24), new THREE.MeshStandardMaterial({ color: 0x2f9e6e, emissive: 0x145c3c, emissiveIntensity: 0.3 })), { width: 0.4 });
    recBtn.position.set(-0.022, 0.0235, 0.114); root.add(recBtn);

    const tagGun = ctx.tag('', 'pill').loc(root, GUN_X, 0.11, -0.03);

    // ---------- 状态 ----------
    let ui = null, kind = 0, U = 100, done = false;
    let uSlider, kindSeg, readoutApi, rows, ch;
    const records = new Map();
    const KIND_NAMES = ['电子', '质子', '子弹'];

    function drawScreen() {
      const lam = lambdaOf(kind, U);
      const dx = fringeSpacing(L_M, D_M, lam);
      sg.clearRect(0, 0, 640, 600);
      sg.fillStyle = '#0b1420'; sg.fillRect(0, 0, 640, 600);
      sg.strokeStyle = '#2b3a4a'; sg.lineWidth = 4; sg.strokeRect(6, 6, 628, 588);
      sg.fillStyle = '#cfe6ff'; sg.font = 'bold 21px sans-serif'; sg.textAlign = 'left';
      sg.fillText(`${KIND_NAMES[kind]}双缝干涉荧光屏`, 22, 38);
      // 荧光屏条纹：横向按真实 x 坐标 [-SCREEN_HALF_M, SCREEN_HALF_M] 采样干涉强度
      // 若条纹间距小于约 3 个像素（λ 极小、条纹密到无法分辨），如实画均匀亮斑而非采样混叠的假条纹
      const L = 24, R = 24, T = 62, W = 592, H = 300;
      const stripeW = 4;
      const pxPhys = (2 * SCREEN_HALF_M) / W;
      const resolvable = dx > 3 * pxPhys;
      for (let px = 0; px < W; px += stripeW) {
        const xPhys = ((px + stripeW / 2) / W * 2 - 1) * SCREEN_HALF_M;
        const I = resolvable ? interferenceIntensity(xPhys, L_M, D_M, lam) : 0.5;
        const g = Math.round(20 + I * 225);
        sg.fillStyle = `rgb(${g},${Math.round(g * 0.88)},${Math.round(g * 0.5 + 25)})`;
        sg.fillRect(L + px, T, stripeW + 0.5, H);
      }
      sg.strokeStyle = '#8aa4bc'; sg.lineWidth = 2; sg.strokeRect(L, T, W, H);
      // 中心亮纹标记
      sg.strokeStyle = '#ff6b6b'; sg.lineWidth = 1.5; sg.setLineDash([5, 5]);
      sg.beginPath(); sg.moveTo(L + W / 2, T); sg.lineTo(L + W / 2, T + H); sg.stroke(); sg.setLineDash([]);
      // 信息栏
      sg.fillStyle = '#e6f0fa'; sg.font = 'bold 20px sans-serif'; sg.textAlign = 'left';
      sg.fillText(kind === 2 ? 'λ ≈ 2.2×10⁻³⁴ m → 条纹间距极小微观不可见' : `λ = ${(lam * 1e9).toFixed(4)} nm`, 24, 420);
      sg.font = '18px sans-serif';
      sg.fillText(kind === 2 ? '屏上只会呈现均匀亮斑，观察不到波动性' : `条纹间距 Δx = Lλ/d ≈ ${(dx * 1e3).toFixed(3)} mm`, 24, 454);
      sg.fillText(`L = ${L_M} m，d = ${D_M.toExponential(0)} m（教学放大示意几何）`, 24, 488);
      sg.fillStyle = '#9ec5e8'; sg.font = '17px sans-serif';
      sg.fillText(kind === 0 ? `加速电压 U = ${U} V，λ·√U ≈ ${(electronLambdaNm(U) * Math.sqrt(U)).toFixed(3)} nm·√V` : kind === 1 ? `质子同电压 ${U} V 加速，动量更大、λ 更短` : '宏观子弹动量极大，德布罗意波长远小于任何尺度', 24, 528);
      sg.fillStyle = '#f0c674'; sg.font = 'bold 18px sans-serif';
      sg.fillText(kind === 0 && U > 100 ? '电压升高 → λ 变短 → 条纹变密' : kind === 0 && U < 100 ? '电压降低 → λ 变长 → 条纹变疏' : '对比：只有微观粒子才能观察到干涉条纹', 24, 568);
      scTex.needsUpdate = true;
    }

    function refreshLook() {
      const lam = lambdaOf(kind, U);
      knobBody.position.x = xForU(U);
      beamMat.opacity = kind === 2 ? 0.06 : 0.22;
      tagGun.text(`${KIND_NAMES[kind]} · ${kind === 2 ? '子弹 300 m/s' : `U = ${U} V`} · λ = ${(lam * 1e9).toFixed(4)} nm`);
    }

    function refreshReadout() {
      if (!readoutApi) return;
      const lam = lambdaOf(kind, U);
      const dx = fringeSpacing(L_M, D_M, lam);
      readoutApi.set('kind', KIND_NAMES[kind]);
      readoutApi.set('u', kind === 2 ? '—' : `${U} V`);
      readoutApi.set('lam', `${(lam * 1e9).toFixed(4)} nm`);
      readoutApi.set('dx', `${(dx * 1e3).toFixed(3)} mm`);
      readoutApi.set('prod', kind === 0 ? `${(electronLambdaNm(U) * Math.sqrt(U)).toFixed(3)} nm·√V` : '—');
      readoutApi.set('n', `${records.size} 组`);
    }

    function drawChart() {
      if (!ch) return;
      if (kind === 0) {
        ch.series = [
          { name: '理论 λ = 1.226/√U', color: '#8fb3d9', width: 3, points: Array.from({ length: 46 }, (_, i) => { const v = 10 + i * 20; return [Math.sqrt(v), electronLambdaNm(v)]; }) },
          { name: '实测记录', color: '#7b2cbf', dots: true, line: false, points: [...records.values()].map((r) => [Math.sqrt(r.U), r.lamNm]) },
        ];
      } else {
        ch.series = [{ name: '当前波长', color: '#e0912b', width: 3, points: [[0, lambdaOf(kind, U) * 1e9], [32, lambdaOf(kind, U) * 1e9]] }];
      }
      ch.draw();
    }

    function setU(v, syncSlider = true) {
      U = Math.round(clamp(v, U_LO, U_HI));
      if (syncSlider) uSlider?.set(U, false);
      refreshLook(); drawScreen(); refreshReadout();
    }

    function recordPoint() {
      if (kind !== 0) {
        ui?.status(`${KIND_NAMES[kind]}不是加速电压实验：${kind === 1 ? '质子在相同电压下动量更大、波长更短' : '子弹 λ≈2.2×10⁻³⁴ m，波动性不可观察'}。请切回电子记录 λ–U 数据。`);
        return;
      }
      const lam = electronLambda(U), lamNm = lam * 1e9;
      records.set(U, { U, lamNm, dxMm: fringeSpacing(L_M, D_M, lam) * 1e3 });
      rows.add([`${U} V`, `${lamNm.toFixed(4)} nm`, `${(lamNm * Math.sqrt(U)).toFixed(3)} nm·√V`, `${(fringeSpacing(L_M, D_M, lam) * 1e3).toFixed(3)} mm`]);
      ui?.status(`已记录 U=${U} V：λ≈${lamNm.toFixed(4)} nm，λ·√U≈${(lamNm * Math.sqrt(U)).toFixed(3)} nm·√V（理论约 1.226），条纹间距 ${(fringeSpacing(L_M, D_M, lam) * 1e3).toFixed(3)} mm。`);
      drawChart(); refreshReadout();
      const all = [...records.values()];
      const hasLow = all.some((r) => r.U <= 60), hasHigh = all.some((r) => r.U >= 400);
      if (!done && all.length >= 4 && hasLow && hasHigh) {
        const prodOK = all.every((r) => Math.abs(r.lamNm * Math.sqrt(r.U) - 1.226) < 0.02);
        if (prodOK) {
          done = true;
          ui?.unlock();
          ui?.observePrediction(`记录了 ${all.length} 个电压：${all.map((r) => `${r.U}V→${r.lamNm.toFixed(3)}nm`).join('，')}。λ·√U 恒约 1.226 nm·√V，验证 λ=h/√(2meU) ∝ 1/√U；电压升高时条纹变密。切到子弹可见 λ≈2.2×10⁻³⁴ m，宏观物体观察不到波动性。`);
        }
      }
    }

    function guideText() {
      const lam = lambdaOf(kind, U);
      return `当前 ${KIND_NAMES[kind]}：λ≈${(lam * 1e9).toFixed(4)} nm，条纹间距 ${(fringeSpacing(L_M, D_M, lam) * 1e3).toFixed(3)} mm。拖动橙色滑钮改加速电压 U（也可切粒子种类）看条纹疏密变化，点绿色圆钮记录电子的 λ–U 数据。目标：记满 4 个电压点，含 ≤60 V 与 ≥400 V。`;
    }

    function reset() {
      records.clear(); done = false; rows?.clear(); ch && drawChart();
      kind = 0; U = 100;
      kindSeg?.set(0, false); uSlider?.set(100, false);
      refreshLook(); drawScreen(); refreshReadout();
      ui?.status(guideText()); ui?.relock();
    }

    const pointer = draggable(root, [
      {
        obj: knobBody, plane: 'xy', offset: Z_HANDLE,
        hint: () => `左右拖：改加速电压（当前 ${U} V）`,
        onDrag(p) { setU(uForX(p.x)); },
        onEnd() { ui?.status(guideText()); },
      },
    ], {
      tip: ctx.tag('', 'pill'),
      taps: [
        { obj: recBtn, hint: '点一下：记录当前电压下电子的德布罗意波长', onTap: () => recordPoint() },
      ],
    });
    const canvas = document.getElementById('c');
    refreshLook(); drawScreen();

    return {
      group, card: false, toggles: [], reset,
      size: { w: 0.66, d: 0.32, h: 0.26 },
      view: { elev: 23, azim: 4, margin: 1.05 },
      pointer: {
        items: () => pointer.items(),
        down(ray, e) { const ok = pointer.down(ray, e); if (ok && ui?.step === 0) ui.go(1); return ok; },
        move: (ray, e) => pointer.move(ray, e),
        up: (ray, e) => pointer.up(ray, e),
      },
      mount(panel) {
        ui = panel;
        kindSeg = seg('粒子种类', KIND_NAMES, (v, i) => { kind = i; refreshLook(); drawScreen(); drawChart(); refreshReadout(); panel.status(guideText()); }, { value: 0 });
        uSlider = slider('加速电压 U（电子/质子，也可拖 3D 滑钮）', { min: U_LO, max: U_HI, step: 5, value: U, fmt: (v) => `${v} V`, onInput(v) { setU(v, false); panel.status(guideText()); } });
        const btnRow = buttons([
          { text: '记录当前电压点', onClick: recordPoint },
          { text: '一键测 4 个电压', onClick() { kindSeg.set(0, true); for (const v of [25, 100, 400, 900]) { setU(v, true); recordPoint(); } } },
          { text: '全部重做', ghost: true, onClick: reset },
        ]);
        panel.controls.append(kindSeg.el, uSlider.el, btnRow.el);
        panel.controls.append(note('德布罗意关系 λ=h/p。电子经电压 U 加速：eU=p²/2m → λ=h/√(2meU)≈1.226/√U (nm)，故 λ·√U 恒定、λ∝1/√U；条纹间距 Δx=Lλ/d 随电压升高而变窄。100 V 电子 λ≈0.12 nm，与 X 射线同量级；0.01 kg、300 m/s 的子弹 λ≈2.2×10⁻³⁴ m，波动性不可观察。'));
        readoutApi = readout([
          { key: 'kind', label: '粒子种类' },
          { key: 'u', label: '加速电压' },
          { key: 'lam', label: '德布罗意波长 λ', span: true },
          { key: 'dx', label: '条纹间距 Δx' },
          { key: 'prod', label: 'λ·√U（电子）' },
          { key: 'n', label: '已记组数' },
        ]);
        rows = table(['加速电压 U', '波长 λ', 'λ·√U', '条纹间距']);
        ch = chart({
          x: { min: 0, max: 32, label: '√U / √V', ticks: [0, 5, 10, 15, 20, 25, 30] },
          y: { min: 0, max: 0.42, label: 'λ / nm', ticks: [0, 0.1, 0.2, 0.3, 0.4] },
          series: [], height: 165,
          legend: '灰线是理论 λ=1.226/√U，紫点是你记录的数据；横轴用 √U，点应落在过原点的直线上。',
        });
        panel.data.append(readoutApi.el, rows.el, ch.el);
        const srcEl = panel.el.querySelector('.answer .src'); if (srcEl) { srcEl.style.minHeight = '64px'; srcEl.style.paddingRight = '76px'; }
        kindSeg.set(0, false); uSlider.set(100, false);
        drawChart(); drawScreen(); refreshReadout(); panel.status(guideText());
      },
      update(dt) { pointer.update(dt); },
      debug: {
        get state() { return { kind, U, lamNm: lambdaOf(kind, U) * 1e9, nRec: records.size, done }; },
        qa: qaFlow(pointer, [
          { name: '真鼠标拖动电压滑钮，把电子加速电压从 100 V 降到 25 V', drag: knobBody, to: new THREE.Vector3(xForU(25), 0.025, Z_HANDLE), wait: 1 },
          { name: '确认电压已到 25 V、波长变长', run() { if (Math.abs(U - 25) > 12) throw Error(`电压不对：${U}`); } },
          { name: '点绿色圆钮记录 25 V 数据', tap: recBtn, wait: 1 },
          { name: '依次在 100、400、900 V 记录三组', run() { for (const v of [100, 400, 900]) { uSlider.set(v, true); recordPoint(); } if (!done) throw Error(`未满足解锁条件，已记 ${records.size} 组`); } },
          { name: '切到子弹看 λ≈2.2×10⁻³⁴ m、条纹不可见', run() { kindSeg.set(2, true); if (kind !== 2) throw Error('种类未切换'); } },
          { name: '掀开课本结论', run() { ui.go(2); ui.el.querySelector('.flap-front').click(); if (!ui.el.querySelector('.flap.open')) throw Error('结论未打开'); } },
        ]),
      },
      dispose() { pointer.dispose(); scTex.dispose(); },
    };
  },
};
