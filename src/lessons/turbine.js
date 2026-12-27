// 图14.4-1 简易汽轮机：加热产生水蒸气，蒸气冲击叶片使叶轮转动，内能转化为机械能。
import * as THREE from 'three';
import { buttons, note, table, h } from './kit/ui.js';
import { paint, inked } from '../live/ink.js';
import { steamTurbine } from './kit/juniorEnergy.js';

const LEVELS = [{ name: '小火', heat: 600, loss: 480 }, { name: '中火', heat: 1000, loss: 600 }, { name: '大火', heat: 1600, loss: 800 }];

export default {
  id: 'turbine', fig: '图14.4-1', title: '跨学科实践：简易汽轮机模型', stampText: '汽轮机',
  predict: { q: '水蒸气冲击汽轮机叶片时，主要发生了什么能量转化？', hint: '蒸气推动叶片转起来', options: ['机械能转化为内能', '内能转化为机械能', '化学能直接转化为电能'], answer: 1 },
  conclusion: { quote: '热机是利用内能做功的机械。', formula: '<i>W</i> = <i>Q</i> − <i>Q</i><sub>损失</sub>', why: '燃料燃烧把化学能转化为水蒸气的内能；水蒸气膨胀推动叶轮转动，把内能转化为机械能。加热越强，输入热量越多，但散热和排出废气也带走热量，模型效率约 20%～50%，不会达到 100%。', src: '课本第36页 · 第十四章 第4节 跨学科实践：简易热机模型' },
  create({ tag }) {
    const group = new THREE.Group();
    const boiler = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.17, 24), paint(0x8ca3ad))); boiler.position.set(-0.27, 0.12, 0); group.add(boiler);
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.08, 14), new THREE.MeshLambertMaterial({ color: 0xf29a2e })); flame.position.set(-0.27, 0.04, 0); group.add(flame);
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.22, 12), paint(0xb9c7cc)); pipe.rotation.z = Math.PI / 2; pipe.position.set(-0.15, 0.235, 0); group.add(pipe);
    const noZzle = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.07, 16), paint(0xb9c7cc)); noZzle.rotation.z = -Math.PI / 2; noZzle.position.set(-0.025, 0.235, 0); group.add(noZzle);
    const rotor = new THREE.Group(); rotor.position.set(0.12, 0.235, 0);
    const hub = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.09, 18), paint(0x506570))); hub.rotation.x = Math.PI / 2; rotor.add(hub);
    for (let i = 0; i < 8; i++) { const blade = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.018, 0.012), paint(0xd2a64c)); blade.position.set(Math.cos(i * Math.PI / 4) * 0.065, Math.sin(i * Math.PI / 4) * 0.065, 0); blade.rotation.z = i * Math.PI / 4 + 0.45; rotor.add(blade); }
    group.add(rotor);
    const steam = Array.from({ length: 14 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.009, 8, 6), new THREE.MeshBasicMaterial({ color: 0xd9f0f2, transparent: true, opacity: 0.8 })); group.add(m); return m; });
    const speedTag = tag('', 'pill big');
    const S = { level: 1, spin: 0, time: 0, rows: [] };
    let U = null, tb = null;
    const result = () => steamTurbine(LEVELS[S.level].heat, LEVELS[S.level].loss);
    const sync = () => { const r = result(); speedTag.loc(group, 0.12, 0.37, 0).text(`转速示意 ${(r.efficiency * 10).toFixed(1)} · η=${(r.efficiency * 100).toFixed(0)}%`); U?.status?.(`${LEVELS[S.level].name}：输入热量 ${LEVELS[S.level].heat} J，机械功 ${r.work} J，效率 ${(r.efficiency * 100).toFixed(0)}%。`); };
    const record = () => { const c = LEVELS[S.level], r = result(); if (S.rows.some((row) => row.name === c.name)) return U?.status?.('这档火候已记录，换一档。'); S.rows.push({ name: c.name, ...r }); tb.add([c.name, String(c.heat), String(c.loss), String(r.work), `${(r.efficiency * 100).toFixed(0)}%`]); U.need?.(`已记录 ${S.rows.length}/3 档；比较输入热量、损失和机械功。`); if (S.rows.length >= 3) U.unlock?.(); };
    const pointer = { down(ray) { if (ray.intersectObjects([boiler, rotor], true).length) { sync(); U?.status?.('水蒸气从喷管喷出，冲击叶轮！'); return true; } return false; }, move(ray) { document.getElementById('c').style.cursor = ray.intersectObjects([boiler, rotor], true).length ? 'pointer' : ''; return false; }, up() { return false; } };
    sync();
    return {
      group, size: { w: 0.68, d: 0.24, h: 0.36 }, view: { elev: 22, azim: 0, lookY: 0.42, margin: 1.16 }, pointer,
      mount(ui) {
        U = { status: (m) => ui.status(m), need: (m) => ui.need?.(m), unlock: () => ui.unlock?.() };
        const lv = buttons(LEVELS.map((l, i) => ({ text: l.name, ghost: true, onClick: () => { S.level = i; sync(); } })));
        const act = buttons([{ text: '记录这一组', onClick: record }, { text: '全部重来', ghost: true, onClick: () => { S.rows = []; tb.clear(); S.level = 1; sync(); ui.need?.('记录 3 档火候，比较汽轮机效率'); } }]);
        ui.controls.append(note('选择火候，观察蒸气冲击叶片；记录三档数据。'), lv.el, act.el);
        tb = table(['火候', '输入热量/J', '损失/J', '机械功/J', '效率']);
        ui.data.append(tb.el, note('模型只示意热→机械功的收支，不模拟真实锅炉压力与叶片气动损失。'));
        ui.status('先选火候并记录数据。'); ui.need?.('记录 3 档火候，比较汽轮机效率');
      },
      update(dt) {
        S.time += dt; const r = result(), rate = 0.6 + r.efficiency * 4;
        S.spin += dt * rate * 4; rotor.rotation.z = S.spin;
        flame.scale.y = 0.7 + 0.3 * Math.sin(S.time * 20);
        steam.forEach((p, i) => { const phase = (i / steam.length + S.time * rate * 0.18) % 1; p.position.set(-0.02 + phase * 0.27, 0.235 + Math.sin(phase * 18 + i) * 0.02, (i % 3 - 1) * 0.02); p.scale.setScalar(0.8 + phase * 0.8); });
      },
      dispose() { document.getElementById('c').style.cursor = ''; }, debug: { S },
    };
  },
};