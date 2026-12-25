// 选择性必修第三册第 60–62 页，图 3.4-1 电冰箱实例、图 3.4-2 热机工作时的能流分配、图 3.4-4 自由膨胀。
// 3D：高温热库、低温热库与中间热机（带飞轮），三根能流管道表示 Qh、W、Qc；
// 可切「热机 / 电冰箱」模式，拖动放热 Qc（或外界做功 W）看能流与效率，并判定是否违反开尔文/克劳修斯表述。
// 右侧大屏画能流条、卡诺效率上限 η_C=1−Tc/Th 与自由膨胀微观态概率（熵增原理）。
// 学生记录合法热机、单一热库全变功（不可能）、不供电冰箱（不可能）等工况，理解方向性与不可逆性。

import * as THREE from 'three';
import { paint, inked } from '../live/ink.js';
import {
  heatEngine, carnotEfficiency, refrigerator, totalMicrostates, binomial, returnProb, entropy,
} from './kit/secondLaw.js';
import { clamp, draggable } from './kit/interact.js';
import { buttons, seg, slider, readout, table, chart, note } from './kit/ui.js';
import { qaFlow } from './kit/chemlesson.js';

const HOT = [-0.185, 0.048, -0.045], COLD = [0.185, 0.048, -0.045], ENG = [0, 0.045, -0.045];
const RAIL_X0 = -0.25, RAIL_X1 = 0.02, Z_HANDLE = 0.112;
const SCR_X = 0.0, SCR_Y = 0.125, SCR_Z = 0.085;
const QH_FIXED = 1000; // 热机吸热 Qh = 1000 J

const xForQ = (q) => RAIL_X0 + clamp(q / QH_FIXED, 0, 1) * (RAIL_X1 - RAIL_X0);
const qForX = (x) => clamp((x - RAIL_X0) / (RAIL_X1 - RAIL_X0), 0, 1) * QH_FIXED;

function setArrow(mesh, from, to, thick) {
  const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to);
  const dir = b.clone().sub(a), len = dir.length();
  mesh.position.copy(a).add(b).multiplyScalar(0.5);
  mesh.scale.set(thick, Math.max(0.004, len), thick);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
}

