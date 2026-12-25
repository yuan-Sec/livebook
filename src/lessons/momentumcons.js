// 选择性必修第一册第 12–15 页，图 1.3-2「弹簧使静止小车分开」。
// 左侧：烧断细线，压缩弹簧把两辆静止小车向相反方向推开；拖滑钮改弹簧势能、切换 m₁；
// 右侧：大屏画碰后动量与速度，记录验证总动量保持为 0、m₁v₁=−m₂v₂。
import * as THREE from 'three';
import { paint, inked } from '../live/ink.js';
import { springSplit } from './kit/momentumLaw.js';
import { clamp, draggable } from './kit/interact.js';
import { buttons, seg, slider, readout, table, note } from './kit/ui.js';
import { qaFlow } from './kit/chemlesson.js';
import { createLabShell, screenBg, Z_HANDLE } from './kit/labShell.js';

const EMIN = 2, EMAX = 12, M1S = [1, 2, 3], M2 = 2;
const X0 = -0.15, Z0 = -0.02;

export default {
  id: 'momentumcons',
  fig: '图1.3-2',
  title: '弹簧使静止小车分开',
  stampText: '模拟',
  predict: {
    q: '静止的两辆小车被弹簧弹开，它们的总动量是多少？',
    options: ['大于 0', '等于 0', '小于 0'],
    answer: 1,
  },
  conclusion: {
    page: 17,
    rect: [64, 480, 380, 520],
    quote: '如果一个系统不受外力，或者所受外力的矢量和为0，这个系统的总动量保持不变。',
    why: '系统：由相互作用的物体构成的整体；内力和外力。动量守恒条件：系统不受外力或所受外力矢量和为 0（或内力远大于外力，如碰撞、爆炸）。两车由静止被弹簧弹开：初总动量为 0，弹力是内力，故末总动量仍为 0，即 m₁v₁+m₂v₂=0，两车动量等大反向，动能按质量反比分配。',
    src: '课本第 13 页 · 第一章 第3节 动量守恒定律',
  },

  create(ctx) {
    const sh = createLabShell(ctx, { vMin: EMIN, vMax: EMAX, vInit: 6 });
    const { root, knobBody, recBtn, sg, tagV } = sh;
    const base = inked(new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.006, 0.11), paint(0xd9e1e8)), { width: 0.45 });
    base.position.set(X0, 0.009, Z0); root.add(base);
    const track = inked(new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.010, 0.030), paint(0x64748b)), { width: 0.45 });
    track.position.set(-0.15, 0.017, Z0); root.add(track);
    const mkCart = (color) => {
      const g = new THREE.Group();
      const body = inked(new THREE.Mesh(new THREE.BoxGeometry(0.060, 0.028, 0.040), new THREE.MeshStandardMaterial({ color, roughness: 0.45 })), { width: 0.45 });
      body.position.y = 0.018; g.add(body);
      for (const dx of [-0.020, 0.020]) for (const dz of [-0.016, 0.016]) {
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.006, 12), paint(0x2b3440));
        wheel.rotation.x = Math.PI / 2; wheel.position.set(dx, 0.006, dz); g.add(wheel);
      }
      root.add(g); return g;
    };
    const cartA = mkCart(0xe0912b), cartB = mkCart(0x3b82c4);
    const tagA = ctx.tag('m₁', 'pill').loc(cartA, 0, 0.048, 0);
    const tagB = ctx.tag('m₂', 'pill').loc(cartB, 0, 0.048, 0);
    // 弹簧（折线管）
    const springGroup = new THREE.Group(); root.add(springGroup);
    for (let k = 0; k < 6; k++) {
      const seg = new THREE.Mesh(new THREE.TorusGeometry(0.011, 0.0018, 6, 14, Math.PI), paint(0x8a94a3));
      seg.rotation.y = Math.PI / 2; seg.rotation.z = (k % 2 ? 0 : Math.PI);
      seg.position.x = -0.15 - 0.03 + k * 0.012; seg.position.y = 0.030;
      springGroup.add(seg);
    }

    let ui = null, m1Idx = 0, E = 6, done = false, ph = 0;
    let mSeg, eSlider, readoutApi, rows;
    const records = new Map();
    const m1 = () => M1S[m1Idx];
    const res = () => springSplit(m1(), M2, E);

    function drawScreen() {
      screenBg(sg, 'p₁ + p₂ = 0（动量守恒）');
      const r = res();
      sg.font = 'bold 19px sans-serif';
      sg.fillText(`m₁=${m1()} kg，m₂=${M2} kg，弹簧势能 E=${E.toFixed(1)} J → 全部变为动能`, 24, 78);
      sg.fillText(`v₁=${r.v1.toFixed(2)} m/s（左），v₂=${Math.abs(r.v2).toFixed(2)} m/s（右）`, 24, 110);
      sg.fillText(`p₁=${r.p1.toFixed(2)} kg·m/s，p₂=${r.p2.toFixed(2)} kg·m/s，p总=${(r.p1 + r.p2).toFixed(2)}`, 24, 142);
      // 动量条
      const cx = 360, y1 = 230, y2 = 290, scale = 40;
      sg.strokeStyle = '#243447'; sg.lineWidth = 2; sg.beginPath(); sg.moveTo(cx, 190); sg.lineTo(cx, 330); sg.stroke();
      sg.fillStyle = '#e0912b'; sg.fillRect(cx - r.p1 * scale, y1 - 14, r.p1 * scale, 28);
      sg.fillStyle = '#3b82c4'; sg.fillRect(cx, y2 - 14, -r.p2 * scale, 28);
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 16px sans-serif';
      sg.fillText(`p₁=${r.p1.toFixed(2)}`, 30, y1 + 5);
      sg.fillText(`p₂=${r.p2.toFixed(2)}`, 560, y2 + 5);
      sg.fillStyle = '#243447'; sg.font = '17px sans-serif';
      sg.fillText('两车动量等大反向，总动量始终为 0；质量大的车速度小、动能小', 24, 380);
      sg.font = 'bold 20px sans-serif'; sg.fillText('我的记录', 24, 440);
      [...records.values()].slice(-5).forEach((rec, i) => {
        sg.font = '17px sans-serif';
        sg.fillText(`m₁=${rec.m1} kg E=${rec.E.toFixed(1)} J → v₁=${rec.v1.toFixed(2)}，v₂=${Math.abs(rec.v2).toFixed(2)} m/s，p总=${(rec.p1 + rec.p2).toFixed(2)}`, 24, 472 + i * 30);
      });
      sg.fillStyle = '#1e2c3c'; sg.font = '17px sans-serif'; sg.fillText(`已记录 ${records.size} 组`, 24, 706);
      sh.flush();
    }

    function refreshLook() {
      knobBody.position.x = sh.xOfVal(E);
      tagA.text(`m₁=${m1()} kg`); tagB.text(`m₂=${M2} kg`);
      tagV.text(`E=${E.toFixed(1)} J · p总=${(res().p1 + res().p2).toFixed(2)} kg·m/s`);
    }

    function refreshReadout() {
      if (!readoutApi) return;
      const r = res();
      readoutApi.set('p', `${(r.p1 + r.p2).toFixed(2)} kg·m/s`);
      readoutApi.set('v1', `${r.v1.toFixed(2)} m/s`);
      readoutApi.set('v2', `${Math.abs(r.v2).toFixed(2)} m/s`);
      readoutApi.set('ratio', `${(Math.abs(r.v2) / r.v1).toFixed(2)} = m₁/m₂`);
      readoutApi.set('n', `${records.size} 组`);
    }

    function guideText() {
      return `当前 m₁=${m1()} kg、m₂=${M2} kg、E=${E.toFixed(1)} J：v₁=${res().v1.toFixed(2)} m/s、v₂=${Math.abs(res().v2).toFixed(2)} m/s，总动量 ${(res().p1 + res().p2).toFixed(2)}。拖滑钮改势能、切质量并记录。`;
    }

    function setE(val, sync = true) {
      E = clamp(val, EMIN, EMAX);
      if (sync) eSlider?.set(E, false);
      refreshLook(); drawScreen(); refreshReadout();
    }

    function setM(i, sync = true) {
      m1Idx = i; if (sync) mSeg?.set(i, false);
      refreshLook(); drawScreen(); refreshReadout();
    }

    function record() {
      const r = res();
      records.set(`${m1Idx}:${E.toFixed(1)}`, { m1: m1(), E, v1: r.v1, v2: r.v2, p1: r.p1, p2: r.p2 });
      rows.add([`${m1()} kg`, `${E.toFixed(1)} J`, `${r.v1.toFixed(2)} m/s`, `${Math.abs(r.v2).toFixed(2)} m/s`, `${(r.p1 + r.p2).toFixed(2)} kg·m/s`]);
      ui?.status(`已记录：p总=${(r.p1 + r.p2).toFixed(2)} kg·m/s（守恒），v₁=${r.v1.toFixed(2)} m/s、v₂=${Math.abs(r.v2).toFixed(2)} m/s。`);
      drawScreen(); refreshReadout();
      const ms = new Set([...records.values()].map((x) => x.m1));
      const es = new Set([...records.values()].map((x) => x.E));
      if (!done && records.size >= 3 && ms.size >= 2 && es.size >= 2) {
        done = true; ui?.unlock();
        ui?.observePrediction('系统不受外力或外力矢量和为 0 时动量守恒。弹簧弹开两车：初动量为 0，末动量仍为 0，m₁v₁+m₂v₂=0，动能按质量反比分配。');
      }
    }

    function reset() {
      records.clear(); done = false; rows?.clear(); m1Idx = 0; E = 6;
      mSeg?.set(0, false); eSlider?.set(6, false);
      refreshLook(); drawScreen(); refreshReadout(); ui?.status(guideText()); ui?.relock();
    }

    const pointer = draggable(root, [
      {
        obj: knobBody, plane: 'xy', offset: Z_HANDLE,
        hint: () => `左右拖：改弹簧势能 E（当前 ${E.toFixed(1)} J）`,
        onDrag(p) { setE(sh.valOfX(p.x)); },
        onEnd() { ui?.status(guideText()); },
      },
    ], {
      tip: ctx.tag('', 'pill'),
      taps: [{ obj: recBtn, hint: '点一下：记录分开后的动量', onTap: () => record() }],
    });

    refreshLook(); drawScreen();

    return {
      group: sh.group, card: false, toggles: [], reset,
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
        mSeg = seg('小车质量 m₁', M1S.map((x) => `${x} kg`), (val, i) => { setM(i); panel.status(guideText()); }, { value: 0 });
        eSlider = slider('弹簧弹性势能 E（也可拖 3D 滑钮）', { min: EMIN, max: EMAX, step: 1, value: E, fmt: (x) => `${x.toFixed(1)} J`, onInput(val) { setE(val, false); panel.status(guideText()); } });
        panel.controls.append(mSeg.el, eSlider.el);
        panel.controls.append(buttons([
          { text: '记录分开后的动量', onClick: record },
          { text: '一键测三组', onClick() {
            setM(0); setE(6); record(); setE(12); record(); setM(2); setE(6); record();
          } },
          { text: '全部重做', ghost: true, onClick: reset },
        ]).el);
        panel.controls.append(note('动量守恒条件：系统不受外力，或所受外力矢量和为 0。弹簧弹力是内力；两车初动量为 0，弹开后动量等大反向、总动量仍为 0，m₁v₁=−m₂v₂，动能与质量成反比。'));
        readoutApi = readout([
          { key: 'p', label: '总动量 p总' },
          { key: 'v1', label: 'm₁ 速度 v₁' },
          { key: 'v2', label: 'm₂ 速度 v₂' },
          { key: 'ratio', label: '速度比 v₂/v₁' },
          { key: 'n', label: '记录组数' },
        ]);
        rows = table(['m₁', 'E', 'v₁', 'v₂', 'p总']);
        panel.data.append(readoutApi.el, rows.el);
        const srcEl = panel.el.querySelector('.answer .src'); if (srcEl) { srcEl.style.minHeight = '64px'; srcEl.style.paddingRight = '76px'; }
        mSeg.set(0, false); eSlider.set(6, false);
        refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText());
      },
      update(dt) {
        pointer.update(dt);
        ph = (ph + dt * 0.35) % 1;
        const r = res();
        // 0..0.25 弹簧压缩蓄势；之后两车反向分开
        const sep = ph < 0.25 ? 0 : Math.min(0.10, (ph - 0.25) * 1.4 * (0.3 + E * 0.06));
        cartA.position.set(-0.18 - sep * (r.v1 / Math.max(0.2, r.v1 + Math.abs(r.v2))), 0, Z0);
        cartB.position.set(-0.12 + sep * (Math.abs(r.v2) / Math.max(0.2, r.v1 + Math.abs(r.v2))), 0, Z0);
        springGroup.position.x = 0;
        springGroup.scale.x = ph < 0.25 ? 1 - ph * 1.2 : 0.55;
        springGroup.visible = ph < 0.45;
      },
      debug: {
        get state() { return { m1Idx, E, nRec: records.size, done }; },
        qa: qaFlow(pointer, [
          { name: '真鼠标拖滑钮到 E=10 J', drag: knobBody, to: new THREE.Vector3(sh.xOfVal(10), 0.025, Z_HANDLE), wait: 0.8 },
          { name: '点绿钮记录', tap: recBtn, wait: 0.8 },
          { name: '补测质量与势能', run() {
            setE(4, true); record(); mSeg.set(2, true); record();
            if (!done) throw Error(`未解锁，记录 ${records.size}`);
          } },
          { name: '掀开课本结论', run() { ui.go(2); ui.el.querySelector('.flap-front').click(); if (!ui.el.querySelector('.flap.open')) throw Error('结论未打开'); } },
        ]),
      },
      dispose() { pointer.dispose(); sh.dispose(); },
    };
  },
};
