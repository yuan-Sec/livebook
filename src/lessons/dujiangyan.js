// 八年级上册 跨学科主题学习 认识我国的“世界灌溉工程遗产” · 都江堰（教材第82—84页；第114页）。
// 沙盘：岷江水流到鱼嘴分成内江、外江；内江经宝瓶口引水灌溉成都平原，飞沙堰在内江水位过高时把多余洪水与泥沙排入外江。
// 枯水期约六成水入内江、四成入外江；洪水期约六成入外江、四成入内江（四六分水）。粒子为教学示意，不按真实流量比例绘制。
import * as THREE from 'three';
import { buttons, table } from './kit/ui.js';
import { canvasTex } from './kit/props.js';
import { lessonBar } from './kit/lessonbar.js';
import { qaFlow, sandbox, paperSheet, think } from './kit/chemlesson.js';
import { sfx } from './kit/audio.js';
import { paint, inked } from '../live/ink.js';
import { h } from '../ui/Panel.js';

const V3 = (x, z, y = 0.007) => new THREE.Vector3(x, y, z);
const PATHS = {
  main: new THREE.CatmullRomCurve3([V3(-0.15, -0.07), V3(-0.095, -0.036), V3(-0.045, 0.0)]),
  inner: new THREE.CatmullRomCurve3([V3(-0.045, 0), V3(-0.012, 0.028), V3(0.03, 0.058), V3(0.13, 0.06)]),
  outer: new THREE.CatmullRomCurve3([V3(-0.045, 0), V3(-0.015, -0.03), V3(0.035, -0.058), V3(0.13, -0.06)]),
  spill: new THREE.CatmullRomCurve3([V3(0.004, 0.04), V3(0.024, 0.018), V3(0.046, -0.018), V3(0.078, -0.04)]),
};
const MODES = {
  dry: { name: '枯水期', inner: 60, outer: 40, note: '枯水期水位较低：鱼嘴把约六成水引入内江，约四成流入外江；内江水经宝瓶口进入成都平原灌溉。' },
  flood: { name: '洪水期', inner: 40, outer: 60, note: '洪水期水位升高：约六成水流入外江，约四成进入内江；内江多余洪水漫过飞沙堰溢入外江，泥沙也随之排走，宝瓶口控制进入平原的水量。' },
};

