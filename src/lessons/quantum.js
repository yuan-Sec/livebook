// 必修第三册第 124–126 页，图 13.5-2「氦原子光谱」。
// 左侧：氢原子能级阶梯（n=1…4），电子从高能级跃迁到低能级时放出一个光子；
// 右侧：大屏画能级差与分立谱线，记录验证 hν=E_m−E_n 与 λ=hc/ΔE。
import * as THREE from 'three';
import { paint, inked } from '../live/ink.js';
import { hydrogenLevel, hydrogenTransition } from './kit/electromag.js';
import { clamp, draggable } from './kit/interact.js';
import { buttons, seg, slider, readout, table, note } from './kit/ui.js';
import { qaFlow } from './kit/chemlesson.js';
import { createLabShell, screenBg, Z_HANDLE } from './kit/labShell.js';

const M_MIN = 2, M_MAX = 4, LEVELS = [1, 2, 3, 4];
const X0 = -0.15, Z0 = -0.02, LEVEL_X = -0.17;

export default {
  id: 'quantum',
  fig: '图13.5-2',
  title: '氦原子光谱',
  stampText: '模拟',
  predict: {
    q: '原子从高能级跃迁到低能级时，放出的光子能量等于什么？',
    options: ['两个能级之和', '两个能级之差', '基态能量'],
    answer: 1,
  },
  conclusion: {
    page: 130,
    rect: [216, 318, 534, 362],
    quote: '原子从高能态向低能态跃迁时放出的光子的能量，等于前后两个能级之差。',
    why: '原子的能量是量子化的，只能处于一系列分立的能级上。电子从高能级 m 跃迁到低能级 n 时放出光子，hν=E_m−E_n；反过来吸收光子时 hν=E_n−E_m。因能级分立，放出的光子能量也分立，原子发射光谱只有一些分立的亮线（线状谱）。',
    src: '课本第 126 页 · 第十三章 第5节 能量量子化',
  },

  create(ctx) {
    const sh = createLabShell(ctx, { vMin: M_MIN, vMax: M_MAX, vInit: 2, tagX: -0.12, tagY: 0.245 });
    const { root, knobBody, recBtn, sg, tagV } = sh;
    const base = inked(new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.006, 0.12), paint(0xd9e1e8)), { width: 0.45 });
    base.position.set(X0, 0.009, Z0); root.add(base);
    // 能级高度映射
    const yOf = (n) => 0.022 + ((hydrogenLevel(n) + 13.6) / 12.75) * 0.16;
    const bars = {}, labels = {};
    for (const n of LEVELS) {
      const y = yOf(n);
      const bar = inked(new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.006, 0.034), new THREE.MeshStandardMaterial({ color: n === 1 ? 0x2f9e6e : 0x3b82c4, roughness: 0.45 })), { width: 0.45 });
      bar.position.set(LEVEL_X, y, Z0); root.add(bar);
      bars[n] = bar;
      labels[n] = ctx.tag(`n=${n}  ${hydrogenLevel(n).toFixed(2)} eV`, 'pill').loc(root, n === 4 ? -0.34 : n === 3 ? -0.30 : -0.27, y + (n === 4 ? 0.036 : n === 3 ? 0.004 : 0.012), Z0);
    }
    // 电子
    const electron = inked(new THREE.Mesh(new THREE.SphereGeometry(0.011, 18, 14), new THREE.MeshStandardMaterial({ color: 0xffd166, emissive: 0xffb703, emissiveIntensity: 0.6 })), { width: 0.4 });
    electron.position.set(LEVEL_X, yOf(2), Z0); root.add(electron);
    // 光子包
    const photonMat = new THREE.MeshStandardMaterial({ color: 0xff6b6b, emissive: 0xff3b3b, emissiveIntensity: 0.8 });
    const photon = new THREE.Mesh(new THREE.SphereGeometry(0.010, 16, 12), photonMat);
    photon.visible = false; root.add(photon);

    let ui = null, m = 2, n = 1, done = false, anim = null, pT = 0;
    let mSlider, nSeg, readoutApi, rows;
    const records = new Map();
    const tr = () => hydrogenTransition(m, n);

    function drawScreen() {
      screenBg(sg, 'hν = E_m − E_n（能级跃迁）');
      const t = tr();
      sg.font = 'bold 19px sans-serif';
      sg.fillText(`跃迁：n=${m} → n=${n}，ΔE=${t.dE.toFixed(2)} eV = ${(t.J).toExponential(3)} J`, 24, 78);
      sg.fillText(`ν=${(t.f / 1e14).toFixed(2)}×10¹⁴ Hz，λ=${(t.lambda * 1e9).toFixed(1)} nm`, 24, 110);
      // 能级图
      const L = 120, R = 420, Y1 = 340, Y2 = 170;
      const yE = (en) => Y1 + ((en + 13.6) / 12.75) * (Y2 - Y1);
      sg.strokeStyle = '#243447'; sg.lineWidth = 2.5;
      sg.beginPath(); sg.moveTo(L - 20, Y1 + 10); sg.lineTo(L - 20, Y2 - 10); sg.stroke();
      for (const k of LEVELS) {
        const y = yE(hydrogenLevel(k));
        sg.beginPath(); sg.moveTo(L, y); sg.lineTo(R, y); sg.strokeStyle = k === 1 ? '#2f9e6e' : '#3b82c4'; sg.lineWidth = 3; sg.stroke();
        sg.fillStyle = '#1e2c3c'; sg.font = '16px sans-serif';
        sg.fillText(`n=${k}  ${hydrogenLevel(k).toFixed(2)} eV`, R + 10, y + 5);
      }
      // 跃迁箭头
      sg.strokeStyle = '#d9534f'; sg.lineWidth = 3;
      sg.beginPath(); sg.moveTo(200, yE(hydrogenLevel(m))); sg.lineTo(200, yE(hydrogenLevel(n))); sg.stroke();
      sg.beginPath(); sg.moveTo(200, yE(hydrogenLevel(n))); sg.lineTo(193, yE(hydrogenLevel(n)) + 10); sg.lineTo(207, yE(hydrogenLevel(n)) + 10); sg.closePath(); sg.fillStyle = '#d9534f'; sg.fill();
      // 记录谱线
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 18px sans-serif'; sg.fillText('分立谱线（记录）', 24, 400);
      const sx = 80, sy = 420, sw = 620;
      sg.fillStyle = '#101418'; sg.fillRect(sx, sy, sw, 46);
      [...records.values()].forEach((rec, i) => {
        const u = Math.min(1, Math.max(0, (Math.log10(rec.lambda * 1e9) - Math.log10(90)) / (Math.log10(750) - Math.log10(90))));
        sg.fillStyle = rec.lambda * 1e9 > 380 ? '#ff5a5a' : '#9b7bff';
        sg.fillRect(sx + 8 + u * (sw - 20), sy + 4, 5, 38);
        sg.fillStyle = '#e8edf3'; sg.font = '14px sans-serif';
        sg.fillText(`${(rec.lambda * 1e9).toFixed(0)}nm`, sx + 8 + u * (sw - 20) - 12, sy + 62 + (i % 2) * 18);
      });
      sg.fillStyle = '#1e2c3c'; sg.font = '17px sans-serif';
      [...records.values()].slice(-4).forEach((rec, i) => {
        sg.fillText(`${rec.m}→${rec.n}：ΔE=${rec.dE.toFixed(2)} eV，λ=${(rec.lambda * 1e9).toFixed(1)} nm`, 24, 560 + i * 28);
      });
      sg.fillText(`已记录 ${records.size} 组`, 24, 706);
      sh.flush();
    }

    function refreshLook() {
      electron.position.set(LEVEL_X, yOf(n), Z0);
      knobBody.position.x = sh.xOfVal(m);
      tagV.text(`n=${m} → n=${n} · ΔE=${tr().dE.toFixed(2)} eV · λ=${(tr().lambda * 1e9).toFixed(1)} nm`);
      for (const k of LEVELS) {
        bars[k].material.color.setHex(k === n ? 0x2f9e6e : k === m ? 0xe0912b : 0x3b82c4);
      }
    }

    function refreshReadout() {
      if (!readoutApi) return;
      const t = tr();
      readoutApi.set('dE', `${t.dE.toFixed(2)} eV`);
      readoutApi.set('nu', `${(t.f / 1e14).toFixed(2)}×10¹⁴ Hz`);
      readoutApi.set('lam', `${(t.lambda * 1e9).toFixed(1)} nm`);
      readoutApi.set('h', `hν=${(t.J).toExponential(3)} J`);
      readoutApi.set('n', `${records.size} 组`);
    }

    function guideText() {
      return `当前跃迁 n=${m} → n=${n}：ΔE=${tr().dE.toFixed(2)} eV，λ=${(tr().lambda * 1e9).toFixed(1)} nm。拖滑钮改初态、切末态并记录，验证 hν=E_m−E_n。`;
    }

    function setM(val, sync = true) {
      m = Math.round(clamp(val, M_MIN, M_MAX));
      if (n >= m) n = m - 1;
      if (sync) { mSlider?.set(m, false); nSeg?.set(n - 1, false); }
      refreshLook(); drawScreen(); refreshReadout();
    }

    function setN(val, sync = true) {
      const want = clamp(Math.round(val), 1, m - 1);
      n = want;
      if (sync) nSeg?.set(n - 1, false);
      refreshLook(); drawScreen(); refreshReadout();
    }

    function firePhoton() {
      pT = 0; photon.visible = true; anim = true;
    }

    function record() {
      const t = tr();
      records.set(`${m}:${n}`, { m, n, dE: t.dE, lambda: t.lambda });
      rows.add([`n=${m}→n=${n}`, `${t.dE.toFixed(2)} eV`, `${(t.f / 1e14).toFixed(2)}×10¹⁴ Hz`, `${(t.lambda * 1e9).toFixed(1)} nm`]);
      ui?.status(`已记录：n=${m}→n=${n}，ΔE=${t.dE.toFixed(2)} eV，ν=${(t.f / 1e14).toFixed(2)}×10¹⁴ Hz，λ=${(t.lambda * 1e9).toFixed(1)} nm。`);
      firePhoton(); drawScreen(); refreshReadout();
      const des = new Set([...records.values()].map((r) => r.dE.toFixed(2)));
      if (!done && records.size >= 4 && des.size >= 3) {
        done = true; ui?.unlock();
        ui?.observePrediction('原子能级分立，跃迁放出光子能量 hν=E_m−E_n；谱线分立。氢原子：2→1 放 10.2 eV（121.6 nm），3→2 放 1.89 eV（656 nm 红光），4→2 放 2.55 eV（486 nm 蓝光）。');
      }
    }

    function reset() {
      records.clear(); done = false; rows?.clear(); m = 2; n = 1; anim = null; photon.visible = false;
      mSlider?.set(2, false); nSeg?.set(0, false);
      refreshLook(); drawScreen(); refreshReadout(); ui?.status(guideText()); ui?.relock();
    }

    const pointer = draggable(root, [
      {
        obj: knobBody, plane: 'xy', offset: Z_HANDLE,
        hint: () => `左右拖：改初态能级 m（当前 m=${m}）`,
        onDrag(p) { setM(sh.xOfVal(p.x)); },
        onEnd() { ui?.status(guideText()); },
      },
    ], {
      tip: ctx.tag('', 'pill'),
      taps: [{ obj: recBtn, hint: '点一下：记录这次跃迁', onTap: () => record() }],
    });

    refreshLook(); drawScreen();

    return {
      group: sh.group, card: false, toggles: [], reset,
      size: { w: 0.68, d: 0.32, h: 0.30 },
      view: { elev: 22, azim: 4, margin: 1.05 },
      pointer: {
        items: () => pointer.items(),
        down(ray, e) { const ok = pointer.down(ray, e); if (ok && ui?.step === 0) ui.go(1); return ok; },
        move: (ray, e) => pointer.move(ray, e),
        up: (ray, e) => pointer.up(ray, e),
      },
      mount(panel) {
        ui = panel;
        mSlider = slider('初态能级 m（也可拖 3D 滑钮）', { min: M_MIN, max: M_MAX, step: 1, value: m, fmt: (x) => `n=${x.toFixed(0)}`, onInput(val) { setM(val, false); panel.status(guideText()); } });
        nSeg = seg('末态能级 n', ['n=1', 'n=2', 'n=3'], (val, i) => {
          if (i + 1 >= m) { nSeg.set(m - 2, false); panel.status(`末态必须低于初态：m=${m} 时 n 最大为 ${m - 1}。`); return; }
          setN(i + 1); panel.status(guideText());
        }, { value: 0 });
        panel.controls.append(mSlider.el, nSeg.el);
        panel.controls.append(buttons([
          { text: '记录这次跃迁', onClick: record },
          { text: '一键测四条谱线', onClick() {
            setM(2); setN(1); record(); setM(3); setN(2); record(); setN(1); record(); setM(4); setN(2); record();
          } },
          { text: '全部重做', ghost: true, onClick: reset },
        ]).el);
        panel.controls.append(note('原子能量量子化、能级分立。高能级 m 跃迁到低能级 n 放出光子：hν=E_m−E_n，λ=hc/ΔE。能级分立 → 光子能量分立 → 发射光谱为分立亮线。模型采用氢原子能级 E_n=−13.6/n² eV。'));
        readoutApi = readout([
          { key: 'dE', label: '能级差 ΔE' },
          { key: 'nu', label: '光子频率 ν' },
          { key: 'lam', label: '波长 λ' },
          { key: 'h', label: '光子能量 hν' },
          { key: 'n', label: '记录组数' },
        ]);
        rows = table(['跃迁', 'ΔE', 'ν', 'λ']);
        panel.data.append(readoutApi.el, rows.el);
        const srcEl = panel.el.querySelector('.answer .src'); if (srcEl) { srcEl.style.minHeight = '64px'; srcEl.style.paddingRight = '76px'; }
        mSlider.set(2, false); nSeg.set(0, false);
        refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText());
      },
      update(dt) {
        pointer.update(dt);
        if (anim) {
          pT += dt * 1.4;
          const u = Math.min(1, pT);
          photon.position.set(LEVEL_X + 0.06 + u * 0.16, yOf(n) + Math.sin(u * Math.PI) * 0.03, Z0);
          photon.scale.setScalar(0.7 + 0.5 * Math.sin(u * Math.PI));
          if (u >= 1) { anim = null; photon.visible = false; }
        }
      },
      debug: {
        get state() { return { m, n, nRec: records.size, done }; },
        qa: qaFlow(pointer, [
          { name: '真鼠标拖滑钮到初态 m=3', drag: knobBody, to: new THREE.Vector3(sh.xOfVal(3), 0.025, Z_HANDLE), wait: 0.8 },
          { name: '点绿钮记录当前跃迁', tap: recBtn, wait: 0.8 },
          { name: '补测 3→1、3→2、4→2、2→1', run() {
            setM(3, true); setN(1, true); record(); setN(2, true); record();
            setM(4, true); setN(2, true); record(); setM(2, true); setN(1, true); record();
            if (!done) throw Error(`未解锁，记录 ${records.size}`);
          } },
          { name: '掀开课本结论', run() { ui.go(2); ui.el.querySelector('.flap-front').click(); if (!ui.el.querySelector('.flap.open')) throw Error('结论未打开'); } },
        ]),
      },
      dispose() { pointer.dispose(); sh.dispose(); },
    };
  },
};
