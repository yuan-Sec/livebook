// 图22.3-1 跨学科：为节约能源设计方案——选择家庭节能措施，比较年节电量估算。
import * as THREE from 'three';
import { buttons, note, table } from './kit/ui.js';
import { paint, inked } from '../live/ink.js';
import { planSaving } from './kit/juniorEnergy.js';

const MEASURES = [
  { key: 'lighting', name: '换用高效 LED 灯', rate: 180 }, { key: 'insulation', name: '加强门窗与墙体保温', rate: 260 },
  { key: 'standby', name: '减少待机并随手关机', rate: 90 }, { key: 'transport', name: '步行、骑行或公共交通', rate: 320 }, { key: 'solar', name: '安装屋顶光伏', rate: 420 },
];
export default {
  id: 'saveenergy', fig: '图22.3-1', title: '跨学科实践：为节约能源设计方案', stampText: '节能方案',
  predict: { q: '下列哪种做法能直接减少家庭用电消耗？', hint: '从用电器功率和使用时间考虑', options: ['把空调温度设得更低', '离开房间随手关灯', '让电视长时间待机'], answer: 1 },
  conclusion: { quote: '节约能源人人有责。可以从减少能量损失、提高利用效率和开发新能源等方面采取措施。', why: '本方案把高效照明、保温、减少待机、低碳出行和屋顶光伏作为可组合措施，用 kWh/年作教学估算。节电既减少化石能源消耗和碳排放，也降低家庭开支；估算数值不是某个地区或家庭的实测数据，实际效果取决于当地气候、设备效率和使用习惯。', src: '课本第201页 · 第二十二章 第3节 跨学科实践：为节约能源设计方案' },
  create({ tag }) {
    const group = new THREE.Group();
    const ground = inked(new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.025, 0.34), paint(0xaac68e))); ground.position.set(0, 0.012, 0); group.add(ground);
    const house = inked(new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.19, 0.2), paint(0xd7c6a7))); house.position.set(-0.12, 0.12, 0); group.add(house);
    const roof = inked(new THREE.Mesh(new THREE.ConeGeometry(0.205, 0.12, 4), paint(0xb45e51))); roof.rotation.y = Math.PI / 4; roof.position.set(-0.12, 0.27, 0); group.add(roof);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.028, 16, 12), new THREE.MeshLambertMaterial({ color: 0xf3d579, emissive: 0x5d4a11 })); lamp.position.set(-0.05, 0.17, 0.105); group.add(lamp);
    const windowMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 0.08), new THREE.MeshBasicMaterial({ color: 0x87bfd5 })); windowMesh.position.set(-0.17, 0.15, 0.102); group.add(windowMesh);
    const solar = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.012, 0.15), new THREE.MeshLambertMaterial({ color: 0x2d5b86 })); solar.rotation.z = -0.26; solar.position.set(-0.08, 0.292, 0); group.add(solar);
    const car = new THREE.Group(); const body = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.055, 0.07), new THREE.MeshLambertMaterial({ color: 0x5d88b0 })); body.position.y = 0.035; car.add(body); car.position.set(0.27, 0.025, 0); group.add(car);
    for (const z of [-0.04, 0.04]) { const tree = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 12), paint(0x4c8b57)); tree.position.set(0.1, 0.1, z); group.add(tree); }
    const summaryTag = tag('', 'pill big');
    const S = { actions: { lighting: true, standby: true } }; let U = null, tb = null;
    const sync = () => {
      const saved = planSaving(S.actions);
      solar.visible = !!S.actions.solar;
      lamp.material.emissiveIntensity = S.actions.lighting ? 0.5 : 1.4;
      windowMesh.material.color.setHex(S.actions.insulation ? 0x6da5c0 : 0x87bfd5);
      car.visible = !S.actions.transport;
      summaryTag.loc(group, 0, 0.41, 0).text(`已选 ${saved.chosen.length} 项 · 约节电 ${saved.total} kW·h/年`);
      if (tb) { tb.clear(); saved.chosen.forEach((key) => { const m = MEASURES.find((x) => x.key === key); tb.add([m.name, `${m.rate}`, `${Math.round(m.rate * 0.58)}`]); }); }
      const names = saved.chosen.map((key) => MEASURES.find((m) => m.key === key).name).join('、');
      U?.status?.(`已选择：${names || '暂无'}。年节电估算 ${saved.total} kW·h，约减少 CO₂ ${Math.round(saved.total * 0.58)} kg（示意）。`);
      U?.need?.(`已选择 ${saved.chosen.length}/3 项以上措施；比较各措施的节能贡献。`);
      if (saved.chosen.length >= 3) U.unlock?.();
    };
    const toggle = (key) => { S.actions[key] = !S.actions[key]; sync(); };
    const pointer = { down(ray) { if (ray.intersectObjects([solar, house], true).length) { toggle('solar'); return true; } return false; }, move(ray) { document.getElementById('c').style.cursor = ray.intersectObjects([solar, house], true).length ? 'pointer' : ''; return false; }, up() { return false; } };
    sync();
    return {
      group, size: { w: 0.7, d: 0.38, h: 0.42 }, view: { elev: 20, azim: 0, lookY: 0.36, margin: 1.18 }, pointer,
      mount(ui) {
        U = { status: (m) => ui.status(m), need: (m) => ui.need?.(m), unlock: () => ui.unlock?.() };
        const b = buttons(MEASURES.map((m) => ({ text: m.name, ghost: true, onClick: () => toggle(m.key) })));
        const reset = buttons([{ text: '全部重来', ghost: true, onClick: () => { S.actions = { lighting: true, standby: true }; tb.clear(); sync(); ui.need?.('选择至少 3 项措施，比较节能贡献'); } }]);
        ui.controls.append(note('点措施按钮或画面中的房屋/光伏板，组合自己的家庭节能方案。'), b.el, reset.el);
        tb = table(['措施', '年节电估算/(kW·h)', '年减排 CO₂ 估算/kg']); ui.data.append(tb.el, note('数值为教学估算：按每 kWh 约 0.58 kg CO₂ 计，不是地区实测或权威审计结果。'));
        ui.status('已默认选择高效照明和减少待机，再选至少一项。'); ui.need?.('选择至少 3 项措施，比较节能贡献'); sync();
      },
      update() {}, dispose() { document.getElementById('c').style.cursor = ''; }, debug: { S, toggle },
    };
  },
};