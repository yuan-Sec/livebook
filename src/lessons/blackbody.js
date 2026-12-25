// 选择性必修第三册第 67–68 页，图 4.1-2 黑体辐射的实验规律。
// 左侧：带小孔的空腔黑体炉（小孔发光颜色与亮度随温度变化）与台面上的温度推拉滑钮；
// 右侧：立式大屏实时画课本 1100 / 1300 / 1500 / 1700 K 四条曲线与当前温度曲线（可选瑞利公式短波发散对照）。
// 学生在 ≥4 个不同温度（含 ≤1200 K 低温与 ≥1650 K 高温）记录峰位，亲手验证“强度增大、峰向短波移动”与维恩位移定律。

import * as THREE from 'three';
import { paint, inked } from '../live/ink.js';
import {
  TEXTBOOK_TEMPS, peakWavelengthUm, curveSamples, spectralRadiance, rayleighJeans,
  visibleFraction, blackbodyColor, numericPeakUm,
} from './kit/blackbody.js';
import { clamp, draggable } from './kit/interact.js';
import { buttons, seg, slider, readout, table, chart, note } from './kit/ui.js';
import { qaFlow } from './kit/chemlesson.js';

const FX = -0.185, FY = 0.088, FZ = -0.015; // 空腔炉中心
const RAIL_X0 = -0.29, RAIL_X1 = -0.10, Z_HANDLE = 0.112, Y_KNOB = 0.027;
const T_LO = 900, T_HI = 2100;
const SCR_X = 0.132, SCR_Y = 0.124, SCR_Z = -0.035;
const COL4 = ['#c05046', '#3a8c68', '#d88b22', '#3d6eb4']; // 1100 / 1300 / 1500 / 1700 K

const xForTemp = (T) => RAIL_X0 + ((clamp(T, T_LO, T_HI) - T_LO) / (T_HI - T_LO)) * (RAIL_X1 - RAIL_X0);
const tempForX = (x) => T_LO + (clamp(x, RAIL_X0, RAIL_X1) - RAIL_X0) / (RAIL_X1 - RAIL_X0) * (T_HI - T_LO);