export default {
  id: 'secondlaw',
  fig: '图3.4-2',
  title: '热机工作时的能流分配',
  stampText: '模拟',
  predict: {
    q: '一台热机从高温热库吸收热量 Q，有人声称它能把 Q 全部转化为对外做功 W（不向低温热库放热，也不产生其他影响）。这可能吗？',
    options: [
      '可能，只要机器足够精密、没有摩擦',
      '不可能：必然要向低温热库放出一部分热量，W < Q（热力学第二定律的开尔文表述）',
      '可能，因为能量守恒定律允许 Q = W',
    ],
    answer: 1,
  },
  conclusion: {
    page: 65,
    rect: [63, 96, 383, 140],
    quote: '不可能从单一热库吸收热量，使之完全变成功，而不产生其他影响。',
    why: '这是热力学第二定律的开尔文表述，与克劳修斯表述（热量不能自发地从低温物体传到高温物体）等价，共同反映宏观热过程的方向性与不可逆性。热机必须同时与高温、低温两个热库交换热量：Qh = W + Qc，效率 η = W/Qh = 1 − Qc/Qh < 1；理想卡诺上限 η_C = 1 − Tc/Th（K）。电冰箱能把热从低温搬到高温，但必须靠压缩机做功 W，绝非自发。从微观看，孤立系统总是从有序走向无序（熵增加原理）：N 个气体分子自由膨胀后全回到 A 室的概率只有 1/2^N。',
    src: '课本第 61 页 · 第三章 第4节 热力学第二定律',
  },

  create(ctx) {
    const group = new THREE.Group();
    const root = new THREE.Group();
    group.add(root);

    const plate = inked(new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.006, 0.31), paint(0x2f3e4f)), { width: 0.6 });
    plate.position.set(0, 0.003, 0); root.add(plate);

    // 高温热库（红）、低温热库（蓝）、热机本体（带飞轮）
    const hotMat = new THREE.MeshStandardMaterial({ color: 0xd9534f, emissive: 0x5c100c, emissiveIntensity: 0.4, roughness: 0.45 });
    const coldMat = new THREE.MeshStandardMaterial({ color: 0x3b82c4, emissive: 0x0b2c4a, emissiveIntensity: 0.35, roughness: 0.45 });
    const hotBlk = inked(new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.075, 0.09), hotMat), { width: 0.5 });
    hotBlk.position.set(...HOT); root.add(hotBlk);
    const coldBlk = inked(new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.075, 0.09), coldMat), { width: 0.5 });
    coldBlk.position.set(...COLD); root.add(coldBlk);
    const engBlk = inked(new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.058, 0.08), paint(0x5c6b7a)), { width: 0.5 });
    engBlk.position.set(...ENG); root.add(engBlk);
    // 飞轮（对外做功的标志）
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.004, 10, 28), paint(0xe0912b));
    wheel.position.set(ENG[0], ENG[1] + 0.055, ENG[2]); root.add(wheel);
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.003, 0.003), paint(0xe0912b));
    wheel.add(spoke);
    const spoke2 = new THREE.Mesh(new THREE.BoxGeometry(0.003, 0.044, 0.003), paint(0xe0912b));
    wheel.add(spoke2);
    // 三根能流管道（箭头圆柱）
    const mkPipe = (col) => new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 1, 10), new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.18, roughness: 0.4 }));
    const pipeHot = mkPipe(0xe05a3a), pipeCold = mkPipe(0x3a96d8), pipeWork = mkPipe(0xe6a324);
    root.add(pipeHot, pipeCold, pipeWork);

    // 滑钮轨道 + 绿色记录圆钮
    const railBase = inked(new THREE.Mesh(new THREE.BoxGeometry(RAIL_X1 - RAIL_X0 + 0.03, 0.008, 0.036), paint(0xd9e1e8)), { width: 0.4 });
    railBase.position.set((RAIL_X0 + RAIL_X1) / 2, 0.010, Z_HANDLE); root.add(railBase);
    const railBar = new THREE.Mesh(new THREE.BoxGeometry(RAIL_X1 - RAIL_X0 + 0.01, 0.003, 0.008), paint(0x64748b));
    railBar.position.set((RAIL_X0 + RAIL_X1) / 2, 0.0155, Z_HANDLE); root.add(railBar);
    for (let i = 0; i <= 5; i++) {
      const tick = new THREE.Mesh(new THREE.BoxGeometry(0.0018, 0.005, 0.002), paint(0x475569));
      tick.position.set(xForQ(i * QH_FIXED / 5), 0.019, Z_HANDLE - 0.013); root.add(tick);
    }
    const knobBody = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.022, 24), new THREE.MeshStandardMaterial({ color: 0xff8c38, roughness: 0.35 })), { width: 0.5 });
    knobBody.position.set(xForQ(600), 0.025, Z_HANDLE); root.add(knobBody);
    const recBase = inked(new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.012, 0.034), paint(0x44546a)), { width: 0.4 });
    recBase.position.set(0.09, 0.012, 0.114); root.add(recBase);
    const recBtn = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.008, 24), new THREE.MeshStandardMaterial({ color: 0x2f9e6e, emissive: 0x145c3c, emissiveIntensity: 0.3 })), { width: 0.4 });
    recBtn.position.set(0.078, 0.0235, 0.114); root.add(recBtn);

    const tagEng = ctx.tag('', 'pill').loc(root, ENG[0], ENG[1] + 0.11, ENG[2]);

    // ---------- 状态 ----------
    let ui = null, mode = 0, qc = 600, wExt = 300, tHot = 600, tCold = 300, nMol = 4, done = false;
    let qSlider, wSlider, thSlider, tcSlider, modeSeg, nMolSeg, readoutApi, rows, ch;
    const records = new Map(); // key = 工况标签
    const PIPE_Y = 0.048;

    function cur() {
      if (mode === 0) {
        const e = heatEngine(QH_FIXED, qc);
        const etaC = carnotEfficiency(tHot, tCold);
        const ok = qc > 0 && e.eta <= etaC + 1e-9;
        const reason = qc <= 0 ? '违反开尔文表述：单一热库吸热不可能全变功' : e.eta > etaC + 1e-9 ? '超过卡诺效率上限，不可能' : '可行的热机工况';
        return { label: `热机 Qh=1000, Qc=${qc.toFixed(0)}`, Qh: QH_FIXED, Qc: qc, W: e.W, eta: e.eta, etaC, ok, reason };
      }
      const f = refrigerator(qc, wExt);
      const ok = wExt > 0;
      return { label: `冰箱 Qc=${qc.toFixed(0)}, W=${wExt.toFixed(0)}`, Qh: f.Qh, Qc: qc, W: wExt, eta: f.cop, etaC: null, ok, reason: ok ? '可行：压缩机做功把热从低温搬到高温' : '违反克劳修斯表述：不供电热不会自发从低温到高温' };
    }

    function refreshLook() {
      const c = cur();
      const workScale = clamp(c.W / QH_FIXED, 0, 1);
      if (mode === 0) {
        // 热机：热从高温→热机→低温，对外做功
        setArrow(pipeHot, [HOT[0] + 0.045, PIPE_Y, HOT[2]], [ENG[0] - 0.056, PIPE_Y, ENG[2]], 1.0);
        setArrow(pipeCold, [ENG[0] + 0.056, PIPE_Y, ENG[2]], [COLD[0] - 0.045, PIPE_Y, COLD[2]], clamp(c.Qc / QH_FIXED, 0.15, 1));
        setArrow(pipeWork, [ENG[0], ENG[1] + 0.03, ENG[2]], [ENG[0], ENG[1] + 0.03 + 0.02 + workScale * 0.045, ENG[2]], clamp(workScale, 0.15, 1));
        hotMat.emissiveIntensity = 0.45; coldMat.emissiveIntensity = 0.3;
      } else {
        // 冰箱：外界做功 W，把热从低温搬到高温
        setArrow(pipeCold, [COLD[0] - 0.045, PIPE_Y, COLD[2]], [ENG[0] + 0.056, PIPE_Y, ENG[2]], clamp(c.Qc / QH_FIXED, 0.15, 1));
        setArrow(pipeHot, [ENG[0] - 0.056, PIPE_Y, ENG[2]], [HOT[0] + 0.045, PIPE_Y, HOT[2]], 1.0);
        setArrow(pipeWork, [ENG[0], ENG[1] + 0.03 + 0.02 + clamp(c.W / QH_FIXED, 0, 1) * 0.045, ENG[2]], [ENG[0], ENG[1] + 0.03, ENG[2]], clamp(c.W / QH_FIXED, 0.15, 1));
        hotMat.emissiveIntensity = 0.25; coldMat.emissiveIntensity = 0.5;
      }
      pipeHot.material.color.setHex(0xe05a3a);
      pipeCold.material.color.setHex(0x3a96d8);
      knobBody.position.x = mode === 0 ? xForQ(qc) : xForQ(wExt);
      tagEng.text(c.ok ? `${mode === 0 ? '热机' : '冰箱'}：${c.reason}` : `⚠ ${c.reason}`);
    }

    function refreshReadout() {
      if (!readoutApi) return;
      const c = cur();
      readoutApi.set('qh', `${c.Qh.toFixed(0)} J`);
      readoutApi.set('qc', `${c.Qc.toFixed(0)} J`);
      readoutApi.set('w', `${c.W.toFixed(0)} J`);
      readoutApi.set('eta', mode === 0 ? `η = ${(c.eta * 100).toFixed(1)}%（上限 ${(c.etaC * 100).toFixed(1)}%）` : `制冷系数 COP = ${c.eta.toFixed(2)}`);
      readoutApi.set('judge', c.ok ? '可行' : '不可能');
      readoutApi.set('ret', `1 / 2^${nMol} = ${returnProb(nMol).toExponential(2)}`);
      readoutApi.set('n', `${records.size} 组`);
    }

    function drawChart() {
      if (!ch) return;
      if (mode === 0) {
        const c = cur();
        ch.series = [
          { name: '吸热 Qh', color: '#d9534f', width: 3, points: [[0, QH_FIXED], [T_END, QH_FIXED]] },
          { name: '做功 W', color: '#e6a324', width: 3, points: [[0, c.W], [T_END, c.W]] },
          { name: '放热 Qc', color: '#3a96d8', width: 3, points: [[0, c.Qc], [T_END, c.Qc]] },
        ];
      } else {
        const c = cur();
        ch.series = [
          { name: '向高温放热 Qh', color: '#d9534f', width: 3, points: [[0, c.Qh], [T_END, c.Qh]] },
          { name: '外界做功 W', color: '#e6a324', width: 3, points: [[0, c.W], [T_END, c.W]] },
          { name: '从低温吸热 Qc', color: '#3a96d8', width: 3, points: [[0, c.Qc], [T_END, c.Qc]] },
        ];
      }
      ch.draw();
    }

    const T_END = 10;
    function setQ(v, syncSlider = true) {
      if (mode === 0) { qc = clamp(v, 0, QH_FIXED); if (syncSlider) qSlider?.set(qc, false); }
      else { wExt = clamp(v, 0, QH_FIXED); if (syncSlider) wSlider?.set(wExt, false); }
      refreshLook(); drawChart(); refreshReadout();
    }

    function recordPoint() {
      const c = cur();
      records.set(c.label, c);
      rows.add([c.label, `${c.W.toFixed(0)} J`, `${c.eta.toFixed(2)}`, c.ok ? '可行' : '不可能', c.ok ? '符合第二定律' : c.reason]);
      ui?.status(`已记录 ${c.label}：做功 ${c.W.toFixed(0)} J，${mode === 0 ? '效率 ' + (c.eta * 100).toFixed(1) + '%（卡诺上限 ' + (c.etaC * 100).toFixed(1) + '%）' : '制冷系数 ' + c.eta.toFixed(2)}。判定：${c.reason}。`);
      refreshReadout();
      const all = [...records.values()];
      const hasOkEngine = all.some((r) => r.label.startsWith('热机') && r.ok && r.eta > 0.05 && r.eta < 0.95);
      const hasImpossible = all.some((r) => !r.ok);
      const hasFridge = all.some((r) => r.label.startsWith('冰箱') && r.ok);
      if (!done && all.length >= 3 && hasOkEngine && hasImpossible && hasFridge) {
        done = true;
        ui?.unlock();
        ui?.observePrediction(`记录了 ${all.length} 种工况：可行热机效率总低于卡诺上限，单一热库全变功与不供电冰箱都被判定“不可能”。这说明不是所有符合能量守恒的过程都能自发发生，宏观热过程有方向性；自由膨胀中 ${nMol} 个分子全回到 A 室的概率仅 1/2^${nMol} = ${returnProb(nMol).toExponential(2)}，熵增加是统计规律。`);
      }
    }

    function guideText() {
      const c = cur();
      return `当前：${c.label}，${c.reason}。拖动橙色滑钮改${mode === 0 ? '放热 Qc' : '外界做功 W'}，点绿色圆钮记录。目标：记满 3 组，包含可行热机、至少 1 个“不可能”工况（Qc=0 或冰箱 W=0）、以及可行冰箱工况。`;
    }

    function reset() {
      records.clear(); done = false; rows?.clear(); ch && drawChart();
      mode = 0; qc = 600; wExt = 300; tHot = 600; tCold = 300; nMol = 4;
      modeSeg?.set(0, false); qSlider?.set(600, false); wSlider?.set(300, false);
      thSlider?.set(600, false); tcSlider?.set(300, false); nMolSeg?.set(0, false);
      refreshLook(); drawChart(); refreshReadout();
      ui?.status(guideText()); ui?.relock();
    }

    const tip = ctx.tag('', 'pill');
    const pointer = draggable(root, [
      {
        obj: knobBody, plane: 'xy', offset: Z_HANDLE,
        hint: () => `左右拖：改${mode === 0 ? '放热 Qc' : '外界做功 W'}`,
        onDrag(p) { setQ(qForX(p.x)); },
        onEnd() { ui?.status(guideText()); },
      },
    ], {
      tip,
      taps: [
        { obj: recBtn, hint: '点一下：记录当前工况并判定是否可行', onTap: () => recordPoint() },
      ],
    });
    const canvas = document.getElementById('c');
    const hideTip = () => tip.loc(root, 0, -9, 0);
    canvas.addEventListener('pointerleave', hideTip);
    refreshLook(); drawChart();

    return {
      group, card: false, toggles: [], reset,
      size: { w: 0.66, d: 0.32, h: 0.26 },
      view: { elev: 26, azim: 4, margin: 1.08 },
      pointer: {
        items: () => pointer.items(),
        down(ray, e) { const ok = pointer.down(ray, e); if (ok && ui?.step === 0) ui.go(1); return ok; },
        move: (ray, e) => pointer.move(ray, e),
        up: (ray, e) => pointer.up(ray, e),
      },
      mount(panel) {
        ui = panel;
        modeSeg = seg('装置模式', ['热机（对外做功）', '电冰箱（外界供电）'], (v, i) => { mode = i; refreshLook(); drawChart(); refreshReadout(); panel.status(guideText()); }, { value: 0 });
        qSlider = slider('热机放热 Qc（Qh=1000 J，也可拖 3D 滑钮）', { min: 0, max: QH_FIXED, step: 10, value: qc, fmt: (v) => `${v} J`, onInput(v) { if (mode === 0) setQ(v, false); panel.status(guideText()); } });
        wSlider = slider('冰箱压缩机做功 W（也可拖 3D 滑钮）', { min: 0, max: QH_FIXED, step: 10, value: wExt, fmt: (v) => `${v} J`, onInput(v) { if (mode === 1) setQ(v, false); panel.status(guideText()); } });
        thSlider = slider('高温热库温度 Th', { min: 350, max: 900, step: 10, value: tHot, fmt: (v) => `${v} K`, onInput(v) { tHot = v; refreshLook(); refreshReadout(); } });
        tcSlider = slider('低温热库温度 Tc', { min: 150, max: 350, step: 10, value: tCold, fmt: (v) => `${v} K`, onInput(v) { tCold = Math.min(v, tHot - 10); refreshLook(); refreshReadout(); } });
        nMolSeg = seg('自由膨胀分子数 N（看回复概率与熵）', ['N=4', 'N=10', 'N=20'], (v, i) => { nMol = [4, 10, 20][i]; refreshReadout(); }, { value: 0 });
        const btnRow = buttons([
          { text: '记录当前工况', onClick: recordPoint },
          { text: '一键测三类工况', onClick() {
            modeSeg.set(0, true); qSlider.set(600, true); recordPoint();
            qSlider.set(0, true); recordPoint();
            modeSeg.set(1, true); wSlider.set(300, true); recordPoint();
          } },
          { text: '全部重做', ghost: true, onClick: reset },
        ]);
        panel.controls.append(modeSeg.el, qSlider.el, wSlider.el, thSlider.el, tcSlider.el, nMolSeg.el, btnRow.el);
        panel.controls.append(note('开尔文表述：不可能从单一热库吸热使之完全变功而不产生其他影响（故 Qc>0、W<Qh）；克劳修斯表述：热量不能自发从低温传到高温（故冰箱必须外界做功 W>0）。二者等价，都说明与热现象有关的宏观过程不可逆。理想卡诺效率上限 η_C=1−Tc/Th（K）。熵增加原理（统计规律）：N 个分子自由膨胀后全回到 A 室的概率 1/2^N，N 越大越不可能。'));
        readoutApi = readout([
          { key: 'qh', label: '高温侧热量 Qh' },
          { key: 'qc', label: '低温侧热量 Qc' },
          { key: 'w', label: '做功 W' },
          { key: 'eta', label: '效率 / 制冷系数', span: true },
          { key: 'judge', label: '第二定律判定' },
          { key: 'ret', label: '自由膨胀回复概率' },
          { key: 'n', label: '已记工况' },
        ]);
        rows = table(['工况', '做功 W', '效率/COP', '判定', '说明']);
        ch = chart({
          x: { min: 0, max: T_END, label: '能流对比', ticks: [] },
          y: { min: 0, max: QH_FIXED, label: '能量 / J', ticks: [0, 250, 500, 750, 1000] },
          series: [], height: 150,
          legend: '红：高温侧热量，橙：做功 W，蓝：低温侧热量。热机的做功（橙）永远小于吸热（红）。',
        });
        panel.data.append(readoutApi.el, rows.el, ch.el);
        const srcEl = panel.el.querySelector('.answer .src'); if (srcEl) { srcEl.style.minHeight = '64px'; srcEl.style.paddingRight = '76px'; }
        modeSeg.set(0, false); qSlider.set(600, false); wSlider.set(300, false);
        thSlider.set(600, false); tcSlider.set(300, false); nMolSeg.set(0, false);
        refreshLook(); drawChart(); refreshReadout(); panel.status(guideText());
      },
      update(dt) {
        pointer.update(dt);
        wheel.rotation.z += (window.__lbTimeScale || 1) * dt * (0.4 + clamp(cur().W / QH_FIXED, 0, 1) * 2.5);
      },
      debug: {
        get state() { return { mode, qc, wExt, tHot, tCold, nMol, ...cur(), nRec: records.size, done }; },
        qa: qaFlow(pointer, [
          { name: '真鼠标拖滑钮把热机放热 Qc 降到 0（试图单一热库全变功）', drag: knobBody, to: new THREE.Vector3(xForQ(0), 0.025, Z_HANDLE), wait: 1 },
          { name: '确认 Qc=0 被判定不可能', run() { if (cur().ok) throw Error('Qc=0 应判为不可能'); } },
          { name: '点绿色圆钮记录这个不可能工况', tap: recBtn, wait: 1 },
          { name: '恢复可行热机 Qc=600、并记录', run() { qSlider.set(600, true); recordPoint(); if (!cur().ok) throw Error('Qc=600 应可行'); } },
          { name: '切到冰箱模式、压缩机做功 W=300 并记录', run() { modeSeg.set(1, true); wSlider.set(300, true); recordPoint(); if (!done) throw Error(`未解锁，已记 ${records.size} 组`); } },
          { name: '切到 N=20 看自由膨胀回复概率骤降', run() { nMolSeg.set(2, true); if (nMol !== 20) throw Error('N 未切换'); } },
          { name: '掀开课本结论', run() { ui.go(2); ui.el.querySelector('.flap-front').click(); if (!ui.el.querySelector('.flap.open')) throw Error('结论未打开'); } },
        ]),
      },
      dispose() { canvas.removeEventListener('pointerleave', hideTip); pointer.dispose(); },
    };
  },
};
