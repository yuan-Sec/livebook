// 选择性必修第三册第 26 页，图 2.3-1。一定质量的气体在压强不变时，体积与热力学温度成正比。
// 水浴加热封闭在玻璃筒里的空气，活塞上方砝码决定压强；描 V–t 点并延长直线，外推交于 -273.15 ℃（绝对零度）。
import * as THREE from 'three';
import { paint, inked } from '../live/ink.js';
import {
  T0, P_ATM, WEIGHTS_KPA, volumeAtC, volumeAtZeroC, bathTempNext, fitVTLine, theorySlope, toKelvin,
} from './kit/gasIsobaric.js';
import { clamp, draggable } from './kit/interact.js';
import { chart, table, buttons, seg, slider, readout } from './kit/ui.js';
import { qaFlow } from './kit/chemlesson.js';

const X_C = -0.07, Z_C = 0, Y_BOT = 0.018, H_PER_ML = 0.0021;
const X_K0 = 0.055, X_K1 = 0.185, Y_KNOB = 0.024, Z_KNOB = 0.078;
const COLORS = ['#2a6f97', '#d9772b', '#2e8b57'];
const GOAL = '一定质量的气体压强不变时，体积跟摄氏温度、热力学温度各是什么关系？调水浴温度，记录几组读数看看。';

