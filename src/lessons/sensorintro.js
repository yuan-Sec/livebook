// 选择性必修第二册第 91–92 页，图 5.1-1「干簧管」。
// 左侧：磁体从上方靠近玻璃管，管内两片簧片被磁化吸合，电路接通、小灯泡发光；
// 右侧：大屏画磁感应强度随距离的变化曲线与吸合阈值，记录临界距离。
import * as THREE from 'three';
import { paint, inked } from '../live/ink.js';
import { reedField, reedClosed } from './kit/em2.js';
import { clamp, draggable } from './kit/interact.js';
import { buttons, slider, readout, table, note } from './kit/ui.js';
import { qaFlow } from './kit/chemlesson.js';
import { createLabShell, screenBg, Z_HANDLE } from './kit/labShell.js';

const DMIN = 0, DMAX = 50, DSTEP = 2;   // mm
const BTH = 0.004;
const TUBE_X = -0.15, TUBE_Y = 0.062, Z0 = -0.02;

export default {
  id: 'sensorintro',
  fig: '图5.1-1',
  title: '干簧管',
  stampText: '模拟',
  predict: {
    q: '把磁体靠近干簧管，管内簧片为什么会接通？',
    options: ['簧片被磁化后相互吸引', '簧片受热膨胀', '磁体直接压住簧片'],
    answer: 0,
  },
  conclusion: {
    page: 96,
    rect: [220, 518, 530, 601],
    quote: '在现代技术中，传感器（sensor）是指这样一类器件或装置：它能够感受诸如力、温度、光、声、化学成分等被测量，并能把它们按照一定的规律转换为便于传送和处理的可用信号输出。',
    why: '传感器能感受非电学量（力、温度、光、声、化学成分等），并按一定规律转换成便于测量、传输和处理的电学量或电路通断。干簧管是磁传感器：磁体靠近时管内软磁簧片被磁化而吸合，把磁场信号转换成电路的通断。传感器一般由敏感元件和转换元件组成。',
    src: '课本第 92 页 · 第五章 第1节 认识传感器',
  },

  create(ctx) {
    const sh = createLabShell(ctx, { vMin: DMIN, vMax: DMAX, vInit: 30, tagX: -0.15, tagY: 0.20, tagZ: -0.02 });
    const { root, knobBody, recBtn, sg, tagV } = sh;

    // 玻璃管
    const glass = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0115, 0.0115, 0.115, 22, 1, true),
      new THREE.MeshPhysicalMaterial({ color: 0xdbeafe, transparent: true, opacity: 0.22, roughness: 0.1, side: THREE.DoubleSide })
    );
    glass.rotation.z = Math.PI / 2; glass.position.set(TUBE_X, TUBE_Y, Z0); root.add(glass);
    for (const x of [TUBE_X - 0.060, TUBE_X + 0.060]) {
      const cap = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.0135, 0.0135, 0.010, 18), paint(0x8fa3b5)), { width: 0.3 });
      cap.rotation.z = Math.PI / 2; cap.position.set(x, TUBE_Y, Z0); root.add(cap);
    }
    // 两片簧片
    const reedMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.6, roughness: 0.3 });
    const reedL = inked(new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.0032, 0.006), reedMat), { width: 0.3 });
    const reedR = inked(new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.0032, 0.006), reedMat), { width: 0.3 });
    reedL.position.set(TUBE_X - 0.027, TUBE_Y, Z0); root.add(reedL);
    reedR.position.set(TUBE_X + 0.027, TUBE_Y, Z0); root.add(reedR);

    // 磁体（N 红 / S 蓝）
    const magnet = new THREE.Group();
    const nMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.4 });
    const sMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.4 });
    const nHalf = inked(new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.018, 0.030), nMat), { width: 0.35 });
    const sHalf = inked(new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.018, 0.030), sMat), { width: 0.35 });
    nHalf.position.set(-0.014, 0, 0); sHalf.position.set(0.014, 0, 0);
    magnet.add(nHalf, sHalf);
    magnet.position.set(TUBE_X, 0.11, Z0); root.add(magnet);

    // 小灯泡与导线
    const lampMat = new THREE.MeshStandardMaterial({ color: 0xfef9c3, emissive: 0xfacc15, emissiveIntensity: 0.05, roughness: 0.2 });
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.018, 20, 14), lampMat);
    lamp.position.set(-0.01, 0.048, Z0); root.add(lamp);
    const lampBase = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.012, 0.022, 16), paint(0x64748b)), { width: 0.3 });
    lampBase.position.set(-0.01, 0.020, Z0); root.add(lampBase);
    const wire = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.0032, 0.0032), paint(0x94a3b8));
    wire.position.set(-0.055, 0.032, Z0); root.add(wire);

    const tagL = ctx.tag('小灯泡', 'pill').loc(root, -0.01, 0.085, Z0);
    const tagM = ctx.tag('磁体', 'pill').loc(magnet, 0, 0.028, 0);

    let ui = null, d = 30, done = false, tt = 0, lastDraw = -1;
    let dSlider, readoutApi, rows;
    const records = new Map();
    const Bval = () => reedField(d / 1000);
    const closed = () => reedClosed(Bval(), BTH);

    function refreshLook() {
      knobBody.position.x = sh.xOfVal(d);
      magnet.position.y = 0.095 + d * 0.0012;
      const on = closed();
      // 簧片吸合：内端靠近
      reedL.position.x = TUBE_X - (on ? 0.024 : 0.027);
      reedR.position.x = TUBE_X + (on ? 0.024 : 0.027);
      lampMat.emissiveIntensity = on ? 2.6 : 0.05;
      tagV.text(`d=${d.toFixed(0)} mm · B=${(Bval() * 1000).toFixed(1)} mT · ${on ? '吸合，灯亮' : '断开，灯灭'}`);
    }

    function drawScreen() {
      screenBg(sg, '干簧管：磁场控制的开关');
      sg.textAlign = 'left';
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 19px sans-serif';
      sg.fillText(`磁体到干簧管的距离 d = ${d.toFixed(0)} mm，B = ${(Bval() * 1000).toFixed(1)} mT`, 24, 82);
      sg.fillStyle = closed() ? '#15803d' : '#b91c1c';
      sg.fillText(`簧片：${closed() ? '被磁化吸合 → 电路接通，小灯泡发光' : '分开 → 电路断开，小灯泡熄灭'}`, 24, 114);
      sg.fillStyle = '#475569'; sg.font = '16px sans-serif';
      sg.fillText(`吸合阈值约 B₀ = ${(BTH * 1000).toFixed(0)} mT（对应 d ≈ 32 mm）`, 24, 146);

      // B-d 曲线
      const L = 96, R = 752, BASE = 470, TOP = 220;
      const X = (dd) => L + (dd / DMAX) * (R - L);
      const Y = (bb) => BASE - (bb / 0.02) * (BASE - TOP);
      sg.strokeStyle = '#cbd5e1'; sg.lineWidth = 1.5;
      for (let k = 0; k <= 4; k++) {
        const bb = (0.02 * k) / 4, yy = Y(bb);
        sg.beginPath(); sg.moveTo(L, yy); sg.lineTo(R, yy); sg.stroke();
        sg.fillStyle = '#64748b'; sg.font = '13px sans-serif'; sg.textAlign = 'right';
        sg.fillText(`${Math.round(bb * 1000)}`, L - 8, yy + 5);
      }
      sg.textAlign = 'left';
      sg.strokeStyle = '#2b3a4a'; sg.lineWidth = 2.5;
      sg.beginPath(); sg.moveTo(L, TOP - 14); sg.lineTo(L, BASE); sg.lineTo(R, BASE); sg.stroke();
      sg.fillStyle = '#1e2c3c'; sg.font = '15px sans-serif';
      sg.fillText('B / mT', L - 8, TOP - 22); sg.fillText('d / mm', R - 46, BASE + 28);
      // 阈值线
      sg.strokeStyle = '#dc2626'; sg.lineWidth = 2; sg.setLineDash([8, 6]);
      sg.beginPath(); sg.moveTo(L, Y(BTH)); sg.lineTo(R, Y(BTH)); sg.stroke(); sg.setLineDash([]);
      sg.fillStyle = '#dc2626'; sg.font = 'bold 14px sans-serif'; sg.fillText('吸合阈值 4 mT', R - 140, Y(BTH) - 8);
      // 曲线
      sg.strokeStyle = '#2563eb'; sg.lineWidth = 3.5; sg.beginPath();
      for (let k = 0; k <= 120; k++) {
        const dd = (DMAX * k) / 120;
        const bb = reedField(dd / 1000);
        if (k === 0) sg.moveTo(X(dd), Y(bb)); else sg.lineTo(X(dd), Y(bb));
      }
      sg.stroke();
      // 当前点
      const px = X(d), py = Y(clamp(Bval(), 0, 0.02));
      sg.fillStyle = closed() ? '#15803d' : '#b91c1c';
      sg.beginPath(); sg.arc(px, py, 7, 0, Math.PI * 2); sg.fill();
      sg.font = 'bold 15px sans-serif';
      sg.fillText(`${(Bval() * 1000).toFixed(1)} mT`, px + 10, py - 8);

      sg.fillStyle = '#475569'; sg.font = '16px sans-serif';
      sg.fillText('磁体越近，干簧管处磁场越强；磁场达到阈值时簧片吸合，把磁场信号转成电路的通断。', 24, 540);

      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 20px sans-serif'; sg.fillText('我的记录', 24, 586);
      sg.font = '16px sans-serif';
      [...records.values()].slice(-4).forEach((rec, i) => {
        sg.fillStyle = '#243447';
        sg.fillText(`d=${rec.d} mm，B=${(rec.B * 1000).toFixed(1)} mT → ${rec.on ? '吸合（灯亮）' : '断开（灯灭）'}`, 24, 618 + i * 26);
      });
      sg.fillStyle = '#1e2c3c'; sg.fillText(`已记录 ${records.size} 组`, 24, 712);
      sh.flush();
    }

    function refreshReadout() {
      if (!readoutApi) return;
      readoutApi.set('d', `${d.toFixed(0)} mm`);
      readoutApi.set('b', `${(Bval() * 1000).toFixed(1)} mT`);
      readoutApi.set('st', closed() ? '吸合（灯亮）' : '断开（灯灭）');
      readoutApi.set('n', `${records.size} 组`);
    }

    function guideText() {
      return `磁体距离 d=${d.toFixed(0)} mm 时 B=${(Bval() * 1000).toFixed(1)} mT：${closed() ? '簧片吸合、灯亮' : '簧片分开、灯灭'}。拖滑钮移动磁体，找出吸合临界距离并记录。`;
    }

    function setD(val, sync = true) {
      d = clamp(Math.round(val / DSTEP) * DSTEP, DMIN, DMAX);
      if (sync) dSlider?.set(d, false);
      refreshLook(); drawScreen(); refreshReadout();
    }

    function record() {
      const on = closed();
      records.set(d, { d, B: Bval(), on });
      rows.add([`${d} mm`, `${(Bval() * 1000).toFixed(1)} mT`, on ? '吸合' : '断开']);
      ui?.status(`已记录 d=${d} mm：B=${(Bval() * 1000).toFixed(1)} mT，${on ? '吸合（灯亮）' : '断开（灯灭）'}。`);
      drawScreen(); refreshReadout();
      const rs = [...records.values()];
      if (!done && rs.length >= 3 && rs.some((r) => r.on) && rs.some((r) => !r.on) && rs.some((r) => r.d >= 40) && rs.some((r) => r.d <= 12)) {
        done = true; ui?.unlock();
        ui?.observePrediction('传感器能感受非电学量并按规律转换成电学量或电路通断。干簧管是磁传感器：磁体靠近时簧片被磁化吸合，接通电路点亮小灯泡。');
      }
    }

    function reset() {
      records.clear(); done = false; rows?.clear(); d = 30;
      dSlider?.set(30, false);
      refreshLook(); drawScreen(); refreshReadout(); ui?.status(guideText()); ui?.relock();
    }

    const pointer = draggable(root, [
      {
        obj: knobBody, plane: 'xy', offset: Z_HANDLE,
        hint: () => `左右拖：改磁体距离 d（当前 ${d.toFixed(0)} mm）`,
        onDrag(p) { setD(sh.valOfX(p.x)); },
        onEnd() { ui?.status(guideText()); },
      },
    ], {
      tip: ctx.tag('', 'pill'),
      taps: [{ obj: recBtn, hint: '点一下：记录吸合/断开状态', onTap: () => record() }],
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
        dSlider = slider('磁体距离 d（也可拖 3D 滑钮）', { min: DMIN, max: DMAX, step: DSTEP, value: d, fmt: (x) => `${x.toFixed(0)} mm`, onInput(val) { setD(val, false); panel.status(guideText()); } });
        panel.controls.append(dSlider.el);
        panel.controls.append(buttons([
          { text: '记录吸合/断开', onClick: record },
          { text: '一键测三组', onClick() { setD(0, true); record(); setD(20, true); record(); setD(50, true); record(); } },
          { text: '全部重做', ghost: true, onClick: reset },
        ]).el);
        panel.controls.append(note('传感器能感受力、温度、光、声、化学成分等被测量，并按一定规律转换成便于传送和处理的电信号（电压、电流或电路通断）。干簧管是磁传感器：磁体靠近时两片软磁簧片被磁化吸合，接通电路。'));
        readoutApi = readout([
          { key: 'd', label: '磁体距离 d' },
          { key: 'b', label: '干簧管处 B' },
          { key: 'st', label: '簧片状态' },
          { key: 'n', label: '记录组数' },
        ]);
        rows = table(['d', 'B', '状态']);
        panel.data.append(readoutApi.el, rows.el);
        const srcEl = panel.el.querySelector('.answer .src'); if (srcEl) { srcEl.style.minHeight = '64px'; srcEl.style.paddingRight = '76px'; }
        dSlider.set(30, false);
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
        get state() { return { d, nRec: records.size, done }; },
        qa: qaFlow(pointer, [
          { name: '真鼠标拖滑钮到 d=10 mm', drag: knobBody, to: new THREE.Vector3(sh.xOfVal(10), 0.025, Z_HANDLE), wait: 0.8 },
          { name: '点绿钮记录（吸合）', tap: recBtn, wait: 0.8 },
          { name: '补测远距离与中间距离', run() {
            setD(50, true); record(); setD(20, true); record();
            if (!done) throw Error(`未解锁，记录 ${records.size}`);
          } },
          { name: '掀开课本结论', run() { ui.go(2); ui.el.querySelector('.flap-front').click(); if (!ui.el.querySelector('.flap.open')) throw Error('结论未打开'); } },
        ]),
      },
      dispose() { pointer.dispose(); sh.dispose(); },
    };
  },
};
