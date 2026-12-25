// 选择性必修第三册第 102–104 页，图 5.1-1 三种射线在磁场中的运动径迹不同、图 5.1-5 原子核的组成。
// 左侧：铅盒放射源射出 α / β / γ 三束射线，进入匀强磁场（垂直纸面向里），
// α 带正电轻微偏向一侧、β 带负电大幅偏向另一侧、γ 不带电径直前进；
// 右侧：立式大屏画三束轨迹示意与三种射线的电离/穿透本领对照，并给出原子核组成（质子+中子、Z/A、同位素）。
// 拖动磁场强度 B 看偏转随 B 增强，记录若干组验证三种射线的带电性质与偏转方向。

import * as THREE from 'three';
import { paint, inked } from '../live/ink.js';
import { RAYS, rayRadius, bendSign } from './kit/raysInMagneticField.js';
import { clamp, draggable } from './kit/interact.js';
import { buttons, slider, readout, table, chart, note } from './kit/ui.js';
import { qaFlow } from './kit/chemlesson.js';

const SRC_X = -0.255, BEAM_Y = 0.095, BEAM_Z = -0.02;
const RAIL_X0 = -0.26, RAIL_X1 = -0.02, Z_HANDLE = 0.112;
const SCR_X = 0.155, SCR_Y = 0.122, SCR_Z = -0.02;
const B_MIN = 0.005, B_MAX = 0.2;
const FIELD_LEN = 0.30;   // 画面磁场区长度（视觉）
const RAY3D_LEN = 0.14;   // 3D 射线轨迹弧长（压缩到桌面范围内）
const RAY3D_YSCALE = 0.6; // 3D 竖直偏转压缩，避免穿桌
const C_VIS = 3.3;        // 教学放大系数：把真实半径映射为可见偏角 θ=atan(C/r)
const xForB = (b) => RAIL_X0 + ((clamp(b, B_MIN, B_MAX) - B_MIN) / (B_MAX - B_MIN)) * (RAIL_X1 - RAIL_X0);
const bForX = (x) => B_MIN + (clamp(x, RAIL_X0, RAIL_X1) - RAIL_X0) / (RAIL_X1 - RAIL_X0) * (B_MAX - B_MIN);

// 视觉偏角（弧度）：与真实半径 r=mv/(|q|B) 反向对应，方向由电荷符号决定
function visTheta(ray, B) {
  const r = rayRadius(ray, B);
  if (!Number.isFinite(r)) return 0;
  return Math.atan(C_VIS / r);
}