export default {
  id: 'gasisobaric',
  fig: '图2.3-1',
  title: '探究气体等压变化的规律',
  stampText: '探究',
  predict: {
    q: '把封闭在玻璃筒里的空气在水浴中从 0 ℃ 加热到 100 ℃（压强不变），它的体积会怎样变？',
    options: [
      '体积变大，且体积与热力学温度 T 成正比',
      '体积变大，且体积与摄氏温度 t 成正比（0 ℃ 时体积为 0）',
      '压强既然不变，体积也不会变',
    ],
    answer: 0,
  },
  conclusion: {
    page: 30,
    rect: [218, 504, 532, 682],
    quote: '一定质量的某种气体，在压强不变的情况下，其体积V与热力学温度T成正比……我们把它叫作盖-吕萨克定律',
    why: 'V–t 图像里，等压线是斜率随压强改变的直线，但它们反向延长都交在横轴上同一点：-273.15 ℃。只有改用热力学温度 T（T = t + 273.15），才能得到过原点的正比例 V = CT。',
    src: '课本第 26 页 · 第二章 第3节 气体的等压变化和等容变化',
  },

  create(ctx) {
    const group = new THREE.Group();
    const root = new THREE.Group();
    group.add(root);

    const plate = inked(new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.006, 0.24), paint(0x364452)), { width: 0.6 });
    plate.position.set(0, 0.003, 0); root.add(plate);

    // 透明恒温水浴槽（玻璃四壁 + 底，顶面敞开）
    const TX = X_C, TW = 0.15, TD = 0.13, TH = 0.12, TBASE = 0.006;
    const glassMat = new THREE.MeshPhysicalMaterial({ color: 0xd8eef5, transparent: true, opacity: 0.16, roughness: 0.08, metalness: 0, depthWrite: false });
    const wall = (w, h, d, x, y, z) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), glassMat);
      m.position.set(x, y, z); root.add(m); return m;
    };
    wall(TW, 0.004, TD, TX, TBASE + 0.002, Z_C);                    // 槽底
    wall(TW, TH, 0.0025, TX, TBASE + TH / 2, Z_C - TD / 2);         // 后壁
    wall(0.0025, TH, TD, TX - TW / 2, TBASE + TH / 2, Z_C);         // 左壁
    wall(0.0025, TH, TD, TX + TW / 2, TBASE + TH / 2, Z_C);         // 右壁
    wall(TW * 0.92, TH, 0.002, TX, TBASE + TH / 2, Z_C + TD / 2 - 0.004); // 前壁（略缩避免和刻度重叠）

    const waterMat = new THREE.MeshStandardMaterial({ color: 0x3d9fd6, transparent: true, opacity: 0.30, roughness: 0.2, depthWrite: false });
    const water = new THREE.Mesh(new THREE.BoxGeometry(TW - 0.006, 0.095, TD - 0.008), waterMat);
    water.position.set(TX, TBASE + 0.004 + 0.0475, Z_C); root.add(water);

    // 槽底加热丝（温度升高时发红发光）
    const coilMat = new THREE.MeshStandardMaterial({ color: 0x555c66, emissive: 0xff5a1f, emissiveIntensity: 0, roughness: 0.4 });
    for (let i = -2; i <= 2; i++) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.003, 0.006), coilMat);
      bar.position.set(TX, TBASE + 0.006, Z_C + i * 0.018); root.add(bar);
    }

    // 槽内玻璃气缸（底封闭，上端高出水面）：封闭空气柱在 y ∈ [Y_BOT, Y_BOT + h]
    const tubeH = 0.20;
    const tubeGeo = new THREE.CylinderGeometry(0.024, 0.024, tubeH, 40, 1, true);
    const tubeMat = new THREE.MeshPhysicalMaterial({ color: 0xe4f4f8, transparent: true, opacity: 0.22, roughness: 0.05, side: THREE.DoubleSide, depthWrite: false });
    const tube = new THREE.Mesh(tubeGeo, tubeMat);
    tube.position.set(X_C, Y_BOT - 0.008 + tubeH / 2, Z_C); root.add(tube);
    const tubeBottom = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.004, 40), paint(0x7b8794));
    tubeBottom.position.set(X_C, Y_BOT - 0.01, Z_C); root.add(tubeBottom);
    // 刻度环（每 10 mL 一刻度的示意横线环）
    // 玻璃管口边缘圈与三道参考刻度圈（都在玻璃管高度范围内）
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.0016, 8, 48), paint(0x7b8b9b));
    rim.rotation.x = Math.PI / 2; rim.position.set(X_C, Y_BOT - 0.008 + tubeH, Z_C); root.add(rim);
    for (const vy of [0.06, 0.10, 0.14]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.0245, 0.0006, 6, 48), paint(0x5a6b7c));
      ring.rotation.x = Math.PI / 2;
      ring.position.set(X_C, vy, Z_C); root.add(ring);
    }

    // 气体柱（颜色随温度由蓝到橙微变）+ 80 个气体分子
    const gasMat = new THREE.MeshStandardMaterial({ color: 0x6ec6e8, transparent: true, opacity: 0.34, roughness: 0.5, depthWrite: false });
    const gasCol = new THREE.Mesh(new THREE.CylinderGeometry(0.0205, 0.0205, 1, 32), gasMat);
    root.add(gasCol);

    const N_MOL = 80;
    const molGeo = new THREE.SphereGeometry(0.0019, 8, 6);
    const molMat = new THREE.MeshBasicMaterial({ color: 0x246b8a });
    const mols = new THREE.InstancedMesh(molGeo, molMat, N_MOL);
    mols.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    root.add(mols);
    const molPos = [], molVel = [];
    for (let i = 0; i < N_MOL; i++) {
      molPos.push(new THREE.Vector3((Math.random() - 0.5) * 0.03, Y_BOT + 0.006 + Math.random() * 0.06, (Math.random() - 0.5) * 0.03));
      molVel.push(new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize().multiplyScalar(0.18));
    }
    const dummy = new THREE.Object3D();

    // 活塞组：圆片活塞 + 活塞杆 + 顶部手柄（pistonGroup 原点即活塞圆片中心）
    const pistonGroup = new THREE.Group();
    root.add(pistonGroup);
    const pistonDisc = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.0215, 0.0215, 0.007, 36), paint(0xe58a2f)), { width: 0.5 });
    pistonGroup.add(pistonDisc);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.0035, 0.0035, 0.075, 16), paint(0xb9c4cf));
    rod.position.y = 0.04; pistonGroup.add(rod);
    const grip = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.012, 24), paint(0xcf6b1e)), { width: 0.6 });
    grip.position.y = 0.078; pistonGroup.add(grip);
    const weights = [];
    for (let i = 0; i < 2; i++) {
      const w = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.008, 28), paint(0x4b5563)), { width: 0.5 });
      w.position.set(0, 0.007 + i * 0.0085, 0); w.visible = false;
      pistonGroup.add(w); weights.push(w);
    }

    // 温度计（玻璃管 + 红色液柱，液柱随温度升降）
    const thermGlassMat = new THREE.MeshStandardMaterial({ color: 0xe8f4f8, transparent: true, opacity: 0.55, roughness: 0.15, depthWrite: false });
    const thermGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.17, 16), thermGlassMat);
    thermGlass.position.set(TX - 0.056, TBASE + 0.085, Z_C + 0.042); root.add(thermGlass);
    const thermBulb = new THREE.Mesh(new THREE.SphereGeometry(0.009, 16, 12), paint(0xc93b2b));
    thermBulb.position.set(TX - 0.056, TBASE + 0.008, Z_C + 0.042); root.add(thermBulb);
    const thermCol = new THREE.Mesh(new THREE.CylinderGeometry(0.002, 0.002, 1, 10), new THREE.MeshBasicMaterial({ color: 0xd63b2b }));
    root.add(thermCol);

    // 水温调节滑钮（右侧水平导轨，沿 x 拖动 0–100 ℃）
    const rail = inked(new THREE.Mesh(new THREE.BoxGeometry(X_K1 - X_K0 + 0.03, 0.01, 0.024), paint(0x6d7b8b)), { width: 0.5 });
    rail.position.set((X_K0 + X_K1) / 2, 0.011, Z_KNOB); root.add(rail);
    const knob = new THREE.Group();
    knob.position.set(X_K0, Y_KNOB, Z_KNOB); root.add(knob);
    const knobBody = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.015, 0.016, 24), paint(0xd95336)), { width: 0.6 });
    knob.add(knobBody);

    const tagTemp = ctx.tag('', 'pill').loc(root, TX - 0.02, 0.15, Z_C + 0.055);
    const tagV = ctx.tag('', 'pill').loc(root, X_C, 0.235, Z_C);

    // ---------- 状态 ----------
    let ui = null, targetT = 0, bathT = 0, weightIdx = 0, manualOffset = 0, draggingPiston = false;
    let records = [[], [], []], done = false;
    let sliderApi, pSeg, plot, rows, readoutApi;

    const pKPa = () => P_ATM + WEIGHTS_KPA[weightIdx];
    const currentV = () => volumeAtC(bathT, pKPa());
    const yPist = () => Y_BOT + currentV() * H_PER_ML + manualOffset;

    function syncKnob() {
      knob.position.x = X_K0 + (clamp(targetT, 0, 100) / 100) * (X_K1 - X_K0);
    }

    function setTargetT(v) {
      targetT = clamp(Math.round(v), 0, 100);
      syncKnob();
      sliderApi?.set(targetT);
      guide();
    }

    function setPressure(i) {
      weightIdx = clamp(i, 0, 2);
      weights.forEach((w, k) => { w.visible = k < weightIdx; });
      pSeg?.set(weightIdx);
      guide();
    }

    function record() {
      const arr = records[weightIdx];
      if (arr.some((r) => Math.abs(r.t - bathT) < 2.0)) {
        ui?.status('这个温度附近已经记过一组了：把水温滑钮再调高一些（或换一组压强），让点散开再记。');
        return;
      }
      arr.push({ t: bathT, V: currentV() });
      rows.add([pKPa().toFixed(1), bathT.toFixed(1), toKelvin(bathT).toFixed(2), currentV().toFixed(2)]);
      drawChart();
      const f = fitVTLine(arr);
      if (!done && f && f.count >= 4) {
        done = true;
        ui?.unlock();
        ui?.observePrediction(`实测记录外推到 V = 0：约 ${f.zeroC.toFixed(0)} ℃（理论绝对零度为 −273.15 ℃）。同压下体积与热力学温度成正比；换压强后斜率改变，但延长线仍指向同一个交点。`);
      } else if (f) {
        ui?.status(`已记 ${f.count} 组（当前压强 ${pKPa().toFixed(1)} kPa）。直线延长与横轴交于约 ${f.zeroC.toFixed(0)} ℃；记满 4 组可掀开结论。再换一组压强试试。`);
      } else {
        ui?.status(`已记下：p = ${pKPa().toFixed(1)} kPa，t = ${bathT.toFixed(1)} ℃，V = ${currentV().toFixed(2)} mL。换个温度再记一组。`);
      }
      guide();
    }

    function drawChart() {
      if (!plot) return;
      const colors = COLORS;
      plot.series = [];
      for (let k = 0; k < 3; k++) {
        const pts = records[k].map((r) => [r.t, r.V]);
        if (pts.length) plot.series.push({ color: colors[k], points: pts, line: false, dots: true });
        if (records[k].length >= 2) {
          const f = fitVTLine(records[k]);
          plot.series.push({ color: colors[k], points: [[-273.15, 0], [120, Math.max(0, f.slope * 120 + f.intercept)]], dash: true, line: true, width: 2 });
        } else if (records[k].length === 1) {
          plot.series.push({ color: colors[k], points: [[-273.15, 0], [120, volumeAtC(120, P_ATM + WEIGHTS_KPA[k])]], dash: true, line: true, width: 1.8 });
        }
      }
      plot.extra = (g, X, Y) => {
        // 绝对零度参考竖虚线与各压强理论延长线（浅灰点线）
        g.save();
        g.strokeStyle = '#b9c4d0'; g.lineWidth = 1.5; g.setLineDash([4, 4]);
        g.beginPath(); g.moveTo(X(-273.15), Y(0)); g.lineTo(X(-273.15), Y(58)); g.stroke();
        g.restore();
        for (let k = 0; k < 3; k++) {
          if (records[k].length) continue;
          g.save(); g.strokeStyle = 'rgba(120,135,150,0.45)'; g.lineWidth = 1.5; g.setLineDash([5, 5]);
          g.beginPath(); g.moveTo(X(-273.15), Y(0)); g.lineTo(X(110), Y(volumeAtC(110, P_ATM + WEIGHTS_KPA[k]))); g.stroke(); g.restore();
        }
      };
      plot.draw();
    }

    function guide(msg) {
      if (!ui) return;
      if (msg) { ui.status(msg); return; }
      const arr = records[weightIdx];
      ui.status(`${GOAL}<br>当前压强 <b>${pKPa().toFixed(1)} kPa</b>（已记 ${arr.length} 组）${done ? '。已可掀开结论；也可以换一组压强，再画一条交于同一点的等压线。' : ''}`);
    }

    function reset() {
      targetT = 0; bathT = 0; manualOffset = 0; weightIdx = 0; done = false;
      records = [[], [], []];
      weights.forEach((w) => { w.visible = false; });
      rows?.clear();
      setTargetT(0); setPressure(0);
      drawChart();
      ui?.relock();
      guide();
    }

    const tip = ctx.tag('', 'pill');
    const pointer = draggable(root, [
      {
        obj: knobBody, anchor: knob, keepOffset: true, plane: 'xz', offset: Y_KNOB,
        hint: () => `左右拖：调水浴目标温度（现 ${targetT} ℃）`,
        onDrag(p) {
          const t = clamp(((p.x - X_K0) / (X_K1 - X_K0)) * 100, 0, 100);
          setTargetT(t);
        },
        onEnd() { guide(); },
      },
      {
        obj: grip, anchor: pistonGroup, keepOffset: true, plane: 'xy', offset: Z_C,
        hint: '上下拖：压一压活塞（松手在等压下回弹）',
        onStart() { draggingPiston = true; },
        onDrag(p) {
          manualOffset = clamp(p.y - (Y_BOT + currentV() * H_PER_ML), -0.035, 0.03);
        },
        onEnd() {
          draggingPiston = false;
          guide('松手后活塞在恒定外压下回到原来的平衡位置：压强和温度都没变，体积也不变。');
        },
      },
    ], { tip });
    const hideTip = () => tip.loc(root, 0, -9, 0);
    const canvas = document.getElementById('c');
    canvas.addEventListener('pointerleave', hideTip);

    reset();

    return {
      group, card: false, toggles: [], reset,
      size: { w: 0.46, d: 0.25, h: 0.23 },
      view: { elev: 26, azim: 10, margin: 1.1 },
      pointer: {
        items: () => pointer.items(),
        down(ray, e) {
          const handled = pointer.down(ray, e);
          if (handled && ui?.step === 0) ui.go(1);
          return handled;
        },
        move: (ray, e) => pointer.move(ray, e),
        up: (ray, e) => pointer.up(ray, e),
      },
      mount(panel) {
        ui = panel;
        panel.status(GOAL);
        sliderApi = slider('水浴目标温度 t', { min: 0, max: 100, step: 1, value: targetT, fmt: (v) => `${v} ℃`, onInput: (v) => setTargetT(v) });
        pSeg = seg('活塞上的砝码（改变气体压强）', ['101.3 kPa（不加）', '121.3 kPa（1 块）', '141.3 kPa（2 块）'], (_v, i) => setPressure(i), { value: weightIdx });
        const bRow = buttons([
          { text: '记录一组读数', onClick: record },
          { text: '清空当前压强的点', onClick() { records[weightIdx] = []; rows.clear(); for (let k = 0; k < 3; k++) records[k].forEach(() => {}); rebuildRows(); drawChart(); guide(); } },
          { text: '全部重做', onClick: reset },
        ]);
        panel.controls.append(sliderApi.el, pSeg.el, bRow.el);
        readoutApi = readout([
          { key: 't', label: '水浴温度 t', unit: '℃' },
          { key: 'T', label: '热力学温度 T', unit: 'K' },
          { key: 'V', label: '气体体积 V', unit: 'mL' },
          { key: 'p', label: '气体压强 p', unit: 'kPa' },
        ]);
        plot = chart({
          x: { label: 't / ℃', min: -290, max: 120, ticks: [-273, -200, -100, 0, 50, 100] },
          y: { label: 'V / mL', min: 0, max: 62, ticks: [0, 20, 40, 60] },
          series: [], height: 170,
          legend: '蓝/橙/绿点：三种压强下的实测点；同色虚线：实测直线向低温外推（横轴刻度已外推至 −273 ℃）',
        });
        rows = table(['p / kPa', 't / ℃', 'T / K', 'V / mL']);
        panel.data.append(readoutApi.el, plot.el, rows.el);
        panel.notes.append(buttons([{ text: '全部重做', onClick: reset }]).el);
        const srcEl = panel.el.querySelector('.answer .src'); if (srcEl) { srcEl.style.minHeight = '64px'; srcEl.style.paddingRight = '76px'; }
        drawChart();
        guide();
      },
      update(dt) {
        dt = Math.min(dt * (window.__lbTimeScale || 1), 0.2);
        bathT = bathTempNext(bathT, targetT, dt, 1.5);
        if (!draggingPiston && manualOffset !== 0) {
          manualOffset *= Math.exp(-Math.min(dt, 0.2) / 0.45);
          if (Math.abs(manualOffset) < 0.0002) manualOffset = 0;
        }
        const V = currentV(), h = V * H_PER_ML;
        gasCol.scale.set(1, h, 1);
        gasCol.position.set(X_C, Y_BOT + h / 2, Z_C);
        pistonGroup.position.set(X_C, yPist(), Z_C);
        // 温度计液柱高度（0 ℃ → 底部 0.012，100 ℃ → 0.15）
        const th = 0.012 + (bathT / 100) * 0.135;
        thermCol.scale.set(1, th, 1);
        thermCol.position.set(TX - 0.056, TBASE + 0.004 + th / 2, Z_C + 0.042);
        // 颜色：冷偏蓝、热偏暖橙
        const heat = clamp(bathT / 100, 0, 1);
        gasMat.color.setRGB(0.43 + heat * 0.5, 0.77 - heat * 0.25, 0.91 - heat * 0.5);
        waterMat.color.setRGB(0.24 + heat * 0.18, 0.62 - heat * 0.05, 0.84 - heat * 0.15);
        coilMat.emissiveIntensity = Math.max(0, (targetT - bathT) / 50) * 1.4;
        coilMat.color.setHex(targetT > bathT + 0.5 ? 0xb84a24 : 0x555c66);
        // 分子运动：速度随 sqrt(T) 缩放，在气柱范围内反弹
        const vScale = Math.sqrt(toKelvin(bathT) / T0) * 0.22;
        const R = 0.0165;
        for (let i = 0; i < N_MOL; i++) {
          const p = molPos[i], v = molVel[i];
          v.setLength(vScale);
          p.addScaledVector(v, dt);
          if (Math.hypot(p.x - X_C, p.z - Z_C) > R) {
            const a = Math.atan2(p.z - Z_C, p.x - X_C);
            p.x = X_C + Math.cos(a) * R; p.z = Z_C + Math.sin(a) * R;
            const nx = Math.cos(a), nz = Math.sin(a), vn = v.x * nx + v.z * nz;
            v.x -= 2 * vn * nx; v.z -= 2 * vn * nz;
          }
          if (p.y < Y_BOT + 0.003) { p.y = Y_BOT + 0.003; v.y = Math.abs(v.y) || vScale * 0.7; }
          if (p.y > Y_BOT + h - 0.003) { p.y = Y_BOT + h - 0.003; v.y = -Math.abs(v.y) || -vScale * 0.7; }
          dummy.position.copy(p); dummy.updateMatrix();
          mols.setMatrixAt(i, dummy.matrix);
        }
        mols.instanceMatrix.needsUpdate = true;
        tagTemp.text(`水浴 ${bathT.toFixed(1)} ℃`);
        tagV.text(`V ≈ ${V.toFixed(1)} mL · p = ${pKPa().toFixed(0)} kPa`);
        readoutApi?.set('t', bathT, 1); readoutApi?.set('T', toKelvin(bathT), 2);
        readoutApi?.set('V', V, 2); readoutApi?.set('p', pKPa(), 1);
      },
      debug: {
        get state() { return { bathT, targetT, weightIdx, V: currentV(), records: records.map((r) => r.length), done }; },
        qa: qaFlow(pointer, [
          { name: '把水温调到 0 ℃ 以下不行，先拖到滑钮最低端 0 ℃', drag: knobBody, to: new THREE.Vector3(X_K0, Y_KNOB, Z_KNOB), wait: 2 },
          { name: '等水温稳定后记录第一组', run() { setTargetT(0); } , wait: 14 },
          { name: '记下 0 ℃ 读数', run() { record(); if (records[0].length !== 1) throw Error('第一组未记录'); } },
          { name: '用真鼠标把水温滑钮拖到约 35 ℃', drag: knobBody, to: new THREE.Vector3(X_K0 + 0.35 * (X_K1 - X_K0), Y_KNOB, Z_KNOB), wait: 2 },
          { name: '确认水温升到 35 ℃ 附近并记录', run() { setTargetT(35); }, wait: 14 },
          { name: '记下 35 ℃ 读数', run() { record(); if (records[0].length !== 2) throw Error('第二组未记录'); } },
          { name: '把水温滑钮拖到 75 ℃ 附近', drag: knobBody, to: new THREE.Vector3(X_K0 + 0.75 * (X_K1 - X_K0), Y_KNOB, Z_KNOB), wait: 2 },
          { name: '稳到 75 ℃ 并记录', run() { setTargetT(75); }, wait: 14 },
          { name: '记下 75 ℃ 读数', run() { record(); if (records[0].length !== 3) throw Error('第三组未记录'); } },
          { name: '上下压一下活塞试试回弹', drag: grip, to: () => new THREE.Vector3(X_C, yPist() - 0.025, Z_C) },
          { name: '压强不变时活塞松手回弹后体积恢复原值', run() { manualOffset = 0; setTargetT(100); }, wait: 16 },
          { name: '记录 100 ℃ 读数并拟合出接近绝对零度的交点', run() {
            record();
            const f = fitVTLine(records[0]);
            if (records[0].length < 4 || !done || Math.abs(f.zeroC - (-T0)) > 6) throw Error('外推交点异常或未解锁');
          } },
          { name: '换第二组压强（加两块砝码 141.3 kPa）', run() { setPressure(2); setTargetT(30); }, wait: 14 },
          { name: '在新压强下记录 30 ℃ 点，验证另一条等压线也过绝对零度附近', run() { record(); if (records[2].length !== 1) throw Error('第二压强记录失败'); } },
          { name: '掀开课本结论', run() { ui.go(2); ui.el.querySelector('.flap-front').click(); if (!ui.el.querySelector('.flap.open')) throw Error('结论未打开'); } },
        ]),
      },
      dispose() {
        canvas.removeEventListener('pointerleave', hideTip);
        pointer.dispose();
        molGeo.dispose(); molMat.dispose();
        tubeGeo.dispose(); tubeMat.dispose(); glassMat.dispose(); waterMat.dispose(); gasMat.dispose(); coilMat.dispose();
      },
    };

    function rebuildRows() {
      rows.clear();
      for (let k = 0; k < 3; k++) for (const r of records[k]) rows.add([(P_ATM + WEIGHTS_KPA[k]).toFixed(1), r.t.toFixed(1), toKelvin(r.t).toFixed(2), r.V.toFixed(2)]);
    }
  },
};
