// 选择性必修第三册第 20 页，图 2.1-1 两个系统的热平衡过程。
// 左侧：A、B 两个带温度计的系统，中间隔板 K 可抽开，拖动传热进度滑钮看两液柱趋于同一高度（热平衡）；
// 右侧：立式大屏实时画 TA(t)、TB(t) 汇合曲线，并给出 T(K)=t(℃)+273.15 换算与气体温度计外推绝对零度。
// 学生记录若干时刻的两系统温度，验证达到热平衡时温度相同，且平衡温度由热容加权决定。

import * as THREE from 'three';
import { paint, inked } from '../live/ink.js';
import {
  equilibriumTempK, celsiusToKelvin, extrapolateZeroC, gasPressureK, FIXED_POINTS,
} from './kit/thermalScale.js';
import { clamp, draggable } from './kit/interact.js';
import { buttons, seg, slider, readout, table, chart, note } from './kit/ui.js';
import { qaFlow } from './kit/chemlesson.js';

const AX = -0.175, BX = -0.035, CY = 0.008, CZ = -0.015;
const RAIL_X0 = -0.26, RAIL_X1 = 0.02, Z_HANDLE = 0.112;
const SCR_X = 0.155, SCR_Y = 0.122, SCR_Z = -0.038;
const T_END = 60; // 模拟时间终点（s）
const LAMBDA = 0.09; // 传热快慢系数 1/s
const T_DISP_LO = -20, T_DISP_HI = 100;

const xForProg = (u) => RAIL_X0 + clamp(u, 0, 1) * (RAIL_X1 - RAIL_X0);
const progForX = (x) => clamp((x - RAIL_X0) / (RAIL_X1 - RAIL_X0), 0, 1);
const heightForT = (tC) => 0.06 + ((clamp(tC, T_DISP_LO, T_DISP_HI) - T_DISP_LO) / (T_DISP_HI - T_DISP_LO)) * 0.12;

// 解析解：Newton 传热，TA(t)=Teq + [CB/(CA+CB)]·ΔT0·e^(−λt)，TB(t)=Teq − [CA/(CA+CB)]·ΔT0·e^(−λt)
function tempsAt(tSec, TA0, TB0, CA, CB) {
  const teq = equilibriumTempK(TA0, TB0, CA, CB);
  const decay = Math.exp(-LAMBDA * tSec);
  const d0 = TA0 - TB0;
  return { TA: teq + (CB / (CA + CB)) * d0 * decay, TB: teq - (CA / (CA + CB)) * d0 * decay, teq };
}

