// 图22.1-6 人类能源消耗量急剧增长：用相对柱高观察不同历史时期一次能源消耗规模的变化。
import * as THREE from 'three';
import { buttons, note, table } from './kit/ui.js';
import { paint, inked } from '../live/ink.js';

// 只作历史趋势教学示意，单位为相对值，不是各国统计年鉴的实测绝对量。
const ERAS = [
  { year: 1900, level: 1, label: '以煤炭和生物质为主' }, { year: 1950, level: 4, label: '石油、天然气快速增长' },
  { year: 1970, level: 8, label: '工业化与电气化扩大' }, { year: 2000, level: 14, label: '化石能源占比较高' }, { year: 2020, level: 20, label: '可再生能源占比逐步提高' },
];
export default {
  id: 'energyuse', fig: '图22.1-6', title: '能源利用的现状：消耗量急剧增长', stampText: '能源',
  predict: { q: '从 1900 年到 2020 年，人类社会能源消耗总量的大致趋势是？', hint: '工业化、人口和用电需求增长', options: ['持续大幅增长', '不断减少', '基本不变'], answer: 0 },
  conclusion: { quote: '随着人口增长和经济发展，人类对能源的需求不断增加，化石能源的大量使用带来资源枯竭和环境污染问题。', why: '教学示意柱把 1900 年设为相对值 1，2020 年约 20；这不是精确统计，而用于说明工业化后能源消耗增长很快。大量燃烧煤、石油、天然气会排放二氧化碳和污染物，因此要节约能源并发展太阳能、风能等可再生能源。', src: '课本第191页 · 第二十二章 第1节 能源利用的现状' },
  create({ tag }) {
    const group = new THREE.Group();
    const base = inked(new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.02, 0.24), paint(0xb6a58b))); base.position.set(0, 0.01, 0); group.add(base);
    const bars = ERAS.map((era, i) => {
      const bar = new THREE.Group(); bar.position.set(-0.28 + i * 0.14, 0.02, 0);
      const column = inked(new THREE.Mesh(new THREE.BoxGeometry(0.095, 1, 0.12), paint(i === ERAS.length - 1 ? 0xc85d41 : 0x6b9bb4, { unique: true })), { width: 1 }); column.position.y = 0.5; bar.add(column);
      group.add(bar); return { column, target: era.level * 0.015, height: 0.015 };
    });
    // 柱底年代标签
    ERAS.forEach((era, i) => tag(String(era.year), 'pill').loc(group, -0.28 + i * 0.14, 0.055, 0.09));
    const tip = tag('', 'pill big');
    const S = { idx: 4, seen: new Set([4]) }; let U = null, tb = null;
    const sync = () => {
      const e = ERAS[S.idx]; S.seen.add(S.idx); bars.forEach((b, i) => { b.column.material.color.setHex(i === S.idx ? 0xc85d41 : 0x6b9bb4); });
      tip.loc(group, -0.28 + S.idx * 0.14, bars[S.idx].target + 0.08, 0).text(`${e.year} 年 · 相对 ${e.level} · ${e.label}`);
      U?.status?.(`${e.year} 年：能源消耗相对值 ${e.level}（示意）。${e.label}。`);
      if (tb && !tb._rows?.has(e.year)) { tb._rows ??= new Set(); tb._rows.add(e.year); tb.add([String(e.year), String(e.level), e.label]); }
      U?.need?.(`已查看 ${S.seen.size}/4 个年代；至少比较 1900、1950、2000 和 2020。`);
      if (S.seen.size >= 4) U.unlock?.();
    };
    const pointer = { down(ray) { const hits = ray.intersectObjects(bars.map((b) => b.column), true); if (hits.length) { S.idx = bars.findIndex((b) => b.column === hits[0].object || b.column.parent === hits[0].object); sync(); return true; } return false; }, move(ray) { document.getElementById('c').style.cursor = ray.intersectObjects(bars.map((b) => b.column), true).length ? 'pointer' : ''; return false; }, up() { return false; } };
    sync();
    return {
      group, size: { w: 0.82, d: 0.26, h: 0.42 }, view: { elev: 18, azim: 0, lookY: 0.35, margin: 1.18 }, pointer,
      mount(ui) {
        U = { status: (m) => ui.status(m), need: (m) => ui.need?.(m), unlock: () => ui.unlock?.() };
        const b = buttons(ERAS.map((e, i) => ({ text: `${e.year}`, ghost: true, onClick: () => { S.idx = i; sync(); } })));
        const reset = buttons([{ text: '全部重来', ghost: true, onClick: () => { S.seen = new Set([4]); S.idx = 4; tb.clear(); tb._rows = new Set(); sync(); ui.need?.('至少比较 4 个年代'); } }]);
        ui.controls.append(note('点年代按钮或画面中的柱子，查看能源消耗相对规模和时代特征。'), b.el, reset.el);
        tb = table(['年代', '消耗相对值（示意）', '主要特征']); ui.data.append(tb.el, note('柱高是历史趋势教学示意，不等于精确统计数值；真实能源结构需查阅权威统计年鉴。'));
        ui.status('当前为 2020 年，点“1900”开始比较。'); ui.need?.('至少比较 4 个年代');
      },
      update(dt) { bars.forEach((b) => { b.height += (b.target - b.height) * Math.min(1, dt * 6); b.column.scale.y = b.height; b.column.position.y = b.height / 2; }); },
      dispose() { document.getElementById('c').style.cursor = ''; }, debug: { S, sync },
    };
  },
};