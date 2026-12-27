// 图11.1-4 推车前行：沿力的方向拖车，拉力做功 W=Fs；距离改变时功随之改变。
import * as THREE from 'three';
import { buttons, note, table, h } from './kit/ui.js';
import { canvasTex } from './kit/props.js';
import { paint, inked, hull } from '../live/ink.js';
import { work as workFormula } from './kit/juniorMechanics.js';

const START = -0.32, END = 0.32, UNITS_PER_M = 0.4;

export default {
  id: 'work',
  fig: '图11.1-4',
  title: '推车前行：力与距离的乘积',
  stampText: '做功',
  predict: {
    q: '水平推着购物车前进 2 m，推力为 5 N。重力对购物车做了多少功？',
    hint: '重力方向竖直向下，小车沿水平方向移动',
    options: ['10 J', '0 J', '重力做负功 −10 J'],
    answer: 1,
  },
  conclusion: {
    quote: '功等于力与物体在力的方向上移动的距离的乘积。',
    formula: '<i>W</i> = <i>F</i><i>s</i>',
    why: '本实验中推力沿水平方向，小车也沿水平方向移动，所以 W=Fs。用 2 N 推 6 m 做功 12 J，用 4 N 推 3 m 也做功 12 J：做功多少由力和沿力方向的距离共同决定。若力与位移垂直，例如水平推车时竖直向下的重力，重力不做功。',
    src: '课本第84页 · 第十一章 第1节 功',
  },

  create({ tag }) {
    const group = new THREE.Group();
    const road = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.018, 0.2), paint(0xb8ad98)); road.position.set(0, 0.009, 0); group.add(road);
    const rulerTex = canvasTex(1024, 100, (g) => {
      g.fillStyle = '#e8ddc7'; g.fillRect(0, 0, 1024, 100);
      g.strokeStyle = '#34414a'; g.fillStyle = '#34414a'; g.font = 'bold 26px sans-serif'; g.textAlign = 'center';
      for (let cm = 0; cm <= 160; cm += 10) {
        const x = 16 + cm / 160 * 978, major = cm % 20 === 0;
        g.lineWidth = major ? 4 : 2; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, major ? 38 : 24); g.stroke();
        if (major) g.fillText((cm / 100).toFixed(1), x, 72);
      }
      g.fillText('m', 1002, 48);
    });
    const ruler = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.07), new THREE.MeshBasicMaterial({ map: rulerTex })); ruler.rotation.x = -Math.PI / 2; ruler.position.set(0, 0.021, 0.105); group.add(ruler);

    const cart = new THREE.Group(); cart.position.set(START, 0, 0);
    const basket = inked(new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.07, 0.09), paint(0x4b88bd)), { width: 1.2 }); basket.position.set(0, 0.085, 0);
    const handle = new THREE.Group();
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.1, 10), paint(0x37434b)); bar.rotation.z = Math.PI / 2; bar.position.set(-0.065, 0.12, 0); handle.add(bar);
    for (const z of [-0.035, 0.035]) {
      const wheel = hull(new THREE.Mesh(new THREE.CylinderGeometry(0.027, 0.027, 0.018, 20), paint(0x28313a)), 0.001);
      wheel.rotation.x = Math.PI / 2; wheel.position.set(-0.035, 0.027, z); cart.add(wheel);
      const wheel2 = wheel.clone(); wheel2.position.x = 0.035; cart.add(wheel2);
    }
    cart.add(basket, handle); group.add(cart);
    // 红色推力箭头
    const arrow = new THREE.Group();
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 1, 12), new THREE.MeshLambertMaterial({ color: 0xd23f45 })); shaft.rotation.z = -Math.PI / 2;
    const head = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.045, 14), new THREE.MeshLambertMaterial({ color: 0xd23f45 })); head.rotation.z = -Math.PI / 2;
    arrow.add(shaft, head); group.add(arrow);
    const cartTag = tag('', 'pill big');
    const forceTag = tag('', 'pill');

    const S = { force: 2, x: START, drag: false, grabWorldX: 0, rows: [], distance: 0, work: 0 };
    let U = null, tb = null, outputs = null;
    const tmp = new THREE.Vector3(), scaleV = new THREE.Vector3(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const sync = () => {
      S.distance = Math.max(0, (S.x - START) / UNITS_PER_M);
      S.work = workFormula(S.force, S.distance, 0);
      cart.position.x = S.x;
      const world = cart.getWorldPosition(tmp); cartTag.loc(group, S.x, 0.18, 0).text(`s = ${S.distance.toFixed(2)} m  ·  W = ${S.work.toFixed(2)} J`);
      forceTag.loc(group, S.x, 0.125, 0.07).text(`水平推力 F = ${S.force} N`);
      const len = 0.025 + S.force * 0.014; shaft.scale.y = len; arrow.position.set(S.x - 0.025, 0.125, 0); shaft.position.x = -len / 2; shaft.position.y = 0; head.position.set(-len - 0.015, 0, 0);
      if (outputs) { outputs.f.textContent = `${S.force} N`; outputs.s.textContent = `${S.distance.toFixed(2)} m`; outputs.w.textContent = `${S.work.toFixed(2)} J`; }
      void world;
    };
    const record = () => {
      if (S.distance < 0.5) return U?.status?.('把车沿水平方向拖动至少 0.5 m，再记录。');
      if (S.rows.some((row) => row.force === S.force)) return U?.status?.('这个推力已经记录过了；换一个推力，先点“小车回到起点”。');
      const row = { force: S.force, distance: S.distance, work: S.work };
      S.rows.push(row); tb.add([`${row.force}`, row.distance.toFixed(2), row.work.toFixed(2)]);
      U.need?.(`已记录 ${S.rows.length}/2 个不同推力；再换一个力重试。`);
      if (S.rows.length >= 2) U.unlock?.();
      U?.status?.(`记下：F=${row.force} N，s=${row.distance.toFixed(2)} m，W=Fs=${row.work.toFixed(2)} J。`);
    };
    const pointer = {
      down(ray) {
        const hit = ray.intersectObjects([cart], true)[0]; if (!hit) return false;
        const p = ray.ray.intersectPlane(plane, tmp); if (!p) return false;
        S.drag = true; S.grabWorldX = p.x; U?.status?.('按住小车沿水平方向拖动；松手即停止测量。'); return true;
      },
      move(ray) {
        if (!S.drag) {
          document.getElementById('c').style.cursor = ray.intersectObjects([cart], true).length ? 'grab' : '';
          return false;
        }
        const p = ray.ray.intersectPlane(plane, tmp); if (!p) return false;
        group.getWorldScale(scaleV);
        const dx = (p.x - S.grabWorldX) / (scaleV.x || 1);
        S.grabWorldX = p.x;
        S.x = Math.max(START, Math.min(END, S.x + dx));
        sync(); return true;
      },
      up() { if (S.drag) { S.drag = false; U?.status?.(`松手停止：推力 ${S.force} N 做了 ${S.work.toFixed(2)} J 功。距离够了就点“记录这一次”。`); return true; } return false; },
    };
    sync();

    return {
      group,
      size: { w: 0.82, d: 0.24, h: 0.2 },
      view: { elev: 30, azim: 0, lookY: 0.25, margin: 1.18 },
      pointer,
      mount(ui) {
        outputs = { f: h('output'), s: h('output'), w: h('output') };
        U = { status: (m) => ui.status(m), need: (m) => ui.need?.(m), unlock: () => ui.unlock?.() };
        const forceBtns = buttons([2, 4, 6].map((force) => ({ text: `${force} N`, ghost: true, onClick: () => { S.force = force; sync(); ui.status(`水平推力改为 ${force} N。保持力不变，拖动小车看功怎样变化。`); } })));
        const actions = buttons([
          { text: '小车回到起点', ghost: true, onClick: () => { S.x = START; sync(); ui.status('小车已回到起点，可以换一个推力重新拖。'); } },
          { text: '记录这一次', onClick: record },
        ]);
        ui.controls.append(note('<b>按住小车</b>沿水平方向拖动；上方红色箭头表示水平推力。'), h('div', { class: 'ctl-label' }, '推力'), forceBtns.el,
          h('div', { class: 'note' }, h('p', {}, 'F = ', outputs.f), h('p', {}, 's = ', outputs.s), h('p', {}, 'W = ', outputs.w)), actions.el);
        tb = table(['推力 F/N', '水平距离 s/m', '功 W/J']);
        ui.data.append(tb.el, note('W=Fs 中的 s 必须是沿力方向移动的距离；本模型水平推力与水平位移同向。'));
        ui.status('先选推力，按住小车沿水平方向拖至少 0.5 m，再记录。');
        ui.need?.('用两种不同推力各记录一次，距离至少 0.5 m');
        sync();
      },
      update() { sync(); },
      dispose() { document.getElementById('c').style.cursor = ''; },
      debug: { S, cart },
    };
  },
};