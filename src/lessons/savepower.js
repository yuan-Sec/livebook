// 图18.3-1 跨学科：家庭节约用电——比较白炽灯与 LED 灯相同照明时间消耗的电能。
import * as THREE from 'three';
import { buttons, note, table, h } from './kit/ui.js';
import { paint, inked } from '../live/ink.js';
import { energySavedKWh, electricalEnergyKWh } from './kit/juniorEnergy.js';

const OLD = [60, 100], NEW = [10, 20], HOURS = [1, 4, 10];
export default {
  id: 'savepower', fig: '图18.3-1', title: '跨学科实践：家庭节约用电', stampText: '节约用电',
  predict: { q: '亮度相当的 100 W 白炽灯和 20 W LED 灯都用 4 h，哪盏消耗电能少？', hint: '功率越小、时间相同，电能越少', options: ['白炽灯', 'LED 灯', '一样多'], answer: 1 },
  conclusion: { quote: '用电器功率越小、使用时间越短，消耗的电能越少。', formula: '<i>W</i> = <i>P</i><i>t</i>', why: '100 W 白炽灯用 4 h 消耗 0.4 kW·h，20 W LED 灯同样时间消耗 0.08 kW·h，每次可少用 0.32 kW·h，节电 80%。选择合适亮度后，还应在不用时关灯、避免长时间待机；随用随关不会降低照明质量。', src: '课本第119页 · 第十八章 第3节 跨学科实践：家庭节约用电' },
  create({ tag }) {
    const group = new THREE.Group();
    const oldBulb = new THREE.Mesh(new THREE.SphereGeometry(0.085, 22, 16), new THREE.MeshLambertMaterial({ color: 0xf1b55b, transparent: true, opacity: 0.82, emissive: 0x5b3500 })); oldBulb.position.set(-0.14, 0.28, 0); group.add(oldBulb);
    const newBulb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 22, 16), new THREE.MeshLambertMaterial({ color: 0xf5f1df, transparent: true, opacity: 0.92, emissive: 0x666655 })); newBulb.position.set(0.14, 0.28, 0); group.add(newBulb);
    for (const [x, color] of [[-0.14, 0xb9bec2], [0.14, 0xe4e7e8]]) { const base = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.08, 16), paint(color))); base.position.set(x, 0.18, 0); group.add(base); const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.04, 0.14, 16), paint(0x6d7d88)); stand.position.set(x, 0.075, 0); group.add(stand); }
    const oldTag = tag('', 'pill big'), newTag = tag('', 'pill big');
    const S = { oldP: 100, newP: 20, hours: 4, rows: [] }; let U = null, tb = null;
    const sync = () => { const saved = energySavedKWh(S.oldP, S.newP, S.hours), rate = saved / Math.max(1e-9, electricalEnergyKWh(S.oldP, S.hours)); oldTag.loc(group, -0.14, 0.43, 0).text(`白炽灯 ${S.oldP} W · ${electricalEnergyKWh(S.oldP, S.hours).toFixed(3)} kW·h`); newTag.loc(group, 0.14, 0.43, 0).text(`LED ${S.newP} W · ${electricalEnergyKWh(S.newP, S.hours).toFixed(3)} kW·h`); oldBulb.material.emissiveIntensity = S.oldP / 100; newBulb.material.emissiveIntensity = S.newP / 20; U?.status?.(`同等使用 ${S.hours} h：白炽灯 ${electricalEnergyKWh(S.oldP, S.hours).toFixed(3)} kW·h，LED ${electricalEnergyKWh(S.newP, S.hours).toFixed(3)} kW·h，少用 ${saved.toFixed(3)} kW·h（节电 ${(rate * 100).toFixed(0)}%）。`); };
    const record = () => { const key = `${S.oldP}/${S.newP}/${S.hours}`; if (S.rows.some((r) => r.key === key)) return U?.status?.('这组已记录，换功率或时间。'); const saved = energySavedKWh(S.oldP, S.newP, S.hours); S.rows.push({ key }); tb.add([`${S.oldP}`, `${S.newP}`, `${S.hours}`, electricalEnergyKWh(S.oldP, S.hours).toFixed(3), electricalEnergyKWh(S.newP, S.hours).toFixed(3), saved.toFixed(3)]); U.need?.(`已记录 ${S.rows.length}/3 组；至少比较两个不同使用时间或功率。`); if (S.rows.length >= 3) U.unlock?.(); };
    const pointer = { down(ray) { if (ray.intersectObjects([oldBulb, newBulb], true).length) { sync(); return true; } return false; }, move(ray) { document.getElementById('c').style.cursor = ray.intersectObjects([oldBulb, newBulb], true).length ? 'pointer' : ''; return false; }, up() { return false; } };
    sync();
    return {
      group, size: { w: 0.5, d: 0.2, h: 0.42 }, view: { elev: 12, azim: 0, lookY: 0.38, margin: 1.25 }, pointer,
      mount(ui) {
        U = { status: (m) => ui.status(m), need: (m) => ui.need?.(m), unlock: () => ui.unlock?.() };
        const oldB = buttons(OLD.map((p) => ({ text: `白炽 ${p} W`, ghost: true, onClick: () => { S.oldP = p; sync(); } }))); const newB = buttons(NEW.map((p) => ({ text: `LED ${p} W`, ghost: true, onClick: () => { S.newP = p; sync(); } }))); const hB = buttons(HOURS.map((t) => ({ text: `${t} h`, ghost: true, onClick: () => { S.hours = t; sync(); } })));
        const act = buttons([{ text: '记录这组对比', onClick: record }, { text: '全部重来', ghost: true, onClick: () => { S.rows = []; tb.clear(); S.oldP = 100; S.newP = 20; S.hours = 4; sync(); ui.need?.('记录 3 组，比较不同功率和使用时间'); } }]);
        ui.controls.append(note('选择旧灯功率、LED 功率和使用时间，比较耗电量。'), oldB.el, newB.el, hB.el, act.el);
        tb = table(['白炽/W', 'LED/W', '时间/h', '白炽电能/(kW·h)', 'LED电能/(kW·h)', '节约/(kW·h)']); ui.data.append(tb.el, note('比较前提是两盏灯提供满足需要的相近照明效果；节能还包括随手关灯和减少待机。'));
        ui.status('默认比较 100 W 白炽灯与 20 W LED 灯使用 4 h。'); ui.need?.('记录 3 组，比较不同功率和使用时间'); sync();
      },
      update() {}, dispose() { document.getElementById('c').style.cursor = ''; }, debug: { S },
    };
  },
};