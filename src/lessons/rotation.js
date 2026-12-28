// 第一章 第三节 地球的运动 · 活动：演示地球自转，思考地球自转与人们生活的关系（课本七年级上册第 21—23 页图 1.18—1.20）。
// 照课本：暗室里用手电筒照射手工地球仪 → 按逆时针方向匀速缓慢拨动地球仪 → 观察昼半球、夜半球；
// 图1.20：同一时刻北京是上午、纽约是晚上。地球仪不画大陆，只画网格、赤道、回归线/极圈和北京、纽约两面小旗。
import * as THREE from 'three';
import { buttons } from './kit/ui.js';
import { canvasTex } from './kit/props.js';
import { lessonBar } from './kit/lessonbar.js';
import { qaFlow, sandbox, paperSheet, think } from './kit/chemlesson.js';
import { sfx } from './kit/audio.js';
import { paint, inked, hull } from '../live/ink.js';
import { h } from '../ui/Panel.js';

const D2R = Math.PI / 180, EPS = 23.5 * D2R, R = 0.05, HC = 0.084;
const AXIS = new THREE.Vector3(Math.sin(EPS), Math.cos(EPS), 0);
const TILT_Q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), AXIS);
const C0 = new THREE.Vector3(0, HC, 0);
const LIGHT = new THREE.Vector3(-1, 0.08, 0.22).normalize();          // 地球仪指向手电筒（光源）的方向
const LAMP_P = C0.clone().addScaledVector(LIGHT, 0.16);
const BEIJING = { name: '北京', lat: 39.9, lon: 116.4, color: 0xd8342a };
const NEWYORK = { name: '纽约', lat: 40.7, lon: -74.0, color: 0x2f64b8 };
const nOf = (lat, lon) => new THREE.Vector3(Math.cos(lat * D2R) * Math.cos(lon * D2R), Math.sin(lat * D2R), -Math.cos(lat * D2R) * Math.sin(lon * D2R));
const worldDir = (lat, lon, psi) => nOf(lat, lon).applyAxisAngle(new THREE.Vector3(0, 1, 0), psi).applyQuaternion(TILT_Q);
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
function initialPsi() { let best = 0, max = -9; for (let i = 0; i < 720; i++) { const p = (i / 720) * Math.PI * 2, d = worldDir(BEIJING.lat, BEIJING.lon, p).dot(LIGHT); if (d > max) { max = d; best = p; } } return wrap(best - 0.55); }   // 北京在上午，纽约在夜半球

