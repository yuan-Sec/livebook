// 图9.5-3 飞机升力：改变风速和迎角，观察机翼上下气流、动压与升力变化。
import * as THREE from 'three';
import { buttons, note, table, h } from './kit/ui.js';
import { paint, inked, hull } from '../live/ink.js';
import { dynamicPressure, liftCoefficient, liftForce } from './kit/juniorMechanics.js';

const SPEEDS = [10, 20, 30];
const ANGLES = [0, 8, 15, 20];
const AREA = 0.4;

export default {
  id: 'lift',
  fig: '图9.5-3',
  title: '飞机升力产生的示意图',
  stampText: '升力',
  predict: {
    q: '机翼上方的空气流速比下方大。机翼上方和下方的压强相比——',
    hint: '流速大的位置，压强怎样变化？',
    options: ['上方压强较大，把机翼向下压', '上方压强较小，下方压强较大，产生向上的升力', '上下压强总是一样'],
    answer: 1,
  },
  conclusion: {
    quote: '在流体中，流速越大的位置，压强越小。',
    why: '机翼上表面弯曲，上方气流通过的路程较长、流速较大、压强较小；下方流速较小、压强较大，向上的压力差形成升力。教学模型取机翼面积 0.4 m²、空气密度 1.225 kg/m³：风速从 10 m/s 增到 20 m/s，动压变为原来的 4 倍；迎角超过一定范围后气流不再良好附着，升力反而下降。',
    src: '课本第60页 · 第九章 第5节 流体压强与流速的关系',
  },

  create({ tag }) {
    const group = new THREE.Group();
    const airfoil = new THREE.Shape();
    airfoil.moveTo(-0.13, 0.008);
    airfoil.bezierCurveTo(-0.08, 0.085, 0.05, 0.07, 0.14, 0);
    airfoil.bezierCurveTo(0.06, -0.018, -0.06, -0.028, -0.13, 0.008);
    const wingGeo = new THREE.ExtrudeGeometry(airfoil, { depth: 0.22, bevelEnabled: false, curveSegments: 24 });
    wingGeo.translate(0, 0, -0.11);
    const wing = new THREE.Group();
    const wingMesh = inked(new THREE.Mesh(wingGeo, paint(0xe4e8eb, { unique: true })), { width: 1.2 });
    wingMesh.rotation.y = Math.PI / 2;
    const wingMesh2 = inked(new THREE.Mesh(wingGeo, paint(0xcbd6dd, { unique: true })), { width: 1 });
    wingMesh2.rotation.y = Math.PI / 2;
    wingMesh2.position.x = -0.04;
    // 直接以弦向 x、厚度 y 的翼型显示，气流从左侧吹向右侧。
    wing.add(wingMesh);
    wingMesh.rotation.set(0, 0, 0);
    wingMesh2.visible = false;
    group.add(wing);
    const stripe = inked(new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.012, 0.22), paint(0xd14d43)), { width: 0.8 });
    stripe.position.set(0.0, 0.038, 0); wing.add(stripe);

    // 流线粒子：上方弯曲、下方较平。
    const flow = [];
    for (let i = 0; i < 26; i++) {
      const above = i % 2 === 0;
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.005, 8, 6), new THREE.MeshBasicMaterial({ color: above ? 0x287cc2 : 0xe07b2d }));
      dot.userData = { phase: i / 26, above, lane: Math.floor(i / 2) % 4 };
      group.add(dot); flow.push(dot);
    }

    // 升力箭头
    const arrow = new THREE.Group();
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 1, 12), new THREE.MeshLambertMaterial({ color: 0xc43b4e }));
    const head = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.05, 16), new THREE.MeshLambertMaterial({ color: 0xc43b4e }));
    arrow.add(shaft, head); group.add(arrow);
    const upTag = tag('上方：流速大，压强小', 'pill');
    const downTag = tag('下方：流速小，压强大', 'pill');
    const forceTag = tag('', 'pill big');
    const topVec = new THREE.Vector3(), botVec = new THREE.Vector3(), tipVec = new THREE.Vector3();
    upTag.loc(group, -0.04, 0.2, 0.02); downTag.loc(group, -0.02, -0.15, 0.02);

    const S = { speed: 10, angle: 8, liftShown: 0, liftTarget: 0, rows: [], time: 0 };
    let U = null, tb = null;
    const compute = () => ({ q: dynamicPressure(S.speed), cl: liftCoefficient(S.angle), lift: liftForce({ speed: S.speed, area: AREA, angleDeg: S.angle }) });
    const refresh = () => {
      const data = compute();
      S.liftTarget = data.lift;
      wing.rotation.z = -S.angle * Math.PI / 180;
      forceTag.text(`升力约 ${data.lift.toFixed(0)} N（模型）`).at(group.localToWorld(tipVec.set(0.02, 0.25 + Math.min(0.12, data.lift / 4500), 0)));
      U?.readout?.forEach?.((el, i) => { el.textContent = [data.q.toFixed(0), data.cl.toFixed(2), data.lift.toFixed(0)][i]; });
      U?.status?.(`风速 ${S.speed} m/s，迎角 ${S.angle}°，教学模型升力约 ${data.lift.toFixed(1)} N。${S.speed > 10 ? '风速增大，动压按 v² 增大。' : ''}`);
    };
    const record = () => {
      const key = `${S.speed}/${S.angle}`;
      if (S.rows.some((row) => row.key === key)) return U?.status?.('这一组已经记录过了，换一个风速或迎角。');
      const d = compute();
      S.rows.push({ key, speed: S.speed, angle: S.angle, q: d.q, cl: d.cl, lift: d.lift });
      tb.add([`${S.speed}`, `${S.angle}`, d.q.toFixed(0), d.cl.toFixed(2), d.lift.toFixed(1)]);
      U.need?.(`已记录 ${S.rows.length}/3 组；至少比较两个风速和一个不同迎角。`);
      if (S.rows.length >= 3 && new Set(S.rows.map((row) => row.speed)).size >= 2 && new Set(S.rows.map((row) => row.angle)).size >= 2) U.unlock?.();
    };
    const pointer = {
      down(ray) { if (ray.intersectObjects([wing], true).length) { S.angle = ANGLES[(ANGLES.indexOf(S.angle) + 1) % ANGLES.length]; U?.sync?.(); refresh(); return true; } return false; },
      move(ray) { document.getElementById('c').style.cursor = ray.intersectObjects([wing], true).length ? 'pointer' : ''; return false; },
      up() { return false; },
    };

    return {
      group,
      size: { w: 0.82, d: 0.3, h: 0.3 },
      view: { elev: 8, azim: 0, lookY: 0.15, margin: 1.2 },
      pointer,
      mount(ui) {
        const outputs = [h('output'), h('output'), h('output')];
        U = { status: (m) => ui.status(m), need: (m) => ui.need?.(m), unlock: () => ui.unlock?.(), readout: outputs };
        const windBtns = buttons(SPEEDS.map((speed) => ({ text: `${speed} m/s`, ghost: true, onClick: () => { S.speed = speed; refresh(); } })));
        const angleBtns = buttons(ANGLES.map((angle) => ({ text: `${angle}°`, ghost: true, onClick: () => { S.angle = angle; refresh(); } })));
        const rec = buttons([{ text: '记录这一组数据', onClick: record }, { text: '全部重来', ghost: true, onClick: () => { S.speed = 10; S.angle = 8; S.rows = []; S.liftShown = 0; tb.clear(); ui.need?.('记录至少 3 组，并比较不同风速与迎角'); refresh(); } }]);
        ui.controls.append(note('点击画面中的机翼也可改变迎角。先选风速和迎角，再记录升力。'),
          h('div', { class: 'ctl-label' }, '风速'), windBtns.el,
          h('div', { class: 'ctl-label' }, '迎角'), angleBtns.el,
          h('div', { class: 'note' }, h('p', {}, '动压 ', outputs[0], ' Pa'), h('p', {}, '升力系数 ', outputs[1]), h('p', {}, '升力 ', outputs[2], ' N')),
          rec.el);
        tb = table(['风速/(m/s)', '迎角/°', '动压/Pa', '升力系数', '升力/N']);
        ui.data.append(tb.el, note('教学模型：机翼面积 0.4 m²，空气密度 1.225 kg/m³；升力系数在小迎角随迎角增大，超过 12° 后按失速模型下降，不作为真实飞机设计数据。'));
        ui.status('先看 10 m/s、8° 时机翼上下的气流和升力。');
        ui.need?.('记录至少 3 组，并比较不同风速与迎角');
        refresh();
      },
      update(dt) {
        S.time += dt;
        for (const dot of flow) {
          const u = dot.userData;
          const x = ((u.phase + S.time * S.speed * 0.004) % 1) * 0.85 - 0.4;
          const hump = Math.exp(-(x * x) / 0.012);
          const base = u.above ? 0.055 + u.lane * 0.022 : -0.055 - u.lane * 0.018;
          const y = u.above ? base + hump * (0.06 + S.angle * 0.0025) : base - hump * 0.018;
          dot.position.set(x, y, u.above ? 0.075 : -0.075);
        }
        S.liftShown += (S.liftTarget - S.liftShown) * Math.min(1, dt * 5);
        const len = 0.035 + Math.min(0.14, S.liftShown / 4300);
        shaft.scale.y = len; shaft.position.set(0, 0.09 + len / 2, 0);
        head.position.set(0, 0.09 + len + 0.025, 0);
        arrow.position.x = 0.02;
      },
      dispose() { document.getElementById('c').style.cursor = ''; },
      debug: { S },
    };
  },
};