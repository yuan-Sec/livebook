// 图22.2-2 链式反应：一个中子引发核裂变，释放的新中子继续引发更多裂变；吸收棒可吸收中子控制反应。
import * as THREE from 'three';
import { buttons, note, table } from './kit/ui.js';
import { paint, inked } from '../live/ink.js';
import { chainTotal } from './kit/juniorEnergy.js';

export default {
  id: 'chain', fig: '图22.2-2', title: '新能源的发展：核裂变与链式反应', stampText: '链式反应',
  predict: { q: '一定条件下，一个铀核裂变平均放出 2 个有效中子，这些中子又各引发一次裂变。裂变次数会怎样？', hint: '注意每一代新增的中子数', options: ['保持不变', '逐代迅速增多', '逐代减少'], answer: 1 },
  conclusion: { quote: '用中子轰击质量较大的原子核，使其发生裂变，同时释放出核能，裂变产生的新中子又轰击其他原子核，使裂变不断进行下去，这就是链式反应。', why: '教学模型按每次裂变平均放出 2 个有效中子计算：第 1 代 1 次裂变，第 2 代新增 2 次，第 3 代新增 4 次……前 5 代累计 1+2+4+8+16=31 次。真实核反应堆通过减速剂和控制棒调节中子数量，使反应可控；核能属于清洁低碳能源，但必须严格防止放射性泄漏。', src: '课本第195页 · 第二十二章 第2节 新能源的发展' },
  create({ tag }) {
    const group = new THREE.Group();
    const base = inked(new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.03, 0.42), paint(0x52636e))); base.position.set(0, 0.015, 0); group.add(base);
    const nuclei = [], positions = [];
    for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) { const n = inked(new THREE.Mesh(new THREE.SphereGeometry(0.026, 14, 10), paint(0x6da5bd, { unique: true }))); n.position.set(-0.2 + c * 0.1, 0.07, -0.15 + r * 0.1); n.userData = { r, c, split: false }; group.add(n); nuclei.push(n); positions.push(n.position); }
    const rods = [0, 1, 2].map((i) => { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.24, 12), paint(0x343f45)); r.position.set(-0.12 + i * 0.12, 0.42, 0); group.add(r); return r; });
    const neutrons = Array.from({ length: 18 }, () => { const s = new THREE.Mesh(new THREE.SphereGeometry(0.009, 8, 6), new THREE.MeshBasicMaterial({ color: 0xf3d044 })); s.visible = false; group.add(s); return s; });
    const stateTag = tag('', 'pill big');
    const S = { gen: 0, running: false, completed: false, absorbed: false, rows: [], time: 0, nextAt: 0 }; let U = null, tb = null;
    const sync = () => {
      const total = S.gen ? chainTotal(1, S.gen, 2) : 0;
      const fresh = S.gen ? 2 ** (S.gen - 1) : 0;
      stateTag.loc(group, 0, 0.46, 0).text(S.gen ? `第 ${S.gen} 代 · 本次新增 ${Math.min(fresh, 12)} 中子 · 累计 ${total} 次` : '等待第一个中子');
      nuclei.forEach((n, i) => { const shouldSplit = S.gen > 0 && i < Math.min(nuclei.length, fresh); if (shouldSplit) n.material.color.setHex(0xd77b45); });
      rods.forEach((r, i) => { r.position.y = S.absorbed ? 0.226 : 0.4 + i * 0.03; r.scale.y = S.absorbed ? 1.1 : 0.75; });
      U?.status?.(S.absorbed ? '吸收棒插入：吸收多余中子，链式反应受到控制。' : S.gen ? `第 ${S.gen} 代新增 ${fresh} 个有效中子，累计裂变 ${total} 次。` : '点“发射中子”或铀核开始。');
    };
    const start = () => { if (S.running) return; S.gen = 0; S.completed = false; S.absorbed = false; S.running = true; S.time = 0; S.nextAt = 0.45; nuclei.forEach((n) => n.material.color.setHex(0x6da5bd)); tb.clear(); S.rows = []; U?.status?.('一个中子轰击铀核，等待第一代裂变。'); };
    const absorb = () => { S.absorbed = true; S.running = false; U?.status?.('控制棒插入吸收中子，裂变链不再继续扩张。'); sync(); };
    const reset = () => { S.gen = 0; S.running = false; S.completed = false; S.absorbed = false; tb.clear(); S.rows = []; nuclei.forEach((n) => n.material.color.setHex(0x6da5bd)); neutrons.forEach((n) => n.visible = false); U?.status?.('反应堆恢复初始状态。'); sync(); };
    const pointer = { down(ray) { if (ray.intersectObjects(nuclei, true).length) { start(); return true; } return false; }, move(ray) { document.getElementById('c').style.cursor = ray.intersectObjects(nuclei, true).length ? 'pointer' : ''; return false; }, up() { return false; } };
    sync();
    return {
      group, size: { w: 0.62, d: 0.48, h: 0.46 }, view: { elev: 28, azim: 0, lookY: 0.38, margin: 1.18 }, pointer,
      mount(ui) {
        U = { status: (m) => ui.status(m), need: (m) => ui.need?.(m), unlock: () => ui.unlock?.() };
        const act = buttons([{ text: '发射中子', onClick: start }, { text: '插入吸收棒', ghost: true, onClick: absorb }, { text: '全部重来', ghost: true, onClick: reset }]);
        ui.controls.append(note('可点击画面中的铀核发射中子；观察每一代新增裂变数，再用吸收棒控制反应。'), act.el);
        tb = table(['代数', '本代新增裂变', '本代放出有效中子', '累计裂变']);
        ui.data.append(tb.el, note('理想模型假设每次裂变平均放出 2 个有效中子，不考虑临界体积、慢化剂和真实反应堆反馈；真实核能利用必须由专业人员严格受控。'));
        ui.status('点“发射中子”开始，观察 5 代裂变。'); ui.need?.('观察至少 3 代裂变，并用吸收棒控制反应');
      },
      update(dt) {
        S.time += dt;
        if (S.running && S.time >= S.nextAt) {
          S.gen++;
          const fresh = 2 ** (S.gen - 1), total = chainTotal(1, S.gen, 2);
          tb.add([String(S.gen), String(fresh), String(fresh * 2), String(total)]);
          S.rows.push({ gen: S.gen, fresh, total }); U.need?.(`已观察 ${S.gen}/3 代；继续到至少 3 代后可插入吸收棒。`);
          if (S.gen >= 3) { U.unlock?.(); S.running = false; S.completed = true; U.status('已证明链式反应逐代扩张。现在可插入吸收棒，观察它如何吸收中子控制反应。'); }
          S.nextAt += 0.55; sync();
        }
        neutrons.forEach((n, i) => { const active = S.running || S.gen > 0; n.visible = active && !S.absorbed && i < Math.min(18, S.gen ? 2 ** S.gen : 0); if (n.visible) { const a = S.time * 2 + i * 1.7; const r = 0.05 + (i % 5) * 0.035; n.position.set(Math.cos(a) * r, 0.08 + Math.sin(a * 1.3) * 0.06 + i * 0.008, Math.sin(a) * r); } });
      },
      dispose() { document.getElementById('c').style.cursor = ''; }, debug: { S, absorb },
    };
  },
};