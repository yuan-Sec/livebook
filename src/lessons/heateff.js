// 图14.3-2 热机的效率：燃料放出的热量中，只有一部分转化为有用机械功。
import * as THREE from 'three';
import { buttons, note, table, h } from './kit/ui.js';
import { paint, inked } from '../live/ink.js';
import { thermalEfficiency, steamTurbine } from './kit/juniorEnergy.js';

const CASES = [
  { id: 'good', name: '燃烧充分、摩擦小', input: 1000, loss: 350 },
  { id: 'mid', name: '普通热机', input: 1000, loss: 650 },
  { id: 'poor', name: '排烟散热损失大', input: 1000, loss: 850 },
];

export default {
  id: 'heateff', fig: '图14.3-2', title: '热机的效率：燃料化学能的转化', stampText: '热机效率',
  predict: { q: '燃料完全燃烧放出 1000 J 热量，热机做有用功 300 J。它的效率是多少？', hint: '效率=有用功÷输入热量', options: ['30%', '70%', '100%'], answer: 0 },
  conclusion: { quote: '热机的效率是指热机用来做有用功的那部分能量与燃料完全燃烧放出的能量之比。', formula: '<i>η</i> = <i>W</i><sub>有用</sub> / <i>Q</i><sub>放</sub>', why: '燃料的化学能一部分转化为有用机械功，其余通过高温废气、散热和摩擦等损失。模型中 1000 J 输入分别只有 650 J、350 J、150 J 变为有用功，对应效率 65%、35%、15%。提高效率要减少各种能量损失，但不可能达到 100%。', src: '课本第32页 · 第十四章 第3节 热机的效率' },
  create({ tag }) {
    const group = new THREE.Group();
    const metal = paint(0x8b99a3), red = paint(0xd4593f), wall = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.21, 24, 1, true), paint(0xc9d0d5)); wall.position.set(-0.13, 0.19, 0); group.add(wall);
    const piston = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.082, 0.025, 24), metal)); piston.position.set(-0.13, 0.22, 0); group.add(piston);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.22, 12), metal); rod.position.set(-0.13, 0.31, 0); group.add(rod);
    const chamber = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.1, 0.12), red); chamber.position.set(-0.31, 0.12, 0); group.add(chamber);
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.09, 14), new THREE.MeshLambertMaterial({ color: 0xf3a22e, transparent: true, opacity: 0.85 })); flame.position.set(-0.31, 0.045, 0); group.add(flame);
    const wheel = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.035, 24), metal)); wheel.rotation.x = Math.PI / 2; wheel.position.set(0.11, 0.18, 0); group.add(wheel);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.018, 0.04), paint(0xd8aa55)); bar.position.set(0.04, 0.18, 0); group.add(bar);
    const tagRun = tag('', 'pill big'), tagLoss = tag('', 'pill');
    const S = { idx: 0, t: 0, turns: 0, rows: [] };
    let U = null, tb = null;
    const sync = () => {
      const c = CASES[S.idx], r = steamTurbine(c.input, c.loss), eta = thermalEfficiency(r.work, c.input);
      tagRun.loc(group, 0.11, 0.28, 0).text(`η = ${(eta * 100).toFixed(0)}%`);
      tagLoss.loc(group, -0.2, 0.075, 0.03).text(`损失 ${c.loss} J · 有用功 ${r.work} J`);
      U?.status?.(`${c.name}：输入 ${c.input} J，损失 ${c.loss} J，有用功 ${r.work} J，效率 ${(eta * 100).toFixed(0)}%。`);
    };
    const run = () => { S.t = 0; S.turns = 0; U?.status?.('燃料燃烧，活塞和飞轮开始运动；点“记录这一组”保存效率。'); };
    const record = () => {
      const c = CASES[S.idx], r = steamTurbine(c.input, c.loss);
      if (S.rows.some((row) => row.id === c.id)) return U?.status?.('这一工况已经记录过，换一种损失情形。');
      const row = { id: c.id, name: c.name, input: c.input, loss: c.loss, work: r.work, eta: r.efficiency };
      S.rows.push(row); tb.add([c.name, String(c.input), String(c.loss), String(r.work), `${(r.efficiency * 100).toFixed(0)}%`]);
      U.need?.(`已记录 ${S.rows.length}/3 种工况；比较效率并说明损失去了哪里。`);
      if (S.rows.length >= 3) U.unlock?.();
    };
    const pointer = {
      down(ray) { if (ray.intersectObjects([chamber, wheel], true).length) { run(); return true; } return false; },
      move(ray) { document.getElementById('c').style.cursor = ray.intersectObjects([chamber, wheel], true).length ? 'pointer' : ''; return false; }, up() { return false; },
    };
    sync();
    return {
      group, size: { w: 0.56, d: 0.24, h: 0.36 }, view: { elev: 18, azim: 0, lookY: 0.42, margin: 1.15 }, pointer,
      mount(ui) {
        U = { status: (m) => ui.status(m), need: (m) => ui.need?.(m), unlock: () => ui.unlock?.() };
        const caseBtn = buttons(CASES.map((c, i) => ({ text: c.name, ghost: true, onClick: () => { S.idx = i; sync(); } })));
        const act = buttons([{ text: '点燃燃料', onClick: run }, { text: '记录这一组', onClick: record }, { text: '全部重来', ghost: true, onClick: () => { S.rows = []; tb.clear(); S.idx = 0; sync(); ui.need?.('记录 3 种工况，比较热机效率'); } }]);
        ui.controls.append(note('选择一种热机工况，点“点燃燃料”观察飞轮，随后记录效率。'), caseBtn.el, act.el);
        tb = table(['工况', '输入热量/J', '损失/J', '有用功/J', '效率']);
        ui.data.append(tb.el, note('模型用 1000 J 输入热量做对比；有用功=输入热量−各项损失。'));
        ui.status('先选择一种工况并点燃燃料。'); ui.need?.('记录 3 种工况，比较热机效率');
      },
      update(dt) {
        S.t = (S.t + dt) % 2;
        const c = CASES[S.idx], r = steamTurbine(c.input, c.loss);
        if (S.t > 0.05) { wheel.rotation.z = -S.t * 7 * r.efficiency; bar.rotation.z = -S.t * 7 * r.efficiency; }
        piston.position.y = 0.22 + 0.035 * Math.max(-1, Math.min(1, Math.sin(S.t * 15 * Math.max(0.2, r.efficiency))));
        rod.position.y = piston.position.y + 0.09;
        flame.scale.y = 0.75 + 0.25 * Math.sin(S.t * 30);
      },
      dispose() { document.getElementById('c').style.cursor = ''; }, debug: { S },
    };
  },
};