export default {
  id: 'raybend',
  fig: '图5.1-1',
  title: '三种射线在磁场中的运动径迹不同',
  stampText: '模拟',
  predict: {
    q: '把放射源放在垂直纸面向里的匀强磁场中，α、β、γ 三种射线中哪一种完全不偏转？另外两种偏转方向相同或相反？',
    options: [
      'γ 不偏转；α 与 β 带异号电荷，向相反方向偏转',
      '三种都向同一方向偏转',
      'α 不偏转，β 与 γ 偏转',
    ],
    answer: 0,
  },
  conclusion: {
    page: 106,
    rect: [218, 437, 535, 520],
    quote: 'α射线是α粒子流。α粒子带正电，电荷量是电子的2倍，质量是氢原子的4倍，其组成与氦原子核相同。',
    why: '把放射源置于磁场中，射线分成三束：α 射线是氦核流（+2e，质量约 4u），带正电；β 射线是高速电子流（−e，质量约 1/1836 u），带负电；γ 射线是波长极短的光子（电磁波），不带电。由洛伦兹力 F=qv×B，带电粒子在磁场中偏转半径 r=mv/(|q|B)，α、β 电荷异号故偏向相反方向，且 β 质量远小于 α、偏转远大于 α；γ 不带电故径直前进。放射性来自原子核，射线与核外电子无关；质子（p）与中子（n）统称核子，核电荷数 Z=质子数，质量数 A=质子数+中子数，质子数相同而中子数不同的原子互称同位素。',
    src: '课本第 102 页 · 第五章 第1节 原子核的组成',
  },

  create(ctx) {
    const group = new THREE.Group();
    const root = new THREE.Group();
    group.add(root);

    const plate = inked(new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.006, 0.31), paint(0x2f3e4f)), { width: 0.6 });
    plate.position.set(0, 0.003, 0); root.add(plate);

    // 铅盒放射源（前方开小孔）
    const lead = inked(new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.05, 0.045), paint(0x64748b)), { width: 0.5 });
    lead.position.set(SRC_X, BEAM_Y, BEAM_Z); root.add(lead);
    const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.048, 12).rotateZ(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x0b1420 }));
    hole.position.set(SRC_X + 0.002, BEAM_Y, BEAM_Z); root.add(hole);
    // 磁场区：底面蓝色点阵（表示垂直纸面向里的匀强磁场 ⊗）
    const magBase = inked(new THREE.Mesh(new THREE.BoxGeometry(FIELD_LEN + 0.02, 0.004, 0.16), paint(0x243b53)), { width: 0.4 });
    magBase.position.set(SRC_X + 0.04 + FIELD_LEN / 2, 0.008, BEAM_Z); root.add(magBase);
    for (let ix = 0; ix < 7; ix++) {
      for (let iz = -1; iz <= 1; iz++) {
        const dot = new THREE.Mesh(new THREE.CylinderGeometry(0.0022, 0.0022, 0.001, 8), paint(0x5aa0d8));
        dot.position.set(SRC_X + 0.06 + ix * 0.045, 0.011, BEAM_Z + iz * 0.045); root.add(dot);
      }
    }

    // 三条射线曲线（Line，随 B 更新顶点）
    const rayLines = RAYS.map((r) => {
      const geo = new THREE.BufferGeometry();
      const mat = new THREE.LineBasicMaterial({ color: new THREE.Color(r.color), linewidth: 2 });
      const line = new THREE.Line(geo, mat);
      root.add(line);
      return line;
    });
    // 三条射线的运动粒子（小球）
    const rayDots = RAYS.map((r) => {
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.005, 12, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(r.color) }));
      root.add(dot);
      return dot;
    });

    // 磁场强度滑钮轨道 + 记录圆钮
    const railBase = inked(new THREE.Mesh(new THREE.BoxGeometry(RAIL_X1 - RAIL_X0 + 0.03, 0.008, 0.036), paint(0xd9e1e8)), { width: 0.4 });
    railBase.position.set((RAIL_X0 + RAIL_X1) / 2, 0.010, Z_HANDLE); root.add(railBase);
    const railBar = new THREE.Mesh(new THREE.BoxGeometry(RAIL_X1 - RAIL_X0 + 0.01, 0.003, 0.008), paint(0x64748b));
    railBar.position.set((RAIL_X0 + RAIL_X1) / 2, 0.0155, Z_HANDLE); root.add(railBar);
    for (let i = 0; i <= 4; i++) {
      const tick = new THREE.Mesh(new THREE.BoxGeometry(0.0018, 0.005, 0.002), paint(0x475569));
      tick.position.set(xForB(B_MIN + i * (B_MAX - B_MIN) / 4), 0.019, Z_HANDLE - 0.013); root.add(tick);
    }
    const knobBody = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.022, 24), new THREE.MeshStandardMaterial({ color: 0xff8c38, roughness: 0.35 })), { width: 0.5 });
    knobBody.position.set(xForB(0.05), 0.025, Z_HANDLE); root.add(knobBody);
    const recBase = inked(new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.012, 0.034), paint(0x44546a)), { width: 0.4 });
    recBase.position.set(0.085, 0.012, 0.114); root.add(recBase);
    const recBtn = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.008, 24), new THREE.MeshStandardMaterial({ color: 0x2f9e6e, emissive: 0x145c3c, emissiveIntensity: 0.3 })), { width: 0.4 });
    recBtn.position.set(0.073, 0.0235, 0.114); root.add(recBtn);

    // 立式大屏
    const frame = inked(new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.222, 0.008), paint(0x26323f)), { width: 0.5 });
    frame.position.set(SCR_X, SCR_Y, SCR_Z); root.add(frame);
    for (const dx of [-0.075, 0.075]) {
      const legTop = SCR_Y - 0.111, legH = Math.max(0.006, legTop - 0.006);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.005, legH, 12), paint(0x556475));
      leg.position.set(SCR_X + dx, 0.006 + legH / 2, SCR_Z); root.add(leg);
    }
    const scCanvas = document.createElement('canvas');
    scCanvas.width = 760; scCanvas.height = 700;
    const sg = scCanvas.getContext('2d');
    const scTex = new THREE.CanvasTexture(scCanvas);
    scTex.colorSpace = THREE.SRGBColorSpace;
    const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.228, 0.21), new THREE.MeshBasicMaterial({ map: scTex }));
    screenMesh.position.set(SCR_X, SCR_Y, SCR_Z + 0.0045); root.add(screenMesh);

    const tagSrc = ctx.tag('', 'pill').loc(root, SRC_X, BEAM_Y + 0.06, BEAM_Z);

    // ---------- 状态 ----------
    let ui = null, B = 0.05, done = false;
    let bSlider, readoutApi, rows, ch;
    const records = new Map();
    const Y0 = BEAM_Y;

    function rayPoints(ray, n = 40) {
      const th = visTheta(ray, B), sign = bendSign(ray.q);
      const R = th > 1e-6 ? RAY3D_LEN / th : Infinity;
      const pts = [];
      for (let i = 0; i <= n; i++) {
        const a = (th * i) / n;
        const x = SRC_X + 0.025 + (Number.isFinite(R) ? R * Math.sin(a) : RAY3D_LEN * (i / n));
        const y = Math.max(0.014, Y0 + (Number.isFinite(R) ? sign * RAY3D_YSCALE * R * (1 - Math.cos(a)) : 0));
        pts.push(new THREE.Vector3(x, y, BEAM_Z));
      }
      return pts;
    }

    function refreshLook() {
      RAYS.forEach((r, i) => {
        rayLines[i].geometry.setFromPoints(rayPoints(r));
      });
      knobBody.position.x = xForB(B);
      tagSrc.text(`B = ${B.toFixed(3)} T · ⊗ 磁场向里`);
    }

    function drawScreen() {
      sg.clearRect(0, 0, 760, 700);
      sg.fillStyle = '#fcfaf3'; sg.fillRect(0, 0, 760, 700);
      sg.strokeStyle = '#243447'; sg.lineWidth = 4; sg.strokeRect(6, 6, 748, 688);
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 24px sans-serif'; sg.textAlign = 'left';
      sg.fillText('三种射线在匀强磁场中的偏转（⊗ 向里）', 22, 40);
      // 轨迹示意
      const L = 30, T = 60, W = 700, H = 260;
      const yMid = T + H * 0.62;
      sg.strokeStyle = '#243447'; sg.lineWidth = 3;
      sg.beginPath(); sg.moveTo(L, T - 6); sg.lineTo(L, T + H); sg.lineTo(L + W, T + H); sg.stroke();
      sg.fillStyle = '#475569'; sg.fillRect(L, yMid - 14, 24, 28);
      sg.fillStyle = '#cbd5e1'; sg.font = 'bold 16px sans-serif'; sg.fillText('放射源', L + 2, yMid + 5);
      // 点阵磁场
      sg.fillStyle = '#93c5fd'; sg.font = '18px sans-serif';
      for (let ix = 0; ix < 11; ix++) for (let iy = 0; iy < 3; iy++) sg.fillText('⊗', L + 80 + ix * 55, T + 40 + iy * 75);
      // 三条曲线（竖直偏转压缩并限制在轨迹区内，避免冲出压到文字）
      RAYS.forEach((r) => {
        const th = visTheta(r, B), sign = bendSign(r.q);
        const R = th > 1e-6 ? (W - 60) / th : Infinity;
        sg.strokeStyle = r.color; sg.lineWidth = 4; sg.beginPath();
        for (let i = 0; i <= 60; i++) {
          const a = (th * i) / 60;
          const x = L + 30 + (Number.isFinite(R) ? R * Math.sin(a) : (W - 60) * (i / 60));
          const rawY = yMid - (Number.isFinite(R) ? sign * 0.22 * R * (1 - Math.cos(a)) : 0);
          const y = clamp(rawY, T + 6, T + H - 6);
          if (i === 0) sg.moveTo(x, y); else sg.lineTo(x, y);
        }
        sg.stroke();
      });
      // 图例
      sg.font = 'bold 17px sans-serif'; sg.textAlign = 'left';
      RAYS.forEach((r, i) => {
        sg.fillStyle = r.color; sg.fillRect(24, 350 + i * 34 - 12, 22, 5);
        sg.fillStyle = '#1e2c3c';
        const dir = bendSign(r.q) === 0 ? '不偏转' : bendSign(r.q) > 0 ? '向上偏（+）' : '向下偏（−）';
        sg.fillText(`${r.name}：${r.particle} · ${dir} · 电离${r.ionize} · 穿透${r.penetrate}`, 54, 350 + i * 34);
      });
      // 半径数值
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 19px sans-serif';
      sg.fillText(`洛伦兹半径 r = mv / (|q|B)，当前 B = ${B.toFixed(3)} T`, 24, 480);
      sg.font = '18px sans-serif';
      sg.fillStyle = RAYS[0].color; sg.fillText(`α：r ≈ ${rayRadius(RAYS[0], B).toFixed(2)} m`, 24, 516);
      sg.fillStyle = RAYS[1].color; sg.fillText(`β：r ≈ ${rayRadius(RAYS[1], B).toExponential(2)} m`, 260, 516);
      sg.fillStyle = '#4c5a6a'; sg.font = '17px sans-serif';
      sg.fillText('β 质量远小于 α，同磁场下半径小几个数量级、偏转大得多；γ 不带电不偏转。', 24, 556);
      sg.fillText('画面偏角为教学示意放大（真实 α 偏转很小、β 会强烈卷曲）。', 24, 586);
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 18px sans-serif';
      sg.fillText('原子核：质子 p + 中子 n 统称核子；Z=质子数，A=核子数；同 Z 异 n 为同位素', 24, 634);
      sg.fillText('放射性来自原子核，与核外电子无关（单质/化合物、温度、压强都不影响）', 24, 668);
      scTex.needsUpdate = true;
    }

    function refreshReadout() {
      if (!readoutApi) return;
      const a = RAYS[0], bt = RAYS[1];
      readoutApi.set('b', `${B.toFixed(3)} T`);
      readoutApi.set('ra', `${rayRadius(a, B).toFixed(2)} m`);
      readoutApi.set('rb', `${rayRadius(bt, B).toExponential(2)} m`);
      readoutApi.set('dir', '+（正电） / −（负电） / 不偏转');
      readoutApi.set('n', `${records.size} 组`);
    }

    function drawChart() {
      if (!ch) return;
      ch.series = [
        { name: 'β 偏转视觉角', color: '#3b82c4', width: 3, points: Array.from({ length: 40 }, (_, i) => { const b = B_MIN + i * (B_MAX - B_MIN) / 39; return [b, visTheta(RAYS[1], b) * 180 / Math.PI]; }) },
        { name: 'α 偏转视觉角', color: '#d9534f', width: 3, points: Array.from({ length: 40 }, (_, i) => { const b = B_MIN + i * (B_MAX - B_MIN) / 39; return [b, visTheta(RAYS[0], b) * 180 / Math.PI]; }) },
      ];
      ch.draw();
    }

    function setB(v, syncSlider = true) {
      B = clamp(v, B_MIN, B_MAX);
      if (syncSlider) bSlider?.set(B, false);
      refreshLook(); drawScreen(); refreshReadout();
    }

    function recordPoint() {
      const key = B.toFixed(3);
      records.set(key, { B, ra: rayRadius(RAYS[0], B), rb: rayRadius(RAYS[1], B), thA: visTheta(RAYS[0], B) });
      rows.add([`${B.toFixed(3)} T`, `+（正电）`, `−（负电）`, `不偏转`, `${rayRadius(RAYS[0], B).toFixed(1)} / ${rayRadius(RAYS[1], B).toExponential(1)} m`]);
      ui?.status(`已记录 B=${B.toFixed(3)} T：α 向上偏（正电，r≈${rayRadius(RAYS[0], B).toFixed(1)} m），β 向下偏（负电，r≈${rayRadius(RAYS[1], B).toExponential(1)} m），γ 不偏转。增大 B 时偏转都更明显。`);
      drawChart(); refreshReadout();
      const all = [...records.values()];
      if (!done && all.length >= 3) {
        const bs = all.map((r) => r.B);
        const low = Math.min(...bs), high = Math.max(...bs);
        if (high - low > 0.05) {
          done = true;
          ui?.unlock();
          ui?.observePrediction(`记录了 ${all.length} 个磁场强度（${low.toFixed(3)}–${high.toFixed(3)} T）：α 始终向一侧偏、β 向相反侧偏、γ 始终不偏转；磁场越强偏转越大，且 β 半径远小于 α。说明 α 带正电、β 带负电、γ 不带电，射线来自原子核。`);
        }
      }
    }

    function guideText() {
      return `当前磁场 B=${B.toFixed(3)} T（⊗ 垂直纸面向里）：α 向上偏（正电）、β 向下偏（负电）、γ 不偏转。拖动橙色滑钮改变磁场强度，点绿色圆钮记录。目标：记满 3 组，且磁场从弱到强有明显变化。`;
    }

    function reset() {
      records.clear(); done = false; rows?.clear(); ch && drawChart();
      B = 0.05; bSlider?.set(0.05, false);
      refreshLook(); drawScreen(); refreshReadout();
      ui?.status(guideText()); ui?.relock();
    }

    const pointer = draggable(root, [
      {
        obj: knobBody, plane: 'xy', offset: Z_HANDLE,
        hint: () => `左右拖：改磁场强度（当前 ${B.toFixed(3)} T）`,
        onDrag(p) { setB(bForX(p.x)); },
        onEnd() { ui?.status(guideText()); },
      },
    ], {
      tip: ctx.tag('', 'pill'),
      taps: [
        { obj: recBtn, hint: '点一下：记录当前磁场下三种射线的偏转', onTap: () => recordPoint() },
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
        bSlider = slider('磁感应强度 B（⊗ 向里，也可拖 3D 滑钮）', { min: B_MIN, max: B_MAX, step: 0.005, value: B, fmt: (v) => `${v.toFixed(3)} T`, onInput(v) { setB(v, false); panel.status(guideText()); } });
        const btnRow = buttons([
          { text: '记录当前偏转', onClick: recordPoint },
          { text: '一键测 0.02 / 0.06 / 0.15 T', onClick() { for (const b of [0.02, 0.06, 0.15]) { setB(b, true); recordPoint(); } } },
          { text: '全部重做', ghost: true, onClick: reset },
        ]);
        panel.controls.append(bSlider.el, btnRow.el);
        panel.controls.append(note('卢瑟福等确认：α 射线是氦核流（+2e，质量约 4u），电离最强、穿透最弱（一张纸挡住）；β 射线是电子流（−e），电离较弱、穿透较强（几毫米铝板）；γ 射线是高频光子（不带电），电离最弱、穿透最强（几厘米铅板）。在垂直纸面向里的磁场中，由左手定则 α、β 向相反方向偏，γ 不偏；半径 r=mv/(|q|B)，β 质量远小于 α 故偏转大得多。射线来自原子核，与核外电子无关。'));
        readoutApi = readout([
          { key: 'b', label: '磁感应强度 B' },
          { key: 'ra', label: 'α 半径 r' },
          { key: 'rb', label: 'β 半径 r', span: true },
          { key: 'dir', label: '偏转方向' },
          { key: 'n', label: '已记组数' },
        ]);
        rows = table(['磁场 B', 'α 偏转', 'β 偏转', 'γ 偏转', 'r(α)/r(β)']);
        ch = chart({
          x: { min: 0, max: B_MAX, label: 'B / T', ticks: [0, 0.05, 0.1, 0.15, 0.2] },
          y: { min: 0, max: 95, label: '视觉偏角 / °', ticks: [0, 20, 40, 60, 80] },
          series: [], height: 150,
          legend: '蓝线 β、红线 α 的示意偏角随磁场增强而增大；β（负电）与 α（正电）偏向相反，γ 恒为 0。',
        });
        panel.data.append(readoutApi.el, rows.el, ch.el);
        const srcEl = panel.el.querySelector('.answer .src'); if (srcEl) { srcEl.style.minHeight = '64px'; srcEl.style.paddingRight = '76px'; }
        bSlider.set(0.05, false);
        drawChart(); drawScreen(); refreshReadout(); panel.status(guideText());
      },
      update(dt) {
        pointer.update(dt);
        const t = (performance.now() * 0.0005) % 1;
        RAYS.forEach((r, i) => {
          const pts = rayPoints(r, 40);
          const idx = Math.min(pts.length - 1, Math.floor(t * (pts.length - 1)));
          rayDots[i].position.copy(pts[idx]);
        });
      },
      debug: {
        get state() { return { B, thA: visTheta(RAYS[0], B), thB: visTheta(RAYS[1], B), nRec: records.size, done }; },
        qa: qaFlow(pointer, [
          { name: '真鼠标拖动磁场滑钮从 0.05 T 增到 0.15 T', drag: knobBody, to: new THREE.Vector3(xForB(0.15), 0.025, Z_HANDLE), wait: 1 },
          { name: '确认磁场已到 0.15 T 附近', run() { if (Math.abs(B - 0.15) > 0.015) throw Error(`磁场不对：${B}`); } },
          { name: '点绿色圆钮记录 0.15 T 偏转', tap: recBtn, wait: 1 },
          { name: '在 0.02 T、0.06 T 各记录一组', run() { for (const b of [0.02, 0.06]) { setB(b, true); recordPoint(); } if (!done) throw Error(`未解锁，已记 ${records.size} 组`); } },
          { name: '掀开课本结论', run() { ui.go(2); ui.el.querySelector('.flap-front').click(); if (!ui.el.querySelector('.flap.open')) throw Error('结论未打开'); } },
        ]),
      },
      dispose() { pointer.dispose(); scTex.dispose(); },
    };
  },
};
