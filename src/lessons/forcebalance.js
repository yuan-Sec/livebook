// 必修第一册第 76–79 页，图 3.5-4「正交分解法」。
// 左侧：可倾斜的斜面与物块，三根力箭头（重力 G、支持力 N、摩擦力 f）随倾角变化，
// 拖倾角滑钮改变 Gx=mg sinθ 与最大静摩擦 fmax=μmg cosθ，超过临界角即开始滑动；
// 右侧：立式大屏画正交分解与合力判定。学生记录平衡与失衡工况，验证共点力平衡条件 ΣF=0。

import * as THREE from 'three';
import { paint, inked } from '../live/ink.js';
import { inclineForces, criticalAngleDeg } from './kit/mechanics1.js';
import { clamp, draggable } from './kit/interact.js';
import { buttons, seg, slider, readout, table, note } from './kit/ui.js';
import { qaFlow } from './kit/chemlesson.js';

const RAIL_X0 = -0.27, RAIL_X1 = -0.03, Z_HANDLE = 0.112;
const SCR_X = 0.145, SCR_Y = 0.122, SCR_Z = -0.04;
const CEN_X = -0.235, PIV_Y = 0.028, PIV_Z = -0.02, BOARD_L = 0.16;
const MASS = 2.0;
const xOfTheta = (th) => RAIL_X0 + (clamp(th, 0, 60) / 60) * (RAIL_X1 - RAIL_X0);
const thetaOfX = (x) => clamp((x - RAIL_X0) / (RAIL_X1 - RAIL_X0), 0, 1) * 60;

function makeArrow(color) {
  const g = new THREE.Group();
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.0022, 0.0022, 1, 8), paint(color));
  g.add(shaft);
  const head = new THREE.Mesh(new THREE.ConeGeometry(0.006, 0.014, 12), paint(color));
  g.add(head);
  g.setLength = (len) => {
    const L = Math.max(0.012, len);
    shaft.scale.y = L; shaft.position.y = L / 2;
    head.position.y = L + 0.007;
  };
  g.setLength(0.05);
  return g;
}