export default {
  id: 'rotation', fig: '图1.19、1.20', title: '演示地球自转与昼夜交替', stampText: '活动', style: 'real', flow: 'explore',
  ask: '同一时刻，北京是上午、纽约是晚上。造成这种时间差异的原因是？',
  guess: { options: ['地球自西向东自转，经度不同的地方时间不同', '太阳绕着地球转，北京先看到太阳', '北京和纽约的季节不同'], answer: 0 },
  need: '在暗室里用手电筒照射手工地球仪，按逆时针方向匀速缓慢拨动地球仪，观察昼半球和夜半球的分布；比较同一时刻北京和纽约的昼夜与时间差异',
  conclusion: {
    crops: [{ page: 21, rect: [70, 480, 340, 700] }],
    quote: '地球自转的方向是自西向东，自转一周的时间是一天。地球是一个不透明的球体，在任何时刻，太阳只能照亮地球的一半。被太阳照亮的半球处于白昼，是昼半球；未被太阳照亮的半球处于黑夜，是夜半球。地球不停地自西向东自转，昼夜也就不断交替。',
    why: '手电筒的光相当于太阳光，照亮地球仪的一半——亮的一半是昼半球，暗的一半是夜半球。按逆时针方向（从北极上空看）匀速拨动地球仪，表示地球自西向东自转，周期约一天，昼夜不断交替。地球自转使经度不同的地方产生时间差异：同一时刻北京是上午，纽约是晚上；如果转反了，太阳就会“从西边出来”。',
    src: '课本七年级上册第 21—23 页 · 第一章 第三节 地球的运动（活动：演示地球自转；图1.18—1.20）',
  },

  create({ tag, look, back }) {
    const root = new THREE.Group(), group = new THREE.Group(); root.add(group);
    let S = null, W = null, said = '';
    const status = (m) => { if (!S.demo) { said = m; W?.status(m); } else bar.caption(m); };
    const done = (id) => { if (!S.demo) bar.done(id); };
    paperSheet(group, { w: 0.34, d: 0.23, x: 0, z: 0.0 });

    // 地球仪：泡沫球、经纬网、赤道毛线、铁丝和橡皮泥底座
    const globe = new THREE.Group(); globe.position.copy(C0); globe.quaternion.copy(TILT_Q); group.add(globe);
    const spin = new THREE.Group(); globe.add(spin);
    const ballTex = canvasTex(2048, 1024, (g, Wc, Hc) => {
      g.fillStyle = '#fbfaf5'; g.fillRect(0, 0, Wc, Hc);
      for (let i = 0; i < 8000; i++) { g.fillStyle = `rgba(150,140,120,${Math.random() * 0.06})`; g.beginPath(); g.arc(Math.random() * Wc, Math.random() * Hc, 1 + Math.random() * 3, 0, 7); g.fill(); }
      const X = (lon) => ((lon + 180) / 360) * Wc, Y = (lat) => ((90 - lat) / 180) * Hc;
      g.strokeStyle = 'rgba(70,96,140,0.38)'; g.lineWidth = 3;
      for (let lon = -180; lon < 180; lon += 30) { g.beginPath(); g.moveTo(X(lon), 0); g.lineTo(X(lon), Hc); g.stroke(); }
      for (let lat = -60; lat <= 60; lat += 30) { if (lat) { g.beginPath(); g.moveTo(0, Y(lat)); g.lineTo(Wc, Y(lat)); g.stroke(); } }
      g.strokeStyle = '#3f74b0'; g.lineWidth = 5;
      for (const lat of [23.5, -23.5, 66.5, -66.5]) { g.setLineDash([28, 20]); g.beginPath(); g.moveTo(0, Y(lat)); g.lineTo(Wc, Y(lat)); g.stroke(); }
      g.setLineDash([]); g.strokeStyle = '#2f3d5c'; g.lineWidth = 6;
      for (const lon of [0, 180, -180]) { g.beginPath(); g.moveTo(X(lon), 0); g.lineTo(X(lon), Hc); g.stroke(); }
      for (const lat of [-60, -30, 30, 60]) { g.fillStyle = '#33415c'; g.beginPath(); g.arc(X(180), Y(lat), 3, 0, 7); g.fill(); }
    }, {});
    ballTex.anisotropy = 8;
    const ballM = new THREE.ShaderMaterial({
      uniforms: { map: { value: ballTex }, lightDir: { value: LIGHT.clone() } },
      vertexShader: 'varying vec2 vUv; varying vec3 vWN; void main(){ vUv=uv; vWN=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
      fragmentShader: `uniform sampler2D map; uniform vec3 lightDir; varying vec2 vUv; varying vec3 vWN;
        void main(){ vec3 base=texture2D(map,vUv).rgb; float s=dot(normalize(vWN),normalize(lightDir)); float lit=smoothstep(-0.10,0.22,s);
          vec3 day=base*(0.86+0.20*max(s,0.0)); vec3 night=base*vec3(0.20,0.25,0.38);
          gl_FragColor=vec4(mix(night,day,lit),1.0);
          #include <colorspace_fragment>
        }`,
    });
    const ball = hull(new THREE.Mesh(new THREE.SphereGeometry(R, 96, 64), ballM), 0.0009); spin.add(ball);
    const ballPick = new THREE.Mesh(new THREE.SphereGeometry(R * 1.04, 24, 16), new THREE.MeshBasicMaterial({ visible: false })); ballPick.userData.pick = true; ballPick.userData.track = true; spin.add(ballPick);
    const yarn = new THREE.Mesh(new THREE.TorusGeometry(R + 0.0005, 0.0011, 8, 128), paint(0xc8462e, { keep: true })); yarn.rotation.x = Math.PI / 2; spin.add(yarn);
    // 铁丝支架
    const wireM = paint(0x4f5560, { keep: true });
    const tubeAlong = (pts, r = 0.0013) => inked(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), Math.max(10, pts.length * 3), r, 8, false), wireM), { width: 0.4 });
    const RW = R + 0.0045;
    for (const sg of [-1, 1]) group.add(tubeAlong([C0.clone().addScaledVector(AXIS, sg * (R + 0.0045)), C0.clone().addScaledVector(AXIS, sg * (R + 0.0068))]));
    { const pts = []; for (let i = 0; i <= 28; i++) { const th = EPS + ((Math.PI - EPS) * i) / 28; pts.push(C0.clone().add(new THREE.Vector3(Math.sin(th) * RW, Math.cos(th) * RW, 0))); }
      pts.unshift(C0.clone().addScaledVector(AXIS, R + 0.0068)); pts.push(new THREE.Vector3(0, HC - RW - 0.006, 0), new THREE.Vector3(0, 0.02, 0)); group.add(tubeAlong(pts)); }
    { const pts = []; for (let i = 0; i <= 44; i++) { const a = i * 0.42, r = 0.006 + i * 0.00042; pts.push(new THREE.Vector3(Math.cos(a) * r, 0.0024, Math.sin(a) * r)); } group.add(tubeAlong(pts, 0.0011)); }
    const clay = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.022, 0.02, 28), paint(0x9fd0c6, { keep: true })), { width: 0.6 }); clay.position.y = 0.01; group.add(clay);

    // 手电筒、光束
    const lamp = new THREE.Group(); lamp.position.copy(LAMP_P); lamp.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), LIGHT.clone().negate()); group.add(lamp);
    { const body = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.014, 0.055, 20), paint(0x495261)), { width: 0.6 }); lamp.add(body);
      const head = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.013, 0.025, 20), paint(0x687586)), { width: 0.6 }); head.position.y = 0.035; lamp.add(head);
      const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.004, 20), new THREE.MeshBasicMaterial({ color: 0xffe6a3 })); lens.position.y = 0.049; lamp.add(lens); }
    const lampPick = new THREE.Mesh(new THREE.SphereGeometry(0.032, 14, 10), new THREE.MeshBasicMaterial({ visible: false })); lampPick.userData.pick = true; lamp.add(lampPick);
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.015, 0.145, 24, 1, true), new THREE.MeshBasicMaterial({ color: 0xffdf8a, transparent: true, opacity: 0.13, side: THREE.DoubleSide, depthWrite: false }));
    beam.position.copy(LAMP_P).add(C0).multiplyScalar(0.5); beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), LAMP_P.clone().sub(C0).normalize()); group.add(beam);

    // 城市小旗：北京、纽约
    const mkFlag = (city) => {
      const f = new THREE.Group(), L = 0.014;
      const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.0005, 0.0005, L, 6), paint(0x3a3f4a, { keep: true })); pin.position.y = L / 2; f.add(pin);
      const cloth = new THREE.Mesh(new THREE.PlaneGeometry(0.0085, 0.0055), new THREE.MeshBasicMaterial({ color: city.color, side: THREE.DoubleSide })); cloth.position.set(0.0045, L - 0.0028, 0); f.add(cloth);
      const n = nOf(city.lat, city.lon); f.position.copy(n).multiplyScalar(R + 0.0005); f.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n); spin.add(f);
      return { f, city, t: tag(city.name, 'pill') };
    };
    const flags = [mkFlag(BEIJING), mkFlag(NEWYORK)];

    const psi0 = initialPsi();
    const fresh = () => ({ demo: false, lamp: false, ang: psi0, angT: psi0, eastTravel: 0, wrong: false, turned: false, dragging: false, lit: {}, step: 'light' });
    S = fresh();
    const isLit = (c) => worldDir(c.lat, c.lon, S.ang).dot(LIGHT) > 0.02;
    const A = {
      lightOn() {
        if (S.lamp) return; S.lamp = true; S.step = 'turn'; done('light'); sfx.clink?.({ freq: 620, gain: 0.03 });
        status('手电筒打开：光只能照亮地球仪的一半，亮的一半是<b>昼半球</b>，暗的一半是<b>夜半球</b>。按<b>逆时针方向</b>（从北极上空看）匀速缓慢拨动地球仪。');
      },
      spinBy(d) {
        if (!S.lamp) { status('先点一下桌上的手电筒，用它照射地球仪。'); return; }
        S.angT += d;
        if (d < -0.15 && !S.wrong) { S.wrong = true; status('转反了：地球自转方向是<b>自西向东</b>（从北极上空看逆时针）；现在反着拨，会看到太阳从西边出来。往另一个方向拨动。'); }
        if (d > 0) S.eastTravel += d;
        if (!S.turned && S.eastTravel >= Math.PI * 2) {
          S.turned = true; S.step = 'why'; done('turn');
          status('地球仪自西向东转了一周：昼夜不断交替。同一时刻北京是上午、纽约是晚上——经度不同的地方出现了时间差异。');
          if (!S.demo) W?.t1?.open();
        }
      },
      reset() { S = fresh(); W?.ui?.relock?.(); W?.t1?.close(); if (W) W.next.hidden = true; bar.undo('light', 'turn', 'why'); status('房间暗下来：先点桌上的手电筒，再拨地球仪。'); },
    };

    let downX = 0;
    const hits = (ray, obj) => ray.intersectObject(obj, true).length > 0;
    const pointer = {
      items() { return [{ obj: S.lamp ? ballPick : lampPick, hint: () => S.lamp ? '左右拖动地球仪：按逆时针方向拨动' : '点一下手电筒：照亮地球仪' }]; },
      down(ray, e) {
        if (bar.playing) { bar.stop(); return true; }
        if (!S.lamp) { if (hits(ray, lampPick)) { A.lightOn(); return true; } return false; }
        if (hits(ray, ballPick)) { S.dragging = true; downX = e?.clientX ?? 0; return true; }
        return false;
      },
      move(ray, e) { if (!S.dragging) return false; const x = e?.clientX ?? 0; A.spinBy((x - downX) * 0.018); downX = x; return true; },
      up() { const d = S.dragging; S.dragging = false; return d; },
    };

    const bar = lessonBar({
      look, back, group,
      steps: [
        { id: 'light', title: '开灯', todo: '点一下桌上的<b>手电筒</b>，像太阳光一样照亮地球仪的一半。', target: () => !S.lamp ? lampPick : null },
        { id: 'turn', title: '拨动地球仪', todo: '用鼠标<b>左右拖动地球仪</b>，按<b>逆时针方向</b>（从北极上空看）匀速拨动一周，观察昼半球和夜半球。', target: () => S.lamp && !S.turned ? ballPick : null },
        { id: 'why', title: '想一想', todo: '同一时刻北京上午、纽约晚上，为什么会有时间差异？在左边作答。' },
      ],
      reels: {
        demo: {
          seal: '演示', label: '老师演示',
          ...sandbox({ get: () => S, set: (s) => { S = s; }, fresh, bar: () => bar, apply: () => { if (S.demo) W?.status('老师演示中：看下面的字幕。你的地球仪状态先存着。'); else if (said) W?.status(said); } }),
          shots: [
            { cap: '暗室里用手电筒照射地球仪：光只能照亮地球的一半，亮的是昼半球，暗的是夜半球。', dur: 4.5, during: (k) => { if (k > 0.2 && !S.lamp) A.lightOn(); } },
            { cap: '按逆时针方向（从北极上空看）匀速缓慢拨动地球仪，也就是自西向东转。', dur: 7, during: (k) => { if (S.lamp) S.angT += 0.022 * 2; } },
            { cap: '转一周是一天：昼夜不断交替，经度不同的地方出现时间差异——北京上午，纽约晚上。', dur: 5, during: (k) => { if (S.lamp) S.angT += 0.012; } },
          ],
        },
      },
    });

    // 手电筒光束、方向提示
    const dirTag = tag('', 'pill');
    const step = (dt) => {
      S.ang += (S.angT - S.ang) * Math.min(1, dt * 9);
      spin.rotation.y = S.ang; spin.updateMatrixWorld(true); globe.updateMatrixWorld(true); group.updateMatrixWorld(true);
      ballM.uniforms.lightDir.value.copy(LIGHT);
      beam.visible = S.lamp;
      const cd = window.__lb?.stage?.camera ? (() => { const cam = window.__lb.stage.camera.getWorldPosition(new THREE.Vector3()); const c = globe.getWorldPosition(new THREE.Vector3()); return group.worldToLocal(cam).sub(group.worldToLocal(c)).normalize(); })() : new THREE.Vector3(0, 0, 1);
      for (const { f, city, t } of flags) {
        f.updateMatrixWorld(true);
        const wp = group.worldToLocal(f.localToWorld(new THREE.Vector3(0, 0.018, 0)));
        const wn = worldDir(city.lat, city.lon, S.ang);
        const face = wn.dot(cd);
        t.text(`<div class="cc"><div class="cc-t"><span class="cc-name">${city.name}</span></div><div class="cc-more"><div class="cc-obs">${S.lamp ? (isLit(city) ? '<b>白天</b>' : '<b>黑夜</b>') : '等待光照'}</div></div></div>`);
        t.loc(group, wp.x, wp.y + 0.004, wp.z).show(face > 0.05 && S.lamp && !bar.playing);
      }
      // 方向提示：从北极上空看逆时针，即自西向东
      if (S.lamp && !S.turned) {
        const p = group.worldToLocal(C0.clone().addScaledVector(AXIS, R + 0.045));
        dirTag.text('<div class="cc"><div class="cc-t"><span class="cc-name">拨动方向</span></div><div class="cc-more"><div class="cc-obs">从北极上空看：<b>逆时针</b>（自西向东）</div></div></div>').loc(group, p.x, p.y + 0.02, p.z).show(!bar.playing);
      } else dirTag.show(false);
    };

    return {
      group: root, pointer, card: false, toggles: ['cards', 'steps'],
      size: { w: 0.34, d: 0.23, h: 0.19 }, view: { elev: 14, azim: 0, lookY: 0.47, frameMargin: 1.25 },
      mount(ui) {
        ui.el.classList.add('xuean');
        const t1 = think({ title: '想一想', status, q: '同一时刻北京是上午、纽约是晚上，原因是什么？', options: ['地球自西向东自转，经度不同的地方时间不同', '太阳每天绕地球转一圈', '北京和纽约季节不同'], wrong: ['看地球仪：同一时刻光照的一半是昼半球、一半是夜半球；地球不停地自西向东转，东边的地方先看到日出。', '课本第21页：地球自转方向自西向东，自转一周是一天；昼夜交替是地球自转造成的。'], ok: '对：地球自西向东自转，周期约一天；同一时刻经度不同的地方处于不同昼夜位置，所以出现时间差异——北京上午，纽约晚上。', onOk: () => { next.hidden = false; done('why'); S.read = true; status('明白了：地球自西向东自转产生昼夜交替和时间差异；同一时刻北京上午、纽约晚上。'); } });
        const next = h('button', { class: 'go big-next', hidden: true, onclick: () => ui.go(2) }, '对照课本原文 →');
        const more = h('details', { class: 'more' }, h('summary', {}, '更多'), buttons([{ text: '全部重来', ghost: true, onClick: () => A.reset() }]).el);
        const note = h('p', { class: 'fineprint', html: '说明：地球仪不画大陆，只画经纬网、赤道、回归线和极圈；手电筒相当于太阳光。北京、纽约位置用于演示图1.20的昼夜与时间差异。从北极上空看，地球自转方向为逆时针（自西向东）。' });
        ui.controls.append(t1.el, next, more, note);
        W = { ui, t1, next, status: (m) => ui.status(m) }; bar.attach(ui);
        status('图1.19：暗室里用手电筒照地球仪。先点桌上的<b>手电筒</b>，再拖动地球仪按逆时针方向（自西向东）拨动，观察昼半球、夜半球和北京、纽约的昼夜。');
      },
      update(dt) { const k = bar.update(dt); step(Math.min(dt, 1 / 30) * k); },
      dispose() { bar.dispose(); for (const x of flags) x.t.remove(); dirTag.remove(); },
      debug: { get S() { return S; }, A, bar,
        qa: qaFlow({ items: () => [] }, [
          { name: '打开手电筒', run: () => A.lightOn(), wait: 0.8 },
          { name: '反向拨动', run: () => A.spinBy(-0.8), wait: 0.6 },
          { name: '自西向东转一周', run: () => A.spinBy(7.2), wait: 1.0 },
          { name: '答想一想', run: () => W.t1.el.querySelector('button').click(), wait: 0.6 },
        ]) },
    };
  },
};