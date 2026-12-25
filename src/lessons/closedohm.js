// 必修第三册第 83–86 页，图 12.2-1「闭合电路」。
// 左侧：电源（电动势 E、内阻 r）经导线接外电阻 R，拖滑钮改 R，切换 E 与 r；
// 右侧：大屏画 U-I 图线（U=E−Ir），记录多组 I、U 验证闭合电路欧姆定律。
import * as THREE from 'three';
import { paint, inked } from '../live/ink.js';
import { closedCircuit } from './kit/circuits.js';
import { clamp, draggable } from './kit/interact.js';
import { buttons, seg, slider, readout, table, note } from './kit/ui.js';
import { qaFlow } from './kit/chemlesson.js';
import { createLabShell, screenBg, Z_HANDLE } from './kit/labShell.js';

const RMIN = 1, RMAX = 20, ES = [6, 9, 12], RS = [0.5, 1, 2];
const X0 = -0.15, Z0 = -0.02;

export default {
  id: 'closedohm',
  fig: '图12.2-1',
  title: '闭合电路',
  stampText: '模拟',
  predict: {
    q: '外电阻 R 减小时，路端电压 U 怎样变化？',
    options: ['增大', '减小', '不变'],
    answer: 1,
  },
  conclusion: {
    page: 90,
    rect: [216, 110, 534, 154],
    quote: '闭合电路的电流跟电源的电动势成正比，跟内、外电路的电阻之和成反比。',
    why: '闭合电路欧姆定律 I=E/(R+r)；路端电压 U=IR=E−Ir。外电阻 R 减小时电流 I 增大，内电压 Ir 增大，路端电压 U 减小；R→∞ 时 U→E，R→0 时 I→E/r（短路电流，受内阻限制而非无穷大）。U-I 图线是斜率为 −r、纵截距为 E 的直线。',
    src: '课本第 86 页 · 第十二章 第2节 闭合电路的欧姆定律',
  },

  create(ctx) {
    const sh = createLabShell(ctx, { vMin: RMIN, vMax: RMAX, vInit: 5 });
    const { root, knobBody, recBtn, sg, tagV } = sh;
    const base = inked(new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.006, 0.12), paint(0xd9e1e8)), { width: 0.45 });
    base.position.set(X0, 0.009, Z0); root.add(base);
    // 电源（含内阻 r）
    const batt = inked(new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.056, 0.05), paint(0x3b4a5c)), { width: 0.45 });
    batt.position.set(-0.225, 0.040, Z0); root.add(batt);
    const postP = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.012, 14), paint(0xc0392b)), { width: 0.4 });
    const postN = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.012, 14), paint(0x3b82c4)), { width: 0.4 });
    postP.position.set(-0.255, 0.074, Z0); postN.position.set(-0.195, 0.074, Z0); root.add(postP, postN);
    // 外电阻 R（长度随阻值变化）
    const res = inked(new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.026, 0.03), new THREE.MeshStandardMaterial({ color: 0xe0912b, roughness: 0.5 })), { width: 0.45 });
    res.position.set(-0.06, 0.032, Z0); root.add(res);
    // 导线回路
    const wireMat = paint(0x8a94a3);
    const wires = [
      [0.004, 0.006, 0.004, -0.255, 0.083, Z0],
      [0.16, 0.004, 0.004, -0.175, 0.087, Z0],
      [0.004, 0.040, 0.004, -0.095, 0.067, Z0],
      [0.004, 0.058, 0.004, -0.195, 0.043, Z0],
      [0.10, 0.004, 0.004, -0.145, 0.014, Z0],
      [0.004, 0.018, 0.004, -0.095, 0.023, Z0],
    ];
    for (const [w, h, d, x, y, z] of wires) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wireMat); m.position.set(x, y, z); root.add(m);
    }
    const tagBat = ctx.tag('E=9 V, r=1 Ω', 'pill').loc(root, -0.225, 0.108, Z0);
    const tagR = ctx.tag('R = 5 Ω', 'pill').loc(root, -0.06, 0.072, Z0);

    let ui = null, eIdx = 1, rIdx = 1, R = 5, done = false;
    let eSeg, rSeg, rSlider, readoutApi, rows;
    const records = new Map();
    const E = () => ES[eIdx], r = () => RS[rIdx];
    const st = () => closedCircuit(E(), R, r());

    function drawScreen() {
      screenBg(sg, 'U = E − Ir（U-I 图线）');
      const s = st();
      sg.font = 'bold 19px sans-serif';
      sg.fillText(`E=${E()} V，r=${r()} Ω，R=${R.toFixed(1)} Ω`, 24, 78);
      sg.fillText(`I=${s.I.toFixed(3)} A，U=${s.U.toFixed(2)} V，U+Ir=${(s.U + s.I * r()).toFixed(2)} V`, 24, 110);
      const L = 90, T = 190, W = 620, H = 240;
      const Imax = E() / (RMIN + r()) * 1.05;
      const X = (i) => L + (i / Imax) * W;
      const Y = (u) => T + H - (u / E()) * H;
      sg.strokeStyle = '#2b3a4a'; sg.lineWidth = 2.5;
      sg.beginPath(); sg.moveTo(L, T - 6); sg.lineTo(L, T + H); sg.lineTo(L + W + 8, T + H); sg.stroke();
      sg.fillStyle = '#1e2c3c'; sg.font = '16px sans-serif';
      sg.fillText('U / V', L - 8, T - 14); sg.fillText('I / A', L + W - 10, T + H + 24);
      sg.fillText(`${E()}`, L - 30, Y(E()) + 5); sg.fillText('0', L - 16, T + H + 20);
      sg.fillText(`${Imax.toFixed(1)}`, L + W - 8, T + H + 20);
      // U=E−Ir 直线
      sg.strokeStyle = '#3b82c4'; sg.lineWidth = 4;
      sg.beginPath(); sg.moveTo(X(0), Y(E())); sg.lineTo(X(E() / r()), Y(0)); sg.stroke();
      // 记录点
      sg.fillStyle = '#e0912b';
      for (const rec of records.values()) {
        if (rec.E !== E() || rec.r !== r()) continue;
        sg.beginPath(); sg.arc(X(rec.I), Y(rec.U), 7, 0, Math.PI * 2); sg.fill();
      }
      // 当前工作点
      sg.fillStyle = '#d9534f';
      sg.beginPath(); sg.arc(X(s.I), Y(s.U), 9, 0, Math.PI * 2); sg.fill();
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 20px sans-serif'; sg.fillText('我的记录', 24, 480);
      [...records.values()].slice(-6).forEach((rec, i) => {
        sg.font = '17px sans-serif';
        sg.fillText(`E=${rec.E} V r=${rec.r} Ω R=${rec.R.toFixed(1)} Ω → I=${rec.I.toFixed(3)} A，U=${rec.U.toFixed(2)} V`, 24, 510 + i * 30);
      });
      sg.fillStyle = '#1e2c3c'; sg.font = '17px sans-serif'; sg.fillText(`已记录 ${records.size} 组`, 24, 706);
      sh.flush();
    }

    function refreshLook() {
      const s = st();
      res.scale.x = 0.7 + 0.9 * ((R - RMIN) / (RMAX - RMIN));
      res.position.x = -0.06 + (res.scale.x - 1) * 0.03;
      knobBody.position.x = sh.xOfVal(R);
      tagBat.text(`E=${E()} V, r=${r()} Ω`); tagR.text(`R = ${R.toFixed(1)} Ω`);
      tagV.text(`I=${s.I.toFixed(3)} A · U=${s.U.toFixed(2)} V · η=${(s.eta * 100).toFixed(0)}%`);
    }

    function refreshReadout() {
      if (!readoutApi) return;
      const s = st();
      readoutApi.set('I', `${s.I.toFixed(3)} A`);
      readoutApi.set('U', `${s.U.toFixed(2)} V`);
      readoutApi.set('P', `${s.Pout.toFixed(2)} W`);
      readoutApi.set('eta', `${(s.eta * 100).toFixed(1)}%`);
      readoutApi.set('n', `${records.size} 组`);
    }

    function guideText() {
      return `当前 E=${E()} V、r=${r()} Ω、R=${R.toFixed(1)} Ω：I=${st().I.toFixed(3)} A、U=${st().U.toFixed(2)} V。拖滑钮改外电阻、切 E/r 并记录，验证 I=E/(R+r) 与 U=E−Ir。`;
    }

    function setR(val, sync = true) {
      R = clamp(val, RMIN, RMAX);
      if (sync) rSlider?.set(R, false);
      refreshLook(); drawScreen(); refreshReadout();
    }

    function setE(i, sync = true) {
      eIdx = i; if (sync) eSeg?.set(i, false);
      refreshLook(); drawScreen(); refreshReadout();
    }

    function setRint(i, sync = true) {
      rIdx = i; if (sync) rSeg?.set(i, false);
      refreshLook(); drawScreen(); refreshReadout();
    }

    function record() {
      const s = st();
      records.set(`${eIdx}:${rIdx}:${R.toFixed(1)}`, { E: E(), r: r(), R, I: s.I, U: s.U });
      rows.add([`${E()} V`, `${r()} Ω`, `${R.toFixed(1)} Ω`, `${s.I.toFixed(3)} A`, `${s.U.toFixed(2)} V`]);
      ui?.status(`已记录：I=${s.I.toFixed(3)} A，U=${s.U.toFixed(2)} V，U+Ir=${(s.U + s.I * r()).toFixed(2)} V=E。`);
      drawScreen(); refreshReadout();
      const is = new Set([...records.values()].map((x) => x.I.toFixed(2)));
      if (!done && records.size >= 4 && is.size >= 3) {
        done = true; ui?.unlock();
        ui?.observePrediction('闭合电路欧姆定律 I=E/(R+r)，路端电压 U=E−Ir；R 减小→I 增大→U 减小，U-I 图线纵截距 E、斜率 −r。');
      }
    }

    function reset() {
      records.clear(); done = false; rows?.clear(); eIdx = 1; rIdx = 1; R = 5;
      eSeg?.set(1, false); rSeg?.set(1, false); rSlider?.set(5, false);
      refreshLook(); drawScreen(); refreshReadout(); ui?.status(guideText()); ui?.relock();
    }

    const pointer = draggable(root, [
      {
        obj: knobBody, plane: 'xy', offset: Z_HANDLE,
        hint: () => `左右拖：改外电阻 R（当前 ${R.toFixed(1)} Ω）`,
        onDrag(p) { setR(sh.valOfX(p.x)); },
        onEnd() { ui?.status(guideText()); },
      },
    ], {
      tip: ctx.tag('', 'pill'),
      taps: [{ obj: recBtn, hint: '点一下：记录 I 与 U', onTap: () => record() }],
    });

    refreshLook(); drawScreen();

    return {
      group: sh.group, card: false, toggles: [], reset,
      size: { w: 0.68, d: 0.32, h: 0.26 },
      view: { elev: 24, azim: 4, margin: 1.05 },
      pointer: {
        items: () => pointer.items(),
        down(ray, e) { const ok = pointer.down(ray, e); if (ok && ui?.step === 0) ui.go(1); return ok; },
        move: (ray, e) => pointer.move(ray, e),
        up: (ray, e) => pointer.up(ray, e),
      },
      mount(panel) {
        ui = panel;
        eSeg = seg('电动势 E', ES.map((x) => `${x} V`), (val, i) => { setE(i); panel.status(guideText()); }, { value: 1 });
        rSeg = seg('内阻 r', RS.map((x) => `${x} Ω`), (val, i) => { setRint(i); panel.status(guideText()); }, { value: 1 });
        rSlider = slider('外电阻 R（也可拖 3D 滑钮）', { min: RMIN, max: RMAX, step: 0.5, value: R, fmt: (x) => `${x.toFixed(1)} Ω`, onInput(val) { setR(val, false); panel.status(guideText()); } });
        panel.controls.append(eSeg.el, rSeg.el, rSlider.el);
        panel.controls.append(buttons([
          { text: '记录当前 I 与 U', onClick: record },
          { text: '一键测四组 U-I', onClick() {
            setE(1); setRint(1); setR(1); record(); setR(3); record(); setR(6); record(); setR(12); record();
          } },
          { text: '全部重做', ghost: true, onClick: reset },
        ]).el);
        panel.controls.append(note('电源内部也有电阻 r，电流通过内阻时电势降落 Ir。闭合电路欧姆定律 I=E/(R+r)，路端电压 U=IR=E−Ir。外电阻越小，电流越大、内电压越大、路端电压越低。'));
        readoutApi = readout([
          { key: 'I', label: '干路电流 I' },
          { key: 'U', label: '路端电压 U' },
          { key: 'P', label: '输出功率 P出' },
          { key: 'eta', label: '效率 η' },
          { key: 'n', label: '记录组数' },
        ]);
        rows = table(['E', 'r', 'R', 'I', 'U']);
        panel.data.append(readoutApi.el, rows.el);
        const srcEl = panel.el.querySelector('.answer .src'); if (srcEl) { srcEl.style.minHeight = '64px'; srcEl.style.paddingRight = '76px'; }
        eSeg.set(1, false); rSeg.set(1, false); rSlider.set(5, false);
        refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText());
      },
      update(dt) { pointer.update(dt); },
      debug: {
        get state() { return { eIdx, rIdx, R, nRec: records.size, done }; },
        qa: qaFlow(pointer, [
          { name: '真鼠标拖滑钮到 R=12 Ω', drag: knobBody, to: new THREE.Vector3(sh.xOfVal(12), 0.025, Z_HANDLE), wait: 0.8 },
          { name: '点绿钮记录', tap: recBtn, wait: 0.8 },
          { name: '补测四组 U-I', run() {
            setR(1, true); record(); setR(3, true); record(); setR(6, true); record();
            if (!done) throw Error(`未解锁，记录 ${records.size}`);
          } },
          { name: '掀开课本结论', run() { ui.go(2); ui.el.querySelector('.flap-front').click(); if (!ui.el.querySelector('.flap.open')) throw Error('结论未打开'); } },
        ]),
      },
      dispose() { pointer.dispose(); sh.dispose(); },
    };
  },
};
