// 图21.1-2 电磁波的海洋：所有电磁波在真空中都以 c 传播，波长与频率成反比 λ=c/f。
import * as THREE from 'three';
import { buttons, note, table, h } from './kit/ui.js';
import { wavelength } from './kit/juniorEnergy.js';

const WAVES = [
  { name: '调幅广播', f: 1e6 }, { name: '调频广播', f: 1e8 }, { name: 'Wi-Fi 2.4 GHz', f: 2.4e9 }, { name: '可见光（红光）', f: 4.6e14 },
];
const C = 3e8;
export default {
  id: 'emwave', fig: '图21.1-2', title: '电磁波的海洋：波长与频率', stampText: '电磁波',
  predict: { q: '真空中电磁波波速一定。频率越高的电磁波，波长——', hint: 'c=λf', options: ['越长', '越短', '不变'], answer: 1 },
  conclusion: { quote: '电磁波在真空中的传播速度是宇宙中最快的速度，为 3×10⁸ m/s。', formula: '<i>c</i> = <i>λ</i><i>f</i>', why: '波速 c 一定时，λ=c/f：调幅广播 1 MHz 波长约 300 m，调频广播 100 MHz 约 3 m，Wi-Fi 2.4 GHz 约 0.125 m，红光约 6.5×10⁻⁷ m。频率越高，波长越短；图中为了看清波形，不按真实空间比例绘制。', src: '课本第176页 · 第二十一章 第1节 电磁波的海洋' },
  create({ tag }) {
    const group = new THREE.Group();
    const N = 240, positions = new Float32Array(N * 3); const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const line = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: 0x2f83c5 })); group.add(line);
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.012, 0.18), new THREE.MeshLambertMaterial({ color: 0xd8c7a8 })); base.position.set(0, 0.1, 0); group.add(base);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.36, 12), new THREE.MeshLambertMaterial({ color: 0xc58f3f })); rod.rotation.z = Math.PI / 2; rod.position.set(-0.27, 0.2, 0); group.add(rod);
    const tagF = tag('', 'pill big'), tagL = tag('', 'pill');
    const S = { idx: 0, rows: [] }; let U = null, tb = null;
    const drawWave = () => {
      for (let i = 0; i < N; i++) { const u = i / (N - 1); positions[i * 3] = -0.34 + u * 0.68; positions[i * 3 + 1] = 0.22 + Math.sin(u * Math.PI * 2 * 3) * 0.08; positions[i * 3 + 2] = 0; }
      geo.attributes.position.needsUpdate = true; geo.computeBoundingSphere(); const w = WAVES[S.idx];
      tagF.loc(group, 0, 0.39, 0).text(`${w.name} · f=${w.f >= 1e9 ? (w.f / 1e9).toFixed(1) + ' GHz' : w.f >= 1e6 ? (w.f / 1e6).toFixed(w.f === 1e8 ? 0 : 0) + ' MHz' : (w.f / 1e12).toFixed(0) + ' THz'}`); tagL.loc(group, 0, 0.105, 0.1).text(`λ = ${(wavelength(w.f, C) * 1000).toPrecision(3)} mm（示意波形 3 周期）`);
      U?.status?.(`${w.name}：频率 ${w.f.toExponential(2)} Hz，真空波长 λ=c/f=${wavelength(w.f, C).toPrecision(3)} m。${S.idx > 0 ? '频率升高时波长变短。' : ''}`);
    };
    const record = () => { const w = WAVES[S.idx]; if (S.rows.some((r) => r.name === w.name)) return U?.status?.('这一波段已记录，换另一个电磁波。'); const lam = wavelength(w.f, C); S.rows.push({ name: w.name, f: w.f, lam }); tb.add([w.name, w.f.toExponential(2), lam.toPrecision(3), (C / lam).toExponential(2)]); U.need?.(`已记录 ${S.rows.length}/3 个波段；比较频率与波长。`); if (S.rows.length >= 3) U.unlock?.(); };
    const pointer = { down(ray) { if (ray.intersectObjects([base, rod], true).length) { S.idx = (S.idx + 1) % WAVES.length; drawWave(); return true; } return false; }, move(ray) { document.getElementById('c').style.cursor = ray.intersectObjects([base, rod], true).length ? 'pointer' : ''; return false; }, up() { return false; } };
    drawWave();
    return {
      group, size: { w: 0.78, d: 0.26, h: 0.34 }, view: { elev: 16, azim: 0, lookY: 0.36, margin: 1.2 }, pointer,
      mount(ui) {
        U = { status: (m) => ui.status(m), need: (m) => ui.need?.(m), unlock: () => ui.unlock?.() };
        const b = buttons(WAVES.map((w, i) => ({ text: w.name, ghost: true, onClick: () => { S.idx = i; drawWave(); } })));
        const act = buttons([{ text: '记录这组数据', onClick: record }, { text: '全部重来', ghost: true, onClick: () => { S.rows = []; tb.clear(); S.idx = 0; drawWave(); ui.need?.('记录 3 个波段，比较频率与波长'); } }]);
        ui.controls.append(note('选择波段或点击发射器切换，记录频率和波长。'), b.el, act.el);
        tb = table(['电磁波', '频率/Hz', '波长/m', 'λf/(m/s)']); ui.data.append(tb.el, note('波速取真空值 3×10⁸ m/s；图中波形只画 3 个周期用于辨认，不代表真实波长比例。'));
        ui.status('先看调幅广播的波长。'); ui.need?.('记录 3 个波段，比较频率与波长'); drawWave();
      },
      update() {}, dispose() { document.getElementById('c').style.cursor = ''; }, debug: { S },
    };
  },
};