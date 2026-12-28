// 第二章 第一节 地图的阅读 · 思与学：怎样将地球表面转绘成平面的地图（课本七年级上册第 29 页图 2.3—2.5）。
// 把“橘子地球仪”的表面按经线分成 12 瓣：完整球面上无缝；剥开摊平时各瓣之间裂开缝隙；要拼成一张完整平面地图，就得把各瓣拉伸，于是形状发生变形。
// 球面只画经纬网，不画大陆（不涉及公开地图）。
import * as THREE from 'three';
import { buttons } from './kit/ui.js';
import { lessonBar } from './kit/lessonbar.js';
import { qaFlow, sandbox, paperSheet, think } from './kit/chemlesson.js';
import { sfx } from './kit/audio.js';
import { paint, inked } from '../live/ink.js';
import { h } from '../ui/Panel.js';

const D2R = Math.PI / 180, R = 0.064, HC = 0.074, C0 = new THREE.Vector3(0, HC, 0);
const N = 12, NLON = 6, NLAT = 14, LAT0 = -75 * D2R, LAT1 = 75 * D2R;
const GW = 0.24 / N, TOTALW = 0.24, FLATZ = 0.5;
const ease = (k) => k * k * (3 - 2 * k);
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

export default {
  id: 'orangemap', fig: '图2.3—2.5', title: '橘子地球仪转平面地图', stampText: '思与学', style: 'real', flow: 'explore',
  ask: '把橘子皮一瓣瓣剥开、摊平在桌上，会发生什么？',
  guess: { options: ['瓣与瓣之间会裂开，硬要拼平就会把橘子皮拉伸变形', '橘子皮摊平后和原来一样，没有缝也不变形', '橘子皮会缩成一个小方块'], answer: 0 },
  need: '把橘子地球仪按经线分成 12 瓣，摊平到桌面上看裂缝；再把裂缝拉伸拼合成完整平面，观察各瓣尤其是纬度较高处的变形',
  conclusion: {
    crops: [{ page: 33, rect: [60, 250, 480, 520] }],
    quote: '地球是球体，地图是平面的。如何将球面的事物绘制在平面上呢？试想将剥开的橘子皮摊平，我们会发现每块橘子皮之间都有裂缝，难以拼合。如果橘子皮有足够的弹性，我们就可以将裂缝附近的橘子皮拉伸延展，直到将裂缝完全拼合。当然在拉伸延展的时候，橘子皮会发生变形。同样道理，采用一定的数学方法使球面变形，就能形成平面的地图。',
    why: '球面不能在不拉伸、不撕裂的情况下直接展成平面：把球面按经线分成 12 瓣摊平，每瓣的中部（赤道附近）较宽、两极较窄，瓣与瓣之间会出现尖角形裂缝。要得到一张矩形平面地图，就必须把这些裂缝拉伸拼合；赤道附近本来就宽，拉伸少，越靠近两极需要拉得越长，变形越明显。所以任何平面地图都只能在“面积、形状、方向、距离”中有所取舍，无法和地球仪完全一样。',
    src: '课本七年级上册第 29 页 · 第二章 第一节 地图的阅读（思与学：怎样将地球表面转绘成平面的地图；图2.3—2.5）',
  },

  create({ tag, look, back }) {
    const root = new THREE.Group(), group = new THREE.Group(); root.add(group);
    let S = null, W = null, said = '';
    const status = (m) => { if (!S.demo) { said = m; W?.status(m); } else bar.caption(m); };
    const done = (id) => { if (!S.demo) bar.done(id); };
    paperSheet(group, { w: 0.36, d: 0.25, x: 0, z: 0.0 });

    // 12 瓣可变形球面网格：每瓣有 球面→平面橘瓣 → 拉伸矩形 两个目标
    const wedges = [];
    for (let i = 0; i < N; i++) {
      const cols = NLON + 1, rows = NLAT + 1;
      const pos = new Float32Array(cols * rows * 3), sph = new Float32Array(cols * rows * 3), gore = new Float32Array(cols * rows * 3), rect = new Float32Array(cols * rows * 3);
      for (let r = 0; r <= NLAT; r++) for (let c = 0; c <= NLON; c++) {
        const idx = r * cols + c, u = c / NLON, v = r / NLAT, lat = LAT0 + (LAT1 - LAT0) * v, lon = (-Math.PI + (i + u) * (2 * Math.PI / N));
        const x0 = Math.cos(lat) * Math.cos(lon) * R, y0 = Math.sin(lat) * R, z0 = -Math.cos(lat) * Math.sin(lon) * R;
        sph[idx * 3] = x0; sph[idx * 3 + 1] = y0 + HC; sph[idx * 3 + 2] = z0;
        const xc = -TOTALW / 2 + (i + 0.5) * GW, z = lat * R * FLATZ;
        const wG = GW * Math.cos(lat);
        gore[idx * 3] = xc + (u - 0.5) * wG; gore[idx * 3 + 1] = 0.009; gore[idx * 3 + 2] = z;
        rect[idx * 3] = xc + (u - 0.5) * GW; rect[idx * 3 + 1] = 0.012; rect[idx * 3 + 2] = z;
      }
      const idx = [];
      for (let r = 0; r < NLAT; r++) for (let c = 0; c < NLON; c++) { const a = r * cols + c, b = a + 1, d = a + cols, e = d + 1; idx.push(a, d, b, b, d, e); }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
      const mat = new THREE.MeshStandardMaterial({ color: 0xe6a13a, roughness: 0.82, side: THREE.DoubleSide, metalness: 0.0 });
      const mesh = new THREE.Mesh(geo, mat); group.add(mesh);
      // 每瓣的半球/赤道/边缘线
      const edgeMat = new THREE.LineBasicMaterial({ color: 0x7b4a17, transparent: true, opacity: 0.55 });
      const edgePts = new Float32Array((2 * (NLON + 1) + 2 * (NLAT + 1)) * 3);
      const edge = new THREE.LineSegments(new THREE.BufferGeometry(), edgeMat); group.add(edge);
      wedges.push({ mesh, geo, mat, edge, edgeMat, pos, sph, gore, rect, edgePts, cols, rows });
    }
    const peelPick = new THREE.Mesh(new THREE.SphereGeometry(R * 1.06, 24, 16), new THREE.MeshBasicMaterial({ visible: false })); peelPick.position.copy(C0); peelPick.userData.pick = true; group.add(peelPick);
    // 十字木压辊：剥开后用来把橘子皮拉伸拼平
    const roller = new THREE.Group(); roller.position.set(0.05, 0.016, 0.105); group.add(roller);
    { const m = paint(0xb98b53); const roll = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.09, 16), m), { width: 0.5 }); roll.rotation.z = Math.PI / 2; roller.add(roll);
      const hd = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.11, 10), paint(0x7a5737, { keep: true })), { width: 0.4 }); hd.rotation.x = Math.PI / 2; roller.add(hd); }
    const rollerPick = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.085, 0.09), new THREE.MeshBasicMaterial({ visible: false })); rollerPick.position.set(roller.position.x, 0.08, roller.position.z); rollerPick.userData.pick = true; group.add(rollerPick);

    const fresh = () => ({ demo: false, peel: 0, peelT: 0, stretch: 0, stretchT: 0, step: 'peel', read: false });
    S = fresh();
    const A = {
      peel() { if (S.step !== 'peel') return; S.peelT = 1; S.step = 'stretch'; done('peel'); sfx.clink?.({ freq: 560, gain: 0.025 }); status('橘子地球仪按经线分成 12 瓣，剥开摊在桌上：球面本来没有缝，摊平后每瓣之间的<b>裂缝</b>出现了。'); },
      stretch() { if (S.step !== 'stretch') return; S.stretchT = 1; S.step = 'why'; done('stretch'); sfx.clink?.({ freq: 760, gain: 0.025 }); status('用木辊把裂缝拉伸拼合，得到一张完整矩形平面图；但每一瓣都被横向拉宽，越靠近两极变形越明显——这就是平面地图的变形。'); if (!S.demo) W?.t1?.open(); },
      reset() { S = fresh(); W?.ui?.relock?.(); W?.t1?.close(); if (W) W.next.hidden = true; bar.undo('peel', 'stretch', 'why'); status('橘子重新包成球：点一下橘子，把它按经线剥开摊平。'); },
    };
    const hits = (ray, obj) => ray.intersectObject(obj, true).length > 0;
    const pointer = {
      items() { if (S.step === 'peel') return [{ obj: peelPick, hint: '点一下橘子：沿经线分成 12 瓣并摊平' }]; if (S.step === 'stretch') return [{ obj: rollerPick, hint: '点一下木压辊：把裂缝拉伸拼成完整平面' }]; return []; },
      down(ray) { if (bar.playing) { bar.stop(); return true; } if (S.step === 'peel' && hits(ray, peelPick)) { A.peel(); return true; } if (S.step === 'stretch' && hits(ray, rollerPick)) { A.stretch(); return true; } return false; },
      move() { return false; }, up() { return false; },
    };

    const bar = lessonBar({
      look, back, group,
      steps: [
        { id: 'peel', title: '剥开摊平', todo: '点一下桌上的<b>橘子地球仪</b>：按经线分成 12 瓣，摊平到桌面上，观察瓣与瓣之间的裂缝。', target: () => S.step === 'peel' ? peelPick : null },
        { id: 'stretch', title: '拉伸拼合', todo: '点一下<b>木压辊</b>：把裂缝拉伸拼合，得到完整平面地图，看哪里被拉得最厉害。', target: () => S.step === 'stretch' ? rollerPick : null },
        { id: 'why', title: '想一想', todo: '球面地图摊平时为什么会产生裂缝和变形？在左边作答。' },
      ],
      reels: {
        demo: {
          seal: '演示', label: '老师演示',
          ...sandbox({ get: () => S, set: (s) => { S = s; }, fresh, bar: () => bar, apply: () => { if (S.demo) W?.status('老师演示中：看下面的字幕。'); else if (said) W?.status(said); } }),
          shots: [
            { cap: '橘子地球仪：把地球表面想成橘子皮，球面上经纬网完整、没有裂缝。', dur: 4.5 },
            { cap: '沿经线分成12瓣，剥开摊平到桌面——每瓣之间裂开尖角形缝隙。', dur: 6, during: (k) => { if (k > 0.3 && S.step === 'peel') A.peel(); } },
            { cap: '要拼成一张平面地图，只能把各瓣拉伸：裂缝合上了，但高纬度被拉得越厉害，形状发生变形。', dur: 6, during: (k) => { if (k > 0.3 && S.step === 'stretch') A.stretch(); } },
          ],
        },
      },
    });

    const labelTag = tag('', 'pill');
    const updateWedge = (w) => {
      const p = S.peel, t = S.stretch, { pos, sph, gore, rect, cols, rows, geo, edge, edgePts, mat } = w;
      for (let i = 0; i < pos.length; i += 3) {
        const x = sph[i] + (gore[i] - sph[i]) * p;
        const y = sph[i + 1] + (gore[i + 1] - sph[i + 1]) * p;
        const z = sph[i + 2] + (gore[i + 2] - sph[i + 2]) * p;
        pos[i] = x + (rect[i] - x) * t;
        pos[i + 1] = y + (rect[i + 1] - y) * t;
        pos[i + 2] = z + (rect[i + 2] - z) * t;
      }
      geo.attributes.position.needsUpdate = true; geo.computeVertexNormals();
      // 用很细的十字线表现每瓣的经纬网格：横向线与两条经边
      const ep = edgePts; let q = 0;
      for (let r = 0; r <= rows - 1; r += 3) { const a = r * cols, b = a + cols - 1; ep[q++] = pos[a * 3]; ep[q++] = pos[a * 3 + 1]; ep[q++] = pos[a * 3 + 2]; ep[q++] = pos[b * 3]; ep[q++] = pos[b * 3 + 1]; ep[q++] = pos[b * 3 + 2]; }
      for (let c = 0; c <= cols - 1; c += 2) { const a = c, b = (rows - 1) * cols + c; ep[q++] = pos[a * 3]; ep[q++] = pos[a * 3 + 1]; ep[q++] = pos[a * 3 + 2]; ep[q++] = pos[b * 3]; ep[q++] = pos[b * 3 + 1]; ep[q++] = pos[b * 3 + 2]; }
      edge.geometry.setAttribute('position', new THREE.BufferAttribute(ep.slice(0, q), 3)); edge.geometry.setDrawRange(0, q / 3);
      mat.color.setStyle(p < 0.99 ? '#e6a13a' : t < 0.5 ? '#e6a13a' : '#d9892f');
      // 拉伸越多，颜色越偏暖表示变形越大
      if (t > 0) mat.color.setRGB(0.9, 0.63 - 0.12 * t, 0.23 * (1 - 0.3 * t));
    };

    const step = (dt) => {
      S.peel += (S.peelT - S.peel) * Math.min(1, dt * 3.2); S.stretch += (S.stretchT - S.stretch) * Math.min(1, dt * 3.2);
      for (const w of wedges) updateWedge(w);
      peelPick.visible = S.peelT < 0.5; rollerPick.visible = S.step === 'stretch' || S.step === 'peel'; roller.visible = S.peel > 0.2;
      const txt = S.stretchT > 0.9 ? '拉伸合缝：各瓣被拉宽，形状变形' : S.peelT > 0.9 ? '剥开摊平：各瓣之间出现裂缝' : '完整球面：像橘子地球仪，没有裂缝';
      labelTag.text(`<div class="cc"><div class="cc-t"><span class="cc-name">球面 → 平面地图</span></div><div class="cc-more"><div class="cc-obs">${txt}</div></div></div>`).loc(group, 0, 0.19, 0).show(!bar.playing);
    };

    return {
      group: root, pointer, card: false, toggles: ['cards', 'steps'],
      size: { w: 0.36, d: 0.25, h: 0.2 }, view: { elev: 34, azim: 0, lookY: 0.48, frameMargin: 1.4 },
      mount(ui) {
        ui.el.classList.add('xuean');
        const t1 = think({ title: '想一想', status, q: '把球面地图摊平成平面地图，下面哪种说法对？', options: ['不拉伸就有裂缝；拉伸拼合后各瓣又发生变形', '球面可以无变形地直接摊成平面', '只要把橘子皮卷起来就能变成平面地图'], wrong: ['看桌面上摊开的12瓣：瓣与瓣之间裂开了；用木辊拉平后，越靠近两极被拉得越宽。', '球面和平面形状不同，不能无变形直接展开。'], ok: '对：球面摊平必然产生裂缝；要拼成完整平面图就必须拉伸，于是形状、面积等发生变形。平面地图只能通过数学方法近似表示球面。', onOk: () => { next.hidden = false; done('why'); S.read = true; status('明白了：球面地图不能无变形地直接摊平；要拼成完整平面图，就得拉伸并产生变形。'); } });
        const next = h('button', { class: 'go big-next', hidden: true, onclick: () => ui.go(2) }, '对照课本原文 →');
        const more = h('details', { class: 'more' }, h('summary', {}, '更多'), buttons([{ text: '全部重来', ghost: true, onClick: () => A.reset() }]).el);
        const note = h('p', { class: 'fineprint', html: '说明：把地球表面按经线分成12瓣，模型只画经纬网，不画大陆；摊平后的裂缝、拉伸和颜色变化表示球面与平面之间的变形关系。' });
        ui.controls.append(t1.el, next, more, note); W = { ui, t1, next, status: (m) => ui.status(m) }; bar.attach(ui);
        status('思与学：把橘子当作地球仪。点一下橘子，按经线分成12瓣并摊到桌面上，看会发生什么。');
      },
      update(dt) { const k = bar.update(dt); step(Math.min(dt, 1 / 30) * k); },
      dispose() { bar.dispose(); labelTag.remove(); },
      debug: { get S() { return S; }, A, bar, qa: qaFlow({ items: () => [] }, [
        { name: '剥开橘子', run: () => A.peel(), wait: 1.5 },
        { name: '拉伸拼合', run: () => A.stretch(), wait: 1.5 },
        { name: '答想一想', run: () => W.t1.el.querySelector('button').click(), wait: 0.6 },
      ]) },
    };
  },
};