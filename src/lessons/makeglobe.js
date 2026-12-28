// 第一章 第二节 地球与地球仪 · 活动：制作简易地球仪（课本七年级上册第 14—15 页图 1.10）。
// 照课本步骤：泡沫球中间贴毛线作赤道 → 在距赤道各点相等的 a、b 两点钻小孔作极点 →
// 铁丝从一极穿到另一极，余下弯成半圆并卷成底座，地轴与桌面约 66.5° → 两极裹胶布固定 → 底座 c 处包橡皮泥防翻倒。
// 不画大陆（带大陆的地球仪属于公开地图，PLAN-geo.md 第七节），只用泡沫球、毛线赤道、极点、地轴和底座。
import * as THREE from 'three';
import { buttons } from './kit/ui.js';
import { canvasTex } from './kit/props.js';
import { lessonBar } from './kit/lessonbar.js';
import { qaFlow, sandbox, paperSheet, think } from './kit/chemlesson.js';
import { sfx } from './kit/audio.js';
import { paint, inked, hull } from '../live/ink.js';
import { h } from '../ui/Panel.js';

const EPS = 23.5 * Math.PI / 180;                          // 地轴与竖直夹角 23.5°，所以与桌面约 66.5°（图 1.10）
const R = 0.05, RW = R + 0.0045, HC = 0.084;
const AXIS = new THREE.Vector3(Math.sin(EPS), Math.cos(EPS), 0);
const TILT_Q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), AXIS);
const C0 = new THREE.Vector3(0, HC, 0);
const HOME = new THREE.Vector3(0, 0.052, 0);
const ease = (k) => k * k * (3 - 2 * k);
const STEPS = ['equator', 'poles', 'wire', 'tape', 'clay', 'spin', 'why'];
const TARGET_TIPS = {
  equator: '点一下毛线：把毛线贴在泡沫球中间，作赤道',
  poles: '点一下泡沫球：在赤道两侧等距处钻两个小孔，作南北极点',
  wire: '点一下铁丝：从一极穿到另一极，弯半圆并卷底座；地轴与桌面约 66.5°',
  tape: '点一下胶布：包住两个极点，让球能固定在倾斜铁丝中间又自由转动',
  clay: '点一下橡皮泥：包在底座上部，让地球仪不会翻倒',
  spin: '拖着泡沫球转一转：球能绕地轴旋转而不歪倒',
};

