// 选择性必修第二册第 63–64 页，图 3.4-2「输电电路图」。
// 左侧：发电厂经两根输电线和用户相连，导线上的损耗发热随电流增大而变红；
// 右侧：大屏画线损率随输电电压的变化曲线，核算 I=P/U、P损=I²r、η=1−P损/P。
import * as THREE from 'three';
import { paint, inked } from '../live/ink.js';
import { lineCurrent, lineLoss, lineEfficiency } from './kit/em2.js';
import { clamp, draggable } from './kit/interact.js';
import { buttons, slider, readout, table, note } from './kit/ui.js';
import { qaFlow } from './kit/chemlesson.js';
import { createLabShell, screenBg, Z_HANDLE } from './kit/labShell.js';

const P_OUT = 100e6, R_LINE = 10;
const UMIN = 50, UMAX = 500, USTEP = 50;   // kV
const YW = 0.105, Z0 = -0.02;

export default {
  id: 'powertrans',
  fig: '图3.4-2',
  title: '输电电路图',
  stampText: '模拟',
  predict: {
    q: '输送功率一定时，把输电电压提高一倍，输电线上损失的功率变为原来的？',
    options: ['1/2', '1/4', '2 倍'],
    answer: 1,
  },
  conclusion: {
    page: 68,
    rect: [220, 414, 530, 474],
    quote: '远距离输电时，为了降低输电线路中的损耗，就要减小输电电流；为了减小输电电流，同时又要保证向用户提供一定的电功率，就要提高输电电压。',
    why: '输电线损耗 P损=I²r，输送功率 P=UI，所以 I=P/U，P损=(P/U)²r。输送功率一定时，提高输电电压 U 可使电流 I 成反比减小，线损按 U² 反比减小；减小导线电阻 r（选铜铝、加粗导线）也能减小损耗，但效果不如提高电压。实际输电要综合绝缘、修建费用等因素选择合适电压。',
    src: '课本第 64 页 · 第三章 第4节 电能的输送',
  },

  create(ctx) {
    const sh = createLabShell(ctx, { vMin: UMIN, vMax: UMAX, vInit: 200, tagX: -0.15, tagY: 0.20, tagZ: -0.02 });
    const { root, knobBody, recBtn, sg, tagV } = sh;

    // 发电厂
    const plant = inked(new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.055, 0.08), paint(0x94a3b8)), { width: 0.45 });
    plant.position.set(-0.265, 0.0335, Z0); root.add(plant);
    const stack = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.010, 0.05, 14), paint(0xb0bcc9)), { width: 0.35 });
    stack.position.set(-0.282, 0.086, Z0); root.add(stack);
    // 用户楼
    const user = inked(new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.045, 0.07), paint(0xcbd5e1)), { width: 0.45 });
    user.position.set(-0.005, 0.0285, Z0); root.add(user);

    // 两根电线杆
    for (const x of [-0.165, -0.045]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.0035, 0.0045, 0.115, 10), paint(0x64748b));
      pole.position.set(x, 0.0635, Z0); root.add(pole);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.004, 0.004), paint(0x64748b));
      arm.position.set(x, YW + 0.004, Z0); root.add(arm);
    }
    // 输电线（分段，便于表现发热）
    const wireMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.5, emissive: 0xff3b1f, emissiveIntensity: 0 });
    const segs = [[-0.23, -0.165], [-0.165, -0.045], [-0.045, -0.023]];
    for (const [a, b] of segs) {
      const w = new THREE.Mesh(new THREE.BoxGeometry(b - a, 0.003, 0.003), wireMat);
      w.position.set((a + b) / 2, YW, Z0); root.add(w);
    }
    // 线路等效电阻
    const res = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.012, 0.012), wireMat);
    res.position.set(-0.105, YW, Z0); root.add(res);
    const tagP = ctx.tag('发电厂', 'pill').loc(root, -0.265, 0.14, Z0);
    const tagU = ctx.tag('用户', 'pill').loc(root, -0.005, 0.085, Z0);

    let ui = null, Ukv = 200, done = false, tt = 0, lastDraw = -1;
    let uSlider, readoutApi, rows;
    const records = new Map();
    const U = () => Ukv * 1e3;
    const I = () => lineCurrent(P_OUT, U());
    const loss = () => lineLoss(P_OUT, U(), R_LINE);
    const eta = () => lineEfficiency(P_OUT, U(), R_LINE);
    const lossRate = () => loss() / P_OUT;

    function refreshLook() {
      knobBody.position.x = sh.xOfVal(Ukv);
      const lr = clamp(lossRate(), 0, 1);
      wireMat.emissiveIntensity = 2.2 * lr;
      wireMat.color.setHex(lr > 0.02 ? 0xc2410c : 0x64748b);
      tagV.text(`U=${Ukv.toFixed(0)} kV · I=${I().toFixed(0)} A · P损=${(loss() / 1e6).toFixed(1)} MW · η=${(eta() * 100).toFixed(1)}%`);
    }

    function drawScreen() {
      screenBg(sg, '远距离输电：P损 = (P/U)² r');
      sg.textAlign = 'left';
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 19px sans-serif';
      sg.fillText(`输送功率 P = 100 MW，线路总电阻 r = 10 Ω，输电电压 U = ${Ukv.toFixed(0)} kV`, 24, 82);
      sg.fillStyle = '#1d4ed8';
      sg.fillText(`电流 I = P/U = ${I().toFixed(0)} A`, 24, 114);
      sg.fillStyle = '#b91c1c';
      sg.fillText(`线损 P损 = I²r = ${(loss() / 1e6).toFixed(2)} MW（占 ${(lossRate() * 100).toFixed(1)}%）`, 24, 146);
      sg.fillStyle = '#15803d';
      sg.fillText(`输电效率 η = 1 − P损/P = ${(eta() * 100).toFixed(2)}%`, 24, 178);

      // 线损率-电压 曲线
      const L = 92, R = 752, BASE = 470, TOP = 230;
      const X = (u) => L + ((u - UMIN) / (UMAX - UMIN)) * (R - L);
      const Y = (p) => BASE - (p / 0.4) * (BASE - TOP);
      sg.strokeStyle = '#cbd5e1'; sg.lineWidth = 1.5;
      for (let k = 0; k <= 4; k++) {
        const p = (0.4 * k) / 4, yy = Y(p);
        sg.beginPath(); sg.moveTo(L, yy); sg.lineTo(R, yy); sg.stroke();
        sg.fillStyle = '#64748b'; sg.font = '13px sans-serif'; sg.textAlign = 'right';
        sg.fillText(`${Math.round(p * 100)}%`, L - 8, yy + 5);
      }
      sg.textAlign = 'left';
      sg.strokeStyle = '#2b3a4a'; sg.lineWidth = 2.5;
      sg.beginPath(); sg.moveTo(L, TOP - 14); sg.lineTo(L, BASE); sg.lineTo(R, BASE); sg.stroke();
      sg.fillStyle = '#1e2c3c'; sg.font = '15px sans-serif';
      sg.fillText('线损率', L - 8, TOP - 22); sg.fillText('U / kV', R - 40, BASE + 26);
      // 曲线
      sg.strokeStyle = '#dc2626'; sg.lineWidth = 3.5; sg.beginPath();
      for (let k = 0; k <= 90; k++) {
        const uu = UMIN + ((UMAX - UMIN) * k) / 90;
        const p = clamp(lineLoss(P_OUT, uu * 1e3, R_LINE) / P_OUT, 0, 0.4);
        if (k === 0) sg.moveTo(X(uu), Y(p)); else sg.lineTo(X(uu), Y(p));
      }
      sg.stroke();
      // 当前点
      const px = X(Ukv), py = Y(clamp(lossRate(), 0, 0.4));
      sg.fillStyle = '#b91c1c'; sg.beginPath(); sg.arc(px, py, 7, 0, Math.PI * 2); sg.fill();
      sg.font = 'bold 15px sans-serif';
      sg.fillText(`${(lossRate() * 100).toFixed(1)}%`, px + 10, py - 8);
      // 参考电压刻度
      for (const uu of [50, 110, 220, 330, 500]) {
        sg.strokeStyle = '#94a3b8'; sg.lineWidth = 1.5;
        sg.beginPath(); sg.moveTo(X(uu), BASE); sg.lineTo(X(uu), BASE + 6); sg.stroke();
        sg.fillStyle = '#64748b'; sg.font = '13px sans-serif'; sg.textAlign = 'center';
        sg.fillText(String(uu), X(uu), BASE + 22); sg.textAlign = 'left';
      }
      sg.fillStyle = '#475569'; sg.font = '16px sans-serif';
      sg.fillText('P 一定时，U 提高为 2 倍，I 减半，P损=I²r 变为原来的 1/4。', 24, 540);

      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 20px sans-serif'; sg.fillText('我的记录', 24, 586);
      sg.font = '16px sans-serif';
      [...records.values()].slice(-4).forEach((rec, i) => {
        sg.fillStyle = '#243447';
        sg.fillText(`U=${rec.Ukv} kV：I=${rec.I.toFixed(0)} A，P损=${(rec.loss / 1e6).toFixed(2)} MW，η=${(rec.eta * 100).toFixed(2)}%`, 24, 618 + i * 26);
      });
      sg.fillStyle = '#1e2c3c'; sg.fillText(`已记录 ${records.size} 组`, 24, 712);
      sh.flush();
    }

    function refreshReadout() {
      if (!readoutApi) return;
      readoutApi.set('u', `${Ukv.toFixed(0)} kV`);
      readoutApi.set('i', `${I().toFixed(0)} A`);
      readoutApi.set('loss', `${(loss() / 1e6).toFixed(2)} MW`);
      readoutApi.set('eta', `${(eta() * 100).toFixed(2)}%`);
      readoutApi.set('n', `${records.size} 组`);
    }

    function guideText() {
      return `P=100 MW、r=10 Ω，U=${Ukv.toFixed(0)} kV：I=${I().toFixed(0)} A，线损 ${(loss() / 1e6).toFixed(2)} MW，效率 ${(eta() * 100).toFixed(2)}%。拖滑钮提高输电电压并记录。`;
    }

    function setU(val, sync = true) {
      Ukv = clamp(Math.round(val / USTEP) * USTEP, UMIN, UMAX);
      if (sync) uSlider?.set(Ukv, false);
      refreshLook(); drawScreen(); refreshReadout();
    }

    function record() {
      records.set(Ukv, { Ukv, I: I(), loss: loss(), eta: eta() });
      rows.add([`${Ukv} kV`, `${I().toFixed(0)} A`, `${(loss() / 1e6).toFixed(2)} MW`, `${(eta() * 100).toFixed(2)}%`]);
      ui?.status(`已记录 U=${Ukv} kV：I=${I().toFixed(0)} A，线损 ${(loss() / 1e6).toFixed(2)} MW，效率 ${(eta() * 100).toFixed(2)}%。`);
      drawScreen(); refreshReadout();
      const us = [...records.keys()];
      if (!done && records.size >= 3 && Math.max(...us) >= 440 && Math.min(...us) <= 100) {
        done = true; ui?.unlock();
        ui?.observePrediction('P=UI，输送功率一定时提高输电电压 U，输电电流 I=P/U 成反比减小，线损 P损=I²r=(P/U)²r 按 U² 反比减小。');
      }
    }

    function reset() {
      records.clear(); done = false; rows?.clear(); Ukv = 200;
      uSlider?.set(200, false);
      refreshLook(); drawScreen(); refreshReadout(); ui?.status(guideText()); ui?.relock();
    }

    const pointer = draggable(root, [
      {
        obj: knobBody, plane: 'xy', offset: Z_HANDLE,
        hint: () => `左右拖：改输电电压 U（当前 ${Ukv.toFixed(0)} kV）`,
        onDrag(p) { setU(sh.valOfX(p.x)); },
        onEnd() { ui?.status(guideText()); },
      },
    ], {
      tip: ctx.tag('', 'pill'),
      taps: [{ obj: recBtn, hint: '点一下：记录电流与线损', onTap: () => record() }],
    });

    refreshLook(); drawScreen();

    return {
      group: sh.group, card: false, toggles: [], reset,
      size: { w: 0.68, d: 0.32, h: 0.28 },
      view: { elev: 24, azim: 3, margin: 1.05 },
      pointer: {
        items: () => pointer.items(),
        down(ray, e) { const ok = pointer.down(ray, e); if (ok && ui?.step === 0) ui.go(1); return ok; },
        move: (ray, e) => pointer.move(ray, e),
        up: (ray, e) => pointer.up(ray, e),
      },
      mount(panel) {
        ui = panel;
        uSlider = slider('输电电压 U（也可拖 3D 滑钮）', { min: UMIN, max: UMAX, step: USTEP, value: Ukv, fmt: (x) => `${x.toFixed(0)} kV`, onInput(val) { setU(val, false); panel.status(guideText()); } });
        panel.controls.append(uSlider.el);
        panel.controls.append(buttons([
          { text: '记录电流与线损', onClick: record },
          { text: '一键测三组', onClick() { setU(50, true); record(); setU(200, true); record(); setU(500, true); record(); } },
          { text: '全部重做', ghost: true, onClick: reset },
        ]).el);
        panel.controls.append(note('输电线损耗 P损=I²r，输送功率 P=UI，所以 P损=(P/U)²r。输送功率一定时，提高输电电压可使输电电流成反比减小，线损按电压的平方反比减小。减小导线电阻（选铜铝、加粗）也有效，但提高电压更有效。'));
        readoutApi = readout([
          { key: 'u', label: '输电电压 U' },
          { key: 'i', label: '输电电流 I' },
          { key: 'loss', label: '线损 P损' },
          { key: 'eta', label: '输电效率 η' },
          { key: 'n', label: '记录组数' },
        ]);
        rows = table(['U', 'I', 'P损', 'η']);
        panel.data.append(readoutApi.el, rows.el);
        const srcEl = panel.el.querySelector('.answer .src'); if (srcEl) { srcEl.style.minHeight = '64px'; srcEl.style.paddingRight = '76px'; }
        uSlider.set(200, false);
        refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText());
      },
      update(dt) {
        pointer.update(dt);
        tt += dt;
        refreshLook();
        const k = Math.floor(tt * 20);
        if (k !== lastDraw) { lastDraw = k; drawScreen(); refreshReadout(); }
      },
      debug: {
        get state() { return { Ukv, nRec: records.size, done }; },
        qa: qaFlow(pointer, [
          { name: '真鼠标拖滑钮到 U=450 kV', drag: knobBody, to: new THREE.Vector3(sh.xOfVal(450), 0.025, Z_HANDLE), wait: 0.8 },
          { name: '点绿钮记录', tap: recBtn, wait: 0.8 },
          { name: '补测低压与中压', run() {
            setU(50, true); record(); setU(200, true); record();
            if (!done) throw Error(`未解锁，记录 ${records.size}`);
          } },
          { name: '掀开课本结论', run() { ui.go(2); ui.el.querySelector('.flap-front').click(); if (!ui.el.querySelector('.flap.open')) throw Error('结论未打开'); } },
        ]),
      },
      dispose() { pointer.dispose(); sh.dispose(); },
    };
  },
};
