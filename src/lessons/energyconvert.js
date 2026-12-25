// 必修第三册第 79–82 页，图 12.1-1「电路中电荷定向移动的示意图」。
// 左侧：同一段电路可切换电热器（纯电阻）与电动机（非纯电阻），拖滑钮改电流、切换电阻；
// 右侧：大屏对比电功 W=UIt、电热 Q=I²Rt 与机械能，记录验证纯电阻 W=Q、非纯电阻 W>Q。
import * as THREE from 'three';
import { paint, inked } from '../live/ink.js';
import { electricWork, jouleHeat, electricPower, joulePower, motorBalance } from './kit/circuits.js';
import { clamp, draggable } from './kit/interact.js';
import { buttons, seg, slider, readout, table, note } from './kit/ui.js';
import { qaFlow } from './kit/chemlesson.js';
import { createLabShell, screenBg, Z_HANDLE } from './kit/labShell.js';

const IMIN = 0.5, IMAX = 3.0, RS = [2, 4, 6], T = 5, E_BACK = 3.0;
const X0 = -0.15, Z0 = -0.02;

export default {
  id: 'energyconvert',
  fig: '图12.1-1',
  title: '电路中电荷定向移动的示意图',
  stampText: '模拟',
  predict: {
    q: '电动机正常工作时，消耗的电能全部转化为内能吗？',
    options: ['全部转化为内能', '大部分转化为机械能', '全部转化为机械能'],
    answer: 1,
  },
  conclusion: {
    page: 84,
    rect: [216, 524, 534, 570],
    quote: '电流通过导体产生的热量跟电流的二次方成正比，跟导体的电阻及通电时间成正比。',
    why: '电流做功 W=UIt 是电能转化为其他形式能的总量；焦耳定律 Q=I²Rt 只算发热部分。纯电阻（电热器）电能全部转化为内能，W=Q=UIt=I²Rt，P=UI=I²R；非纯电阻（电动机）还有机械能输出，W=UIt>Q=I²Rt，此时 U>IR，欧姆定律不适用于整段电动机。',
    src: '课本第 80 页 · 第十二章 第1节 电路中的能量转化',
  },

  create(ctx) {
    const sh = createLabShell(ctx, { vMin: IMIN, vMax: IMAX, vInit: 1.5 });
    const { root, knobBody, recBtn, sg, tagV } = sh;
    const base = inked(new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.006, 0.11), paint(0xd9e1e8)), { width: 0.45 });
    base.position.set(X0, 0.009, Z0); root.add(base);
    // 电热器：发热管
    const heaterGroup = new THREE.Group(); root.add(heaterGroup);
    const coil = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.11, 20), new THREE.MeshStandardMaterial({ color: 0xd9534f, emissive: 0xff5a36, emissiveIntensity: 0.3, roughness: 0.4 })), { width: 0.45 });
    coil.rotation.z = Math.PI / 2; coil.position.set(-0.15, 0.034, Z0); heaterGroup.add(coil);
    for (const x of [-0.235, -0.065]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.022, 12), paint(0x8a94a3));
      leg.position.set(x, 0.021, Z0); heaterGroup.add(leg);
    }
    // 电动机：机身 + 转轴 + 扇叶
    const motorGroup = new THREE.Group(); root.add(motorGroup);
    const body = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.08, 22), paint(0x4b5b6e)), { width: 0.45 });
    body.rotation.z = Math.PI / 2; body.position.set(-0.185, 0.038, Z0); motorGroup.add(body);
    const rotor = new THREE.Group();
    rotor.position.set(-0.085, 0.056, Z0); motorGroup.add(rotor);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.05, 12), paint(0x9aa6b5));
    shaft.rotation.z = Math.PI / 2; shaft.position.set(0.02, 0, 0); rotor.add(shaft);
    for (let k = 0; k < 3; k++) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.036, 0.010), paint(0xe0912b));
      blade.position.set(0.045, 0, 0); blade.rotation.x = (k * Math.PI * 2) / 3;
      const holder = new THREE.Group(); holder.rotation.x = (k * Math.PI * 2) / 3;
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.030, 0.010), paint(0xe0912b));
      b.position.set(0.048, 0.015, 0); holder.add(b); rotor.add(holder);
      void blade;
    }

    let ui = null, motor = false, I = 1.5, rIdx = 0, done = false, spin = 0;
    let motorSeg, rSeg, iSlider, readoutApi, rows;
    const records = new Map();
    const R = () => RS[rIdx];
    const U = () => (motor ? I * R() + E_BACK : I * R());
    const W = () => electricWork(U(), I, T);
    const Q = () => jouleHeat(I, R(), T);
    const bal = () => motorBalance(U(), I, R());
    const eff = () => (motor ? bal().Pmech / bal().Pin : 1);

    function drawScreen() {
      screenBg(sg, motor ? '非纯电阻：W = Q + E机' : '纯电阻：W = Q = I²Rt');
      sg.font = 'bold 19px sans-serif';
      sg.fillText(`${motor ? '电动机' : '电热器'}：I=${I.toFixed(2)} A，R=${R()} Ω，U=${U().toFixed(2)} V，t=${T} s`, 24, 78);
      sg.fillText(`W=UIt=${W().toFixed(1)} J，Q=I²Rt=${Q().toFixed(1)} J，W−Q=${(W() - Q()).toFixed(1)} J`, 24, 110);
      // 柱状对比
      const L = 110, T0 = 400, Wd = 120, gap = 90;
      const maxV = Math.max(W(), 1);
      const bars = [
        { label: '电功 W', v: W(), c: '#3b82c4' },
        { label: '电热 Q', v: Q(), c: '#d9534f' },
        { label: '机械能', v: Math.max(0, W() - Q()), c: '#2f9e6e' },
      ];
      sg.strokeStyle = '#243447'; sg.lineWidth = 2.5;
      sg.beginPath(); sg.moveTo(70, 160); sg.lineTo(70, T0); sg.lineTo(690, T0); sg.stroke();
      bars.forEach((b, i) => {
        const h = (b.v / maxV) * 210;
        const x = L + i * (Wd + gap);
        sg.fillStyle = b.c; sg.fillRect(x, T0 - h, Wd, h);
        sg.fillStyle = '#1e2c3c'; sg.font = 'bold 17px sans-serif';
        sg.fillText(`${b.v.toFixed(1)} J`, x, T0 - h - 10);
        sg.font = '17px sans-serif'; sg.fillText(b.label, x + 12, T0 + 26);
      });
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 20px sans-serif'; sg.fillText('我的记录', 24, 500);
      [...records.values()].slice(-5).forEach((rec, i) => {
        sg.font = '17px sans-serif';
        sg.fillText(`${rec.motor ? '电动机' : '电热器'} I=${rec.I.toFixed(2)} A R=${rec.R} Ω → W=${rec.W.toFixed(1)} J，Q=${rec.Q.toFixed(1)} J`, 24, 532 + i * 30);
      });
      sg.fillStyle = '#1e2c3c'; sg.font = '17px sans-serif'; sg.fillText(`已记录 ${records.size} 组`, 24, 706);
      sh.flush();
    }

    function refreshLook() {
      heaterGroup.visible = !motor; motorGroup.visible = motor;
      coil.material.emissiveIntensity = motor ? 0 : 0.25 + 0.55 * (I / IMAX);
      knobBody.position.x = sh.xOfVal(I);
      tagV.text(`${motor ? '电动机' : '电热器'} · U=${U().toFixed(2)} V · η=${(eff() * 100).toFixed(0)}%`);
    }

    function refreshReadout() {
      if (!readoutApi) return;
      readoutApi.set('U', `${U().toFixed(2)} V`);
      readoutApi.set('W', `${W().toFixed(1)} J`);
      readoutApi.set('Q', `${Q().toFixed(1)} J`);
      readoutApi.set('eta', `${(eff() * 100).toFixed(1)}%`);
      readoutApi.set('n', `${records.size} 组`);
    }

    function guideText() {
      return `当前${motor ? '电动机（非纯电阻）' : '电热器（纯电阻）'}：I=${I.toFixed(2)} A、R=${R()} Ω、U=${U().toFixed(2)} V。拖滑钮调电流、切换负载并记录，比较 W=UIt 与 Q=I²Rt。`;
    }

    function setI(val, sync = true) {
      I = clamp(val, IMIN, IMAX);
      if (sync) iSlider?.set(I, false);
      refreshLook(); drawScreen(); refreshReadout();
    }

    function setMotor(val, sync = true) {
      motor = !!val;
      if (sync) motorSeg?.set(motor ? 1 : 0, false);
      refreshLook(); drawScreen(); refreshReadout();
    }

    function setR(i, sync = true) {
      rIdx = i;
      if (sync) rSeg?.set(i, false);
      refreshLook(); drawScreen(); refreshReadout();
    }

    function record() {
      records.set(`${motor}:${rIdx}:${I.toFixed(2)}`, { motor, I, R: R(), W: W(), Q: Q() });
      rows.add([motor ? '电动机' : '电热器', `${I.toFixed(2)} A`, `${R()} Ω`, `${U().toFixed(2)} V`, `${W().toFixed(1)} J`, `${Q().toFixed(1)} J`]);
      ui?.status(`已记录：${motor ? '电动机' : '电热器'} W=${W().toFixed(1)} J，Q=${Q().toFixed(1)} J，W−Q=${(W() - Q()).toFixed(1)} J。`);
      drawScreen(); refreshReadout();
      const h = [...records.values()].filter((r) => !r.motor);
      const m = [...records.values()].filter((r) => r.motor);
      if (!done && h.length >= 2 && m.length >= 2) {
        done = true; ui?.unlock();
        ui?.observePrediction('纯电阻电路电能全部转为内能：W=Q=UIt=I²Rt，P=UI=I²R；非纯电阻（电动机）W=UIt>Q=I²Rt，差值转为机械能，此时 U>IR。');
      }
    }

    function reset() {
      records.clear(); done = false; rows?.clear(); motor = false; I = 1.5; rIdx = 0;
      motorSeg?.set(0, false); rSeg?.set(0, false); iSlider?.set(1.5, false);
      refreshLook(); drawScreen(); refreshReadout(); ui?.status(guideText()); ui?.relock();
    }

    const pointer = draggable(root, [
      {
        obj: knobBody, plane: 'xy', offset: Z_HANDLE,
        hint: () => `左右拖：改电流 I（当前 ${I.toFixed(2)} A）`,
        onDrag(p) { setI(sh.valOfX(p.x)); },
        onEnd() { ui?.status(guideText()); },
      },
    ], {
      tip: ctx.tag('', 'pill'),
      taps: [{ obj: recBtn, hint: '点一下：记录电功与电热', onTap: () => record() }],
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
        motorSeg = seg('用电器类型', ['电热器（纯电阻）', '电动机（非纯电阻）'], (val, i) => { setMotor(i === 1); panel.status(guideText()); }, { value: 0 });
        rSeg = seg('电阻 R', RS.map((x) => `${x} Ω`), (val, i) => { setR(i); panel.status(guideText()); }, { value: 0 });
        iSlider = slider('电流 I（也可拖 3D 滑钮）', { min: IMIN, max: IMAX, step: 0.1, value: I, fmt: (x) => `${x.toFixed(2)} A`, onInput(val) { setI(val, false); panel.status(guideText()); } });
        panel.controls.append(motorSeg.el, rSeg.el, iSlider.el);
        panel.controls.append(buttons([
          { text: '记录当前电功与电热', onClick: record },
          { text: '一键对比纯电阻与非纯电阻', onClick() {
            setMotor(false); setR(0); setI(2.0); record(); setI(1.0); record();
            setMotor(true); setI(2.0); record(); setI(1.0); record();
          } },
          { text: '全部重做', ghost: true, onClick: reset },
        ]).el);
        panel.controls.append(note('电流做功 W=UIt 是电能转化的总量；焦耳定律 Q=I²Rt 只算导体发热。纯电阻：W=Q；电动机：W=Q+E机，U>IR，欧姆定律对整段电动机不成立。'));
        readoutApi = readout([
          { key: 'U', label: '用电器两端电压 U' },
          { key: 'W', label: `5 s 内电功 W` },
          { key: 'Q', label: `5 s 内电热 Q` },
          { key: 'eta', label: '能量转化效率' },
          { key: 'n', label: '记录组数' },
        ]);
        rows = table(['用电器', 'I', 'R', 'U', 'W', 'Q']);
        panel.data.append(readoutApi.el, rows.el);
        const srcEl = panel.el.querySelector('.answer .src'); if (srcEl) { srcEl.style.minHeight = '64px'; srcEl.style.paddingRight = '76px'; }
        motorSeg.set(0, false); rSeg.set(0, false); iSlider.set(1.5, false);
        refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText());
      },
      update(dt) {
        pointer.update(dt);
        if (motor) { spin += dt * I * 2.2; rotor.rotation.x = spin; }
      },
      debug: {
        get state() { return { motor, I, rIdx, nRec: records.size, done }; },
        qa: qaFlow(pointer, [
          { name: '真鼠标拖滑钮到 I=2.0 A', drag: knobBody, to: new THREE.Vector3(sh.xOfVal(2.0), 0.025, Z_HANDLE), wait: 0.8 },
          { name: '点绿钮记录电热器', tap: recBtn, wait: 0.8 },
          { name: '补测电热器与电动机', run() {
            setI(1.0, true); record();
            motorSeg.set(1, true); record();
            setI(2.0, true); record();
            if (!done) throw Error(`未解锁，记录 ${records.size}`);
          } },
          { name: '掀开课本结论', run() { ui.go(2); ui.el.querySelector('.flap-front').click(); if (!ui.el.querySelector('.flap.open')) throw Error('结论未打开'); } },
        ]),
      },
      dispose() { pointer.dispose(); sh.dispose(); },
    };
  },
};