export default {
  id: 'forcebalance',
  fig: '图3.5-4',
  title: '正交分解法',
  stampText: '模拟',
  predict: {
    q: '斜面上的物块静止不动时，它受到的重力沿斜面分量与静摩擦力有怎样的关系？',
    options: [
      '静摩擦力等于 mg·sinθ，与重力沿斜面分量平衡',
      '静摩擦力总等于 μmg·cosθ',
      '支持力与重力大小相等',
    ],
    answer: 0,
  },
  conclusion: {
    page: 80,
    rect: [220, 680, 534, 757],
    quote: '在共点力作用下物体平衡的条件是合力为0，我们把它称为共点力平衡的条件。',
    why: '把重力沿斜面与垂直斜面正交分解：Gx=mg·sinθ、Gy=mg·cosθ。静止时 N=Gy、f=Gx（静摩擦力按需取值，不超过 μN）；当 mg·sinθ>μmg·cosθ 即 θ>arctanμ 时，合力沿斜面向下不为零，物块开始加速下滑。用正交分解法可把共点力平衡转化为 ΣFx=0、ΣFy=0 两个方程。',
    src: '课本第 76 页 · 第三章 第5节 共点力的平衡',
  },

  create(ctx) {
    const group = new THREE.Group();
    const root = new THREE.Group();
    group.add(root);
    const plate = inked(new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.006, 0.31), paint(0x2f3e4f)), { width: 0.6 });
    plate.position.set(0, 0.003, 0); root.add(plate);

    // 可旋转的斜面与物块
    const wedge = new THREE.Group();
    wedge.position.set(CEN_X, PIV_Y, PIV_Z); root.add(wedge);
    const slope = inked(new THREE.Mesh(new THREE.BoxGeometry(BOARD_L, 0.010, 0.070), paint(0xd9e1e8)), { width: 0.4 });
    slope.position.set(BOARD_L / 2, 0, 0); wedge.add(slope);
    const block = inked(new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.026, 0.032), paint(0xe0912b)), { width: 0.4 });
    block.position.set(0.09, 0.018, 0); wedge.add(block);

    // 三根力箭头（挂在物块上，随斜面旋转）
    const arrG = makeArrow(0xc0392b); const arrN = makeArrow(0x0f8a6a); const arrF = makeArrow(0x3b82c4);
    block.add(arrG, arrN, arrF);

    // 倾角滑钮 + 记录圆钮
    const railBase = inked(new THREE.Mesh(new THREE.BoxGeometry(RAIL_X1 - RAIL_X0 + 0.03, 0.008, 0.036), paint(0xd9e1e8)), { width: 0.4 });
    railBase.position.set((RAIL_X0 + RAIL_X1) / 2, 0.010, Z_HANDLE); root.add(railBase);
    const railBar = new THREE.Mesh(new THREE.BoxGeometry(RAIL_X1 - RAIL_X0 + 0.01, 0.003, 0.008), paint(0x64748b));
    railBar.position.set((RAIL_X0 + RAIL_X1) / 2, 0.0155, Z_HANDLE); root.add(railBar);
    for (let i = 0; i <= 6; i++) {
      const tick = new THREE.Mesh(new THREE.BoxGeometry(0.0018, 0.005, 0.002), paint(0x475569));
      tick.position.set(xOfTheta(i * 10), 0.019, Z_HANDLE - 0.013); root.add(tick);
    }
    const knobBody = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.022, 24), new THREE.MeshStandardMaterial({ color: 0xff8c38, roughness: 0.35 })), { width: 0.5 });
    knobBody.position.set(xOfTheta(20), 0.025, Z_HANDLE); root.add(knobBody);
    const recBase = inked(new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.012, 0.034), paint(0x44546a)), { width: 0.4 });
    recBase.position.set(0.09, 0.012, 0.114); root.add(recBase);
    const recBtn = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.008, 24), new THREE.MeshStandardMaterial({ color: 0x2f9e6e, emissive: 0x145c3c, emissiveIntensity: 0.3 })), { width: 0.4 });
    recBtn.position.set(0.078, 0.0235, 0.114); root.add(recBtn);

    // 立式大屏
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
    const tagV = ctx.tag('', 'pill').loc(root, CEN_X, 0.195, PIV_Z);

    let ui = null, theta = 20, muIdx = 2, done = false;
    let thSlider, muSeg, readoutApi, rows;
    const records = new Map();
    const MUS = [0.2, 0.4, 0.6, 0.8];
    const mu = () => MUS[muIdx];
    const F = () => inclineForces(MASS, theta, mu());

    function drawScreen() {
      const f = F();
      sg.clearRect(0, 0, 800, 720);
      sg.fillStyle = '#fcfaf3'; sg.fillRect(0, 0, 800, 720);
      sg.strokeStyle = '#243447'; sg.lineWidth = 4; sg.strokeRect(6, 6, 788, 708);
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 25px sans-serif'; sg.textAlign = 'left';
      sg.fillText('斜面上物块的正交分解', 22, 40);

      // 上半：矢量分解图
      const cx = 230, cy = 230, scale = 3.2;
      const th = (theta * Math.PI) / 180;
      sg.strokeStyle = '#475569'; sg.lineWidth = 4;
      sg.beginPath(); sg.moveTo(cx - 175 * Math.cos(th), cy + 175 * Math.sin(th));
      sg.lineTo(cx + 185 * Math.cos(th), cy - 185 * Math.sin(th)); sg.stroke();
      sg.fillStyle = '#e0912b'; sg.fillRect(cx - 18, cy - 18, 36, 36);
      const vec = (dx, dy, color, label) => {
        const ex = cx + dx, ey = cy + dy;
        sg.strokeStyle = color; sg.lineWidth = 5;
        sg.beginPath(); sg.moveTo(cx, cy); sg.lineTo(ex, ey); sg.stroke();
        const ang = Math.atan2(dy, dx);
        sg.fillStyle = color;
        sg.beginPath(); sg.moveTo(ex, ey);
        sg.lineTo(ex - 13 * Math.cos(ang - 0.4), ey - 13 * Math.sin(ang - 0.4));
        sg.lineTo(ex - 13 * Math.cos(ang + 0.4), ey - 13 * Math.sin(ang + 0.4));
        sg.closePath(); sg.fill();
        sg.font = 'bold 18px sans-serif'; sg.fillText(label, ex + 6, ey - 6);
      };
      vec(0, f.G * scale, '#c0392b', 'G');
      vec(-f.N * Math.sin(th), -f.N * Math.cos(th), '#0f8a6a', 'N');
      vec(f.f * Math.cos(th), f.f * Math.sin(th), '#3b82c4', 'f');
      vec(-f.gx * Math.cos(th), -f.gx * Math.sin(th), '#7b2cbf', 'Gx');
      vec(0, f.gy * scale, '#7b2cbf', 'Gy');

      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 20px sans-serif';
      sg.fillText(`θ = ${theta.toFixed(0)}°，μ = ${mu().toFixed(1)}，临界角 = ${criticalAngleDeg(mu()).toFixed(1)}°`, 24, 410);
      sg.fillText(`Gx = mg·sinθ = ${f.gx.toFixed(2)} N    Gy = N = mg·cosθ = ${f.N.toFixed(2)} N`, 24, 444);
      sg.fillText(`最大静摩擦 fmax = μN = ${f.fMax.toFixed(2)} N`, 24, 478);
      sg.fillStyle = f.balanced ? '#0f8a6a' : '#c0392b';
      sg.font = 'bold 22px sans-serif';
      sg.fillText(f.balanced ? `平衡：f = Gx = ${f.f.toFixed(2)} N，合力 = 0` : `失衡：Gx > fmax，合力 ${(f.gx - f.fMax).toFixed(2)} N，a = ${f.a.toFixed(2)} m/s²`, 24, 522);

      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 21px sans-serif'; sg.fillText('工况记录', 24, 570);
      [...records.values()].slice(-4).forEach((r, i) => {
        sg.font = '18px sans-serif';
        sg.fillStyle = r.balanced ? '#0f8a6a' : '#c0392b';
        sg.fillText(`θ=${r.theta.toFixed(0)}° μ=${r.mu.toFixed(1)} → Gx=${r.gx.toFixed(1)} N, fmax=${r.fMax.toFixed(1)} N  ${r.balanced ? '静止' : '下滑'}`, 24, 605 + i * 26);
      });
      sg.fillStyle = '#1e2c3c'; sg.font = '17px sans-serif';
      sg.fillText(`已记录 ${records.size} 组（需同时有平衡与下滑工况）`, 24, 690);
      scTex.needsUpdate = true;
    }

    function refreshLook() {
      const th = (theta * Math.PI) / 180;
      wedge.rotation.z = th; // 左低右高，倾角 θ
      // 将物块留在斜面上方固定局部位置，旋转后仍贴合斜面
      arrG.rotation.z = Math.PI - th; // 世界系中始终竖直向下
      const sc = 0.028 / (F().G);
      arrG.setLength(F().G * sc);
      arrN.rotation.z = 0; // 局部 +y 垂直斜面向上
      arrN.setLength(F().N * sc);
      arrF.rotation.z = -Math.PI / 2; // 局部 +x 沿斜面向上（右）
      arrF.setLength(F().f * sc);
      arrG.position.set(0, 0.030, 0.018);
      arrN.position.set(0, 0.030, 0.018);
      arrF.position.set(0, 0.030, 0.018);
      knobBody.position.x = xOfTheta(theta);
      tagV.text(`θ=${theta.toFixed(0)}° · μ=${mu().toFixed(1)} · ${F().balanced ? '静止平衡 ΣF=0' : '沿面下滑 ΣF≠0'}`);
    }

    function refreshReadout() {
      if (!readoutApi) return;
      const f = F();
      readoutApi.set('gx', `${f.gx.toFixed(2)} N`);
      readoutApi.set('N', `${f.N.toFixed(2)} N`);
      readoutApi.set('f', `${f.f.toFixed(2)} N`);
      readoutApi.set('fmax', `${f.fMax.toFixed(2)} N`);
      readoutApi.set('crit', `${criticalAngleDeg(mu()).toFixed(1)}°`);
      readoutApi.set('state', f.balanced ? '平衡（a=0）' : `下滑（a=${f.a.toFixed(2)} m/s²）`);
      readoutApi.set('n', `${records.size} 组`);
    }

    function setTheta(v, sync = true) {
      theta = clamp(v, 0, 60);
      if (sync) thSlider?.set(theta, false);
      refreshLook(); drawScreen(); refreshReadout();
    }

    function record() {
      const f = F();
      records.set(`${theta}:${mu()}`, { theta, mu: mu(), gx: f.gx, fMax: f.fMax, balanced: f.balanced });
      rows.add([`${theta.toFixed(0)}°`, `${mu().toFixed(1)}`, `${f.gx.toFixed(2)} N`, `${f.fMax.toFixed(2)} N`, f.balanced ? '静止' : '下滑']);
      ui?.status(`已记录 θ=${theta.toFixed(0)}°、μ=${mu().toFixed(1)}：${f.balanced ? '静止平衡（合力为 0）' : '超过临界角，沿斜面加速下滑'}。`);
      drawScreen(); refreshReadout();
      const all = [...records.values()];
      if (!done && all.length >= 3 && all.some((r) => r.balanced) && all.some((r) => !r.balanced)) {
        done = true; ui?.unlock();
        ui?.observePrediction(`共点力平衡的条件是合力为 0：平衡时 N=mg·cosθ、f=mg·sinθ；当 Gx>fmax=μmg·cosθ 时合力不为零，物块加速下滑。`);
      }
    }

    function guideText() {
      return `当前 θ=${theta.toFixed(0)}°、μ=${mu().toFixed(1)}、临界角 ${criticalAngleDeg(mu()).toFixed(1)}°。拖橙色倾角滑钮并点绿钮记录。目标：≥3 组，且同时有静止平衡与滑动失衡工况。`;
    }

    function reset() {
      records.clear(); done = false; rows?.clear(); theta = 20; muIdx = 2;
      thSlider?.set(20, false); muSeg?.set(2, false);
      refreshLook(); drawScreen(); refreshReadout(); ui?.status(guideText()); ui?.relock();
    }

    const pointer = draggable(root, [
      {
        obj: knobBody, plane: 'xy', offset: Z_HANDLE,
        hint: () => `左右拖：改斜面倾角（当前 ${theta.toFixed(0)}°）`,
        onDrag(p) { setTheta(thetaOfX(p.x)); },
        onEnd() { ui?.status(guideText()); },
      },
    ], {
      tip: ctx.tag('', 'pill'),
      taps: [{ obj: recBtn, hint: '点一下：记录当前平衡工况', onTap: () => record() }],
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
        muSeg = seg('静摩擦因数 μ', MUS.map((v) => v.toFixed(1)), (v, i) => { muIdx = i; refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText()); }, { value: 2 });
        thSlider = slider('斜面倾角 θ（也可拖 3D 滑钮）', { min: 0, max: 60, step: 1, value: theta, fmt: (v) => `${v.toFixed(0)}°`, onInput(v) { setTheta(v, false); panel.status(guideText()); } });
        panel.controls.append(muSeg.el, thSlider.el);
        panel.controls.append(buttons([
          { text: '记录当前工况', onClick: record },
          { text: '测临界角两侧各一组', onClick() {
            muIdx = 2; muSeg.set(2, false);
            setTheta(25); record(); setTheta(45); record(); setTheta(10); record();
          } },
          { text: '全部重做', ghost: true, onClick: reset },
        ]).el);
        panel.controls.append(note('物体保持静止或匀速直线运动时处于平衡状态，所受共点力合力为 0。正交分解法：沿斜面 mg·sinθ=f，垂直斜面 N=mg·cosθ。静摩擦力会按需在 0 到 μN 之间自动调节，只有 Gx>μN 时才开始滑动，临界条件 tanθ=μ。'));
        readoutApi = readout([
          { key: 'gx', label: '重力沿面 Gx' },
          { key: 'N', label: '支持力 N' },
          { key: 'f', label: '静摩擦力 f' },
          { key: 'fmax', label: '最大静摩擦 fmax' },
          { key: 'crit', label: '临界角' },
          { key: 'state', label: '平衡状态', span: true },
          { key: 'n', label: '记录组数' },
        ]);
        rows = table(['倾角 θ', '摩擦 μ', 'Gx', 'fmax', '状态']);
        panel.data.append(readoutApi.el, rows.el);
        const srcEl = panel.el.querySelector('.answer .src'); if (srcEl) { srcEl.style.minHeight = '64px'; srcEl.style.paddingRight = '76px'; }
        muSeg.set(2, false); thSlider.set(20, false);
        refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText());
      },
      update(dt) { pointer.update(dt); },
      debug: {
        get state() { return { theta, muIdx, nRec: records.size, done }; },
        qa: qaFlow(pointer, [
          { name: '真鼠标拖倾角滑钮到 45°', drag: knobBody, to: new THREE.Vector3(xOfTheta(45), 0.025, Z_HANDLE), wait: 1 },
          { name: '点绿钮记录下滑工况', tap: recBtn, wait: 1 },
          { name: '切到 25° 与 10° 各记录一组平衡工况', run() {
            setTheta(25); record(); setTheta(10); record();
            if (!done) throw Error(`未解锁，记录 ${records.size}`);
          } },
          { name: '掀开课本结论', run() { ui.go(2); ui.el.querySelector('.flap-front').click(); if (!ui.el.querySelector('.flap.open')) throw Error('结论未打开'); } },
        ]),
      },
      dispose() { pointer.dispose(); scTex.dispose(); },
    };
  },
};
