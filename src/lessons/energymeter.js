// 图18.1-2 电能表：用电器功率越大，相同时间内消耗电能越多，铝盘转得越快。
import * as THREE from 'three';
import { buttons, note, table, h } from './kit/ui.js';
import { canvasTex } from './kit/props.js';
import { paint, inked } from '../live/ink.js';
import { electricalEnergyKWh, meterRevolutions } from './kit/juniorEnergy.js';

const POWERS = [100, 1000, 2000], HOURS = [0.1, 1];
export default {
  id: 'energymeter', fig: '图18.1-2', title: '电能表：电能与电功', stampText: '电能表',
  predict: { q: '一个 1000 W 的用电器工作 1 h，消耗多少电能？', hint: '1 kW·h = 1 度', options: ['1 kW·h', '1000 kW·h', '0.1 kW·h'], answer: 0 },
  conclusion: { quote: '电流所做的功跟电压、电流和通电时间成正比。', formula: '<i>W</i> = <i>P</i><i>t</i>', why: '1000 W 用电器工作 1 h 消耗 1 kW·h，即 1 度电；2000 W 用 0.1 h 消耗 0.2 kW·h。模型电能表每消耗 1 kW·h 转 1200 转，所以功率越大时相同时间内表盘转得更快，读数增加得越多。', src: '课本第112页 · 第十八章 第1节 电能 电功' },
  create({ tag }) {
    const group = new THREE.Group();
    const box = inked(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.25, 0.1), paint(0xd6d9d7)), { width: 1.2 }); box.position.set(0, 0.15, 0); group.add(box);
    const faceTex = canvasTex(512, 256, () => {});
    const face = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.18), new THREE.MeshBasicMaterial({ map: faceTex })); face.position.set(0, 0.155, 0.052); group.add(face);
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.008, 24), paint(0xb95a45)); disc.rotation.x = Math.PI / 2; disc.position.set(0.09, 0.085, 0.06); group.add(disc);
    const mark = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.05, 0.004), new THREE.MeshBasicMaterial({ color: 0xf5e8cf })); mark.position.set(0.09, 0.1, 0.066); group.add(mark);
    const S = { power: 1000, hours: 1, reading: 1285.4, spin: 0, time: 0, rows: [] };
    let U = null, tb = null, out = null;
    const drawFace = () => {
      const g = faceTex.image.getContext('2d'); g.fillStyle = '#edf1eb'; g.fillRect(0, 0, 512, 256);
      g.fillStyle = '#24323b'; g.font = 'bold 26px sans-serif'; g.textAlign = 'left'; g.fillText('kW·h   1200 r/kW·h', 34, 42);
      g.fillStyle = '#1d282d'; g.fillRect(52, 78, 330, 72); g.fillStyle = '#f3e7bb'; g.font = 'bold 52px monospace'; g.textAlign = 'center'; g.fillText(S.reading.toFixed(1), 215, 132);
      g.fillStyle = '#5b6770'; g.font = 'bold 22px sans-serif'; g.fillText('电子式电能表 / 教学模型', 256, 190); faceTex.needsUpdate = true;
    };
    const sync = () => {
      const kwh = electricalEnergyKWh(S.power, S.hours);
      const revs = meterRevolutions(S.power, S.hours);
      drawFace();
      if (out) { out.p.textContent = `${S.power} W`; out.t.textContent = `${S.hours} h`; out.w.textContent = `${kwh.toFixed(2)} kW·h`; out.r.textContent = `${revs.toFixed(0)} r`; }
      U?.status?.(`${S.power} W 工作 ${S.hours} h：W=Pt=${kwh.toFixed(2)} kW·h，表盘转 ${revs.toFixed(0)} 转。`);
    };
    const record = () => { const key = `${S.power}/${S.hours}`; if (S.rows.some((r) => r.key === key)) return U?.status?.('这组已记录，换功率或时间。'); const kwh = electricalEnergyKWh(S.power, S.hours), rev = meterRevolutions(S.power, S.hours); S.reading += kwh; S.rows.push({ key }); tb.add([String(S.power), String(S.hours), kwh.toFixed(2), rev.toFixed(0), S.reading.toFixed(1)]); drawFace(); U.need?.(`已记录 ${S.rows.length}/3 组；比较功率与时间的影响。`); if (S.rows.length >= 3) U.unlock?.(); };
    const pointer = { down(ray) { if (ray.intersectObjects([box], true).length) { sync(); return true; } return false; }, move(ray) { document.getElementById('c').style.cursor = ray.intersectObjects([box], true).length ? 'pointer' : ''; return false; }, up() { return false; } };
    sync();
    return {
      group, size: { w: 0.58, d: 0.18, h: 0.32 }, view: { elev: 10, azim: 0, lookY: 0.35, margin: 1.2 }, pointer,
      mount(ui) {
        out = { p: h('output'), t: h('output'), w: h('output'), r: h('output') };
        U = { status: (m) => ui.status(m), need: (m) => ui.need?.(m), unlock: () => ui.unlock?.() };
        const pB = buttons(POWERS.map((p) => ({ text: `${p} W`, ghost: true, onClick: () => { S.power = p; S.spin = 0.08; sync(); } }))); const tB = buttons(HOURS.map((hval) => ({ text: `${hval} h`, ghost: true, onClick: () => { S.hours = hval; sync(); } })));
        const act = buttons([{ text: '记录读数', onClick: record }, { text: '全部重来', ghost: true, onClick: () => { S.rows = []; S.reading = 1285.4; tb.clear(); sync(); ui.need?.('记录 3 组，比较电能与转速'); } }]);
        ui.controls.append(note('选择功率和通电时间，点电能表或记录读数。'), pB.el, tB.el, h('div', { class: 'note' }, h('p', {}, '功率 ', out.p), h('p', {}, '时间 ', out.t), h('p', {}, '电能 ', out.w), h('p', {}, '理论转数 ', out.r)), act.el);
        tb = table(['功率/W', '时间/h', '电能/(kW·h)', '转数/r', '累计读数/(kW·h)']); ui.data.append(tb.el, note('模型按 1200 r/(kW·h) 计算，转数只表示铝盘/脉冲计数。'));
        ui.status('先选功率和通电时间。'); ui.need?.('记录 3 组，比较电能与转速'); sync();
      },
      update(dt) { S.time += dt; if (S.spin > 0) { S.spin = Math.max(0, S.spin - dt * 1.8); mark.rotation.z += dt * (4 + S.power / 140) * Math.min(1, S.spin * 8); } },
      dispose() { document.getElementById('c').style.cursor = ''; }, debug: { S },
    };
  },
};