export default {
  id: 'dujiangyan', fig: '跨学科主题学习·都江堰', title: '都江堰：鱼嘴分水与飞沙堰排沙', stampText: '探究', style: 'real', flow: 'explore',
  ask: '岷江水流到鱼嘴分成内江和外江。枯水期和洪水期，哪边的水更多？',
  guess: { options: ['枯水期内江多，洪水期外江多', '枯水期外江多，洪水期内江多', '两期一样多'], answer: 0 },
  need: '操作都江堰沙盘：比较枯水期和洪水期鱼嘴分水比例；观察飞沙堰怎样把多余洪水与泥沙排入外江，宝瓶口怎样控制进入成都平原的水量',
  conclusion: {
    crops: [{ page: 118, rect: [60, 420, 490, 520] }],
    quote: '修建于两千多年前的都江堰，一直发挥着防洪和灌溉并举的作用，使成都平原成为水旱从人、沃野千里的“天府之国”。',
    why: '都江堰渠首由鱼嘴、飞沙堰、宝瓶口三大主体工程组成。鱼嘴把岷江分成内江和外江：枯水期约六成水入内江、四成入外江，保证灌溉；洪水期约六成水入外江、四成入内江，减轻内江洪水压力。飞沙堰位于内江一侧，当内江水位过高时，多余洪水漫过飞沙堰溢入外江，同时把部分泥沙排走；宝瓶口像瓶颈，控制进入成都平原的水量。三项工程配合，实现自动分水、泄洪、排沙，使都江堰兼具防洪和灌溉功能，至今仍在使用。',
    src: '课本八年级上册第 82—84 页 · 跨学科主题学习 认识我国的“世界灌溉工程遗产”（都江堰）；第 114 页',
  },

  create({ tag, look, back }) {
    const root = new THREE.Group(), group = new THREE.Group(); root.add(group);
    let S = null, W = null, said = '';
    const status = (m) => { if (!S.demo) { said = m; W?.status(m); } else bar.caption(m); };
    const done = (id) => { if (!S.demo) bar.done(id); };
    paperSheet(group, { w: 0.36, d: 0.26, x: 0, z: 0.0 });

    // 沙盘地面、河流、分水堤和枢纽工程
    const land = inked(new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.012, 0.22), paint(0xb8c29c)), { width: 0.4 }); land.position.y = 0.0065; group.add(land);
    const riverM = paint(0x3d86b8); riverM.userData = { ...(riverM.userData || {}), see: true };
    const addRiver = (curve, r = 0.011, y = 0.006) => { const m = new THREE.Mesh(new THREE.TubeGeometry(curve, 40, r, 10, false), riverM); m.scale.y = 0.12; m.position.y = y; group.add(m); };
    addRiver(PATHS.main, 0.013); addRiver(PATHS.inner, 0.010); addRiver(PATHS.outer, 0.010);
    // 飞沙堰：低矮的石堰，洪水时水从上面漫入外江
    const feisha = inked(new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.006, 0.012), paint(0xc9b997)), { width: 0.4 }); feisha.position.set(0.025, 0.008, 0.011); feisha.rotation.y = -0.85; group.add(feisha);
    const floodSheet = new THREE.Mesh(new THREE.PlaneGeometry(0.08, 0.028), new THREE.MeshBasicMaterial({ color: 0x5fa6d2, transparent: true, opacity: 0.55, depthWrite: false })); floodSheet.rotation.x = -Math.PI / 2; floodSheet.rotation.z = -0.85; floodSheet.position.set(0.03, 0.015, 0.002); group.add(floodSheet);
    // 鱼嘴分水堤：尖端朝向岷江来水
    const yuzui = inked(new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.09, 4), paint(0xaaa888)), { width: 0.4 }); yuzui.rotation.x = Math.PI / 2; yuzui.rotation.z = Math.PI / 4; yuzui.position.set(-0.035, 0.031, 0.004); group.add(yuzui);
    // 宝瓶口两侧岩壁
    for (const z of [0.034, 0.083]) { const rock = inked(new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.028, 0.028), paint(0x9b8d7a)), { width: 0.5 }); rock.position.set(0.098, 0.016, z); group.add(rock); }
    // 成都平原示意（绿色田块）
    const field = new THREE.Mesh(new THREE.PlaneGeometry(0.075, 0.08), new THREE.MeshBasicMaterial({ color: 0x92b56f, transparent: true, opacity: 0.5 })); field.rotation.x = -Math.PI / 2; field.position.set(0.138, 0.010, 0.035); group.add(field);
    for (let i = 0; i < 5; i++) { const ln = new THREE.Mesh(new THREE.BoxGeometry(0.002, 0.0006, 0.072), paint(0x6f914f, { keep: true })); ln.position.set(0.115 + i * 0.012, 0.011, 0.035); group.add(ln); }

    // 水、沙粒子：Points 用颜色区分清水/泥沙
    const NP = 180, ppos = new Float32Array(NP * 3), pcol = new Float32Array(NP * 3), pdat = [];
    for (let i = 0; i < NP; i++) { pdat.push({ t: Math.random(), sand: i % 5 === 0, main: false }); }
    const pgeo = new THREE.BufferGeometry(); pgeo.setAttribute('position', new THREE.BufferAttribute(ppos, 3)); pgeo.setAttribute('color', new THREE.BufferAttribute(pcol, 3));
    const points = new THREE.Points(pgeo, new THREE.PointsMaterial({ size: 0.007, vertexColors: true, transparent: true, opacity: 0.95, depthWrite: false })); group.add(points);
    const pathFor = (p, i) => {
      if (p.main) return PATHS.main;
      const hsh = (i * 37) % 100, flood = S.mode === 'flood';
      if (p.sand) return (flood ? hsh < 80 : hsh < 25) ? PATHS.spill : (hsh < 70 ? PATHS.outer : PATHS.inner);
      const innerP = flood ? MODES.flood.inner : MODES.dry.inner;
      return hsh < innerP ? PATHS.inner : PATHS.outer;
    };

    // 枯水期/洪水期节气牌式按钮
    const plaques = {};
    for (const k of ['dry', 'flood']) {
      const x = k === 'dry' ? -0.105 : 0.105, z = 0.115;
      const tex = canvasTex(512, 256, (g, w, hh) => { g.fillStyle = k === 'flood' ? '#dce9f1' : '#f5ecd7'; g.fillRect(0, 0, w, hh); g.strokeStyle = '#7f6b4d'; g.lineWidth = 10; g.strokeRect(6, 6, w - 12, hh - 12); g.fillStyle = '#2e3d47'; g.textAlign = 'center'; g.font = 'bold 120px "Microsoft YaHei", serif'; g.fillText(MODES[k].name, w / 2, 165); }, {});
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(0.078, 0.039), new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide })); mesh.rotation.x = -Math.PI / 2; mesh.position.set(x, 0.004, z); group.add(mesh);
      const pick = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.02, 0.045), new THREE.MeshBasicMaterial({ visible: false })); pick.position.set(x, 0.012, z); pick.userData.pick = true; group.add(pick);
      plaques[k] = { mesh, pick };
    }

    const fresh = () => ({ demo: false, mode: null, seen: {}, step: 'observe', read: false });
    S = fresh();
    const A = {
      setMode(k) {
        if (!MODES[k]) return; const m = MODES[k], first = !S.seen[k]; S.mode = k; S.seen[k] = true;
        if (first && !S.demo) W?.tbl.add([m.name, `内江 ${m.inner}% / 外江 ${m.outer}%`, k === 'dry' ? '保证灌溉用水' : '泄洪排沙、减轻内江压力']);
        sfx.clink?.({ freq: k === 'dry' ? 680 : 520, gain: 0.025 });
        status(`<b>${m.name}</b>：${m.note}`);
        if (S.seen.dry && S.seen.flood && !S.observed) { S.observed = true; S.step = 'why'; done('observe'); if (!S.demo) W?.t1?.open(); }
      },
      reset() { S = fresh(); W?.ui?.relock?.(); W?.t1?.close(); if (W) { W.tbl.clear(); W.next.hidden = true; } bar.undo('observe', 'why'); status('沙盘复位：点枯水期或洪水期，比较鱼嘴分水与飞沙堰排沙。'); },
    };
    const hits = (ray, obj) => ray.intersectObject(obj, true).length > 0;
    const pointer = {
      items() { return ['dry', 'flood'].map(k => ({ obj: plaques[k].pick, hint: () => `点一下：观察${MODES[k].name}` })); },
      down(ray) { if (bar.playing) { bar.stop(); return true; } for (const k of ['dry', 'flood']) if (hits(ray, plaques[k].pick)) { A.setMode(k); return true; } return false; },
      move() { return false; }, up() { return false; },
    };

    const bar = lessonBar({
      look, back, group,
      steps: [
        { id: 'observe', title: '操作都江堰沙盘', todo: '分别点<b>枯水期</b>和<b>洪水期</b>，观察鱼嘴怎样把岷江分入内江、外江，以及飞沙堰怎样排洪排沙。', target: () => firstNotSeen() },
        { id: 'why', title: '想一想', todo: '枯水期和洪水期，内江与外江的水量分配有什么不同？在左边作答。' },
      ],
      reels: {
        demo: {
          seal: '演示', label: '老师演示',
          ...sandbox({ get: () => S, set: (s) => { S = s; }, fresh, bar: () => bar, apply: () => { if (S.demo) { if (W) W.tbl.clear(); S.seen = {}; S.observed = false; W?.status('老师演示中：看下面的字幕。'); } else if (said) W?.status(said); } }),
          shots: [
            { cap: '都江堰沙盘：岷江水流到鱼嘴，分成内江和外江；内江经宝瓶口流向成都平原，飞沙堰位于内江一侧。', dur: 5 },
            { cap: '枯水期：约六成水入内江、四成入外江，保证成都平原灌溉用水。', dur: 5, during: (k) => { if (k > 0.25 && S.mode !== 'dry') A.setMode('dry'); } },
            { cap: '洪水期：约六成水入外江、四成入内江；内江多余洪水漫过飞沙堰溢入外江，并带走泥沙。', dur: 6, during: (k) => { if (k > 0.25 && S.mode !== 'flood') A.setMode('flood'); } },
          ],
        },
      },
    });
    function firstNotSeen() { for (const k of ['dry', 'flood']) if (!S.seen[k]) return plaques[k].pick; return null; }

    // 固定标签：工程名称（不显示地图，只是沙盘标注）
    const labels = [
      { t: '鱼嘴（分水）', p: [-0.04, 0.062, -0.01] },
      { t: '内江 → 宝瓶口 → 成都平原（灌溉）', p: [0.065, 0.062, 0.064] },
      { t: '外江（排洪）', p: [0.075, 0.062, -0.06] },
      { t: '飞沙堰（溢洪排沙）', p: [0.028, 0.062, 0.02] },
    ].map(o => ({ ...o, tag: tag(o.t, 'pill') }));

    const step = (dt) => {
      const flood = S.mode === 'flood', pfas = 1;
      floodSheet.visible = flood;
      // 粒子沿河道前进；重新进入主河道/支流
      for (let i = 0; i < NP; i++) {
        const p = pdat[i], path = pathFor(p, i);
        if (path === PATHS.main) { p.t += dt * 0.32; if (p.t >= 1) { p.main = false; p.t = 0; } }
        else { p.t += dt * (flood ? 0.23 : 0.15); if (p.t >= 1) { p.t = 0; if (Math.random() < 0.35) p.main = true; } }
        const q = path.getPointAt(Math.max(0, Math.min(1, p.t)));
        ppos[i * 3] = q.x; ppos[i * 3 + 1] = 0.014 + (i % 3) * 0.001; ppos[i * 3 + 2] = q.z;
        if (p.sand) { pcol[i * 3] = 0.72; pcol[i * 3 + 1] = 0.57; pcol[i * 3 + 2] = 0.34; }
        else { pcol[i * 3] = 0.35; pcol[i * 3 + 1] = 0.68; pcol[i * 3 + 2] = 0.92; }
      }
      pgeo.attributes.position.needsUpdate = true; pgeo.attributes.color.needsUpdate = true;
      for (const k of ['dry', 'flood']) { const s = S.mode === k ? 1.08 : 1; plaques[k].mesh.scale.setScalar(s); }
      for (const L of labels) L.tag.loc(group, L.p[0], L.p[1], L.p[2]).show(!bar.playing);
    };

    return {
      group: root, pointer, card: false, toggles: ['cards', 'steps'],
      size: { w: 0.36, d: 0.26, h: 0.2 }, view: { elev: 38, azim: 0, lookY: 0.44, frameMargin: 1.18 },
      mount(ui) {
        ui.el.classList.add('xuean');
        const t1 = think({ title: '想一想', status, q: '都江堰的鱼嘴在枯水期和洪水期怎样分水？', options: ['枯水期内江多、洪水期外江多', '枯水期外江多、洪水期内江多', '两期内外江一样多'], wrong: ['点一下两块牌子看分水比例：枯水期约六成入内江；洪水期约六成入外江。', '枯水期需要保证灌溉，水流更多进入内江；洪水期要减轻内江洪水压力，水流更多进入外江。'], ok: '对：枯水期约六成水入内江、四成入外江，保证灌溉；洪水期约六成水入外江、四成入内江，飞沙堰把多余洪水与泥沙排入外江，宝瓶口控制进入平原的水量。', onOk: () => { next.hidden = false; done('why'); S.read = true; status('明白了：鱼嘴分水、飞沙堰溢洪排沙、宝瓶口控制水量，三项工程配合使都江堰防洪灌溉并举。'); } });
        const next = h('button', { class: 'go big-next', hidden: true, onclick: () => ui.go(2) }, '对照课本原文 →');
        const tbl = table(['时期', '鱼嘴分水（教学示意）', '主要作用']);
        const more = h('details', { class: 'more' }, h('summary', {}, '更多'), buttons([{ text: '全部重来', ghost: true, onClick: () => A.reset() }]).el);
        const note = h('p', { class: 'fineprint', html: '说明：沙盘为都江堰渠首教学示意，水流与泥沙粒子不按真实流量比例绘制；“枯水期约六成入内江、洪水期约六成入外江”为常见教学概括。' });
        ui.controls.append(t1.el, next, more, note); ui.data.append(tbl.el);
        const dtl = ui.data.previousElementSibling; if (dtl?.classList.contains('bar-title')) dtl.textContent = '都江堰分水观察';
        W = { ui, tbl, t1, next, status: (m) => ui.status(m) }; bar.attach(ui);
        status('都江堰沙盘：鱼嘴把岷江分成内江和外江，飞沙堰在内江一侧，宝瓶口通向成都平原。分别点<b>枯水期</b>和<b>洪水期</b>观察变化。');
      },
      update(dt) { const k = bar.update(dt); step(Math.min(dt, 1 / 30) * k); },
      dispose() { bar.dispose(); for (const L of labels) L.tag.remove(); },
      debug: { get S() { return S; }, A, bar, qa: qaFlow({ items: () => [] }, [
        { name: '观察枯水期', run: () => A.setMode('dry'), wait: 1.6 },
        { name: '观察洪水期', run: () => A.setMode('flood'), wait: 1.6 },
        { name: '答想一想', run: () => W.t1.el.querySelector('button').click(), wait: 0.6 },
      ]) },
    };
  },
};