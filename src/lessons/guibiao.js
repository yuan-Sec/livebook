// 八年级下册第 9—10 页 跨学科主题学习 了解二十四节气 · 观察圭表（任务一：观察圭表，记录正午影长）。
// 圭是南北放置的刻尺，表是立在圭南端的标杆；正午太阳光把表的影子投在圭上。冬至太阳低、影最长；夏至太阳高、影最短。
// 北京纬度取 39.9°N，表高 8 cm；太阳赤纬：春分/秋分 0°，夏至 +23.44°，冬至 -23.44°。所有影长由太阳高度角公式算出。
import * as THREE from 'three';
import { buttons, table } from './kit/ui.js';
import { canvasTex } from './kit/props.js';
import { lessonBar } from './kit/lessonbar.js';
import { qaFlow, sandbox, paperSheet, think } from './kit/chemlesson.js';
import { sfx } from './kit/audio.js';
import { paint, inked } from '../live/ink.js';
import { h } from '../ui/Panel.js';

const DEG = 180 / Math.PI, RAD = Math.PI / 180;
const LAT = 39.9;                     // 北京纬度
const H_CM = 8;                       // 表高（厘米）
const H3 = H_CM * 0.005;              // 场景比例：1 cm = 0.005
const BASE_Z = -0.035;                // 表所在位置（南端）
const TERMS = {
  spring: { name: '春分', date: '3月21日前后', dec: 0, sky: '太阳直射赤道' },
  summer: { name: '夏至', date: '6月22日前后', dec: 23.44, sky: '太阳直射北回归线' },
  autumn: { name: '秋分', date: '9月23日前后', dec: 0, sky: '太阳直射赤道' },
  winter: { name: '冬至', date: '12月22日前后', dec: -23.44, sky: '太阳直射南回归线' },
};
const ORDER = ['spring', 'summer', 'autumn', 'winter'];
const calc = (dec) => {
  const alt = 90 - Math.abs(LAT - dec);
  const L = H_CM / Math.tan(alt * RAD);
  return { alt, L };                  // 太阳高度角（度）、影长（厘米）
};
const fmt = (v, d = 1) => (Math.round(v * 10 ** d) / 10 ** d).toFixed(d);

