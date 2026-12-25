// 选择性必修第一册第 67–70 页，图 3.2-1「绳上的横波」。
// 左侧：一串质点沿绳排开做简谐振动形成横波，红点标出某一质点只上下振动；
// 右侧：大屏画波形图并核算 v=λf，记录验证波速由介质决定、λ=v/f。
import * as THREE from 'three';
import { paint, inked } from '../live/ink.js';
import { waveSpeed } from './kit/vibrations.js';
import { clamp, draggable } from './kit/interact.js';
import { buttons, seg, slider, readout, table, note } from './kit/ui.js';
import { qaFlow } from './kit/chemlesson.js';
import { createLabShell, screenBg, Z_HANDLE } from './kit/labShell.js';

const FMIN = 1, FMAX = 5, VS = [2, 4], VNAMES = ['绳 v=2 m/s', '绳 v=4 m/s'];
const X0 = -0.15, Z0 = -0.02, LEN_M = 2.4, Y0 = 0.075, AMP = 0.030;

export default {
  id: 'wavedesc',
  fig: '图3.2-1',
  title: '绳上的横波',
  stampText: '模拟',
  predict: {
    q: '机械波的波速由什么决定？',
    options: ['频率', '波长', '介质本身的性质'],
    answer: 2,
  },
  conclusion: {
    page: 72,
    rect: [220, 371, 530, 410],
    quote: '在波的传播方向上，振动相位总是相同的两个相邻质点间的距离，叫作波长（wavelength），通常用λ表示',
    why: '波形图表示某一时刻各质点的位移，振动图像表示某一质点各时刻的位移。波长 λ：波的传播方向上振动相位总是相同的两个相邻质点间的距离（横波中相邻波峰或波谷间距）。v=λ/T=λf；波速由介质本身性质决定，不同介质波速不同，频率由波源决定，进入不同介质时频率不变、波长改变。',
    src: '课本第 68 页 · 第三章 第2节 波的描述',
  },

  create(ctx) {
    const sh = createLabShell(ctx, { vMin: FMIN, vMax: FMAX, vInit: 2 });
    const { root, knobBody, recBtn, sg, tagV } = sh;
    const base = inked(new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.006, 0.10), paint(0xd9e1e8)), { width: 0.45 });
    base.position.set(X0, 0.009, Z0); root.add(base);
    // 质点
    const NB = 17;
    const beads = [], posBase = [];
    for (let i = 0; i < NB; i++) {
      const xp = -0.29 + (0.27 * i) / (NB - 1);
      const mat = new THREE.MeshStandardMaterial({ color: i === 8 ? 0xd9534f : 0x3b82c4, roughness: 0.4 });
      const b = inked(new THREE.Mesh(new THREE.SphereGeometry(0.0075, 14, 12), mat), { width: 0.4 });
      b.position.set(xp, Y0, Z0); root.add(b);
      beads.push(b); posBase.push(xp);
    }
    // 平衡位置参考线
    const ref = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.0016, 0.0016), paint(0x94a3b8));
    ref.position.set(-0.155, Y0, Z0 - 0.012); root.add(ref);
    const tagP = ctx.tag('P', 'pill').loc(beads[8], 0, 0.03, 0);

    let ui = null, vIdx = 1, f = 2, done = false, tt = 0, lastDraw = -1;
    let vSeg, fSlider, readoutApi, rows;
    const records = new Map();
    const v = () => VS[vIdx];
    const lam = () => v() / f;
    const T = () => 1 / f;

    function drawScreen() {
      screenBg(sg, 'v = λf（波的描述）');
      sg.font = 'bold 19px sans-serif';
      sg.fillText(`介质：${VNAMES[vIdx]}，f=${f.toFixed(1)} Hz，T=${T().toFixed(3)} s`, 24, 78);
      sg.fillText(`λ=v/f=${lam().toFixed(2)} m，v=λf=${(lam() * f).toFixed(1)} m/s`, 24, 110);
      // 波形图 y-x
      const L = 84, T0 = 190, W = 640, H = 200, mid = T0 + H / 2;
      sg.strokeStyle = '#2b3a4a'; sg.lineWidth = 2.5;
      sg.beginPath(); sg.moveTo(L, mid); sg.lineTo(L + W + 8, mid); sg.moveTo(L, T0); sg.lineTo(L, T0 + H); sg.stroke();
      sg.fillStyle = '#1e2c3c'; sg.font = '16px sans-serif';
      sg.fillText('y', L - 10, T0 + 8); sg.fillText('x / m', L + W - 10, mid + 24);
      const X = (xp) => L + (xp / LEN_M) * W;
      const Y = (yy) => mid - (yy / AMP) * (H / 2 - 8);
      sg.strokeStyle = '#3b82c4'; sg.lineWidth = 4; sg.beginPath();
      for (let i = 0; i <= 160; i++) {
        const xp = (LEN_M * i) / 160;
        const yy = AMP * Math.sin(2 * Math.PI * (xp / lam() - tt * f));
        if (i === 0) sg.moveTo(X(xp), Y(yy)); else sg.lineTo(X(xp), Y(yy));
      }
      sg.stroke();
      // 标出波长
      const x0 = 0.2;
      const x1 = x0 + lam();
      if (x1 <= LEN_M) {
        sg.strokeStyle = '#d9534f'; sg.lineWidth = 2;
        sg.beginPath(); sg.moveTo(X(x0), T0 + H - 8); sg.lineTo(X(x1), T0 + H - 8); sg.stroke();
        sg.fillStyle = '#d9534f'; sg.font = 'bold 16px sans-serif';
        sg.fillText(`λ=${lam().toFixed(2)} m`, (X(x0) + X(x1)) / 2 - 28, T0 + H - 14);
      }
      sg.fillStyle = '#243447'; sg.font = '17px sans-serif';
      sg.fillText('红点 P 只在平衡位置附近上下振动，不随波迁移', 24, 440);
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 20px sans-serif'; sg.fillText('我的记录', 24, 480);
      [...records.values()].slice(-5).forEach((rec, i) => {
        sg.font = '17px sans-serif';
        sg.fillText(`${rec.vname} f=${rec.f.toFixed(1)} Hz → λ=${rec.lam.toFixed(2)} m，λf=${(rec.lam * rec.f).toFixed(1)} m/s`, 24, 512 + i * 30);
      });
      sg.fillStyle = '#1e2c3c'; sg.font = '17px sans-serif'; sg.fillText(`已记录 ${records.size} 组`, 24, 706);
      sh.flush();
    }

    function refreshLook() {
      const lamM = lam();
      for (let i = 0; i < NB; i++) {
        const xp = (posBase[i] + 0.29) / 0.27 * LEN_M;
        const yy = AMP * Math.sin(2 * Math.PI * (xp / lamM - tt * f));
        beads[i].position.y = Y0 + yy;
      }
      knobBody.position.x = sh.xOfVal(f);
      tagP.text('P');
      tagV.text(`λ=${lam().toFixed(2)} m · f=${f.toFixed(1)} Hz · v=${v()} m/s`);
    }

    function refreshReadout() {
      if (!readoutApi) return;
      readoutApi.set('lam', `${lam().toFixed(2)} m`);
      readoutApi.set('f', `${f.toFixed(1)} Hz`);
      readoutApi.set('v', `${v()} m/s`);
      readoutApi.set('T', `${T().toFixed(3)} s`);
      readoutApi.set('n', `${records.size} 组`);
    }

    function guideText() {
      return `当前介质 ${VNAMES[vIdx]}、f=${f.toFixed(1)} Hz：λ=${lam().toFixed(2)} m，v=λf=${v()} m/s。拖滑钮改频率、切换介质并记录，验证 λ=v/f。`;
    }

    function setF(val, sync = true) {
      f = clamp(val, FMIN, FMAX);
      if (sync) fSlider?.set(f, false);
      refreshLook(); drawScreen(); refreshReadout();
    }

    function setV(i, sync = true) {
      vIdx = i; if (sync) vSeg?.set(i, false);
      refreshLook(); drawScreen(); refreshReadout();
    }

    function record() {
      records.set(`${vIdx}:${f.toFixed(1)}`, { vname: VNAMES[vIdx], f, lam: lam() });
      rows.add([VNAMES[vIdx], `${f.toFixed(1)} Hz`, `${lam().toFixed(2)} m`, `${v()} m/s`]);
      ui?.status(`已记录：f=${f.toFixed(1)} Hz，λ=${lam().toFixed(2)} m，λf=${v()} m/s。`);
      drawScreen(); refreshReadout();
      const fs = new Set([...records.values()].map((r) => r.f));
      const vs = new Set([...records.values()].map((r) => r.vname));
      if (!done && records.size >= 3 && fs.size >= 2 && vs.size >= 2) {
        done = true; ui?.unlock();
        ui?.observePrediction('波长 λ 是相位总是相同的相邻质点间距；v=λ/T=λf。波速由介质决定，频率由波源决定；换介质时频率不变、波长改变。');
      }
    }

    function reset() {
      records.clear(); done = false; rows?.clear(); vIdx = 1; f = 2; tt = 0;
      vSeg?.set(1, false); fSlider?.set(2, false);
      refreshLook(); drawScreen(); refreshReadout(); ui?.status(guideText()); ui?.relock();
    }

    const pointer = draggable(root, [
      {
        obj: knobBody, plane: 'xy', offset: Z_HANDLE,
        hint: () => `左右拖：改频率 f（当前 ${f.toFixed(1)} Hz）`,
        onDrag(p) { setF(sh.valOfX(p.x)); },
        onEnd() { ui?.status(guideText()); },
      },
    ], {
      tip: ctx.tag('', 'pill'),
      taps: [{ obj: recBtn, hint: '点一下：记录 λ 与 v', onTap: () => record() }],
    });

    refreshLook(); drawScreen();

    return {
      group: sh.group, card: false, toggles: [], reset,
      size: { w: 0.68, d: 0.32, h: 0.26 },
      view: { elev: 26, azim: 4, margin: 1.05 },
      pointer: {
        items: () => pointer.items(),
        down(ray, e) { const ok = pointer.down(ray, e); if (ok && ui?.step === 0) ui.go(1); return ok; },
        move: (ray, e) => pointer.move(ray, e),
        up: (ray, e) => pointer.up(ray, e),
      },
      mount(panel) {
        ui = panel;
        vSeg = seg('介质（波速由介质决定）', VNAMES, (val, i) => { setV(i); panel.status(guideText()); }, { value: 1 });
        fSlider = slider('频率 f（也可拖 3D 滑钮）', { min: FMIN, max: FMAX, step: 0.5, value: f, fmt: (x) => `${x.toFixed(1)} Hz`, onInput(val) { setF(val, false); panel.status(guideText()); } });
        panel.controls.append(vSeg.el, fSlider.el);
        panel.controls.append(buttons([
          { text: '记录 λ 与 v', onClick: record },
          { text: '一键测三组', onClick() {
            setV(1); setF(2); record(); setF(4); record(); setV(0); record();
          } },
          { text: '全部重做', ghost: true, onClick: reset },
        ]).el);
        panel.controls.append(note('波形图：某一时刻各质点的位移（照相式）；振动图像：某一质点各时刻的位移（录像式）。波长 λ 为相位相同的相邻质点间距；v=λ/T=λf。波速由介质决定，频率由波源决定。'));
        readoutApi = readout([
          { key: 'lam', label: '波长 λ' },
          { key: 'f', label: '频率 f' },
          { key: 'v', label: '波速 v' },
          { key: 'T', label: '周期 T' },
          { key: 'n', label: '记录组数' },
        ]);
        rows = table(['介质', 'f', 'λ', 'v']);
        panel.data.append(readoutApi.el, rows.el);
        const srcEl = panel.el.querySelector('.answer .src'); if (srcEl) { srcEl.style.minHeight = '64px'; srcEl.style.paddingRight = '76px'; }
        vSeg.set(1, false); fSlider.set(2, false);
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
        get state() { return { vIdx, f, nRec: records.size, done }; },
        qa: qaFlow(pointer, [
          { name: '真鼠标拖滑钮到 f=4.0 Hz', drag: knobBody, to: new THREE.Vector3(sh.xOfVal(4), 0.025, Z_HANDLE), wait: 0.8 },
          { name: '点绿钮记录', tap: recBtn, wait: 0.8 },
          { name: '补测频率与介质', run() {
            setF(1.5, true); record(); vSeg.set(0, true); record();
            if (!done) throw Error(`未解锁，记录 ${records.size}`);
          } },
          { name: '掀开课本结论', run() { ui.go(2); ui.el.querySelector('.flap-front').click(); if (!ui.el.querySelector('.flap.open')) throw Error('结论未打开'); } },
        ]),
      },
      dispose() { pointer.dispose(); sh.dispose(); },
    };
  },
};
