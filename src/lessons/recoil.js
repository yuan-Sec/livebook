// 选择性必修第一册第 25–28 页，图 1.6-2「反冲现象」。
// 左侧：火箭喷出燃气向后、箭体向前，拖滑钮改喷气质量、切换喷气速度与箭体质量；
// 右侧：大屏对比箭体与燃气动量，记录验证反冲总动量守恒与 Δv=Δm·u/m。
import * as THREE from 'three';
import { paint, inked } from '../live/ink.js';
import { rocketDeltaV } from './kit/momentumLaw.js';
import { clamp, draggable } from './kit/interact.js';
import { buttons, seg, slider, readout, table, note } from './kit/ui.js';
import { qaFlow } from './kit/chemlesson.js';
import { createLabShell, screenBg, Z_HANDLE } from './kit/labShell.js';

const DMMIN = 0.1, DMMAX = 0.6, US = [200, 400, 600], MS = [1.0, 1.5, 2.0];
const X0 = -0.15, Z0 = -0.02;

export default {
  id: 'recoil',
  fig: '图1.6-2',
  title: '反冲现象',
  stampText: '模拟',
  predict: {
    q: '火箭在太空中没有空气可推，为什么还能加速？',
    options: ['靠空气反作用力', '靠向后喷出燃气获得反冲', '靠太阳引力'],
    answer: 1,
  },
  conclusion: {
    page: 29,
    rect: [64, 484, 380, 525],
    quote: '炮身的这种后退运动叫作反冲（recoil）。',
    why: '反冲：静止系统在内力作用下分裂，一部分向某方向运动，另一部分向相反方向运动。系统内力远大于外力，动量守恒：0=m₁v₁+m₂v₂。火箭喷气：喷出燃气 Δm 以相对速度 u 向后，箭体质量 m 获得向前速度 Δv=Δmu/m；喷气质量越大、喷气速度越大、箭体质量越小，获得的速度越大。',
    src: '课本第 25 页 · 第一章 第6节 反冲现象 火箭',
  },

  create(ctx) {
    const sh = createLabShell(ctx, { vMin: DMMIN, vMax: DMMAX, vInit: 0.3 });
    const { root, knobBody, recBtn, sg, tagV } = sh;
    const base = inked(new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.006, 0.11), paint(0xd9e1e8)), { width: 0.45 });
    base.position.set(X0, 0.009, Z0); root.add(base);
    const rail = inked(new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.008, 0.020), paint(0x64748b)), { width: 0.45 });
    rail.position.set(-0.15, 0.016, Z0); root.add(rail);
    // 火箭：箭体 + 头锥 + 尾喷口
    const rocket = new THREE.Group(); root.add(rocket);
    const body = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.11, 20), new THREE.MeshStandardMaterial({ color: 0xdfe6ee, roughness: 0.4 })), { width: 0.45 });
    body.rotation.z = -Math.PI / 2; body.position.set(0, 0.040, 0); rocket.add(body);
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.036, 20), paint(0xd9534f));
    nose.rotation.z = -Math.PI / 2; nose.position.set(0.073, 0.040, 0); rocket.add(nose);
    const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.020, 18), paint(0x55606e));
    nozzle.rotation.z = -Math.PI / 2; nozzle.position.set(-0.065, 0.040, 0); rocket.add(nozzle);
    for (const dz of [-0.026, 0.026]) {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.030, 0.028, 0.004), paint(0x3b82c4));
      fin.position.set(-0.040, 0.040, dz); rocket.add(fin);
    }
    // 燃气粒子
    const puffs = [];
    for (let i = 0; i < 8; i++) {
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.008, 10, 8), new THREE.MeshStandardMaterial({ color: 0xffb703, emissive: 0xff8c38, emissiveIntensity: 0.7, transparent: true, opacity: 0.85 }));
      root.add(p); puffs.push({ mesh: p, u: i / 8 });
    }
    rocket.position.set(-0.19, 0, Z0);

    let ui = null, mIdx = 1, uIdx = 1, dm = 0.3, done = false, ph = 0;
    let mSeg, uSeg, dmSlider, readoutApi, rows;
    const records = new Map();
    const m = () => MS[mIdx], u = () => US[uIdx];
    const dv = () => rocketDeltaV(dm, m(), u());

    function drawScreen() {
      screenBg(sg, '0 = m·Δv − Δm·u（反冲）');
      sg.font = 'bold 19px sans-serif';
      sg.fillText(`箭体 m=${m().toFixed(1)} kg，喷出燃气 Δm=${dm.toFixed(2)} kg，喷气速度 u=${u()} m/s`, 24, 78);
      sg.fillText(`火箭获得速度 Δv=Δm·u/m=${dv().toFixed(1)} m/s（向前）`, 24, 110);
      sg.fillText(`动量：箭体 mΔv=${(m() * dv()).toFixed(1)}，燃气 Δm·u=${(dm * u()).toFixed(1)} kg·m/s（反向）`, 24, 142);
      // 动量条
      const cx = 360, y1 = 230, y2 = 300, scale = 300 / Math.max(1, dm * u());
      sg.strokeStyle = '#243447'; sg.lineWidth = 2; sg.beginPath(); sg.moveTo(cx, 190); sg.lineTo(cx, 340); sg.stroke();
      sg.fillStyle = '#2f9e6e'; sg.fillRect(cx, y1 - 16, (m() * dv()) * scale, 32);
      sg.fillStyle = '#d9534f'; sg.fillRect(cx - (dm * u()) * scale, y2 - 16, (dm * u()) * scale, 32);
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 16px sans-serif';
      sg.fillText(`箭体 mΔv=${(m() * dv()).toFixed(1)}`, cx + 10, y1 - 22);
      sg.fillText(`燃气 Δmu=${(dm * u()).toFixed(1)}`, cx - (dm * u()) * scale, y2 - 22);
      sg.fillStyle = '#243447'; sg.font = '17px sans-serif';
      sg.fillText('箭体向前、燃气向后，动量等大反向，总动量保持为 0', 24, 390);
      sg.font = 'bold 20px sans-serif'; sg.fillText('我的记录', 24, 450);
      [...records.values()].slice(-5).forEach((rec, i) => {
        sg.font = '17px sans-serif';
        sg.fillText(`m=${rec.m.toFixed(1)} kg Δm=${rec.dm.toFixed(2)} kg u=${rec.u} m/s → Δv=${rec.dv.toFixed(1)} m/s`, 24, 482 + i * 30);
      });
      sg.fillStyle = '#1e2c3c'; sg.font = '17px sans-serif'; sg.fillText(`已记录 ${records.size} 组`, 24, 706);
      sh.flush();
    }

    function refreshLook() {
      knobBody.position.x = sh.xOfVal(dm);
      tagV.text(`m=${m().toFixed(1)} kg · u=${u()} m/s · Δv=${dv().toFixed(1)} m/s`);
    }

    function refreshReadout() {
      if (!readoutApi) return;
      readoutApi.set('dv', `${dv().toFixed(1)} m/s`);
      readoutApi.set('pr', `${(m() * dv()).toFixed(1)} kg·m/s`);
      readoutApi.set('pg', `${(dm * u()).toFixed(1)} kg·m/s`);
      readoutApi.set('sum', `${(m() * dv() - dm * u()).toFixed(2)}`);
      readoutApi.set('n', `${records.size} 组`);
    }

    function guideText() {
      return `当前 m=${m().toFixed(1)} kg、Δm=${dm.toFixed(2)} kg、u=${u()} m/s：火箭获得 Δv=${dv().toFixed(1)} m/s。拖滑钮改喷气质量、切 u 与 m 并记录，验证反冲。`;
    }

    function setDm(val, sync = true) {
      dm = clamp(val, DMMIN, DMMAX);
      if (sync) dmSlider?.set(dm, false);
      refreshLook(); drawScreen(); refreshReadout();
    }

    function setM(i, sync = true) {
      mIdx = i; if (sync) mSeg?.set(i, false);
      refreshLook(); drawScreen(); refreshReadout();
    }

    function setU(i, sync = true) {
      uIdx = i; if (sync) uSeg?.set(i, false);
      refreshLook(); drawScreen(); refreshReadout();
    }

    function record() {
      records.set(`${mIdx}:${uIdx}:${dm.toFixed(2)}`, { m: m(), u: u(), dm, dv: dv() });
      rows.add([`${m().toFixed(1)} kg`, `${dm.toFixed(2)} kg`, `${u()} m/s`, `${dv().toFixed(1)} m/s`, `${(m() * dv()).toFixed(1)} kg·m/s`]);
      ui?.status(`已记录：Δv=${dv().toFixed(1)} m/s，箭体动量 ${(m() * dv()).toFixed(1)} kg·m/s 与燃气动量 ${(dm * u()).toFixed(1)} kg·m/s 等大反向。`);
      drawScreen(); refreshReadout();
      const us = new Set([...records.values()].map((x) => x.u));
      const ms = new Set([...records.values()].map((x) => x.m));
      if (!done && records.size >= 3 && us.size >= 2 && ms.size >= 2) {
        done = true; ui?.unlock();
        ui?.observePrediction('反冲：系统内力远大于外力，动量守恒 0=mΔv−Δmu，火箭 Δv=Δmu/m；喷气速度越大、喷出质量越大、箭体越轻，获得速度越大。');
      }
    }

    function reset() {
      records.clear(); done = false; rows?.clear(); mIdx = 1; uIdx = 1; dm = 0.3;
      mSeg?.set(1, false); uSeg?.set(1, false); dmSlider?.set(0.3, false);
      refreshLook(); drawScreen(); refreshReadout(); ui?.status(guideText()); ui?.relock();
    }

    const pointer = draggable(root, [
      {
        obj: knobBody, plane: 'xy', offset: Z_HANDLE,
        hint: () => `左右拖：改喷出燃气质量 Δm（当前 ${dm.toFixed(2)} kg）`,
        onDrag(p) { setDm(sh.valOfX(p.x)); },
        onEnd() { ui?.status(guideText()); },
      },
    ], {
      tip: ctx.tag('', 'pill'),
      taps: [{ obj: recBtn, hint: '点一下：记录反冲速度', onTap: () => record() }],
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
        mSeg = seg('箭体质量 m', MS.map((x) => `${x.toFixed(1)} kg`), (val, i) => { setM(i); panel.status(guideText()); }, { value: 1 });
        uSeg = seg('喷气速度 u', US.map((x) => `${x} m/s`), (val, i) => { setU(i); panel.status(guideText()); }, { value: 1 });
        dmSlider = slider('喷出燃气质量 Δm（也可拖 3D 滑钮）', { min: DMMIN, max: DMMAX, step: 0.05, value: dm, fmt: (x) => `${x.toFixed(2)} kg`, onInput(val) { setDm(val, false); panel.status(guideText()); } });
        panel.controls.append(mSeg.el, uSeg.el, dmSlider.el);
        panel.controls.append(buttons([
          { text: '记录反冲速度', onClick: record },
          { text: '一键测三组', onClick() {
            setM(1); setU(1); setDm(0.3); record(); setU(2); record(); setM(0); record();
          } },
          { text: '全部重做', ghost: true, onClick: reset },
        ]).el);
        panel.controls.append(note('反冲：系统内力远大于外力时动量守恒。火箭喷气：0=mΔv−Δmu，Δv=Δmu/m。喷气速度越大、喷出质量越大、箭体质量越小，箭体获得的速度越大；太空中没有空气也能靠反冲加速。'));
        readoutApi = readout([
          { key: 'dv', label: '火箭获得速度 Δv' },
          { key: 'pr', label: '箭体动量 mΔv' },
          { key: 'pg', label: '燃气动量 Δmu' },
          { key: 'sum', label: '总动量（前为正）' },
          { key: 'n', label: '记录组数' },
        ]);
        rows = table(['m', 'Δm', 'u', 'Δv', 'mΔv']);
        panel.data.append(readoutApi.el, rows.el);
        const srcEl = panel.el.querySelector('.answer .src'); if (srcEl) { srcEl.style.minHeight = '64px'; srcEl.style.paddingRight = '76px'; }
        mSeg.set(1, false); uSeg.set(1, false); dmSlider.set(0.3, false);
        refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText());
      },
      update(dt) {
        pointer.update(dt);
        ph = (ph + dt * 0.5) % 1;
        // 0..0.2 喷气；之后箭体前进
        const u0 = Math.min(1, ph / 0.2);
        const travel = Math.min(0.16, (ph - 0.2 > 0 ? (ph - 0.2) * 1.3 * (dv() / 300) : 0));
        rocket.position.set(-0.19 + travel * 0.5, 0, Z0);
        for (const pf of puffs) {
          const tt = (ph * 3 + pf.u) % 1;
          pf.mesh.position.set(-0.265 - tt * 0.08, 0.040 + Math.sin(tt * 6) * 0.01, Z0);
          pf.mesh.scale.setScalar(0.5 + tt * 1.3);
          pf.mesh.material.opacity = 0.85 * (1 - tt);
          pf.mesh.visible = ph < 0.85;
        }
        void u0;
      },
      debug: {
        get state() { return { mIdx, uIdx, dm, nRec: records.size, done }; },
        qa: qaFlow(pointer, [
          { name: '真鼠标拖滑钮到 Δm=0.5 kg', drag: knobBody, to: new THREE.Vector3(sh.xOfVal(0.5), 0.025, Z_HANDLE), wait: 0.8 },
          { name: '点绿钮记录', tap: recBtn, wait: 0.8 },
          { name: '补测速度与箭体质量', run() {
            setU(2, true); record(); mSeg.set(0, true); record();
            if (!done) throw Error(`未解锁，记录 ${records.size}`);
          } },
          { name: '掀开课本结论', run() { ui.go(2); ui.el.querySelector('.flap-front').click(); if (!ui.el.querySelector('.flap.open')) throw Error('结论未打开'); } },
        ]),
      },
      dispose() { pointer.dispose(); sh.dispose(); },
    };
  },
};
