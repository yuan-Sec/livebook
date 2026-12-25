// 必修第一册第 99–102 页，表「国际单位制的基本单位」。
// 左侧：m / kg / s 三个基本单位基座与导出单位量纲积木（指数可视化）；
// 右侧：立式大屏展示 7 个力学导出单位的量纲分解与 5 个公式的量纲一致性检验。
// 学生记录多个导出单位并判定正误公式，理解基本单位→导出单位→单位制。

import * as THREE from 'three';
import { paint, inked } from '../live/ink.js';
import { DERIVED_UNITS, FORMULA_CHECKS, dimStr } from './kit/mechanics1.js';
import { draggable } from './kit/interact.js';
import { buttons, seg, readout, table, note } from './kit/ui.js';
import { qaFlow } from './kit/chemlesson.js';

const SCR_X = 0.145, SCR_Y = 0.122, SCR_Z = -0.04;
const BASE_X = [-0.245, -0.175, -0.105], BASE_Z = -0.02;

export default {
  id: 'units',
  fig: '表 国际单位制的基本单位',
  title: '国际单位制的基本单位',
  stampText: '模拟',
  predict: {
    q: '力的单位 1 N 用国际单位制基本单位怎样表示？',
    options: [
      '1 kg·m/s²',
      '1 kg·m/s',
      '1 kg·m²/s²',
    ],
    answer: 0,
  },
  conclusion: {
    page: 104,
    rect: [220, 60, 532, 140],
    quote: '由基本量根据物理关系推导出来的其他物理量叫作导出量，推导出来的相应单位叫作导出单位……基本单位和导出单位一起就组成了一个单位制',
    why: '力学中选定长度、质量、时间三个基本量，国际单位制中基本单位分别是米(m)、千克(kg)、秒(s)。由 F=ma 得力的导出单位 1 N=1 kg·m·s⁻²；由 W=Fs 得 1 J=1 N·m=1 kg·m²·s⁻²；由 P=W/t 得 1 W=1 J·s⁻¹。量纲一致的等式才可能正确：把基本单位代入表达式，两边量纲必须相同；但量纲一致只是必要条件，不是充分条件（还要看系数）。',
    src: '课本第 100 页 · 第四章 第4节 力学单位制',
  },

  create(ctx) {
    const group = new THREE.Group();
    const root = new THREE.Group();
    group.add(root);
    const plate = inked(new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.006, 0.31), paint(0x2f3e4f)), { width: 0.6 });
    plate.position.set(0, 0.003, 0); root.add(plate);

    // 三个基本单位基座
    const colors = [0xe0912b, 0x3b82c4, 0x2f9e6e];
    const baseBlocks = [];
    BASE_X.forEach((x, i) => {
      const ped = inked(new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.020, 0.056), paint(0xd9e1e8)), { width: 0.4 });
      ped.position.set(x, 0.016, BASE_Z); root.add(ped);
      const cube = inked(new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.038, 0.038), paint(colors[i])), { width: 0.4 });
      cube.position.set(x, 0.045, BASE_Z); root.add(cube);
      baseBlocks.push(cube);
    });
    // 量纲积木柱：三列分别代表 L / M / T 的指数高度（向上为正、向下为负用不同色）
    const expColumns = [];
    for (let i = 0; i < 3; i++) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.036, 0.016), paint(colors[i]));
      col.position.set(-0.23 + i * 0.032, 0.014, 0.070);
      root.add(col); expColumns.push(col);
    }
    // 记录圆钮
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
    const tagV = ctx.tag('', 'pill').loc(root, -0.175, 0.19, BASE_Z);

    let ui = null, unitIdx = 3, formIdx = 0, done = false;
    let unitSeg, formSeg, readoutApi, rows;
    const recUnits = new Set(), recForms = new Set();
    const unit = () => DERIVED_UNITS[unitIdx], form = () => FORMULA_CHECKS[formIdx];

    function drawScreen() {
      const u = unit(), f = form();
      sg.clearRect(0, 0, 800, 720);
      sg.fillStyle = '#fcfaf3'; sg.fillRect(0, 0, 800, 720);
      sg.strokeStyle = '#243447'; sg.lineWidth = 4; sg.strokeRect(6, 6, 788, 708);
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 25px sans-serif'; sg.textAlign = 'left';
      sg.fillText('力学单位制：基本单位 → 导出单位', 22, 40);

      sg.font = 'bold 20px sans-serif'; sg.fillText('基本单位（SI）', 24, 84);
      sg.font = '19px sans-serif';
      sg.fillStyle = '#e0912b'; sg.fillText('长度 L → 米 m', 24, 118);
      sg.fillStyle = '#3b82c4'; sg.fillText('质量 M → 千克 kg', 24, 150);
      sg.fillStyle = '#0f8a6a'; sg.fillText('时间 T → 秒 s', 24, 182);

      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 21px sans-serif';
      sg.fillText(`当前导出单位：${u.name} = ${u.expr}`, 24, 236);
      sg.font = 'bold 26px sans-serif'; sg.fillStyle = '#d9534f';
      sg.fillText(`量纲 [${u.unit}] = ${dimStr(u.d)}`, 24, 278);
      sg.font = '18px sans-serif'; sg.fillStyle = '#1e2c3c';
      sg.fillText(`指数：L=${u.d.L}  M=${u.d.M}  T=${u.d.T}`, 24, 310);

      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 21px sans-serif'; sg.fillText('公式量纲一致性检验', 24, 366);
      sg.font = 'bold 22px sans-serif'; sg.fillText(f.text, 24, 408);
      sg.fillStyle = f.ok ? '#0f8a6a' : '#c0392b'; sg.font = 'bold 21px sans-serif';
      sg.fillText(f.ok ? '✔ 两边量纲一致（可能正确）' : '✘ 两边量纲不一致（一定错误）', 24, 446);

      sg.fillStyle = '#1e2c3c'; sg.font = '19px sans-serif';
      sg.fillText(`已记录导出单位 ${recUnits.size} 个 · 已检验公式 ${recForms.size} 个`, 24, 500);
      sg.font = 'bold 20px sans-serif'; sg.fillText('七个力学导出单位', 24, 542);
      DERIVED_UNITS.forEach((d, i) => {
        sg.font = recUnits.has(i) ? 'bold 18px sans-serif' : '18px sans-serif';
        sg.fillStyle = recUnits.has(i) ? '#0f8a6a' : '#475569';
        sg.fillText(`${d.name}: ${d.unit} = ${dimStr(d.d)}`, 24, 574 + i * 20);
      });
      scTex.needsUpdate = true;
    }

    function refreshLook() {
      const d = unit().d;
      const vals = [d.L, d.M, d.T];
      expColumns.forEach((col, i) => {
        const h = Math.max(0.006, Math.abs(vals[i]) * 0.036);
        col.scale.y = h / 0.036;
        col.position.y = 0.014 + h / 2;
        col.material.color.setHex(vals[i] < 0 ? 0xc0392b : colors[i]);
      });
      baseBlocks.forEach((b, i) => { b.scale.y = 1 + Math.abs(vals[i]) * 0.12; b.position.y = 0.026 + 0.019 * b.scale.y; });
      tagV.text(`${unit().name} ${unit().unit} = ${dimStr(d)} · ${form().ok ? '量纲一致' : '量纲错误'}`);
    }

    function refreshReadout() {
      if (!readoutApi) return;
      const u = unit(), f = form();
      readoutApi.set('unit', `${u.name} (${u.unit})`);
      readoutApi.set('dim', dimStr(u.d));
      readoutApi.set('exps', `L${u.d.L} · M${u.d.M} · T${u.d.T}`);
      readoutApi.set('formula', f.text);
      readoutApi.set('ok', f.ok ? '一致' : '不一致');
      readoutApi.set('n', `${recUnits.size} 单位 / ${recForms.size} 公式`);
    }

    function record() {
      recUnits.add(unitIdx); recForms.add(formIdx);
      rows.add([unit().name, unit().unit, dimStr(unit().d), form().text, form().ok ? '一致' : '不一致']);
      ui?.status(`已记录导出单位 ${unit().name} = ${dimStr(unit().d)}；检验公式「${form().text}」：${form().ok ? '量纲一致' : '量纲不一致，一定错误'}。`);
      drawScreen(); refreshReadout();
      const hasBad = [...recForms].some((i) => !FORMULA_CHECKS[i].ok);
      const hasGood = [...recForms].some((i) => FORMULA_CHECKS[i].ok);
      if (!done && recUnits.size >= 3 && recForms.size >= 2 && hasBad && hasGood) {
        done = true; ui?.unlock();
        ui?.observePrediction(`力学选定 m、kg、s 三个基本单位，其余单位都由物理关系导出（如 1 N = 1 kg·m·s⁻²）。等式两边量纲必须一致，量纲不一致的公式一定错误。`);
      }
    }

    function guideText() {
      return `当前导出单位【${unit().name}】、检验公式「${form().text}」。切换单位与公式并点绿钮记录。目标：≥3 个单位、≥2 个公式，且包含至少 1 个量纲一致与 1 个量纲错误的公式。`;
    }

    function reset() {
      recUnits.clear(); recForms.clear(); done = false; rows?.clear();
      unitIdx = 3; formIdx = 0;
      unitSeg?.set(3, false); formSeg?.set(0, false);
      refreshLook(); drawScreen(); refreshReadout(); ui?.status(guideText()); ui?.relock();
    }

    const pointer = draggable(root, [], {
      tip: ctx.tag('', 'pill'),
      taps: [{ obj: recBtn, hint: '点一下：记录单位与公式检验', onTap: () => record() }],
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
        unitSeg = seg('导出单位', DERIVED_UNITS.map((u) => `${u.name} (${u.unit})`), (v, i) => { unitIdx = i; refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText()); }, { value: 3 });
        formSeg = seg('量纲检验公式', FORMULA_CHECKS.map((f) => f.text), (v, i) => { formIdx = i; refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText()); }, { value: 0 });
        panel.controls.append(unitSeg.el, formSeg.el);
        panel.controls.append(buttons([
          { text: '记录单位与公式检验', onClick: record },
          { text: '一键记录三个单位并检验正误', onClick() {
            for (const ui2 of [2, 3, 4]) { unitIdx = ui2; unitSeg.set(ui2, false); record(); }
            formIdx = 3; formSeg.set(3, false); record();
          } },
          { text: '全部重做', ghost: true, onClick: reset },
        ]).el);
        panel.controls.append(note('在力学中选定长度、质量、时间三个基本量，其国际单位制基本单位为 m、kg、s。由物理公式推导出的单位叫导出单位：1 N=1 kg·m·s⁻²，1 J=1 N·m=1 kg·m²·s⁻²，1 W=1 J·s⁻¹。基本单位与导出单位共同组成单位制；检验公式时先看量纲（基本单位指数）是否一致，量纲不一致的公式必然错误。'));
        readoutApi = readout([
          { key: 'unit', label: '所选导出单位', span: true },
          { key: 'dim', label: '基本单位表达' },
          { key: 'exps', label: '量纲指数' },
          { key: 'formula', label: '检验公式', span: true },
          { key: 'ok', label: '量纲是否一致' },
          { key: 'n', label: '记录进度' },
        ]);
        rows = table(['导出单位', '符号', '基本单位表达', '检验公式', '结论']);
        panel.data.append(readoutApi.el, rows.el);
        const srcEl = panel.el.querySelector('.answer .src'); if (srcEl) { srcEl.style.minHeight = '64px'; srcEl.style.paddingRight = '76px'; }
        unitSeg.set(3, false); formSeg.set(0, false);
        refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText());
      },
      update(dt) { pointer.update(dt); },
      debug: {
        get state() { return { unitIdx, formIdx, nU: recUnits.size, nF: recForms.size, done }; },
        qa: qaFlow(pointer, [
          { name: '点绿钮记录力 N 与正确公式', tap: recBtn, wait: 1 },
          { name: '切到 J、W 与错误公式并记录', run() {
            unitSeg.set(4, true); record(); unitSeg.set(5, true); record();
            formSeg.set(3, true); record();
            if (!done) throw Error(`未解锁：单位 ${recUnits.size}，公式 ${recForms.size}`);
          } },
          { name: '掀开课本结论', run() { ui.go(2); ui.el.querySelector('.flap-front').click(); if (!ui.el.querySelector('.flap.open')) throw Error('结论未打开'); } },
        ]),
      },
      dispose() { pointer.dispose(); scTex.dispose(); },
    };
  },
};
