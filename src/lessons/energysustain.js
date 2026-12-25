// 必修第三册第 93–95 页，图 12.4-1「太阳能的转化」。
// 左侧：太阳能→风车→电灯的转化链，能量包逐级变小；拖滑钮改转化效率，切不同能源路径；
// 右侧：大屏画能量流向条（有用 / 耗散），记录验证总量守恒但可用品质降低。
import * as THREE from 'three';
import { paint, inked } from '../live/ink.js';
import { clamp, draggable } from './kit/interact.js';
import { buttons, seg, slider, readout, table, note } from './kit/ui.js';
import { qaFlow } from './kit/chemlesson.js';
import { createLabShell, screenBg, Z_HANDLE } from './kit/labShell.js';

const ETA_MIN = 20, ETA_MAX = 90, E_IN = 100;
const X0 = -0.15, Z0 = -0.02;
const PATHS = [
  { name: '太阳能→风能→电能', from: '太阳能', mid: '风能', to: '电能' },
  { name: '太阳能→水能→电能', from: '太阳能', mid: '水能', to: '电能' },
  { name: '化学能→电能→光能', from: '化学能', mid: '电能', to: '光能' },
];

export default {
  id: 'energysustain',
  fig: '图12.4-1',
  title: '太阳能的转化',
  stampText: '模拟',
  predict: {
    q: '能量守恒，为什么还要节约能源？',
    options: ['能量其实变少了', '能量可利用的品质降低了', '能量转化没有损失'],
    answer: 1,
  },
  conclusion: {
    page: 98,
    rect: [218, 660, 532, 728],
    quote: '能量的耗散表明，在能源的利用过程中，能量在数量上虽未减少，但在可利用的品质上降低了，从便于利用的能源变成不便于利用的能源。',
    why: '能量既不会凭空产生，也不会凭空消失，总量守恒；但能量转化和转移有方向性：热量会自发从高温物体传向低温物体，散失到环境中的内能很难再收集利用。能源利用中能量数量未减少，可利用品质却降低了，这就是要节约能源、提高效率的根本原因。',
    src: '课本第 94 页 · 第十二章 第4节 能源与可持续发展',
  },

  create(ctx) {
    const sh = createLabShell(ctx, { vMin: ETA_MIN, vMax: ETA_MAX, vInit: 60 });
    const { root, knobBody, recBtn, sg, tagV } = sh;
    const base = inked(new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.006, 0.11), paint(0xd9e1e8)), { width: 0.45 });
    base.position.set(X0, 0.009, Z0); root.add(base);
    // 太阳
    const sunMat = new THREE.MeshStandardMaterial({ color: 0xffd166, emissive: 0xffb703, emissiveIntensity: 0.8, roughness: 0.4 });
    const sun = inked(new THREE.Mesh(new THREE.SphereGeometry(0.032, 24, 18), sunMat), { width: 0.45 });
    sun.position.set(-0.25, 0.062, Z0); root.add(sun);
    // 风车/水轮：塔架 + 转子
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.009, 0.07, 12), paint(0x8a94a3));
    tower.position.set(-0.13, 0.045, Z0); root.add(tower);
    const rotor = new THREE.Group(); rotor.position.set(-0.13, 0.088, Z0); root.add(rotor);
    for (let k = 0; k < 3; k++) {
      const h = new THREE.Group(); h.rotation.z = (k * Math.PI * 2) / 3;
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.044, 0.004), paint(0x2f9e6e));
      b.position.y = 0.022; h.add(b); rotor.add(h);
    }
    // 灯泡
    const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.012, 0.012, 16), paint(0x8a94a3));
    lampBase.position.set(-0.02, 0.020, Z0); root.add(lampBase);
    const bulbMat = new THREE.MeshStandardMaterial({ color: 0xfff1c9, emissive: 0xffc94d, emissiveIntensity: 0.5, roughness: 0.3 });
    const bulb = inked(new THREE.Mesh(new THREE.SphereGeometry(0.016, 20, 16), bulbMat), { width: 0.4 });
    bulb.position.set(-0.02, 0.044, Z0); root.add(bulb);
    // 能量包
    const packets = [];
    for (let i = 0; i < 6; i++) {
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.007, 12, 10), new THREE.MeshStandardMaterial({ color: 0xffb703, emissive: 0xffb703, emissiveIntensity: 0.5 }));
      root.add(p); packets.push({ mesh: p, u: i / 6 });
    }

    let ui = null, pathIdx = 0, eta = 60, done = false, spin = 0, t = 0;
    let pathSeg, etaSlider, readoutApi, rows;
    const records = new Map();
    const P = () => PATHS[pathIdx];
    const useful = () => (E_IN * eta) / 100;
    const lost = () => E_IN - useful();

    function drawScreen() {
      screenBg(sg, '能量守恒，但可利用品质降低');
      const p = P();
      sg.font = 'bold 19px sans-serif';
      sg.fillText(`${p.from} → ${p.mid} → ${p.to}`, 24, 78);
      sg.fillText(`输入 ${E_IN} J，转化效率 η=${eta}%，有用 ${useful().toFixed(1)} J，耗散 ${lost().toFixed(1)} J`, 24, 110);
      // 能量流向条
      const L = 80, W = 640, Y1 = 200, Y2 = 300;
      sg.fillStyle = '#e8edf3'; sg.fillRect(L, Y1, W, 56);
      sg.fillStyle = '#2f9e6e'; sg.fillRect(L, Y1, (W * eta) / 100, 56);
      sg.fillStyle = '#d9534f'; sg.fillRect(L + (W * eta) / 100, Y1, (W * (100 - eta)) / 100, 56);
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 17px sans-serif';
      sg.fillText(`有用能 ${useful().toFixed(1)} J`, L + 10, Y1 + 35);
      sg.fillText(`耗散 ${lost().toFixed(1)} J`, L + (W * eta) / 100 + 8, Y1 + 35);
      // 品质阶梯
      const steps = [['便于利用（电、机械能）', eta], ['不便于利用（环境内能）', 100 - eta]];
      steps.forEach(([label, v], i) => {
        const y = Y2 + i * 90;
        sg.fillStyle = i === 0 ? '#3b82c4' : '#94a3b8';
        sg.fillRect(L, y, (W * v) / 100, 40);
        sg.fillStyle = '#1e2c3c'; sg.font = '17px sans-serif';
        sg.fillText(`${label}  ${v.toFixed(0)}%`, L + 10, y + 27);
      });
      sg.font = '18px sans-serif'; sg.fillStyle = '#243447';
      sg.fillText('总量：有用 + 耗散 = 100 J（守恒）', L, 520);
      sg.fillText('但耗散到环境的内能很难再收集利用 → 品质降低', L, 552);
      sg.fillStyle = '#1e2c3c'; sg.font = 'bold 20px sans-serif'; sg.fillText('我的记录', 24, 590);
      [...records.values()].slice(-4).forEach((rec, i) => {
        sg.font = '17px sans-serif';
        sg.fillText(`${rec.path}  η=${rec.eta}% → 有用 ${rec.useful.toFixed(1)} J，耗散 ${rec.lost.toFixed(1)} J`, 24, 622 + i * 26);
      });
      sg.fillStyle = '#1e2c3c'; sg.font = '17px sans-serif'; sg.fillText(`已记录 ${records.size} 组`, 24, 706);
      sh.flush();
    }

    function refreshLook() {
      knobBody.position.x = sh.xOfVal(eta);
      tagV.text(`${P().name} · η=${eta}%`);
      bulbMat.emissiveIntensity = 0.2 + 0.7 * (eta / 100);
      sunMat.emissiveIntensity = 0.5 + 0.5 * (eta / 100);
    }

    function refreshReadout() {
      if (!readoutApi) return;
      readoutApi.set('in', `${E_IN} J`);
      readoutApi.set('use', `${useful().toFixed(1)} J`);
      readoutApi.set('lost', `${lost().toFixed(1)} J`);
      readoutApi.set('sum', `${(useful() + lost()).toFixed(1)} J`);
      readoutApi.set('n', `${records.size} 组`);
    }

    function guideText() {
      return `当前路径「${P().name}」、效率 η=${eta}%：有用能 ${useful().toFixed(1)} J、耗散 ${lost().toFixed(1)} J，总量 100 J。拖滑钮改效率、切换路径并记录，理解能量守恒与品质降低。`;
    }

    function setEta(val, sync = true) {
      eta = Math.round(clamp(val, ETA_MIN, ETA_MAX));
      if (sync) etaSlider?.set(eta, false);
      refreshLook(); drawScreen(); refreshReadout();
    }

    function setPath(i, sync = true) {
      pathIdx = i; if (sync) pathSeg?.set(i, false);
      refreshLook(); drawScreen(); refreshReadout();
    }

    function record() {
      records.set(`${pathIdx}:${eta}`, { path: P().name, eta, useful: useful(), lost: lost() });
      rows.add([P().name, `${eta}%`, `${useful().toFixed(1)} J`, `${lost().toFixed(1)} J`]);
      ui?.status(`已记录：${P().name}，η=${eta}%，有用能 ${useful().toFixed(1)} J，耗散 ${lost().toFixed(1)} J，总量 ${(useful() + lost()).toFixed(1)} J。`);
      drawScreen(); refreshReadout();
      const paths = new Set([...records.values()].map((r) => r.path));
      const etas = new Set([...records.values()].map((r) => r.eta));
      if (!done && records.size >= 3 && paths.size >= 2 && etas.size >= 2) {
        done = true; ui?.unlock();
        ui?.observePrediction('能量守恒：总量不变；但能量转化有方向性，耗散到环境的内能难以再利用，可利用品质降低，所以要节约能源、提高效率。');
      }
    }

    function reset() {
      records.clear(); done = false; rows?.clear(); pathIdx = 0; eta = 60;
      pathSeg?.set(0, false); etaSlider?.set(60, false);
      refreshLook(); drawScreen(); refreshReadout(); ui?.status(guideText()); ui?.relock();
    }

    const pointer = draggable(root, [
      {
        obj: knobBody, plane: 'xy', offset: Z_HANDLE,
        hint: () => `左右拖：改转化效率 η（当前 ${eta}%）`,
        onDrag(p) { setEta(sh.valOfX(p.x)); },
        onEnd() { ui?.status(guideText()); },
      },
    ], {
      tip: ctx.tag('', 'pill'),
      taps: [{ obj: recBtn, hint: '点一下：记录能量流向', onTap: () => record() }],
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
        pathSeg = seg('能量转化路径', PATHS.map((p) => p.name), (val, i) => { setPath(i); panel.status(guideText()); }, { value: 0 });
        etaSlider = slider('转化效率 η（也可拖 3D 滑钮）', { min: ETA_MIN, max: ETA_MAX, step: 5, value: eta, fmt: (x) => `${x}%`, onInput(val) { setEta(val, false); panel.status(guideText()); } });
        panel.controls.append(pathSeg.el, etaSlider.el);
        panel.controls.append(buttons([
          { text: '记录当前能量流向', onClick: record },
          { text: '一键对比三条路径', onClick() {
            setPath(0); setEta(40); record(); setEta(80); record(); setPath(1); record();
          } },
          { text: '全部重做', ghost: true, onClick: reset },
        ]).el);
        panel.controls.append(note('能量守恒定律：能量不会凭空产生或消失，只会转化或转移，总量不变。能量转化有方向性，散失到环境的内能难以再收集，可用品质降低——这是要节约能源的根本原因。'));
        readoutApi = readout([
          { key: 'in', label: '输入能量' },
          { key: 'use', label: '有用能' },
          { key: 'lost', label: '耗散（环境内能）' },
          { key: 'sum', label: '有用 + 耗散' },
          { key: 'n', label: '记录组数' },
        ]);
        rows = table(['路径', '效率 η', '有用能', '耗散']);
        panel.data.append(readoutApi.el, rows.el);
        const srcEl = panel.el.querySelector('.answer .src'); if (srcEl) { srcEl.style.minHeight = '64px'; srcEl.style.paddingRight = '76px'; }
        pathSeg.set(0, false); etaSlider.set(60, false);
        refreshLook(); drawScreen(); refreshReadout(); panel.status(guideText());
      },
      update(dt) {
        pointer.update(dt);
        t += dt;
        spin += dt * (1 + eta / 40); rotor.rotation.z = spin;
        const frac = eta / 100;
        for (const pk of packets) {
          pk.u = (pk.u + dt * 0.28) % 1;
          const u = pk.u;
          const x = -0.25 + u * 0.23;
          const y = 0.062 + Math.sin(u * Math.PI) * 0.02;
          pk.mesh.position.set(x, y, Z0);
          // 经过中间环节后能量包变小
          const s = u < 0.5 ? 1 : 0.35 + 0.65 * frac;
          pk.mesh.scale.setScalar(s);
          pk.mesh.material.color.setHex(u < 0.5 ? 0xffb703 : 0x2f9e6e);
          pk.mesh.material.emissive.setHex(u < 0.5 ? 0xffb703 : 0x2f9e6e);
        }
      },
      debug: {
        get state() { return { pathIdx, eta, nRec: records.size, done }; },
        qa: qaFlow(pointer, [
          { name: '真鼠标拖滑钮到 η=75%', drag: knobBody, to: new THREE.Vector3(sh.xOfVal(75), 0.025, Z_HANDLE), wait: 0.8 },
          { name: '点绿钮记录', tap: recBtn, wait: 0.8 },
          { name: '补测两条路径与效率', run() {
            setEta(40, true); record(); setPath(1, true); record();
            if (!done) throw Error(`未解锁，记录 ${records.size}`);
          } },
          { name: '掀开课本结论', run() { ui.go(2); ui.el.querySelector('.flap-front').click(); if (!ui.el.querySelector('.flap.open')) throw Error('结论未打开'); } },
        ]),
      },
      dispose() { pointer.dispose(); sh.dispose(); },
    };
  },
};