export default {
  id: 'guibiao', fig: '跨学科主题学习·圭表', title: '观察圭表：正午影长与节气', stampText: '探究', style: 'real', flow: 'explore',
  ask: '北京一年中，正午太阳照在圭表上：冬至和夏至相比，哪一天表的影子更长？',
  guess: { options: ['冬至影子长，夏至影子短', '夏至影子长，冬至影子短', '两天一样长'], answer: 0 },
  need: '依次观察春分、夏至、秋分、冬至正午的圭表：看太阳高度和表影长度，把影长记在圭上，比较四个节气的正午影长变化',
  conclusion: {
    crops: [{ page: 13, rect: [60, 200, 480, 520] }],
    quote: '二十四节气与地球公转紧密相关。正午太阳高度随季节变化：太阳直射点在北半球时，北半球正午太阳高度较大；太阳直射点在南半球时，北半球正午太阳高度较小。',
    why: '圭是南北放置的刻尺，表是立在圭南端的标杆。正午太阳光把表的影子投在圭上，表高不变时，太阳高度角越大，影子越短。北京（39.9°N）：春分、秋分太阳直射赤道，正午太阳高度约 50.1°，影长约 6.7 cm；夏至直射北回归线，正午太阳高度约 73.5°，影长约 2.4 cm，最短；冬至直射南回归线，正午太阳高度约 26.7°，影长约 16.0 cm，最长。所以一年中正午影长“夏至最短、冬至最长”，春分和秋分居中。古人正是通过长期观察圭表影长变化来确定节气和一年的长度。',
    src: '课本八年级下册第 9—10 页 · 跨学科主题学习 了解二十四节气（任务一：观察圭表，记录正午影长；表高取 8 cm，地点取北京 39.9°N）',
  },

  create({ tag, look, back }) {
    const root = new THREE.Group(), group = new THREE.Group(); root.add(group);
    let S = null, W = null, said = '';
    const status = (m) => { if (!S.demo) { said = m; W?.status(m); } else bar.caption(m); };
    const done = (id) => { if (!S.demo) bar.done(id); };
    paperSheet(group, { w: 0.36, d: 0.25, x: 0, z: 0.0 });

    // 圭：南北放置的刻尺（沿 z 轴），表立在圭的南端
    const guiLen = 0.17, guiW = 0.036, guiC = BASE_Z + guiLen / 2;
    const guiMat = paint(0xd9c8a4);
    const gui = inked(new THREE.Mesh(new THREE.BoxGeometry(guiW, 0.005, guiLen), guiMat), { width: 0.5 }); gui.position.set(0, 0.004, guiC); group.add(gui);
    for (let cm = 0; cm <= 30; cm += 2) { const z = BASE_Z + cm * 0.005; const tick = new THREE.Mesh(new THREE.BoxGeometry(cm % 10 === 0 ? 0.034 : 0.020, 0.0006, 0.0008), paint(0x6e604d, { keep: true })); tick.position.set(0, 0.0068, z); group.add(tick); }
    const gnomon = inked(new THREE.Mesh(new THREE.BoxGeometry(0.006, H3, 0.006), paint(0x8a6a45)), { width: 0.6 }); gnomon.position.set(0, 0.0065 + H3 / 2, BASE_Z); group.add(gnomon);
    const cap = inked(new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.003, 0.012), paint(0x6f5637)), { width: 0.5 }); cap.position.set(0, 0.0065 + H3 + 0.0015, BASE_Z); group.add(cap);

    // 表影：从表底沿圭面伸向北（+z）
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(guiW * 0.75, 1), new THREE.MeshBasicMaterial({ color: 0x253044, transparent: true, opacity: 0.55, depthWrite: false }));
    shadow.rotation.x = -Math.PI / 2; shadow.position.set(0, 0.0072, BASE_Z + 0.02); group.add(shadow);

    // 太阳：放在南边天空，随节气改变高度角
    const sun = new THREE.Group(); group.add(sun);
    { const disc = new THREE.Mesh(new THREE.SphereGeometry(0.014, 24, 16), new THREE.MeshBasicMaterial({ color: 0xffd56a })); sun.add(disc);
      const halo = new THREE.Mesh(new THREE.SphereGeometry(0.022, 20, 12), new THREE.MeshBasicMaterial({ color: 0xffe7a6, transparent: true, opacity: 0.22, depthWrite: false })); sun.add(halo); }
    const rayGeo = new THREE.BufferGeometry(); rayGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3)); const rayLine = new THREE.Line(rayGeo, new THREE.LineBasicMaterial({ color: 0xd7a53b, transparent: true, opacity: 0.65 })); group.add(rayLine);

    // 四个节气牌（可点）
    const plaque = {};
    const spots = { spring: [-0.125, 0.045], summer: [-0.125, -0.025], autumn: [0.125, 0.045], winter: [0.125, -0.025] };
    for (const k of ORDER) {
      const t = TERMS[k], [x, z] = spots[k];
      const tex = canvasTex(512, 256, (g, w, hh) => { g.fillStyle = '#f5ecd7'; g.fillRect(0, 0, w, hh); g.strokeStyle = '#8e7854'; g.lineWidth = 10; g.strokeRect(6, 6, w - 12, hh - 12); g.fillStyle = '#3a2d20'; g.textAlign = 'center'; g.font = 'bold 116px "Microsoft YaHei", serif'; g.fillText(t.name, w / 2, 128); g.font = '46px "Microsoft YaHei", serif'; g.fillText(t.date, w / 2, 208); }, {});
      const m = new THREE.Mesh(new THREE.PlaneGeometry(0.078, 0.039), new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide })); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.003, z); group.add(m);
      const pick = new THREE.Mesh(new THREE.BoxGeometry(0.078, 0.02, 0.045), new THREE.MeshBasicMaterial({ visible: false })); pick.position.set(x, 0.012, z); pick.userData.pick = true; group.add(pick);
      plaque[k] = { mesh: m, pick, x, z };
    }

    const fresh = () => ({ demo: false, term: null, dec: 0, decT: 0, seen: {}, step: 'observe', read: false });
    S = fresh();
    const A = {
      term(k) {
        if (!TERMS[k]) return; const t = TERMS[k], c = calc(t.dec);
        S.term = k; S.decT = t.dec; const first = !S.seen[k]; S.seen[k] = true;
        if (first) { if (!S.demo) W?.tbl.add([`${t.name}（${t.date}）`, t.sky, `${fmt(c.alt, 1)}°`, `${fmt(c.L, 1)} cm`]); sfx.clink?.({ freq: 680 + c.L * 12, gain: 0.025 }); }
        status(`<b>${t.name}</b>（${t.date}）：${t.sky}，北京正午太阳高度约 <b>${fmt(c.alt, 1)}°</b>；表高 8 cm，影长约 <b>${fmt(c.L, 1)} cm</b>。${ORDER.every(x => S.seen[x]) ? '四个节气都观察完了：冬至影最长，夏至影最短，春分和秋分居中。' : '再点其他节气牌比一比。'}`);
        if (ORDER.every(x => S.seen[x]) && !S.turnedDone) { S.turnedDone = true; S.step = 'why'; done('observe'); if (!S.demo) W?.t1?.open(); }
      },
      reset() { S = fresh(); W?.ui?.relock?.(); W?.t1?.close(); if (W) { W.tbl.clear(); W.next.hidden = true; } bar.undo('observe', 'why'); status('四个节气重新观察：点桌上的节气牌，看看正午影子有多长。'); },
    };

    const hits = (ray, obj) => ray.intersectObject(obj, true).length > 0;
    const pointer = {
      items() { return ORDER.map(k => ({ obj: plaque[k].pick, hint: () => `点节气牌：观察${TERMS[k].name}正午影长` })); },
      down(ray) { if (bar.playing) { bar.stop(); return true; } for (const k of ORDER) if (hits(ray, plaque[k].pick)) { A.term(k); return true; } return false; },
      move() { return false; }, up() { return false; },
    };

    const bar = lessonBar({
      look, back, group,
      steps: [
        { id: 'observe', title: '观察圭表', todo: '依次点桌上的<b>春分、夏至、秋分、冬至</b>四块节气牌，观察太阳高度、表影长短并记录影长。', target: () => (S.term && ORDER.find(k => !S.seen[k]) ? plaque[ORDER.find(k => !S.seen[k])].pick : null) },
        { id: 'why', title: '想一想', todo: '比较冬至、夏至的正午影长：哪一天更长？为什么？在左边作答。' },
      ],
      reels: {
        demo: {
          seal: '演示', label: '老师演示',
          ...sandbox({ get: () => S, set: (s) => { S = s; }, fresh, bar: () => bar, apply: () => { if (S.demo) { if (W) { W.tbl.clear(); } S.seen = {}; S.turnedDone = false; W?.status('老师演示中：看下面的字幕。'); } else if (said) W?.status(said); } }),
          shots: [
            { cap: '圭是南北放置的刻尺，表是立在南端的标杆；正午太阳把表的影子投在圭上。', dur: 4.5 },
            { cap: '春分：太阳直射赤道，北京正午太阳高度约50.1°，影长约6.7 cm。', dur: 4.5, during: (k) => { if (k > 0.25 && S.term !== 'spring') A.term('spring'); } },
            { cap: '夏至：太阳直射北回归线，正午太阳最高，影子最短，约2.4 cm。', dur: 4.5, during: (k) => { if (k > 0.25 && S.term !== 'summer') A.term('summer'); } },
            { cap: '秋分：太阳又直射赤道，影长和春分一样，约6.7 cm。', dur: 4.5, during: (k) => { if (k > 0.25 && S.term !== 'autumn') A.term('autumn'); } },
            { cap: '冬至：太阳直射南回归线，正午太阳最低，影子最长，约16.0 cm。', dur: 5, during: (k) => { if (k > 0.25 && S.term !== 'winter') A.term('winter'); } },
          ],
        },
      },
    });

    const step = (dt) => {
      S.dec += (S.decT - S.dec) * Math.min(1, dt * 4);
      const c = calc(S.dec);
      const L3 = Math.max(0.003, c.L * 0.005), tipZ = BASE_Z + L3;
      shadow.scale.y = L3; shadow.position.z = BASE_Z + L3 / 2 + 0.001;
      const alt = c.alt * RAD, sunPos = new THREE.Vector3(0, 0.012 + 0.12 * Math.sin(alt), BASE_Z - 0.16 * Math.cos(alt));
      sun.position.copy(sunPos);
      const top = new THREE.Vector3(0, 0.0065 + H3, BASE_Z), tip = new THREE.Vector3(0, 0.0072, tipZ);
      const arr = rayLine.geometry.attributes.position.array; arr.set([sunPos.x, sunPos.y, sunPos.z, top.x, top.y, top.z, tip.x, tip.y, tip.z]); rayLine.geometry.attributes.position.needsUpdate = true;
      const active = S.term;
      for (const k of ORDER) { const p = plaque[k]; const s = k === active ? 1.07 : 1; p.mesh.scale.setScalar(s); }
    };

    return {
      group: root, pointer, card: false, toggles: ['cards', 'steps'],
      size: { w: 0.36, d: 0.25, h: 0.2 }, view: { elev: 26, azim: 0, lookY: 0.43, frameMargin: 1.18 },
      mount(ui) {
        ui.el.classList.add('xuean');
        const t1 = think({ title: '想一想', status, q: '北京（39.9°N）一年中，冬至和夏至的正午影长相比：', options: ['冬至影最长，夏至影最短', '夏至影最长，冬至影最短', '两天影长一样'], wrong: ['看画面：冬至太阳最低，影子沿圭伸得最远；夏至太阳最高，影子缩得最短。', '太阳高度角越大，影子越短；夏至正午太阳高度最大，所以影子最短。'], ok: '对：冬至太阳高度最低、正午影最长；夏至太阳高度最高、正午影最短；春分、秋分居中。', onOk: () => { next.hidden = false; done('why'); S.read = true; status('明白了：北京正午影长夏至最短、冬至最长，春分秋分居中；圭表正午影长变化与地球公转、太阳直射点移动有关。'); } });
        const next = h('button', { class: 'go big-next', hidden: true, onclick: () => ui.go(2) }, '对照课本原文 →');
        const tbl = table(['节气', '太阳直射', '正午太阳高度', '影长（表高 8 cm）']);
        const more = h('details', { class: 'more' }, h('summary', {}, '更多'), buttons([{ text: '全部重来', ghost: true, onClick: () => A.reset() }]).el);
        const note = h('p', { class: 'fineprint', html: '说明：地点取北京（39.9°N），表高 8 cm；影长按正午太阳高度 h 的正切关系 L = 8 / tan h 计算，保留一位小数。太阳高度角和影长为教学模型值，不含地形与大气折射影响。' });
        ui.controls.append(t1.el, next, more, note); ui.data.append(tbl.el);
        const dtl = ui.data.previousElementSibling; if (dtl?.classList.contains('bar-title')) dtl.textContent = '圭表观察记录';
        W = { ui, tbl, t1, next, status: (m) => ui.status(m) }; bar.attach(ui);
        status('跨学科主题学习：圭是南北放置的刻尺，表是立在南端的标杆。依次点桌上的<b>春分、夏至、秋分、冬至</b>，看正午太阳高度和表影长短的变化。');
      },
      update(dt) { const k = bar.update(dt); step(Math.min(dt, 1 / 30) * k); },
      dispose() { bar.dispose(); },
      debug: { get S() { return S; }, A, bar,
        qa: qaFlow({ items: () => [] }, [
          ...ORDER.map(k => ({ name: `观察${TERMS[k].name}`, run: () => A.term(k), wait: 1.2 })),
          { name: '答想一想', run: () => W.t1.el.querySelector('button').click(), wait: 0.6 },
        ]) },
    };
  },
};