export default {
  id: 'thermalscale',
  fig: '图2.1-1',
  title: '两个系统的热平衡过程',
  stampText: '模拟',
  predict: {
    q: '把温度不同的 A、B 两个系统接触（与外界无能量交换），经过足够长时间后，它们的状态会怎样？',
    options: [
      '各自保持原来的温度不变',
      '达到热平衡，两个系统具有相同的温度',
      '高温系统一直降温到 0 ℃，低温系统一直升温到 100 ℃',
    ],
    answer: 1,
  },
  conclusion: {
    page: 24,
    rect: [218, 558, 535, 620],
    quote: '温度是决定一个系统与另一个系统是否达到热平衡的物理量，它的特点就是“达到热平衡的系统具有相同的温度”',
    why: '两系统接触后热量自发从高温物体传向低温物体，直到状态参量不再随时间变化（平衡态），此时二者达到热平衡、温度相同。与外界无能量交换时，由热量守恒 CA(Teq−TA0)+CB(Teq−TB0)=0 得 Teq=(CA·TA0+CB·TB0)/(CA+CB)，热容大的系统平衡温度更靠近它的初温。摄氏温标与热力学温标的关系为 T(K)=t(℃)+273.15，把定容气体温度计的 p–t 直线外推到 p=0 即得绝对零度 −273.15 ℃。',
    src: '课本第 20 页 · 第二章 第1节 温度和温标',
  },

  create(ctx) {
    const group = new THREE.Group();
    const root = new THREE.Group();
    group.add(root);

    const plate = inked(new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.006, 0.31), paint(0x2f3e4f)), { width: 0.6 });
    plate.position.set(0, 0.003, 0); root.add(plate);

    // ---------- 左：A、B 两个系统（透明容器 + 温度计液柱）+ 中间隔板 K ----------
    const makeVessel = (cx, bodyColor) => {
      const box = inked(new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.07, 0.085), new THREE.MeshStandardMaterial({ color: bodyColor, transparent: true, opacity: 0.32, roughness: 0.2 })), { width: 0.5 });
      box.position.set(cx, 0.006 + 0.035, CZ); root.add(box);
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.098, 0.006, 0.088), paint(0x64748b));
      base.position.set(cx, 0.009, CZ); root.add(base);
      // 温度计玻璃管与液柱
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.19, 14), new THREE.MeshStandardMaterial({ color: 0xdbe6ef, transparent: true, opacity: 0.55, roughness: 0.15 }));
      tube.position.set(cx, 0.006 + 0.095, CZ + 0.025); root.add(tube);
      const liquid = new THREE.Mesh(new THREE.CylinderGeometry(0.0034, 0.0034, 1, 12), new THREE.MeshStandardMaterial({ color: 0xe05246, emissive: 0x5a1008, emissiveIntensity: 0.3 }));
      liquid.position.set(cx, 0.006, CZ + 0.025); root.add(liquid);
      return { liquid, tube };
    };
    const va = makeVessel(AX, 0xe07a6a);
    const vb = makeVessel(BX, 0x5aa0d8);
    // 中间隔板 K（可抽开）
    const wall = inked(new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.075, 0.088), paint(0x475569)), { width: 0.4 });
    wall.position.set((AX + BX) / 2, 0.006 + 0.0375, CZ); root.add(wall);

    // 传热进度滑钮（轨道）
    const railBase = inked(new THREE.Mesh(new THREE.BoxGeometry(RAIL_X1 - RAIL_X0 + 0.03, 0.008, 0.036), paint(0xd9e1e8)), { width: 0.4 });
    railBase.position.set((RAIL_X0 + RAIL_X1) / 2, 0.010, Z_HANDLE); root.add(railBase);
    const railBar = new THREE.Mesh(new THREE.BoxGeometry(RAIL_X1 - RAIL_X0 + 0.01, 0.003, 0.008), paint(0x64748b));
    railBar.position.set((RAIL_X0 + RAIL_X1) / 2, 0.0155, Z_HANDLE); root.add(railBar);
    for (let i = 0; i <= 6; i++) {
      const tick = new THREE.Mesh(new THREE.BoxGeometry(0.0018, 0.005, 0.002), paint(0x475569));
      tick.position.set(xForProg(i / 6), 0.019, Z_HANDLE - 0.013); root.add(tick);
    }
    const knobBody = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.022, 24), new THREE.MeshStandardMaterial({ color: 0xff8c38, roughness: 0.35 })), { width: 0.5 });
    knobBody.position.set(xForProg(0), 0.025, Z_HANDLE); root.add(knobBody);
    // 记录圆钮
    const recBase = inked(new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.012, 0.034), paint(0x44546a)), { width: 0.4 });
    recBase.position.set(0.09, 0.012, 0.114); root.add(recBase);
    const recBtn = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.008, 24), new THREE.MeshStandardMaterial({ color: 0x2f9e6e, emissive: 0x145c3c, emissiveIntensity: 0.3 })), { width: 0.4 });
    recBtn.position.set(0.078, 0.0235, 0.114); root.add(recBtn);

    // ---------- 右：立式大屏 ----------
    const frame = inked(new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.224, 0.008), paint(0x26323f)), { width: 0.5 });
    frame.position.set(SCR_X, SCR_Y, SCR_Z); root.add(frame);
    for (const dx of [-0.075, 0.075]) {
      const legTop = SCR_Y - 0.112, legH = Math.max(0.006, legTop - 0.006);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.005, legH, 12), paint(0x556475));
      leg.position.set(SCR_X + dx, 0.006 + legH / 2, SCR_Z); root.add(leg);
    }
    const scCanvas = document.createElement('canvas');
    scCanvas.width = 800; scCanvas.height = 740;
    const sg = scCanvas.getContext('2d');
    const scTex = new THREE.CanvasTexture(scCanvas);
    scTex.colorSpace = THREE.SRGBColorSpace;
    const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.228, 0.212), new THREE.MeshBasicMaterial({ map: scTex }));
    screenMesh.position.set(SCR_X, SCR_Y, SCR_Z + 0.0045); root.add(screenMesh);

    const tagAB = ctx.tag('', 'pill').loc(root, (AX + BX) / 2, 0.11, CZ);

    // ---------- 状态 ----------
    let ui = null, tSec = 0, TA0 = 80, TB0 = 20, capMode = 0, done = false, playing = false;
    let progSlider, taSlider, tbSlider, capSeg, readoutApi, rows, ch;
    const records = new Map();
    const CAPS = [[1, 1, '等热容 1:1'], [2, 1, 'A 热容大 2:1'], [1, 2, 'B 热容大 1:2']];
    const [CA, CB] = CAPS[0];

    function curCaps() { return CAPS[capMode]; }
    function curTemps() { return tempsAt(tSec, TA0, TB0, curCaps()[0], curCaps()[1]); }

    function drawScreen() {
      const [cA, cB] = curCaps();
      const { TA, TB, teq } = curTemps();
      sg.clearRect(0, 0, 800, 740);
      sg.fillStyle = '#fcfaf3'; sg.fillRect(0, 0, 800, 740);
      sg.strokeStyle = '#243447'; sg.lineWidth = 4; sg.strokeRect(6, 6, 788, 728);
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 25px sans-serif'; sg.textAlign = 'left';
      sg.fillText('A、B 两系统的温度随时间趋于一致', 22, 40);

      const L = 72, R = 34, T = 66, H = 300, W = 800 - L - R;
      const X = (t) => L + (t / T_END) * W;
      const Y = (tC) => T + H - ((tC - T_DISP_LO) / (T_DISP_HI - T_DISP_LO)) * H;
      sg.strokeStyle = '#e3e6ea'; sg.lineWidth = 1.5;
      for (let tC = 0; tC <= 100; tC += 20) {
        sg.beginPath(); sg.moveTo(L, Y(tC)); sg.lineTo(L + W, Y(tC)); sg.stroke();
      }
      sg.strokeStyle = '#2b3a4a'; sg.lineWidth = 2.5;
      sg.beginPath(); sg.moveTo(L, T - 6); sg.lineTo(L, T + H); sg.lineTo(L + W + 10, T + H); sg.stroke();
      sg.fillStyle = '#2b3a4a'; sg.font = '17px sans-serif'; sg.textAlign = 'right';
      for (let tC = 0; tC <= 100; tC += 20) sg.fillText(String(tC), L - 8, Y(tC) + 6);
      sg.textAlign = 'center'; sg.fillText('t / s', L + W, T + H + 24);
      sg.save(); sg.translate(24, T + H / 2); sg.rotate(-Math.PI / 2); sg.fillText('温度 t / ℃', 0, 0); sg.restore();
      // 平衡温度水平虚线
      sg.strokeStyle = '#7b2cbf'; sg.lineWidth = 2.5; sg.setLineDash([7, 6]);
      sg.beginPath(); sg.moveTo(L, Y(teq)); sg.lineTo(L + W, Y(teq)); sg.stroke(); sg.setLineDash([]);
      sg.fillStyle = '#7b2cbf'; sg.font = 'bold 17px sans-serif'; sg.textAlign = 'left';
      sg.fillText(`共同平衡温度 ${teq.toFixed(1)} ℃`, L + 10, Y(teq) - 8);
      // TA、TB 曲线
      for (const [col, t0] of [['#d9534f', TA0], ['#2f80c4', TB0]]) {
        sg.strokeStyle = col; sg.lineWidth = 4; sg.beginPath();
        for (let i = 0; i <= 120; i++) {
          const s = (i / 120) * T_END;
          const v = tempsAt(s, TA0, TB0, cA, cB)[t0 === TA0 ? 'TA' : 'TB'];
          if (i === 0) sg.moveTo(X(s), Y(v)); else sg.lineTo(X(s), Y(v));
        }
        sg.stroke();
      }
      // 当前时刻竖线与两点
      sg.strokeStyle = '#475569'; sg.lineWidth = 2; sg.setLineDash([4, 4]);
      sg.beginPath(); sg.moveTo(X(tSec), T); sg.lineTo(X(tSec), T + H); sg.stroke(); sg.setLineDash([]);
      for (const [col, v] of [['#d9534f', TA], ['#2f80c4', TB]]) {
        sg.fillStyle = col; sg.beginPath(); sg.arc(X(tSec), Y(v), 7, 0, Math.PI * 2); sg.fill();
      }
      // 下方温标换算与绝对零度
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 21px sans-serif'; sg.textAlign = 'left';
      sg.fillText('温标换算与绝对零度', 24, 420);
      sg.font = '19px sans-serif';
      sg.fillText(`A 系统：t = ${TA.toFixed(1)} ℃  →  T = ${celsiusToKelvin(TA).toFixed(1)} K`, 24, 456);
      sg.fillText(`B 系统：t = ${TB.toFixed(1)} ℃  →  T = ${celsiusToKelvin(TB).toFixed(1)} K`, 24, 488);
      sg.fillText('T(K) = t(℃) + 273.15，温差 1 K = 1 ℃', 24, 520);
      // 气体温度计 p–t 外推示意
      const gL = 60, gT = 548, gW = 640, gH = 130;
      const gX = (tC) => gL + ((tC + 300) / 420) * gW;
      const gY = (p) => gT + gH - p * gH;
      sg.strokeStyle = '#2b3a4a'; sg.lineWidth = 2;
      sg.beginPath(); sg.moveTo(gL, gT - 4); sg.lineTo(gL, gT + gH); sg.lineTo(gL + gW + 10, gT + gH); sg.stroke();
      const p0 = gasPressureK(273.15), p100 = gasPressureK(373.15);
      const gp = (tC) => gasPressureK(celsiusToKelvin(tC));
      sg.strokeStyle = '#0f8a6a'; sg.lineWidth = 3;
      sg.beginPath(); sg.moveTo(gX(extrapolateZeroC(0, p0, 100, p100)), gY(0));
      sg.lineTo(gX(120), gY(gp(120))); sg.stroke();
      sg.fillStyle = '#d62828'; sg.beginPath(); sg.arc(gX(-273.15), gY(0), 6, 0, Math.PI * 2); sg.fill();
      sg.fillStyle = '#2b3a4a'; sg.font = '16px sans-serif'; sg.textAlign = 'left';
      sg.fillText('定容气体温度计 p–t 直线外推到 p=0 → −273.15 ℃（绝对零度，0 K）', gL + 8, gT + 18);
      sg.fillText('−273.15 ℃', gX(-273.15) - 34, gT + gH + 22);
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 20px sans-serif'; sg.textAlign = 'left';
      sg.fillText(`t = ${tSec.toFixed(1)} s，ΔT = ${Math.abs(TA - TB).toFixed(1)} ℃`, 24, 724);
      scTex.needsUpdate = true;
    }

    function refreshLook() {
      const { TA, TB, teq } = curTemps();
      va.liquid.scale.y = heightForT(TA);
      vb.liquid.scale.y = heightForT(TB);
      va.liquid.position.y = 0.006 + heightForT(TA) / 2;
      vb.liquid.position.y = 0.006 + heightForT(TB) / 2;
      va.liquid.material.color.setHex(TA > teq + 0.5 ? 0xe05246 : 0x9e6b66);
      vb.liquid.material.color.setHex(TB < teq - 0.5 ? 0x4a90d9 : 0x6d8ba8);
      wall.visible = tSec < 0.5; // 一开始就抽开隔板 K，开始传热
      knobBody.position.x = xForProg(tSec / T_END);
      tagAB.text(`A ${TA.toFixed(1)} ℃ ｜ B ${TB.toFixed(1)} ℃`);
    }

    function refreshReadout() {
      if (!readoutApi) return;
      const { TA, TB, teq } = curTemps();
      readoutApi.set('ta', `${TA.toFixed(1)} ℃`);
      readoutApi.set('tb', `${TB.toFixed(1)} ℃`);
      readoutApi.set('teq', `${teq.toFixed(1)} ℃`);
      readoutApi.set('kA', `${celsiusToKelvin(TA).toFixed(1)} K`);
      readoutApi.set('kB', `${celsiusToKelvin(TB).toFixed(1)} K`);
      readoutApi.set('n', `${records.size} 组`);
    }

    function drawChart() {
      if (!ch) return;
      const [cA, cB] = curCaps();
      const mk = (key) => Array.from({ length: 61 }, (_, i) => [i, tempsAt(i, TA0, TB0, cA, cB)[key]]);
      ch.series = [
        { name: 'A 系统温度', color: '#d9534f', width: 3, points: mk('TA') },
        { name: 'B 系统温度', color: '#2f80c4', width: 3, points: mk('TB') },
        { name: '实测记录', color: '#7b2cbf', dots: true, line: false, points: [...records.values()].map((r) => [r.t, r.TA]) },
      ];
      ch.draw();
    }

    function setTime(t, syncSlider = true) {
      tSec = clamp(t, 0, T_END);
      if (syncSlider) progSlider?.set(tSec, false);
      refreshLook(); drawScreen(); refreshReadout();
    }

    function recordPoint() {
      const { TA, TB, teq } = curTemps();
      records.set(Math.round(tSec), { t: tSec, TA, TB, teq });
      rows.add([`${tSec.toFixed(1)} s`, `${TA.toFixed(1)} ℃`, `${TB.toFixed(1)} ℃`, `${Math.abs(TA - TB).toFixed(1)} ℃`]);
      ui?.status(`已记录 t=${tSec.toFixed(1)} s：A=${TA.toFixed(1)} ℃，B=${TB.toFixed(1)} ℃，温差 ${Math.abs(TA - TB).toFixed(1)} ℃（共同平衡温度 ${teq.toFixed(1)} ℃）。`);
      drawChart(); refreshReadout();
      const all = [...records.values()];
      const early = all.filter((r) => r.t < 8 && Math.abs(r.TA - r.TB) > 20);
      const late = all.filter((r) => r.t > 45 && Math.abs(r.TA - r.TB) < 1.5);
      if (!done && all.length >= 4 && early.length >= 1 && late.length >= 1) {
        done = true;
        ui?.unlock();
        ui?.observePrediction(`记录了 ${all.length} 个时刻：早期 ${early[0].t.toFixed(1)} s 时 A、B 温差 ${Math.abs(early[0].TA - early[0].TB).toFixed(1)} ℃；到 ${late[0].t.toFixed(1)} s 时温差已小于 1.5 ℃，两系统温度都趋于 ${late[0].teq.toFixed(1)} ℃，达到热平衡。`);
      }
    }

    function guideText() {
      const { TA, TB, teq } = curTemps();
      return `当前 t=${tSec.toFixed(1)} s：A=${TA.toFixed(1)} ℃，B=${TB.toFixed(1)} ℃，温差 ${Math.abs(TA - TB).toFixed(1)} ℃。拖动橙色进度滑钮（或点“开始传热”）观察两液柱趋于同一高度，点绿色圆钮记录。目标：记满 4 组，包含早期（温差 >20 ℃）与末期（t>45 s、温差 <1.5 ℃）。`;
    }

    function reset() {
      records.clear(); done = false; playing = false; rows?.clear(); ch && drawChart();
      tSec = 0; TA0 = 80; TB0 = 20; capMode = 0;
      progSlider?.set(0, false); taSlider?.set(80, false); tbSlider?.set(20, false); capSeg?.set(0, false);
      refreshLook(); drawScreen(); refreshReadout();
      ui?.status(guideText()); ui?.relock();
    }

    const tip = ctx.tag('', 'pill');
    const pointer = draggable(root, [
      {
        obj: knobBody, plane: 'xy', offset: Z_HANDLE,
        hint: () => `左右拖：推进热平衡过程（当前 t=${tSec.toFixed(1)} s）`,
        onDrag(p) { setTime(progForX(p.x) * T_END); },
        onEnd() { ui?.status(guideText()); },
      },
    ], {
      tip,
      taps: [
        { obj: recBtn, hint: '点一下：记录当前时刻 A、B 的温度', onTap: () => recordPoint() },
      ],
    });
    const canvas = document.getElementById('c');
    const hideTip = () => tip.loc(root, 0, -9, 0);
    canvas.addEventListener('pointerleave', hideTip);
    refreshLook(); drawScreen();

    return {
      group, card: false, toggles: [], reset,
      size: { w: 0.66, d: 0.32, h: 0.25 },
      view: { elev: 24, azim: 4, margin: 1.05 },
      pointer: {
        items: () => pointer.items(),
        down(ray, e) { const ok = pointer.down(ray, e); if (ok && ui?.step === 0) ui.go(1); return ok; },
        move: (ray, e) => pointer.move(ray, e),
        up: (ray, e) => pointer.up(ray, e),
      },
      mount(panel) {
        ui = panel;
        progSlider = slider('传热进度 t（也可拖 3D 橙色滑钮）', { min: 0, max: T_END, step: 0.5, value: 0, fmt: (v) => `${v.toFixed(1)} s`, onInput(v) { setTime(v, false); panel.status(guideText()); } });
        taSlider = slider('A 系统初温', { min: 40, max: 100, step: 1, value: TA0, fmt: (v) => `${v} ℃`, onInput(v) { TA0 = v; setTime(0); drawChart(); panel.status(guideText()); } });
        tbSlider = slider('B 系统初温', { min: -10, max: 40, step: 1, value: TB0, fmt: (v) => `${v} ℃`, onInput(v) { TB0 = v; setTime(0); drawChart(); panel.status(guideText()); } });
        capSeg = seg('热容之比（影响平衡温度）', CAPS.map((c) => c[2]), (v, i) => { capMode = i; setTime(tSec); drawChart(); }, { value: 0 });
        const btnRow = buttons([
          { text: '开始 / 暂停传热', onClick() { playing = !playing; if (playing && tSec >= T_END) setTime(0); } },
          { text: '记录当前时刻', onClick: recordPoint },
          { text: '全部重做', ghost: true, onClick: reset },
        ]);
        panel.controls.append(progSlider.el, taSlider.el, tbSlider.el, capSeg.el, btnRow.el);
        panel.controls.append(note('热平衡定律（热力学第零定律）：若两个系统分别与第三个系统热平衡，它们彼此也热平衡；达到热平衡的系统温度相同。与外界无能量交换时，Teq=(CA·TA0+CB·TB0)/(CA+CB)，热容大的系统平衡温度更接近初温。温差 1 K = 1 ℃，而 T(K)=t(℃)+273.15。'));
        readoutApi = readout([
          { key: 'ta', label: 'A 系统温度' },
          { key: 'tb', label: 'B 系统温度' },
          { key: 'teq', label: '共同平衡温度', span: true },
          { key: 'kA', label: 'A 热力学温度' },
          { key: 'kB', label: 'B 热力学温度' },
          { key: 'n', label: '已记组数' },
        ]);
        rows = table(['时刻 t', 'A 温度', 'B 温度', '温差']);
        ch = chart({
          x: { min: 0, max: T_END, label: 't / s', ticks: [0, 10, 20, 30, 40, 50, 60] },
          y: { min: -10, max: 100, label: '温度 t / ℃', ticks: [0, 20, 40, 60, 80, 100] },
          series: [], height: 165,
          legend: '红、蓝线是 A、B 的温度演化，紫点是你的记录；两条曲线最终汇合到同一条水平虚线（热平衡温度）。',
        });
        panel.data.append(readoutApi.el, rows.el, ch.el);
        const srcEl = panel.el.querySelector('.answer .src'); if (srcEl) { srcEl.style.minHeight = '64px'; srcEl.style.paddingRight = '76px'; }
        progSlider.set(0, false); taSlider.set(80, false); tbSlider.set(20, false); capSeg.set(0, false);
        drawChart(); drawScreen(); refreshReadout(); panel.status(guideText());
      },
      update(dt) {
        pointer.update(dt);
        if (playing) {
          setTime(tSec + (window.__lbTimeScale || 1) * dt * 6);
          if (tSec >= T_END) playing = false;
        }
      },
      debug: {
        get state() { return { tSec, TA0, TB0, capMode, ...curTemps(), nRec: records.size, done }; },
        qa: qaFlow(pointer, [
          { name: '真鼠标拖动进度滑钮到早期 3 s', drag: knobBody, to: new THREE.Vector3(xForProg(3 / T_END), 0.025, Z_HANDLE), wait: 1 },
          { name: '点绿色圆钮记录早期温差大的状态', tap: recBtn, wait: 1 },
          { name: '推进到末期 55 s 并记录另外 3 组', run() { for (const s of [10, 30, 55]) { progSlider.set(s, true); recordPoint(); } if (!done) throw Error(`未满足解锁条件，已记 ${records.size} 组`); } },
          { name: '切换到 A 热容大 2:1，看平衡温度偏向 A 初温', run() { capSeg.set(1, true); const { teq } = curTemps(); if (Math.abs(teq - 60) > 0.01) throw Error(`A 热容大 2:1 时平衡温度应为 60℃，实得 ${teq}`); capSeg.set(2, true); const teq2 = curTemps().teq; if (Math.abs(teq2 - 40) > 0.01) throw Error(`B 热容大 1:2 时平衡温度应为 40℃，实得 ${teq2}`); } },
          { name: '掀开课本结论', run() { ui.go(2); ui.el.querySelector('.flap-front').click(); if (!ui.el.querySelector('.flap.open')) throw Error('结论未打开'); } },
        ]),
      },
      dispose() { canvas.removeEventListener('pointerleave', hideTip); pointer.dispose(); scTex.dispose(); },
    };
  },
};
