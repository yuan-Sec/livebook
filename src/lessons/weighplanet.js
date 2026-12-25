// 必修第二册第 55–58 页，图 7.3-1「木星和它的卫星」。
// 左侧：地面重力法与环绕轨道法切换，3D 中心天体与绕行卫星随半径/周期变化；
// 右侧：大屏显示称量公式、多颗行星算出的太阳质量与记录表。
// 学生用两种独立方法算出中心天体质量，验证不同行星给出同一结果。

import * as THREE from 'three';
import { paint, inked } from '../live/ink.js';
import { G_UNIV, M_EARTH, M_SUN, R_EARTH, AU, centralMassFromOrbit, surfaceGravity } from './kit/gravity.js';
import { clamp, draggable } from './kit/interact.js';
import { buttons, seg, slider, readout, table, note } from './kit/ui.js';
import { qaFlow } from './kit/chemlesson.js';

const RAIL_X0 = -0.27, RAIL_X1 = -0.03, Z_HANDLE = 0.112;
const SCR_X = 0.145, SCR_Y = 0.122, SCR_Z = -0.04;
const X0 = -0.15, Z0 = -0.02;
const RMIN = 0.6, RMAX = 5.2;
const PLANETS = [
  { name: '水星', rAU: 0.387, T: 0.2408 },
  { name: '地球', rAU: 1.0, T: 1.0 },
  { name: '火星', rAU: 1.524, T: 1.881 },
  { name: '木星', rAU: 5.203, T: 11.86 },
];
const xOfR = (r) => RAIL_X0 + (clamp(r, RMIN, RMAX) - RMIN) / (RMAX - RMIN) * (RAIL_X1 - RAIL_X0);
const rOfX = (x) => RMIN + clamp((x - RAIL_X0) / (RAIL_X1 - RAIL_X0), 0, 1) * (RMAX - RMIN);

