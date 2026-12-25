// 选择性必修第三册第 56 页，能量守恒定律。
// 3D：输入能量柱 → 能量转换装置（齿轮）→ 有用能柱 + 耗散内能柱，三柱高度按能量数值比例；
// 可切水电站 / 电动机 / 汽油机 / 电热水器 / 白炽灯，拖动输入能量看“有用 + 耗散 = 输入”始终守恒；
// 可打开“永动机宣称”（声称输出 > 输入），系统判定违反能量守恒、不可能实现。
// 学生记录多种装置的能量账本并做一次永动机判定，亲手验证能量既不会凭空产生也不会凭空消失。

import * as THREE from 'three';
import { paint, inked } from '../live/ink.js';
import {
  energyBalance, efficiency, violatesConservation, DEVICES, gravitationalEnergy,
} from './kit/energyConservation.js';
import { clamp, draggable } from './kit/interact.js';
import { buttons, seg, slider, readout, table, chart, note } from './kit/ui.js';
import { qaFlow } from './kit/chemlesson.js';

const IN_X = -0.235, DEV_X = -0.145, USE_X = -0.055, DIS_X = -0.005, Z0 = -0.02;
const RAIL_X0 = -0.27, RAIL_X1 = -0.02, Z_HANDLE = 0.112;
const SCR_X = 0.155, SCR_Y = 0.122, SCR_Z = -0.02;
const E_MAX = 1000;
const xForE = (e) => RAIL_X0 + (clamp(e, 0, E_MAX) / E_MAX) * (RAIL_X1 - RAIL_X0);
const eForX = (x) => clamp((x - RAIL_X0) / (RAIL_X1 - RAIL_X0), 0, 1) * E_MAX;
const H_SCALE = 0.13 / E_MAX; // 每焦耳对应的柱高