export default {
  id: 'blackbody',
  fig: '图4.1-2',
  title: '黑体辐射的实验规律',
  stampText: '探究',
  predict: {
    q: '把黑体空腔的温度从 1100 K 升到 1700 K（小孔辐射更接近黑体），它的辐射强度极大值对应的波长会怎样变化？',
    options: [
      '向波长较长的方向移动（峰值往红外深处跑）',
      '向波长较短的方向移动，同时各种波长的辐射强度都有增加',
      '峰值波长不变，只是所有波长的强度都同样增大一倍',
    ],
    answer: 1,
  },
  conclusion: {
    page: 72,
    rect: [218, 138, 530, 200],
    quote: '随着温度的升高，一方面，各种波长的辐射强度都有增加，另一方面，辐射强度的极大值向波长较短的方向移动。',
    why: '普朗克公式 B(λ,T) = 2hc²/[λ⁵(e^{hc/λkT}−1)] 完整解释了黑体辐射：温度升高时曲线整体抬高（各波长强度都增大），峰值满足维恩位移定律 λ_max·T ≈ 2.90×10⁻³ m·K。1100–1700 K 的峰值在 2.63–1.70 μm，主要在红外线区域，所以看起来小孔是暗红到橙红色。',
    src: '课本第 68 页 · 第四章 第1节 普朗克黑体辐射理论',
  },

  create(ctx) {
    const group = new THREE.Group();
    const root = new THREE.Group();
    group.add(root);

    const plate = inked(new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.006, 0.31), paint(0x2f3e4f)), { width: 0.6 });
    plate.position.set(0, 0.003, 0); root.add(plate);

    // ---------- 左：带小孔的空腔炉（前方开剖视窗看内腔） ----------
    const R_OUT = 0.052, LEN = 0.145;
    // 外壳用 270° 圆筒留出朝前的窗口（theta 从 0.2π 到 1.75π 之类：旋转后让 +z 前侧敞开）
    const shellGeo = new THREE.CylinderGeometry(R_OUT, R_OUT, LEN, 48, 1, true, Math.PI * 0.16, Math.PI * 1.68);
    shellGeo.rotateZ(Math.PI / 2); // 轴向转到 x
    const shellMat = paint(0xb8bfc7);
    shellMat.side = THREE.DoubleSide;
    const shell = inked(new THREE.Mesh(shellGeo, shellMat), { width: 0.5 });
    shell.position.set(FX, FY, FZ); root.add(shell);
    // 两端封板：左端封死，右端开小孔（圆环 + 中心发光孔）
    const leftCap = inked(new THREE.Mesh(new THREE.CylinderGeometry(R_OUT, R_OUT, 0.006, 40).rotateZ(Math.PI / 2), paint(0x9aa4ae)), { width: 0.5 });
    leftCap.position.set(FX - LEN / 2, FY, FZ); root.add(leftCap);
    const ringCapGeo = new THREE.RingGeometry(0.011, R_OUT, 40);
    ringCapGeo.rotateY(Math.PI / 2);
    const rightCapMat = paint(0x9aa4ae); rightCapMat.side = THREE.DoubleSide;
    const rightCap = inked(new THREE.Mesh(ringCapGeo, rightCapMat), { width: 0.5 });
    rightCap.position.set(FX + LEN / 2, FY, FZ); root.add(rightCap);
    // 圆环封板外圈补一圈薄圆盘边缘（外圈圆柱环）
    const rimRing = new THREE.Mesh(new THREE.TorusGeometry(R_OUT, 0.0022, 10, 48), paint(0x8d98a3));
    rimRing.rotation.y = Math.PI / 2; rimRing.position.set(FX + LEN / 2, FY, FZ); root.add(rimRing);
    // 炉膛内发光壁与内腔球（黑体辐射从小孔射出）
    const cavityMat = new THREE.MeshStandardMaterial({ color: 0x120804, emissive: 0xff6a22, emissiveIntensity: 0.6, roughness: 0.9, side: THREE.BackSide });
    const innerWall = new THREE.Mesh(new THREE.CylinderGeometry(R_OUT * 0.88, R_OUT * 0.88, LEN * 0.94, 36, 1, true).rotateZ(Math.PI / 2), cavityMat);
    innerWall.position.set(FX, FY, FZ); root.add(innerWall);
    const holeMat = new THREE.MeshStandardMaterial({ color: 0x1c0702, emissive: 0xff6a22, emissiveIntensity: 1.0, roughness: 0.3 });
    const holeDisc = new THREE.Mesh(new THREE.CircleGeometry(0.011, 32).rotateY(Math.PI / 2), holeMat);
    holeDisc.position.set(FX + LEN / 2 - 0.004, FY, FZ); root.add(holeDisc);
    // 从炉口射向分光屏方向的辐射光束（示意：主要为红外线）
    const beamGeo = new THREE.ConeGeometry(0.042, 0.17, 32, 1, true);
    beamGeo.translate(0, -0.085, 0); beamGeo.rotateZ(Math.PI / 2); // 锥尖在局部原点，底面向 +x 展开
    const beamMat = new THREE.MeshBasicMaterial({ color: 0xff8833, transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false });
    const beam = new THREE.Mesh(beamGeo, beamMat);
    beam.position.set(FX + LEN / 2 + 0.001, FY, FZ); beam.rotation.y = 0.22; root.add(beam);
    // 炉体支架腿（两只 U 形座）
    for (const dx of [-0.048, 0.048]) {
      const foot = inked(new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.038, 0.11), paint(0x5d6b79)), { width: 0.4 });
      foot.position.set(FX + dx, 0.019 + 0.006, FZ); root.add(foot);
    }
    // 炉体外的加热指示带
    const bandMat = new THREE.MeshStandardMaterial({ color: 0xff7733, emissive: 0xff5500, emissiveIntensity: 0.6 });
    const heatBand = new THREE.Mesh(new THREE.TorusGeometry(R_OUT + 0.001, 0.0022, 8, 48, Math.PI * 1.5), bandMat);
    heatBand.rotation.y = Math.PI / 2; heatBand.rotation.z = Math.PI * 0.45;
    heatBand.position.set(FX, FY, FZ); root.add(heatBand);

    // 温度标尺底座与推拉滑钮（滑钮 Mesh 中心在 z = Z_HANDLE）
    const railBase = inked(new THREE.Mesh(new THREE.BoxGeometry(0.235, 0.008, 0.036), paint(0xd9e1e8)), { width: 0.4 });
    railBase.position.set((RAIL_X0 + RAIL_X1) / 2, 0.010, Z_HANDLE); root.add(railBase);
    const railBar = new THREE.Mesh(new THREE.BoxGeometry(RAIL_X1 - RAIL_X0 + 0.01, 0.003, 0.008), paint(0x64748b));
    railBar.position.set((RAIL_X0 + RAIL_X1) / 2, 0.0155, Z_HANDLE); root.add(railBar);
    // 温度刻度小竖片：900 / 1200 / 1500 / 1800 / 2100 K
    for (let T = 900; T <= 2100; T += 150) {
      const tick = new THREE.Mesh(new THREE.BoxGeometry(0.0018, T % 300 === 0 ? 0.007 : 0.004, 0.002), paint(0x475569));
      tick.position.set(xForTemp(T), 0.019, Z_HANDLE - 0.013); root.add(tick);
    }
    const knobBody = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.0125, 0.0125, 0.024, 28), new THREE.MeshStandardMaterial({ color: 0xff8c38, emissive: 0x9a3d00, emissiveIntensity: 0.25, roughness: 0.35 })), { width: 0.5 });
    knobBody.position.set(xForTemp(1500), Y_KNOB, Z_HANDLE); root.add(knobBody);
    const knobTopDot = new THREE.Mesh(new THREE.SphereGeometry(0.004, 12, 10), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    knobTopDot.position.set(0, 0.012, 0); knobBody.add(knobTopDot);

    // 记录读数实体按钮（台面左前，易点不挡视线）
    const recBase = inked(new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.012, 0.034), paint(0x44546a)), { width: 0.4 });
    recBase.position.set(-0.02, 0.012, 0.114); root.add(recBase);
    const recBtn = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.008, 24), new THREE.MeshStandardMaterial({ color: 0x2f9e6e, emissive: 0x145c3c, emissiveIntensity: 0.3 })), { width: 0.4 });
    recBtn.position.set(-0.032, 0.022, 0.114); root.add(recBtn);

    // ---------- 右：立式大屏（CanvasTexture） ----------
    const frame = inked(new THREE.Mesh(new THREE.BoxGeometry(0.272, 0.238, 0.008), paint(0x26323f)), { width: 0.5 });
    frame.position.set(SCR_X, SCR_Y, SCR_Z); root.add(frame);
    for (const dx of [-0.085, 0.085]) {
      const legTop = SCR_Y - 0.119, legH = Math.max(0.006, legTop - 0.006);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.005, legH, 12), paint(0x556475));
      leg.position.set(SCR_X + dx, 0.006 + legH / 2, SCR_Z); root.add(leg);
    }
    const scCanvas = document.createElement('canvas');
    scCanvas.width = 800; scCanvas.height = 700;
    const sg = scCanvas.getContext('2d');
    const scTex = new THREE.CanvasTexture(scCanvas);
    scTex.colorSpace = THREE.SRGBColorSpace;
    const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.258, 0.226), new THREE.MeshBasicMaterial({ map: scTex }));
    screenMesh.position.set(SCR_X, SCR_Y, SCR_Z + 0.0045); root.add(screenMesh);

    const tagHole = ctx.tag('', 'pill').loc(root, FX + 0.07, FY + 0.055, FZ);

    // ---------- 状态（全部在 return 前声明） ----------
    let ui = null, tempK = 1500, viewMode = 0, normalizeEach = false, done = false;
    let tempSlider, modeSeg, normSeg, readoutApi, rows, ch;
    const records = new Map(); // key = 四舍五入到 10 K 的温度
    const COL_CUR = '#7b2cbf';

    function drawScreen() {
      sg.clearRect(0, 0, 800, 700);
      sg.fillStyle = '#fcfaf3'; sg.fillRect(0, 0, 800, 700);
      sg.strokeStyle = '#243447'; sg.lineWidth = 4; sg.strokeRect(6, 6, 788, 688);
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 27px sans-serif'; sg.textAlign = 'left';
      sg.fillText(normalizeEach ? '黑体辐射强度分布（各曲线归一化）' : '黑体辐射强度分布（强度按 T⁵ 比例）', 24, 42);

      const L = 82, R = 42, T = 72, B = 100;
      const W = 800 - L - R, H = 700 - T - B;
      const lamMinUm = viewMode === 2 ? 1.0 : 0.15;
      const lamMaxUm = viewMode === 2 ? 10 : 6;
      const X = (um) => L + ((um - lamMinUm) / (lamMaxUm - lamMinUm)) * W;
      const peak1700 = spectralRadiance(peakWavelengthUm(1700) * 1e-6, 1700);
      const peakBcur = spectralRadiance(peakWavelengthUm(tempK) * 1e-6, tempK);
      // 瑞利模式专用纵轴：峰值归到当前普朗克峰值×1.65，方便同时看到钟形峰与瑞利长尾相交
      const ySpanB = viewMode === 2 ? peakBcur * 1.65 : peak1700 * Math.max(1, tempK / 1700) ** (normalizeEach ? 0 : 5);
      const Y = (v) => T + H - (Math.min(v, ySpanB * 0.999) / ySpanB) * H * (normalizeEach && viewMode !== 2 ? 0.94 : 1);

      // 网格与坐标轴
      sg.strokeStyle = '#e3e6ea'; sg.lineWidth = 1.5;
      const ticksX = viewMode === 2 ? [1, 2, 4, 6, 8, 10] : [0, 1, 2, 3, 4, 5, 6];
      for (const u of ticksX) {
        if (u < lamMinUm - 1e-6) continue;
        sg.beginPath(); sg.moveTo(X(u), T); sg.lineTo(X(u), T + H); sg.stroke();
      }
      sg.strokeStyle = '#2b3a4a'; sg.lineWidth = 2.5;
      sg.beginPath(); sg.moveTo(L, T - 8); sg.lineTo(L, T + H); sg.lineTo(L + W + 12, T + H); sg.stroke();
      sg.fillStyle = '#2b3a4a'; sg.font = '20px sans-serif'; sg.textAlign = 'center';
      for (const u of ticksX) sg.fillText(String(u), X(u), T + H + 28);
      sg.font = 'italic 22px "Times New Roman", serif'; sg.textAlign = 'right';
      sg.fillText('λ / μm', L + W, T + H + 56);
      sg.save(); sg.translate(28, T + H * 0.5); sg.rotate(-Math.PI / 2); sg.textAlign = 'center'; sg.fillStyle = '#2b3a4a';
      sg.font = '22px sans-serif'; sg.fillText('辐射强度', 0, 0); sg.restore();

      if (viewMode !== 2) {
        // 可见光波段提示（380–780 nm = 0.38–0.78 μm）
        sg.fillStyle = 'rgba(150,120,220,0.13)'; sg.fillRect(X(0.38), T, X(0.78) - X(0.38), H);
        sg.fillStyle = '#6d5a8a'; sg.font = '16px sans-serif'; sg.textAlign = 'center';
        sg.fillText('可见光', X(0.58), T + 20);
      }

      const yOf = (T, b) => {
        if (viewMode === 2) return Y(b);
        return normalizeEach ? T + H - (b / spectralRadiance(peakWavelengthUm(T) * 1e-6, T)) * H * 0.94 : Y(b);
      };

      const drawCurve = (T, color, width, dashed, drawPeakDot = true) => {
        sg.strokeStyle = color; sg.lineWidth = width; sg.setLineDash(dashed ? [8, 6] : []);
        sg.beginPath();
        const N = 240;
        for (let i = 0; i <= N; i++) {
          const um = lamMinUm + (lamMaxUm - lamMinUm) * (i / N);
          const b = spectralRadiance(um * 1e-6, T);
          const yy = yOf(T, b);
          if (i === 0) sg.moveTo(X(um), yy); else sg.lineTo(X(um), yy);
        }
        sg.stroke(); sg.setLineDash([]);
        if (drawPeakDot) {
          const pk = peakWavelengthUm(T);
          const py = yOf(T, spectralRadiance(pk * 1e-6, T));
          sg.fillStyle = color; sg.beginPath(); sg.arc(X(pk), py, width > 4 ? 7 : 4.5, 0, Math.PI * 2); sg.fill();
          if (width > 4) {
            sg.strokeStyle = color; sg.lineWidth = 1.8; sg.setLineDash([5, 5]);
            sg.beginPath(); sg.moveTo(X(pk), py); sg.lineTo(X(pk), T + H); sg.stroke(); sg.setLineDash([]);
          }
        }
      };

      if (viewMode === 0) {
        TEXTBOOK_TEMPS.forEach((T, i) => drawCurve(T, COL4[i], 2.8, true));
      } else if (viewMode === 2) {
        // 瑞利对照模式：画出 1100–1700 K 峰形参照一条当前温度普朗克实线 + 瑞利虚线（短波端冲出图顶不封顶画）
        drawCurve(tempK, COL_CUR, 5, false);
        const pkB = spectralRadiance(peakWavelengthUm(tempK) * 1e-6, tempK);
        sg.strokeStyle = '#d62828'; sg.lineWidth = 4.5; sg.setLineDash([12, 7]);
        sg.beginPath();
        let penDown = false, exitX = null;
        for (let i = 0; i <= 600; i++) {
          const um = 1.0 + 9.0 * (i / 600);
          const b = rayleighJeans(um * 1e-6, tempK);
          const fracY = b / pkB; // 以当前峰值为单位
          const yy = T + H - (fracY / 1.65) * H;
          if (yy < T - 2) { penDown = false; continue; } // 超出顶部直接断线，不画横线
          if (!penDown) { sg.moveTo(X(um), Math.max(T, yy)); penDown = true; exitX = um; }
          else sg.lineTo(X(um), yy);
        }
        sg.stroke(); sg.setLineDash([]);
        if (exitX) {
          const ax = X(exitX), ay = T + 54;
          sg.strokeStyle = '#d62828'; sg.fillStyle = '#d62828'; sg.lineWidth = 4;
          sg.beginPath(); sg.moveTo(ax, ay + 44); sg.lineTo(ax, ay); sg.stroke();
          sg.beginPath(); sg.moveTo(ax - 11, ay + 14); sg.lineTo(ax, ay - 2); sg.lineTo(ax + 11, ay + 14); sg.closePath(); sg.fill();
          sg.fillStyle = '#d62828'; sg.font = 'bold 19px sans-serif'; sg.textAlign = 'left';
          sg.fillText('瑞利公式向短波端发散', ax + 20, ay + 8);
          sg.font = '17px sans-serif';
          sg.fillText('波长越短强度越大，远离实验', ax + 20, ay + 32);
        }
      }

      if (viewMode !== 2) drawCurve(tempK, COL_CUR, 5, false, viewMode !== 1);

      // 图例放在右下偏中空白区，避开右上角页面导入提示框
      const lx = X(viewMode === 2 ? 6.2 : 3.4), ly = T + H * 0.44;
      sg.font = 'bold 19px sans-serif'; sg.textAlign = 'left';
      if (viewMode === 0) {
        TEXTBOOK_TEMPS.forEach((T, i) => {
          sg.fillStyle = COL4[i]; sg.fillRect(lx, ly + i * 27 - 12, 26, 5);
          sg.fillText(`${T} K`, lx + 34, ly + i * 27);
        });
        sg.fillStyle = COL_CUR; sg.fillRect(lx, ly + 4 * 27 - 12, 26, 6);
        sg.fillText(`当前 ${tempK} K`, lx + 34, ly + 4 * 27);
      } else if (viewMode === 1) {
        sg.fillStyle = COL_CUR; sg.fillRect(lx, ly - 12, 26, 6);
        sg.fillText(`当前 ${tempK} K`, lx + 34, ly);
      } else {
        sg.fillStyle = COL_CUR; sg.fillRect(lx, ly - 12, 26, 6);
        sg.fillText(`普朗克公式（实验）`, lx + 34, ly);
        sg.fillStyle = '#d62828'; sg.fillRect(lx, ly + 24, 26, 6);
        sg.fillText('瑞利公式（经典）', lx + 34, ly + 36);
        sg.fillStyle = '#4c5a6a'; sg.font = '17px sans-serif';
        sg.fillText('长波端两者吻合（图右）', lx - 20, ly + 76);
      }

      const pkUm = peakWavelengthUm(tempK);
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 22px sans-serif'; sg.textAlign = 'left';
      sg.fillText(`λmax = ${pkUm.toFixed(2)} μm`, 28, 678);
      sg.font = '18px sans-serif'; sg.fillStyle = '#4c5a6a';
      sg.fillText(`λmax·T = ${(pkUm * 1e-6 * tempK * 1e3).toFixed(3)}×10⁻³ m·K`, 245, 677);
      sg.fillText(viewMode === 2 ? '横轴：波长 λ（单位 μm）' : '紫框：可见光区（占能量极少）', 515, 677);
      scTex.needsUpdate = true;
    }

    function refreshReadout() {
      if (!readoutApi) return;
      const pkUm = peakWavelengthUm(tempK);
      readoutApi.set('T', `${tempK} K`);
      readoutApi.set('lam', `${pkUm.toFixed(2)} μm`);
      readoutApi.set('b', `${(peakWavelengthUm(tempK) * 1e-6 * tempK * 1e3).toFixed(3)}×10⁻³ m·K`);
      readoutApi.set('vis', `${(visibleFraction(tempK) * 100).toFixed(3)} %`);
      readoutApi.set('n', `${records.size} 个温度点`);
    }

    function drawChart() {
      if (!ch) return;
      ch.series = [
        { name: '理论 λmax=b/T', color: '#9fb6cc', width: 3, points: Array.from({ length: 45 }, (_, i) => { const T = 900 + i * 27; return [T, peakWavelengthUm(T)]; }) },
        { name: '实测记录峰位', color: COL_CUR, dots: true, line: false, points: [...records.values()].map((r) => [r.T, r.peakUm]) },
      ];
      ch.draw();
    }

    function setTemp(T, syncSlider = true) {
      tempK = Math.round(clamp(T, T_LO, T_HI));
      knobBody.position.x = xForTemp(tempK);
      if (syncSlider) tempSlider?.set(tempK, false);
      refreshLook(); drawScreen(); refreshReadout();
    }

    function refreshLook() {
      const col = blackbodyColor(tempK);
      const inten = clamp(((tempK / 1500) ** 4) * 1.1, 0.35, 3.2);
      holeMat.emissive.setRGB(col.r / 255, col.g / 255, col.b / 255);
      holeMat.emissiveIntensity = clamp(inten * 0.62, 0.25, 1.25);
      cavityMat.emissive.setRGB(col.r / 255, col.g / 255, col.b / 255);
      cavityMat.emissiveIntensity = clamp(inten * 0.34, 0.12, 0.75);
      bandMat.emissiveIntensity = clamp(inten * 0.3, 0.1, 0.6);
      beamMat.color.setRGB(col.r / 255, col.g / 255, col.b / 255);
      beamMat.opacity = clamp(0.06 + inten * 0.055, 0.08, 0.3);
      tagHole.text(`黑体小孔 ${tempK} K`);
    }

    function recordPoint() {
      const T = tempK;
      const peakUm = numericPeakUm(T); // 从光谱曲线采样实测峰值位置
      records.set(Math.round(T / 10) * 10, { T, peakUm, b: peakUm * 1e-6 * T });
      const bConst = peakUm * 1e-6 * T * 1e3;
      rows.add([`${T} K`, `${peakUm.toFixed(3)} μm`, `${bConst.toFixed(3)}×10⁻³ m·K`, `${(visibleFraction(T) * 100).toFixed(3)}%`]);
      ui?.status(`已记录 ${T} K：实测峰位 λmax ≈ ${peakUm.toFixed(2)} μm，λmax·T = ${bConst.toFixed(3)}×10⁻³ m·K（维恩常量约 2.898）。` +
        (T <= 1200 ? '这是低温端（峰偏长波红外）。' : T >= 1650 ? '这是高温端（峰明显向短波移动）。' : ''));
      drawChart(); drawScreen(); refreshReadout();

      const all = [...records.values()];
      const hasLow = all.some((r) => r.T <= 1200), hasHigh = all.some((r) => r.T >= 1650);
      if (!done && all.length >= 4 && hasLow && hasHigh) {
        done = true;
        const lo = all.filter((r) => r.T <= 1200).sort((a, b) => a.T - b.T)[0];
        const hi = all.filter((r) => r.T >= 1650).sort((a, b) => b.T - a.T)[0];
        ui?.unlock();
        ui?.observePrediction(`实测记录 ${all.length} 个温度：${all.map((r) => `${r.T}K→${r.peakUm.toFixed(2)}μm`).join('，')}。对比 ${lo.T} K（峰 ${lo.peakUm.toFixed(2)} μm）与 ${hi.T} K（峰 ${hi.peakUm.toFixed(2)} μm）：温度升高后极大值向短波移动，且所有波长辐射强度都增大。`);
      }
    }

    function guideText() {
      return `当前黑体 ${tempK} K：小孔峰位在 ${peakWavelengthUm(tempK).toFixed(2)} μm（主要是红外线，可见光能量只占 ${(visibleFraction(tempK) * 100).toFixed(3)}%）。` +
        `左右拖动台面上的橙色滑钮（或调右侧滑块）改变温度，点绿色“记录”圆钮（或下方按钮）把峰位记到表里。目标：记满 4 个不同温度点，且包含 ≤1200 K 与 ≥1650 K。`;
    }

    function reset() {
      records.clear(); done = false;
      rows?.clear(); ch && drawChart();
      tempK = 1500; viewMode = 0; normalizeEach = false;
      modeSeg?.set(0, false); normSeg?.set(0, false);
      tempSlider?.set(1500, true);
      drawScreen(); refreshLook(); refreshReadout();
      ui?.status(guideText());
      ui?.relock();
    }

    // 拖拽：水平滑钮（只用 p.x，平面 z = Z_HANDLE 过滑钮中心）
    const tip = ctx.tag('', 'pill');
    const pointer = draggable(root, [
      {
        obj: knobBody, plane: 'xy', offset: Z_HANDLE,
        hint: () => `左右拖：调黑体温度（当前 ${tempK} K）`,
        onDrag(p) { setTemp(tempForX(p.x)); },
        onEnd() { ui?.status(guideText()); },
      },
    ], {
      tip,
      taps: [
        { obj: recBtn, hint: '点一下：记录当前温度的峰位数据', onTap: () => recordPoint() },
        { obj: screenMesh, hint: '点一下：切换 强度按T⁵比例 / 各曲线归一化', onTap: () => { normalizeEach = !normalizeEach; normSeg.set(normalizeEach ? 1 : 0, false); drawScreen(); } },
      ],
    });
    const canvas = document.getElementById('c');
    const hideTip = () => tip.loc(root, 0, -9, 0);
    canvas.addEventListener('pointerleave', hideTip);
    drawScreen(); refreshLook();

    return {
      group, card: false, toggles: [], reset,
      size: { w: 0.66, d: 0.32, h: 0.27 },
      view: { elev: 23, azim: 5, margin: 1.05 },
      pointer: {
        items: () => pointer.items(),
        down(ray, e) { const ok = pointer.down(ray, e); if (ok && ui?.step === 0) ui.go(1); return ok; },
        move: (ray, e) => pointer.move(ray, e),
        up: (ray, e) => pointer.up(ray, e),
      },
      mount(panel) {
        ui = panel;
        tempSlider = slider('黑体温度 T', { min: T_LO, max: T_HI, step: 10, value: tempK, fmt: (v) => `${v} K`, onInput(v) { setTemp(v, false); panel.status(guideText()); } });
        modeSeg = seg('大屏显示模式', ['对比课本四温度', '只画当前温度', '叠加瑞利公式'], (v, i) => { viewMode = i; drawScreen(); }, { value: 0 });
        normSeg = seg('纵轴方式（也可点大屏切换）', ['按实际强度比例', '各曲线各自归一化'], (v, i) => { normalizeEach = i === 1; drawScreen(); }, { value: 0 });
        const btnRow = buttons([
          { text: '记录当前温度点', onClick: recordPoint },
          { text: '课本四温度一键测量', onClick() { TEXTBOOK_TEMPS.forEach((T) => { tempSlider.set(T, true); recordPoint(); }); } },
          { text: '全部重做', ghost: true, onClick: reset },
        ]);
        panel.controls.append(tempSlider.el, modeSeg.el, normSeg.el, btnRow.el);
        panel.controls.append(note('为什么炉口看起来只是暗红/橙红？因为 1100–1700 K 的峰值波长是 1.7–2.6 μm，落在红外线区；紫色虚线框（0.38–0.78 μm）里的可见光只占辐射总能量的千分之几。课本“随温度升高各种波长强度都增大”在大屏的“按实际强度比例”下看得最清楚。'));
        readoutApi = readout([
          { key: 'T', label: '黑体温度' },
          { key: 'lam', label: '峰值波长 λmax' },
          { key: 'b', label: 'λmax·T（维恩常量）', span: true },
          { key: 'vis', label: '可见光能量占比' },
          { key: 'n', label: '已记温度数' },
        ]);
        rows = table(['温度 T', '实测峰位 λmax', 'λmax·T', '可见光占比']);
        ch = chart({
          x: { min: 850, max: 2150, label: 'T / K', ticks: [900, 1100, 1300, 1500, 1700, 1900, 2100] },
          y: { min: 0, max: 3.4, label: 'λmax / μm', ticks: [0, 1, 2, 3] },
          series: [], height: 165,
          legend: '紫点是你记录下来的实测峰位，灰线是按维恩位移定律 λmax = b/T 画出的理论曲线。',
        });
        panel.data.append(readoutApi.el, rows.el, ch.el);
        const srcEl = panel.el.querySelector('.answer .src'); if (srcEl) { srcEl.style.minHeight = '64px'; srcEl.style.paddingRight = '76px'; }
        tempSlider.set(1500, true);
        drawChart(); drawScreen(); refreshReadout(); panel.status(guideText());
      },
      update(dt) {
        pointer.update(dt);
        const t = performance.now() * 0.003;
        beamMat.opacity = (0.07 + clamp(((tempK / 1500) ** 4) * 0.05, 0.02, 0.18)) * (0.9 + 0.1 * Math.sin(t * 3));
      },
      debug: {
        get state() { return { tempK, peakUm: peakWavelengthUm(tempK), viewMode, normalizeEach, nRec: records.size, done }; },
        qa: qaFlow(pointer, [
          { name: '真鼠标左右拖动温度滑钮，把黑体从 1500 K 降到低温 1100 K', drag: knobBody, to: new THREE.Vector3(xForTemp(1100), Y_KNOB, Z_HANDLE), wait: 1 },
          { name: '确认温度已到 1100 K', run() { if (Math.abs(tempK - 1100) > 15) throw Error(`滑钮拖动后温度不对：${tempK}`); } },
          { name: '真鼠标点绿色记录圆钮，记下 1100 K 峰位', tap: recBtn, wait: 1 },
          { name: '依次在 1300 K、1500 K、1700 K 记录三组峰位', run() { for (const T of [1300, 1500, 1700]) { tempSlider.set(T, true); recordPoint(); } if (!done) throw Error(`未满足解锁条件，已记 ${records.size} 组`); } },
          { name: '切到瑞利公式模式看短波发散', run() { modeSeg.set(2, true); if (viewMode !== 2) throw Error('模式未切换'); } },
          { name: '切回课本四温度对比（各曲线按强度比例）', run() { modeSeg.set(0, true); normSeg.set(0, true); } },
          { name: '掀开课本结论', run() { ui.go(2); ui.el.querySelector('.flap-front').click(); if (!ui.el.querySelector('.flap.open')) throw Error('结论未打开'); } },
        ]),
      },
      dispose() {
        canvas.removeEventListener('pointerleave', hideTip);
        pointer.dispose(); scTex.dispose();
      },
    };
  },
};