export default {
  id: 'weighplanet',
  fig: '图7.3-1',
  title: '木星和它的卫星',
  stampText: '模拟',
  predict: {
    q: '不用秤，怎样“称量”太阳或地球的质量？',
    options: [
      '测出表面重力加速度或卫星的轨道半径与周期，用万有引力定律计算',
      '把天平搬到太空直接称量',
      '测出天体体积再乘水的密度',
    ],
    answer: 0,
  },
  conclusion: {
    page: 60,
    rect: [220, 483, 530, 528],
    quote: '测出行星的公转周期T和它与太阳的距离r，就可以算出太阳的质量。',
    why: '地面附近忽略自转：mg=GMm/R² ⇒ M=gR²/G，由卡文迪什测出 G 后即可“称量”地球。行星绕太阳：GMm/r²=m·4π²r/T² ⇒ M=4π²r³/(GT²)，测出 r 与 T 即可得太阳质量；换用水星、地球、火星、木星算出的 M 都相同，因为 r³/T² 只由中心天体质量决定。同样方法可用卫星称量木星、月球。',
    src: '课本第 56 页 · 第七章 第3节 万有引力理论的成就',
  },

  create(ctx) {
    const group = new THREE.Group();
    const root = new THREE.Group();
    group.add(root);
    const plate = inked(new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.006, 0.31), paint(0x2f3e4f)), { width: 0.6 });
    plate.position.set(0, 0.003, 0); root.add(plate);

    const orbit = new THREE.Mesh(new THREE.RingGeometry(0.05, 0.053, 64), new THREE.MeshBasicMaterial({ color: 0x8fa6bd, side: THREE.DoubleSide }));
    orbit.rotation.x = -Math.PI / 2; orbit.position.set(X0, 0.010, Z0); root.add(orbit);
    const central = inked(new THREE.Mesh(new THREE.SphereGeometry(0.024, 24, 20), new THREE.MeshStandardMaterial({ color: 0xe0912b, roughness: 0.45 })), { width: 0.4 });
    central.position.set(X0, 0.028, Z0); root.add(central);
    const sat = inked(new THREE.Mesh(new THREE.SphereGeometry(0.009, 18, 14), new THREE.MeshStandardMaterial({ color: 0x3b82c4, roughness: 0.4 })), { width: 0.4 });
    sat.position.set(X0 + 0.06, 0.028, Z0); root.add(sat);
    const gravArrow = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.003, 0.003), paint(0xc0392b));
    root.add(gravArrow);

    const railBase = inked(new THREE.Mesh(new THREE.BoxGeometry(RAIL_X1 - RAIL_X0 + 0.03, 0.008, 0.036), paint(0xd9e1e8)), { width: 0.4 });
    railBase.position.set((RAIL_X0 + RAIL_X1) / 2, 0.010, Z_HANDLE); root.add(railBase);
    const railBar = new THREE.Mesh(new THREE.BoxGeometry(RAIL_X1 - RAIL_X0 + 0.01, 0.003, 0.008), paint(0x64748b));
    railBar.position.set((RAIL_X0 + RAIL_X1) / 2, 0.0155, Z_HANDLE); root.add(railBar);
    const knobBody = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.022, 24), new THREE.MeshStandardMaterial({ color: 0xff8c38, roughness: 0.35 })), { width: 0.5 });
    knobBody.position.set(xOfR(1), 0.025, Z_HANDLE); root.add(knobBody);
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
    const tagV = ctx.tag('', 'pill').loc(root, X0, 0.19, Z0);

    let ui = null, mode = 0, rAU = 1, gVal = 9.8, phase = 0, done = false;
    let modeSeg, rSlider, gSlider, readoutApi, rows;
    const records = new Map();
    const orbitR = () => rAU * AU;
    const orbitT = () => Math.sqrt((orbitR() ** 3 * 4 * Math.PI * Math.PI) / (G_UNIV * M_SUN));
    const Mcalc = () => (mode === 0 ? (gVal * R_EARTH * R_EARTH) / G_UNIV : centralMassFromOrbit(orbitR(), orbitT()));
    const Mref = () => (mode === 0 ? M_EARTH : M_SUN);

    function drawScreen() {
      sg.clearRect(0, 0, 800, 720);
      sg.fillStyle = '#fcfaf3'; sg.fillRect(0, 0, 800, 720);
      sg.strokeStyle = '#243447'; sg.lineWidth = 4; sg.strokeRect(6, 6, 788, 708);
      sg.fillStyle = '#1e2c3c'; sg.textAlign = 'left';
      sg.font = 'bold 25px sans-serif';
      sg.fillText(mode === 0 ? '地面重力法：M = gR²/G' : '环绕轨道法：M = 4π²r³/(GT²)', 22, 40);
      sg.font = 'bold 19px sans-serif';
      if (mode === 0) {
        sg.fillText(`g = ${gVal.toFixed(2)} m/s²，R = ${(R_EARTH / 1e6).toFixed(0)}×10⁶ m`, 24, 82);
        sg.fillText(`M地 = ${Mcalc().toExponential(4)} kg（参考 ${Mref().toExponential(4)} kg）`, 24, 114);
      } else {
        sg.fillText(`r = ${rAU.toFixed(2)} AU，T = ${(orbitT() / 86400).toFixed(1)} 天`, 24, 82);
        sg.fillText(`M太 = ${Mcalc().toExponential(4)} kg（参考 ${Mref().toExponential(4)} kg）`, 24, 114);
      }
      sg.fillStyle = '#2b3a4a'; sg.lineWidth = 2.5;
      sg.beginPath(); sg.moveTo(60, 300); sg.lineTo(60, 150); sg.lineTo(75, 158);
      sg.moveTo(60, 300); sg.lineTo(75, 292); sg.stroke();
      sg.fillStyle = '#d9534f'; sg.lineWidth = 4; sg.beginPath();
      for (let i = 0; i <= 60; i++) {
        const rr = 0.3 + (4.6 * i) / 60;
        const tt = Math.sqrt((rr * AU) ** 3 * 4 * Math.PI * Math.PI / (G_UNIV * M_SUN)) / 86400;
        const xx = 80 + ((rr - 0.3) / 4.6) * 680;
        const yy = 300 - (tt / 4700) * 135;
        if (i === 0) sg.moveTo(xx, yy); else sg.lineTo(xx, yy);
      }
      sg.stroke();
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 18px sans-serif';
      sg.fillText('r³/T² 恒定 ⇒ 不同行星算出的太阳质量相同', 24, 336);
      sg.font = '16px sans-serif';
      PLANETS.forEach((p, i) => {
        const mm = centralMassFromOrbit(p.rAU * AU, Math.sqrt((p.rAU * AU) ** 3 * 4 * Math.PI * Math.PI / (G_UNIV * M_SUN)));
        sg.fillText(`${p.name}  r=${p.rAU.toFixed(2)} AU  T=${(p.T * 365.25).toFixed(0)} 天  →  M太=${mm.toExponential(3)} kg`, 24, 370 + i * 28);
      });
      sg.font = 'bold 20px sans-serif'; sg.fillText('我的记录', 24, 514);
      [...records.values()].slice(-5).forEach((rec, i) => {
        sg.font = '17px sans-serif';
        sg.fillText(`${rec.method}：${rec.arg} → M=${rec.M.toExponential(3)} kg`, 24, 546 + i * 28);
      });
      sg.fillStyle = '#1e2c3c'; sg.font = '17px sans-serif';
      sg.fillText(`已记录 ${records.size} 组`, 24, 690);
      scTex.needsUpdate = true;
    }

    function refreshLook() {
      const rad = 0.032 + ((rAU - RMIN) / (RMAX - RMIN)) * 0.082;
      orbit.scale.setScalar(rad / 0.05);
      sat.position.set(X0 + rad * Math.cos(phase), 0.028, Z0 + rad * Math.sin(phase));
      gravArrow.scale.x = 0.8 + (rAU - RMIN) / (RMAX - RMIN) * 0.2;
      gravArrow.position.set(X0 + rad * Math.cos(phase) - 0.014, 0.028, Z0 + rad * Math.sin(phase));
      gravArrow.rotation.y = -phase;
      knobBody.position.x = xOfR(rAU);
      central.scale.setScalar(mode === 0 ? 1.15 : 0.85);
      tagV.text(mode === 0 ? `g=${gVal.toFixed(2)} m/s² · M地=${Mcalc().toExponential(2)} kg` : `r=${rAU.toFixed(2)} AU · M太=${Mcalc().toExponential(2)} kg`);
    }

    function refreshReadout() {
      if (!readoutApi) return;
      readoutApi.set('M', `${Mcalc().toExponential(4)} kg`);
      readoutApi.set('ref', `${Mref().toExponential(4)} kg`);
      readoutApi.set('T', mode === 0 ? '—' : `${(orbitT() / 86400).toFixed(1)} 天`);
      readoutApi.set('k', mode === 0 ? `${(gVal * R_EARTH * R_EARTH / 1e20).toFixed(3)}×10²⁰` : `${((orbitR() ** 3) / (orbitT() ** 2)).toExponential(3)}`);
      readoutApi.set('n', `${records.size} 组`);
    }

    function setR(val, sync = true) {
      rAU = clamp(val, RMIN, RMAX);
      if (sync) rSlider?.set(rAU, false);
      refreshLook(); drawScreen(); refreshReadout();
    }
    function setMode(i) {
      mode = i;
      if (i === 1) setR(1);
      refreshLook(); drawScreen(); refreshReadout();
      ui?.status(guideText());
    }

    function guideText() {
      return mode === 0
        ? `地面重力法：调 g（当前 ${gVal.toFixed(2)} m/s²），由 M=gR²/G 称量地球；也可切到环绕轨道法称量太阳。`
        : `环绕轨道法：拖 3D 滑钮改轨道半径 r（当前 ${rAU.toFixed(2)} AU），由 M=4π²r³/(GT²) 称量太阳；换不同 r 结果应相同。`;
    }

    function record() {
      const arg = mode === 0 ? `g=${gVal.toFixed(2)}` : `r=${rAU.toFixed(2)} AU`;
      records.set(`${mode}:${arg}`, { method: mode === 0 ? '重力法' : '轨道法', arg, M: Mcalc() });
      rows.add([mode === 0 ? '地面重力法' : '环绕轨道法', arg, `${Mcalc().toExponential(3)} kg`]);
      ui?.status(`已记录：${arg}，算得中心天体质量 ${Mcalc().toExponential(3)} kg。`);
      drawScreen(); refreshReadout();
      const modes = new Set([...records.values()].map((x) => x.method));
      if (!done && records.size >= 3 && modes.size >= 2) {
        done = true; ui?.unlock();
        ui?.observePrediction('万有引力定律可以“称量”天体：地面 mg=GMm/R² ⇒ M=gR²/G；环绕轨道 GMm/r²=m4π²r/T² ⇒ M=4π²r³/(GT²)。不同行星的 r³/T² 相同，算出的太阳质量都约为 1.99×10³⁰ kg。');
      }
    }

    function reset() {
      records.clear(); done = false; rows?.clear(); mode = 0; rAU = 1; gVal = 9.8;
      modeSeg?.set(0, false); rSlider?.set(1, false); gSlider?.set(9.8, false);
      refreshLook(); drawScreen(); refreshReadout(); ui?.status(guideText()); ui?.relock();
    }

    const pointer = draggable(root, [
      {
        obj: knobBody, plane: 'xy', offset: Z_HANDLE,
        hint: () => `左右拖：改轨道半径（当前 ${rAU.toFixed(2)} AU）`,
        onDrag(p) { if (mode === 0) setMode(1); setR(rOfX(p.x)); },
        onEnd() { ui?.status(guideText()); },
      },
    ], {
      tip: ctx.tag('', 'pill'),
      taps: [{ obj: recBtn, hint: '点一下：记录天体质量', onTap: () => record() }],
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
        modeSeg = seg('称量方法', ['地面重力法', '环绕轨道法'], (val, i) => setMode(i), { value: 0 });
        gSlider = slider('地表重力加速度 g', { min: 8.0, max: 11.0, step: 0.1, value: 9.8, fmt: (x) => `${x.toFixed(1)} m/s²`, onInput(val) { gVal = val; refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText()); } });
        rSlider = slider('行星轨道半径 r（也可拖 3D 滑钮）', { min: RMIN, max: RMAX, step: 0.2, value: rAU, fmt: (x) => `${x.toFixed(2)} AU`, onInput(val) { setR(val, false); panel.status(guideText()); } });
        panel.controls.append(modeSeg.el, gSlider.el, rSlider.el);
        panel.controls.append(buttons([
          { text: '记录当前称量结果', onClick: record },
          { text: '一键对比两种方法与三颗行星', onClick() {
            setMode(0); record(); setMode(1); setR(1); record(); setR(1.524); record();
          } },
          { text: '全部重做', ghost: true, onClick: reset },
        ]).el);
        panel.controls.append(note('称量地球：忽略自转时 mg=GMm/R²，所以 M=gR²/G，卡文迪什测出 G 后就能算出地球质量。称量太阳：GMm/r²=m·4π²r/T²，所以 M=4π²r³/(GT²)，由开普勒第三定律，换用不同行星所得 M 相同。海王星与哈雷彗星的预言回归进一步确立了万有引力定律。'));
        readoutApi = readout([
          { key: 'M', label: '算得中心天体质量', span: true },
          { key: 'ref', label: '参考质量', span: true },
          { key: 'T', label: '公转周期 T' },
          { key: 'k', label: 'gR² 或 r³/T²' },
          { key: 'n', label: '记录组数' },
        ]);
        rows = table(['方法', '测量量', '算得质量']);
        panel.data.append(readoutApi.el, rows.el);
        const srcEl = panel.el.querySelector('.answer .src'); if (srcEl) { srcEl.style.minHeight = '64px'; srcEl.style.paddingRight = '76px'; }
        modeSeg.set(0, false); gSlider.set(9.8, false); rSlider.set(1, false);
        refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText());
      },
      update(dt) {
        phase += dt * (window.__lbTimeScale || 1) * (0.8 + (rAU - RMIN) * 0.08);
        refreshLook(); pointer.update(dt);
      },
      debug: {
        get state() { return { mode, rAU, gVal, nRec: records.size, done }; },
        qa: qaFlow(pointer, [
          { name: '真鼠标拖轨道半径滑钮到 2.0 AU', drag: knobBody, to: new THREE.Vector3(xOfR(2), 0.025, Z_HANDLE), wait: 1 },
          { name: '点绿钮记录轨道法结果', tap: recBtn, wait: 1 },
          { name: '补测地面重力法与另一轨道', run() {
            modeSeg.set(0, true); record(); modeSeg.set(1, true); setR(1.5); record();
            if (!done) throw Error(`未解锁，记录 ${records.size}`);
          } },
          { name: '掀开课本结论', run() { ui.go(2); ui.el.querySelector('.flap-front').click(); if (!ui.el.querySelector('.flap.open')) throw Error('结论未打开'); } },
        ]),
      },
      dispose() { pointer.dispose(); scTex.dispose(); },
    };
  },
};