export default {
  id: 'makeglobe', fig: '图1.10', title: '制作简易地球仪', stampText: '活动', style: 'real', flow: 'explore',
  ask: '做好了铁丝地球仪，把球放稳在桌面上，地轴与桌面的夹角大约是多少？',
  guess: { options: ['66.5°', '23.5°', '90°'], answer: 0 },
  need: '按课本步骤制作简易地球仪：贴毛线赤道，在距赤道相等的两点钻极点，穿铁丝弯半圆并卷底座，裹胶布、包橡皮泥；做好后拨动地球仪，看它能否绕地轴自由转动而不翻倒',
  conclusion: {
    crops: [{ page: 15, rect: [70, 420, 330, 700] }],
    quote: '把铁丝的一端从一个极点穿至另一个极点，使球体能围绕铁丝旋转；余下的铁丝大致沿球体外侧弯为半圆状，将其余部分卷绕成底座，使球体能放置在桌面，如图1.10②所示。注意极点连线与桌面的夹角大致为66.5°，同时所弯的半圆要比泡沫球略大一点。',
    why: '地球仪上的地轴是穿过南北两极的假想轴，地轴与桌面的夹角约为 66.5°。制作时：毛线贴在球中间作赤道，两个极点的小孔到赤道各点距离相等；铁丝穿过两极，外侧弯成比泡沫球略大的半圆并卷成底座；两极裹胶布让球固定在铁丝中间又能自由转动；底座包橡皮泥后重心更稳，地球仪不会翻倒。',
    src: '课本七年级上册第 14—15 页 · 第一章 第二节 地球与地球仪（活动：制作简易的地球仪）',
  },

  create({ tag, look, back }) {
    const root = new THREE.Group(), group = new THREE.Group(); root.add(group);
    let S = null, W = null, said = '';
    const status = (m) => { if (!S.demo) { said = m; W?.status(m); } else bar.caption(m); };
    const done = (id) => { if (!S.demo) bar.done(id); };
    const stepAt = (id) => STEPS.indexOf(S.step) === STEPS.indexOf(id);

    paperSheet(group, { w: 0.29, d: 0.22, x: 0, z: 0.01 });

    // 泡沫球和它上面的赤道、极点、胶布；tilt 组沿地轴倾斜，spin 组绕地轴自转
    const globe = new THREE.Group(); globe.position.copy(HOME); group.add(globe);
    const tilt = new THREE.Group(); tilt.quaternion.copy(TILT_Q); globe.add(tilt);
    const spin = new THREE.Group(); tilt.add(spin);
    const ballTex = canvasTex(1024, 512, (g, Wc, Hc) => {
      g.fillStyle = '#fbfaf5'; g.fillRect(0, 0, Wc, Hc);
      for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(150,140,120,${Math.random() * 0.07})`; g.beginPath(); g.arc(Math.random() * Wc, Math.random() * Hc, 1 + Math.random() * 2.3, 0, 7); g.fill(); }
    }, {});
    ballTex.anisotropy = 8;
    const ballM = new THREE.MeshStandardMaterial({ map: ballTex, roughness: 0.92, metalness: 0.0 });
    const ball = hull(new THREE.Mesh(new THREE.SphereGeometry(R, 72, 48), ballM), 0.0009); spin.add(ball);
    const ballPick = new THREE.Mesh(new THREE.SphereGeometry(R * 1.04, 20, 14), new THREE.MeshBasicMaterial({ visible: false })); ballPick.userData.pick = true; spin.add(ballPick);
    const yarn = new THREE.Mesh(new THREE.TorusGeometry(R + 0.0006, 0.0013, 8, 128), paint(0xc8462e, { keep: true })); yarn.rotation.x = Math.PI / 2; spin.add(yarn);
    const polesM = paint(0x37414f, { keep: true });
    const poleA = new THREE.Mesh(new THREE.SphereGeometry(0.0017, 10, 8), polesM), poleB = new THREE.Mesh(new THREE.SphereGeometry(0.0017, 10, 8), polesM);
    poleA.position.y = R + 0.0004; poleB.position.y = -R - 0.0004; spin.add(poleA, poleB);
    const tapes = [];
    for (const s of [-1, 1]) { const tp = new THREE.Mesh(new THREE.CylinderGeometry(0.0034, 0.0034, 0.005, 14), paint(0xf1ead6)); tp.position.copy(C0).addScaledVector(AXIS, s * (R + 0.0018)); tp.quaternion.copy(TILT_Q); tp.visible = false; group.add(tp); tapes.push(tp); }

    // 铁丝支架和橡皮泥底座
    const wireG = new THREE.Group(); group.add(wireG);
    const wireM = paint(0x4f5560, { keep: true });
    const tubeAlong = (pts, r = 0.0013) => inked(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), Math.max(10, pts.length * 3), r, 8, false), wireM), { width: 0.4 });
    for (const sg of [-1, 1]) wireG.add(tubeAlong([C0.clone().addScaledVector(AXIS, sg * (R + 0.0045)), C0.clone().addScaledVector(AXIS, sg * (R + 0.0068))]));
    { const pts = []; for (let i = 0; i <= 28; i++) { const th = EPS + ((Math.PI - EPS) * i) / 28; pts.push(C0.clone().add(new THREE.Vector3(Math.sin(th) * RW, Math.cos(th) * RW, 0))); }
      pts.unshift(C0.clone().addScaledVector(AXIS, R + 0.0068)); pts.push(new THREE.Vector3(0, HC - RW - 0.006, 0), new THREE.Vector3(0, 0.02, 0)); wireG.add(tubeAlong(pts)); }
    { const pts = []; for (let i = 0; i <= 44; i++) { const a = i * 0.42, r = 0.006 + i * 0.00042; pts.push(new THREE.Vector3(Math.cos(a) * r, 0.0024, Math.sin(a) * r)); } wireG.add(tubeAlong(pts, 0.0011)); }
    const clayG = new THREE.Group(); group.add(clayG);
    const clay = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.022, 0.02, 28), paint(0x9fd0c6, { keep: true })), { width: 0.6 }); clay.position.y = 0.01; clayG.add(clay);

    // 桌上待用零件：毛线、铁丝、胶布、橡皮泥，各有可点的拾取盒
    const loose = {};
    const mkPick = (x, y, z, r = 0.018) => { const p = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), new THREE.MeshBasicMaterial({ visible: false })); p.position.set(x, y, z); p.userData.pick = true; group.add(p); return p; };
    const yarnLoose = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.0014, 8, 64), paint(0xc8462e, { keep: true })); yarnLoose.rotation.x = Math.PI / 2; yarnLoose.position.set(-0.11, 0.008, 0.015); group.add(yarnLoose);
    const wireLoose = new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.0012, 8, 40, Math.PI * 1.4), wireM); wireLoose.rotation.x = Math.PI / 2; wireLoose.position.set(0.11, 0.009, -0.005); group.add(wireLoose);
    const tapeLoose = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.007, 20), paint(0xf1ead6)); tapeLoose.position.set(0.085, 0.007, 0.07); group.add(tapeLoose);
    const clayLoose = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.015, 20), paint(0x9fd6c8)); clayLoose.position.set(0.115, 0.010, 0.055); group.add(clayLoose);
    loose.yarn = yarnLoose; loose.wire = wireLoose; loose.tape = tapeLoose; loose.clay = clayLoose;
    const picks = { yarn: mkPick(-0.11, 0.012, 0.015), wire: mkPick(0.11, 0.013, -0.005), tape: mkPick(0.085, 0.012, 0.07), clay: mkPick(0.115, 0.015, 0.055) };

    const fresh = () => ({ demo: false, step: 'equator', stage: 0, a: 0, ang: 0, angT: 0, dragging: false, spun: false, read: false, shown: false });
    S = fresh();

    const activePick = () => S.stage === 0 ? picks.yarn : S.stage === 1 ? ballPick : S.stage === 2 ? picks.wire : S.stage === 3 ? picks.tape : S.stage === 4 ? picks.clay : ballPick;
    const targetTip = () => TARGET_TIPS[S.step] || '';
    const A = {
      place(id) {
        if (S.step !== id) return;
        S.a = 0;
        if (id === 'equator') { S.stage = 1; S.step = 'poles'; done('equator'); sfx.clink?.({ freq: 700, gain: 0.03 }); status('毛线贴在泡沫球中间，作<b>赤道</b>。接下来在赤道两侧等距的位置找两个极点。'); }
        else if (id === 'poles') { S.stage = 2; S.step = 'wire'; done('poles'); sfx.clink?.({ freq: 760, gain: 0.03 }); status('两个小孔到赤道各点的距离相等，就是<b>北极和南极</b>。接下来穿铁丝：一端从北极穿到南极，余下弯成比泡沫球略大的半圆并卷成底座，地轴与桌面约 <b>66.5°</b>。'); }
        else if (id === 'wire') { S.stage = 3; S.step = 'tape'; done('wire'); sfx.clink?.({ freq: 820, gain: 0.03 }); status('铁丝穿进两极，球能绕铁丝旋转；底座卷在桌上，地轴与桌面约 <b>66.5°</b>。接下来在两极裹胶布。'); }
        else if (id === 'tape') { S.stage = 4; S.step = 'clay'; done('tape'); sfx.clink?.({ freq: 880, gain: 0.03 }); status('两极裹上胶布：球既固定在倾斜铁丝中间，又能<b>自由转动</b>。最后给底座包橡皮泥，防它翻倒。'); }
        else if (id === 'clay') { S.stage = 5; S.step = 'spin'; done('clay'); sfx.clink?.({ freq: 940, gain: 0.03 }); status('底座包上橡皮泥，地球仪稳稳立在桌面。拖一下泡沫球，看看它能不能绕地轴转动。'); }
      },
      spinBy(d) {
        if (S.stage < 5) return;
        S.angT += d;
        if (!S.spun && Math.abs(S.angT) > 0.55) { S.spun = true; S.step = 'why'; done('spin'); sfx.clink?.({ freq: 980, gain: 0.03 }); status('地球仪绕地轴自由转动，底座和铁丝都不动——“地轴”是穿过南北两极的假想轴。现在回答左边的问题。'); if (!S.demo) W?.t1?.open(); }
      },
      reset() { S = fresh(); W?.ui?.relock?.(); W?.t1?.close(); if (W) W.next.hidden = true; bar.undo(...STEPS); status('材料全部回到桌上：从贴赤道毛线重新开始。'); },
    };

    // 指针：前五步点目标零件，最后拖球绕地轴转（按鼠标左右位移）
    let downX = 0;
    const hits = (ray, obj) => ray.intersectObject(obj, true).length > 0;
    const pointer = {
      items() { const p = activePick(); return [{ obj: p, hint: targetTip }]; },
      down(ray, e) {
        if (bar.playing) { bar.stop(); return true; }
        if (S.stage < 5) {
          if (hits(ray, activePick())) { A.place(S.step); return true; }
          return false;
        }
        if (hits(ray, ballPick)) { S.dragging = true; downX = e?.clientX ?? 0; return true; }
        return false;
      },
      move(ray, e) {
        if (!S.dragging) return false;
        const x = e?.clientX ?? 0; A.spinBy((x - downX) * 0.012); downX = x; return true;
      },
      up() { const d = S.dragging; S.dragging = false; return d; },
    };
    const activeOutline = new THREE.Mesh(new THREE.SphereGeometry(0.021, 20, 14), new THREE.MeshBasicMaterial({ color: 0xf2b632, transparent: true, opacity: 0.16, depthWrite: false }));
    activeOutline.visible = false; group.add(activeOutline);

    const bar = lessonBar({
      look, back, group,
      steps: [
        { id: 'equator', title: '贴赤道', todo: '点一下桌上的<b>毛线</b>，把它贴在泡沫球正中间，作赤道。', target: () => S.stage === 0 ? picks.yarn : null },
        { id: 'poles', title: '找两极', todo: '点一下<b>泡沫球</b>，在赤道两侧等距处钻两个小孔，作南极和北极。', target: () => S.stage === 1 ? ballPick : null },
        { id: 'wire', title: '穿铁丝', todo: '点一下桌上的<b>铁丝</b>：从一极穿到另一极，外侧弯成略大于球的半圆，余下卷成底座，地轴与桌面约 66.5°。', target: () => S.stage === 2 ? picks.wire : null },
        { id: 'tape', title: '裹胶布', todo: '点一下桌上的<b>胶布</b>，包住南北两个极点：球能固定在铁丝中间，又能自由转动。', target: () => S.stage === 3 ? picks.tape : null },
        { id: 'clay', title: '包橡皮泥', todo: '点一下桌上的<b>橡皮泥</b>，包在底座上，让地球仪不会翻倒。', target: () => S.stage === 4 ? picks.clay : null },
        { id: 'spin', title: '转一转', todo: '用鼠标<b>左右拖动泡沫球</b>，让它绕地轴转动，看底座和铁丝是否保持不动。', target: () => S.stage === 5 && !S.spun ? ballPick : null },
        { id: 'why', title: '想一想', todo: '回答左边的问题：地轴与桌面的夹角约多少度？' },
      ],
      reels: {
        demo: {
          seal: '演示', label: '老师演示',
          ...sandbox({ get: () => S, set: (s) => { S = s; }, fresh, bar: () => bar, apply: () => { if (S.demo) W?.status('老师演示中：看画面下面的字幕。你做到哪一步先存着。'); else if (said) W?.status(said); } }),
          shots: [
            { cap: '课本图1.10：泡沫球、毛线、铁丝、胶布、橡皮泥。先把毛线贴在泡沫球中间作赤道。', dur: 4.5, during: (k) => { if (k > 0.25 && S.step === 'equator') A.place('equator'); } },
            { cap: '在赤道两侧等距处找两个点，各钻一个小孔，作南极和北极。', dur: 4, during: (k) => { if (k > 0.25 && S.step === 'poles') A.place('poles'); } },
            { cap: '铁丝从一极穿到另一极，外侧弯成比球略大的半圆，下面卷成底座；地轴与桌面约66.5°。', dur: 5, during: (k) => { if (k > 0.25 && S.step === 'wire') A.place('wire'); } },
            { cap: '两极包胶布，底座包橡皮泥：地球仪既能绕地轴转动，又不会翻倒。', dur: 4.5, during: (k) => { if (k > 0.15 && S.step === 'tape') A.place('tape'); if (k > 0.48 && S.step === 'clay') A.place('clay'); } },
            { cap: '转一转：地球仪绕地轴自由转动，底座稳稳立在桌面。', dur: 3.5, during: (k) => { if (S.stage === 5) S.angT += 0.03; } },
          ],
        },
      },
    });

    const step = (dt) => {
      S.a = Math.min(1, S.a + dt * (S.stage >= 3 ? 2.2 : 1.8));
      const k = ease(S.a);
      // 贴好毛线后仍立在桌上；穿铁丝后升到支架上，并让地轴倾斜
      const targetPos = S.stage >= 3 ? C0 : HOME, targetQ = S.stage >= 3 ? TILT_Q : new THREE.Quaternion();
      globe.position.copy(HOME).lerp(targetPos, k); globe.quaternion.copy(new THREE.Quaternion()).slerp(targetQ, k);
      globe.visible = true;
      yarn.visible = S.stage >= 1; poleA.visible = S.stage >= 2; poleB.visible = S.stage >= 2;
      loose.yarn.visible = picks.yarn.visible = S.stage < 1;
      loose.wire.visible = picks.wire.visible = S.stage < 3;
      loose.tape.visible = picks.tape.visible = S.stage < 4;
      loose.clay.visible = picks.clay.visible = S.stage < 5;
      clayG.visible = S.stage >= 5; clayG.scale.setScalar(S.stage >= 5 ? Math.min(1, 0.4 + k) : 1);
      wireG.visible = S.stage >= 3; wireG.scale.setScalar(S.stage >= 3 ? 0.85 + 0.15 * k : 1);
      for (const tp of tapes) tp.visible = S.stage >= 4;
      S.ang += (S.angT - S.ang) * Math.min(1, dt * 10);
      spin.rotation.y = S.ang;
      // 当前要点的零件浮起提示光点
      const tObj = S.stage === 1 || S.stage === 5 ? ballPick : S.stage === 0 ? picks.yarn : S.stage === 2 ? picks.wire : S.stage === 3 ? picks.tape : picks.clay;
      activeOutline.visible = !bar.playing && S.stage < 6;
      if (activeOutline.visible) {
        const p = tObj.getWorldPosition(new THREE.Vector3()); group.worldToLocal(p); activeOutline.position.copy(p);
        activeOutline.position.y += Math.sin(performance.now() * 0.005) * 0.0015 + 0.012;
      }
    };

    return {
      group: root, pointer, card: false, toggles: ['cards', 'steps'],
      size: { w: 0.29, d: 0.22, h: 0.19 }, view: { elev: 22, azim: 0, lookY: 0.46, frameMargin: 1.2 },
      mount(ui) {
        ui.el.classList.add('xuean');
        const t1 = think({ title: '想一想', status, q: '照课本做好后，地轴与桌面的夹角大约是多少？', options: ['约 66.5°', '约 23.5°', '90°（垂直桌面）'], wrong: ['地轴与桌面约 66.5°，与竖直方向约 23.5°；这两个角互余。', '看图1.10：铁丝斜着立，地轴并不垂直于桌面。'], ok: '对：地轴与桌面约 66.5°，与竖直方向约 23.5°。地轴是穿过南北两极的假想轴。', onOk: () => { if (S.done?.()) {} next.hidden = false; done('why'); S.read = true; status('做好了：地轴与桌面约 66.5°，地球仪能绕地轴自由转动而不翻倒。'); } });
        const next = h('button', { class: 'go big-next', hidden: true, onclick: () => ui.go(2) }, '对照课本原文 →');
        const more = h('details', { class: 'more' }, h('summary', {}, '更多'), buttons([{ text: '全部重来（材料放回桌上）', ghost: true, onClick: () => A.reset() }]).el);
        const note = h('p', { class: 'fineprint', html: '说明：泡沫球只画毛线赤道和南北极点，不画大陆；地轴与桌面约 66.5°，半圆支架略大于泡沫球。胶布让球固定在铁丝中间并可自由转动，底座橡皮泥防止翻倒。' });
        ui.controls.append(t1.el, next, more, note);
        W = { ui, t1, next, status: (m) => ui.status(m) }; bar.attach(ui);
        status('图1.10：先点桌上的<b>毛线</b>，贴在泡沫球正中间作赤道。材料：泡沫球、铁丝、胶布、橡皮泥、毛线。可以先看老师演示，也可以直接动手。');
      },
      update(dt) { const k = bar.update(dt); step(Math.min(dt, 1 / 30) * k); },
      dispose() { bar.dispose(); },
      debug: { get S() { return S; }, A, bar,
        qa: qaFlow({ items: () => [] }, [
          { name: '贴毛线赤道', run: () => A.place('equator'), wait: 0.8 },
          { name: '找两极钻孔', run: () => A.place('poles'), wait: 0.8 },
          { name: '穿铁丝装底座', run: () => A.place('wire'), wait: 1.2 },
          { name: '两极裹胶布', run: () => A.place('tape'), wait: 0.8 },
          { name: '底座包橡皮泥', run: () => A.place('clay'), wait: 1.0 },
          { name: '转动球体', run: () => A.spinBy(0.8), wait: 1.0 },
          { name: '答想一想', run: () => W.t1.el.querySelector('button').click(), wait: 0.5 },
        ]) },
    };
  },
};