export default {
  id: 'energyconservation',
  fig: '能量守恒定律',
  title: '能量守恒定律',
  stampText: '模拟',
  predict: {
    q: '有人设计了一台机器，声称不需要任何输入就能不断对外输出机械能（第一类永动机）。它违背了什么规律？',
    options: [
      '只违背能量守恒定律（能量不能凭空产生）',
      '完全可行，只要摩擦足够小',
      '只违背热力学第二定律，与能量守恒无关',
    ],
    answer: 0,
  },
  conclusion: {
    page: 60,
    rect: [218, 426, 535, 510],
    quote: '能量既不会凭空产生，也不会凭空消失，它只能从一种形式转化为其他形式，或者从一个物体转移到别的物体，在转化或转移的过程中，能量的总量保持不变。',
    why: '能量守恒定律是自然界的普遍规律：力学中只有重力/弹力做功时机械能守恒；热力学中做功与传热改变内能，热力学第一定律就是内能与其他能量转化时的能量守恒。任何装置输出的能量（有用能 + 耗散内能）总等于输入能量，效率 η = 有用/输入 < 1。声称输出大于输入的第一类永动机违反能量守恒，不可能制成；能量总量守恒，但转化有方向性、能量品质会下降（热力学第二定律）。',
    src: '课本第 56 页 · 第三章 第3节 能量守恒定律',
  },

  create(ctx) {
    const group = new THREE.Group();
    const root = new THREE.Group();
    group.add(root);

    const plate = inked(new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.006, 0.31), paint(0x2f3e4f)), { width: 0.6 });
    plate.position.set(0, 0.003, 0); root.add(plate);

    // 三根能量柱：输入、有用、耗散
    const mkBar = (x, col) => {
      const m = inked(new THREE.Mesh(new THREE.BoxGeometry(0.036, 1, 0.036), new THREE.MeshStandardMaterial({ color: col, roughness: 0.4 })), { width: 0.4 });
      m.position.set(x, 0.006, Z0); root.add(m);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.004, 0.04), paint(0xe2e8f0));
      cap.position.set(x, 0.006, Z0); root.add(cap);
      return { m, cap };
    };
    const barIn = mkBar(IN_X, 0xe0912b);
    const barUse = mkBar(USE_X, 0x2f9e6e);
    const barDis = mkBar(DIS_X, 0xd9534f);
    // 中间转换装置（齿轮 + 底座）
    const devBase = inked(new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.028, 0.06), paint(0x5c6b7a)), { width: 0.4 });
    devBase.position.set(DEV_X, 0.006 + 0.014, Z0); root.add(devBase);
    const gear = new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.005, 8, 16), paint(0x94a3b8));
    gear.position.set(DEV_X, 0.062, Z0); root.add(gear);
    for (let i = 0; i < 6; i++) {
      const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.009, 0.006), paint(0x94a3b8));
      const a = (i / 6) * Math.PI * 2;
      tooth.position.set(0.021 * Math.cos(a), 0.021 * Math.sin(a), 0);
      tooth.rotation.z = a - Math.PI / 2; gear.add(tooth);
    }
    // 输入/输出连接箭头（简化）
    const linkL = new THREE.Mesh(new THREE.BoxGeometry(DEV_X - IN_X - 0.04, 0.004, 0.006), paint(0xe0912b));
    linkL.position.set((IN_X + DEV_X) / 2, 0.02, Z0); root.add(linkL);
    const linkR = new THREE.Mesh(new THREE.BoxGeometry(USE_X - DEV_X - 0.04, 0.004, 0.006), paint(0x2f9e6e));
    linkR.position.set((DEV_X + USE_X) / 2, 0.02, Z0); root.add(linkR);

    // 输入能量滑钮轨道 + 记录圆钮
    const railBase = inked(new THREE.Mesh(new THREE.BoxGeometry(RAIL_X1 - RAIL_X0 + 0.03, 0.008, 0.036), paint(0xd9e1e8)), { width: 0.4 });
    railBase.position.set((RAIL_X0 + RAIL_X1) / 2, 0.010, Z_HANDLE); root.add(railBase);
    const railBar = new THREE.Mesh(new THREE.BoxGeometry(RAIL_X1 - RAIL_X0 + 0.01, 0.003, 0.008), paint(0x64748b));
    railBar.position.set((RAIL_X0 + RAIL_X1) / 2, 0.0155, Z_HANDLE); root.add(railBar);
    for (let i = 0; i <= 5; i++) {
      const tick = new THREE.Mesh(new THREE.BoxGeometry(0.0018, 0.005, 0.002), paint(0x475569));
      tick.position.set(xForE(i * E_MAX / 5), 0.019, Z_HANDLE - 0.013); root.add(tick);
    }
    const knobBody = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.022, 24), new THREE.MeshStandardMaterial({ color: 0xff8c38, roughness: 0.35 })), { width: 0.5 });
    knobBody.position.set(xForE(500), 0.025, Z_HANDLE); root.add(knobBody);
    const recBase = inked(new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.012, 0.034), paint(0x44546a)), { width: 0.4 });
    recBase.position.set(0.09, 0.012, 0.114); root.add(recBase);
    const recBtn = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.008, 24), new THREE.MeshStandardMaterial({ color: 0x2f9e6e, emissive: 0x145c3c, emissiveIntensity: 0.3 })), { width: 0.4 });
    recBtn.position.set(0.078, 0.0235, 0.114); root.add(recBtn);

    // 立式大屏（Sankey 能流条）
    const frame = inked(new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 0.008), paint(0x26323f)), { width: 0.5 });
    frame.position.set(SCR_X, SCR_Y, SCR_Z); root.add(frame);
    for (const dx of [-0.075, 0.075]) {
      const legTop = SCR_Y - 0.11, legH = Math.max(0.006, legTop - 0.006);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.005, legH, 12), paint(0x556475));
      leg.position.set(SCR_X + dx, 0.006 + legH / 2, SCR_Z); root.add(leg);
    }
    const scCanvas = document.createElement('canvas');
    scCanvas.width = 760; scCanvas.height = 700;
    const sg = scCanvas.getContext('2d');
    const scTex = new THREE.CanvasTexture(scCanvas);
    scTex.colorSpace = THREE.SRGBColorSpace;
    const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.228, 0.208), new THREE.MeshBasicMaterial({ map: scTex }));
    screenMesh.position.set(SCR_X, SCR_Y, SCR_Z + 0.0045); root.add(screenMesh);

    const tagDev = ctx.tag('', 'pill').loc(root, DEV_X, 0.115, Z0);

    // ---------- 状态 ----------
    let ui = null, devIdx = 0, Ein = 500, etaOverride = null, pmClaim = false, done = false;
    let eSlider, devSeg, pmSeg, readoutApi, rows, ch;
    const records = new Map();
    const curEta = () => (etaOverride === null ? DEVICES[devIdx].eta : etaOverride);
    const curBalance = () => {
      const b = energyBalance(Ein, curEta());
      if (pmClaim) return { ...b, claimed: Ein * 1.5, violates: violatesConservation(Ein, Ein * 1.5), eta: 1.5 };
      return { ...b, claimed: b.useful, violates: false, eta: curEta() };
    };

    function drawScreen() {
      const b = curBalance(), dev = DEVICES[devIdx];
      sg.clearRect(0, 0, 760, 700);
      sg.fillStyle = '#fcfaf3'; sg.fillRect(0, 0, 760, 700);
      sg.strokeStyle = '#243447'; sg.lineWidth = 4; sg.strokeRect(6, 6, 748, 688);
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 25px sans-serif'; sg.textAlign = 'left';
      sg.fillText(`能量账本：${dev.name}（${dev.from} → ${dev.to}）`, 22, 42);
      // Sankey 能流条
      const x0 = 40, x1 = 360, x2 = 700, yTop = 90, H = 320;
      const hIn = (b.Ein / E_MAX) * H;
      const hUse = (b.useful / E_MAX) * H;
      const hDis = (b.dissipated / E_MAX) * H;
      sg.fillStyle = '#e0912b'; sg.fillRect(x0, yTop + H - hIn, 60, hIn);
      sg.fillStyle = '#2f9e6e'; sg.fillRect(x2, yTop + H - hIn, 60, hUse);
      sg.fillStyle = '#d9534f'; sg.fillRect(x2, yTop + H - hIn + hUse, 60, hDis);
      // 连接带
      sg.fillStyle = 'rgba(47,158,110,0.35)';
      sg.beginPath(); sg.moveTo(x0 + 60, yTop + H - hIn); sg.lineTo(x2, yTop + H - hIn);
      sg.lineTo(x2, yTop + H - hIn + hUse); sg.lineTo(x0 + 60, yTop + H - hIn + hUse); sg.closePath(); sg.fill();
      sg.fillStyle = 'rgba(217,83,79,0.35)';
      sg.beginPath(); sg.moveTo(x0 + 60, yTop + H - hIn + hUse); sg.lineTo(x2, yTop + H - hIn + hUse);
      sg.lineTo(x2, yTop + H); sg.lineTo(x0 + 60, yTop + H); sg.closePath(); sg.fill();
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 19px sans-serif'; sg.textAlign = 'center';
      sg.fillText(`输入 ${b.Ein.toFixed(0)} J`, x0 + 30, yTop + H + 28);
      sg.fillText(`有用 ${b.useful.toFixed(0)} J`, x2 + 30, yTop + H + 28);
      sg.fillText(`耗散 ${b.dissipated.toFixed(0)} J`, x2 + 30, yTop + H + 54);
      sg.fillText('转换装置', (x0 + x2) / 2, yTop - 16);
      // 账本
      sg.textAlign = 'left'; sg.font = 'bold 21px sans-serif';
      sg.fillText(`有用能 + 耗散能 = ${b.useful.toFixed(0)} + ${b.dissipated.toFixed(0)} = ${(b.useful + b.dissipated).toFixed(0)} J`, 24, 520);
      sg.font = '19px sans-serif';
      sg.fillText(`效率 η = 有用 / 输入 = ${(efficiency(b.useful, b.Ein) * 100).toFixed(1)}%`, 24, 556);
      if (pmClaim) {
        sg.fillStyle = '#d62828'; sg.font = 'bold 22px sans-serif';
        sg.fillText(`⚠ 永动机宣称输出 ${b.claimed.toFixed(0)} J > 输入 ${b.Ein.toFixed(0)} J`, 24, 602);
        sg.font = '19px sans-serif';
        sg.fillText('违反能量守恒定律：能量不能凭空产生，不可能实现！', 24, 634);
      } else {
        sg.fillStyle = '#0f8a6a'; sg.font = 'bold 20px sans-serif';
        sg.fillText('✓ 总量守恒：能量只转化或转移，不凭空产生或消失', 24, 602);
        sg.fillStyle = '#4c5a6a'; sg.font = '17px sans-serif';
        sg.fillText('但能量品质下降（耗散为内能），转化有方向性', 24, 634);
      }
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 18px sans-serif';
      sg.fillText(`水电站举例：mgh，100 kg 水降 50 m ≈ ${gravitationalEnergy(100, 50).toFixed(0)} J`, 24, 676);
      scTex.needsUpdate = true;
    }

    function refreshLook() {
      const b = curBalance();
      const setBar = (bar, valJ) => {
        const h = Math.max(0.004, valJ * H_SCALE);
        bar.m.scale.y = h;
        bar.m.position.y = 0.006 + h / 2;
        bar.cap.position.y = 0.006 + h;
      };
      setBar(barIn, b.Ein);
      setBar(barUse, b.violates ? b.Ein * 1.5 : b.useful);
      setBar(barDis, b.dissipated);
      barUse.m.material.color.setHex(b.violates ? 0xd62828 : 0x2f9e6e);
      knobBody.position.x = xForE(Ein);
      tagDev.text(b.violates ? '⚠ 永动机：违反能量守恒，不可能' : `${DEVICES[devIdx].name}：η=${(curEta() * 100).toFixed(0)}%，总量守恒`);
    }

    function refreshReadout() {
      if (!readoutApi) return;
      const b = curBalance();
      readoutApi.set('dev', DEVICES[devIdx].name);
      readoutApi.set('ein', `${b.Ein.toFixed(0)} J`);
      readoutApi.set('use', `${b.useful.toFixed(0)} J`);
      readoutApi.set('dis', `${b.dissipated.toFixed(0)} J`);
      readoutApi.set('sum', `${(b.useful + b.dissipated).toFixed(0)} J`);
      readoutApi.set('eta', `${(efficiency(b.useful, b.Ein) * 100).toFixed(1)}%`);
      readoutApi.set('judge', b.violates ? '违反守恒（不可能）' : '守恒 ✓');
      readoutApi.set('n', `${records.size} 组`);
    }

    function drawChart() {
      if (!ch) return;
      const b = curBalance();
      ch.series = [
        { name: '输入能量', color: '#e0912b', width: 3, points: [[0, b.Ein], [E_MAX, b.Ein]] },
        { name: '有用能', color: '#2f9e6e', width: 3, points: [[0, b.useful], [E_MAX, b.useful]] },
        { name: '耗散内能', color: '#d9534f', width: 3, points: [[0, b.dissipated], [E_MAX, b.dissipated]] },
      ];
      ch.draw();
    }

    function setEin(v, syncSlider = true) {
      Ein = clamp(v, 0, E_MAX);
      if (syncSlider) eSlider?.set(Ein, false);
      refreshLook(); drawScreen(); refreshReadout();
    }

    function recordPoint() {
      const b = curBalance();
      const key = `${DEVICES[devIdx].name}:${Math.round(Ein)}:${pmClaim ? 'PM' : 'OK'}`;
      records.set(key, { dev: DEVICES[devIdx].name, Ein, useful: b.useful, dissipated: b.dissipated, violates: b.violates });
      rows.add([DEVICES[devIdx].name, `${b.Ein.toFixed(0)} J`, `${b.useful.toFixed(0)} J`, `${b.dissipated.toFixed(0)} J`, b.violates ? '违反守恒（不可能）' : '守恒 ✓']);
      ui?.status(`已记录【${DEVICES[devIdx].name}】输入 ${b.Ein.toFixed(0)} J：有用 ${b.useful.toFixed(0)} J + 耗散 ${b.dissipated.toFixed(0)} J = ${b.Ein.toFixed(0)} J${b.violates ? '；但永动机宣称输出超过输入，违反能量守恒、不可能实现' : '，总量守恒'}。`);
      refreshReadout();
      const all = [...records.values()];
      const distinctDev = new Set(all.filter((r) => !r.violates).map((r) => r.dev)).size;
      const hasPM = all.some((r) => r.violates);
      if (!done && all.length >= 4 && distinctDev >= 3 && hasPM) {
        done = true;
        ui?.unlock();
        ui?.observePrediction(`记录了 ${all.length} 组（${distinctDev} 种装置）：每种装置都有「有用能 + 耗散内能 = 输入能」，总量守恒；而永动机宣称输出 > 输入时被判定违反能量守恒、不可能实现。`);
      }
    }

    function guideText() {
      const b = curBalance();
      return `当前【${DEVICES[devIdx].name}】输入 ${b.Ein.toFixed(0)} J：有用 ${b.useful.toFixed(0)} J + 耗散 ${b.dissipated.toFixed(0)} J = ${b.Ein.toFixed(0)} J。拖动滑钮改输入能量、切换装置，也可打开“永动机宣称”检验。目标：记满 4 组，覆盖 ≥3 种装置，并至少做一次永动机判定。`;
    }

    function reset() {
      records.clear(); done = false; rows?.clear(); ch && drawChart();
      devIdx = 0; Ein = 500; pmClaim = false; etaOverride = null;
      devSeg?.set(0, false); eSlider?.set(500, false); pmSeg?.set(0, false);
      refreshLook(); drawScreen(); refreshReadout();
      ui?.status(guideText()); ui?.relock();
    }

    const pointer = draggable(root, [
      {
        obj: knobBody, plane: 'xy', offset: Z_HANDLE,
        hint: () => `左右拖：改输入能量（当前 ${Ein.toFixed(0)} J）`,
        onDrag(p) { setEin(eForX(p.x)); },
        onEnd() { ui?.status(guideText()); },
      },
    ], {
      tip: ctx.tag('', 'pill'),
      taps: [
        { obj: recBtn, hint: '点一下：记录当前能量账本', onTap: () => recordPoint() },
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
        devSeg = seg('装置类型', DEVICES.map((d) => d.name), (v, i) => { devIdx = i; refreshLook(); drawScreen(); drawChart(); refreshReadout(); panel.status(guideText()); }, { value: 0 });
        eSlider = slider('输入能量（也可拖 3D 滑钮）', { min: 0, max: E_MAX, step: 10, value: Ein, fmt: (v) => `${v} J`, onInput(v) { setEin(v, false); panel.status(guideText()); } });
        pmSeg = seg('永动机检验', ['正常装置', '宣称输出 1.5 倍输入'], (v, i) => { pmClaim = i === 1; refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText()); }, { value: 0 });
        const btnRow = buttons([
          { text: '记录当前账本', onClick: recordPoint },
          { text: '一键测三种装置 + 永动机', onClick() {
            for (const i of [0, 1, 2]) { devSeg.set(i, true); recordPoint(); }
            pmSeg.set(1, true); recordPoint(); pmSeg.set(0, true);
          } },
          { text: '全部重做', ghost: true, onClick: reset },
        ]);
        panel.controls.append(devSeg.el, eSlider.el, pmSeg.el, btnRow.el);
        panel.controls.append(note('能量守恒定律：能量既不会凭空产生也不会凭空消失，只能从一种形式转化为其他形式或从一个物体转移到别的物体，总量保持不变。任何装置都有「有用能 + 耗散内能 = 输入能」，效率 η < 1。声称输出大于输入的第一类永动机违反能量守恒，不可能制成；同时能量转化有方向性、品质下降（热力学第二定律）。'));
        readoutApi = readout([
          { key: 'dev', label: '装置' },
          { key: 'ein', label: '输入能量' },
          { key: 'use', label: '有用能' },
          { key: 'dis', label: '耗散内能' },
          { key: 'sum', label: '有用 + 耗散', span: true },
          { key: 'eta', label: '效率 η' },
          { key: 'judge', label: '守恒判定' },
          { key: 'n', label: '已记组数' },
        ]);
        rows = table(['装置', '输入', '有用能', '耗散能', '判定']);
        ch = chart({
          x: { min: 0, max: E_MAX, label: '输入能量 / J', ticks: [0, 200, 400, 600, 800, 1000] },
          y: { min: 0, max: E_MAX, label: '能量 / J', ticks: [0, 250, 500, 750, 1000] },
          series: [], height: 150,
          legend: '橙：输入，绿：有用能，红：耗散内能；绿 + 红 始终等于橙。',
        });
        panel.data.append(readoutApi.el, rows.el, ch.el);
        const srcEl = panel.el.querySelector('.answer .src'); if (srcEl) { srcEl.style.minHeight = '64px'; srcEl.style.paddingRight = '76px'; }
        devSeg.set(0, false); eSlider.set(500, false); pmSeg.set(0, false);
        drawChart(); drawScreen(); refreshReadout(); panel.status(guideText());
      },
      update(dt) {
        pointer.update(dt);
        gear.rotation.z += (window.__lbTimeScale || 1) * dt * 1.5;
      },
      debug: {
        get state() { return { devIdx, Ein, eta: curEta(), pmClaim, ...curBalance(), nRec: records.size, done }; },
        qa: qaFlow(pointer, [
          { name: '真鼠标拖动滑钮把输入能量调到 800 J', drag: knobBody, to: new THREE.Vector3(xForE(800), 0.025, Z_HANDLE), wait: 1 },
          { name: '点绿色圆钮记录水电站账本', tap: recBtn, wait: 1 },
          { name: '切换电动机、汽油机并记录', run() { for (const i of [1, 2]) { devSeg.set(i, true); recordPoint(); } } },
          { name: '打开永动机宣称，验证判定为违反守恒并记录', run() { pmSeg.set(1, true); if (!curBalance().violates) throw Error('永动机应判为违反守恒'); recordPoint(); if (!done) throw Error(`未解锁，已记 ${records.size} 组`); } },
          { name: '掀开课本结论', run() { ui.go(2); ui.el.querySelector('.flap-front').click(); if (!ui.el.querySelector('.flap.open')) throw Error('结论未打开'); } },
        ]),
      },
      dispose() { pointer.dispose(); scTex.dispose(); },
    };
  },
};
