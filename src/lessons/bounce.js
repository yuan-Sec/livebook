// 图14.1-3 小球弹跳的频闪：观察机械能转化、碰撞损失与能量守恒。
import * as THREE from 'three';
import { buttons, note, table, h } from './kit/ui.js';
import { paint, inked, hull } from '../live/ink.js';
import { bounceHeight, collisionLoss } from './kit/juniorEnergy.js';

const MASS = 0.2, PX_PER_M = 0.11, FLOOR_Y = 0.035;

export default {
  id: 'bounce',
  fig: '图14.1-3',
  title: '小球弹跳的频闪：能量转化与守恒',
  stampText: '能量守恒',
  predict: {
    q: '小球从同一高度落到硬地面和软垫上，哪一种情况弹得更低？',
    hint: '软垫形变会消耗一部分机械能',
    options: ['硬地面弹得更高', '软垫弹得更高', '两种情况一样高'],
    answer: 0,
  },
  conclusion: {
    quote: '能量既不会凭空消灭，也不会凭空产生，它只会从一种形式转化为其他形式，或者从一个物体转移到其他物体，而能量的总量保持不变。',
    why: '小球下落时重力势能转化为动能，撞击地面时部分机械能转化为内能并散失，剩余机械能再转化为反弹时的重力势能。恢复系数越大，碰撞损失越小，反弹高度越接近原高度；软垫使恢复系数减小，所以反弹更低，但总能量仍守恒。',
    src: '课本第21页 · 第十四章 第1节 能量的转化与守恒',
  },

  create({ tag }) {
    const group = new THREE.Group();
    const floorMat = paint(0xb89c79);
    const floor = inked(new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.035, 0.28), floorMat)); floor.position.set(0, 0.018, 0); group.add(floor);
    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.03, 0.2), new THREE.MeshLambertMaterial({ color: 0x6689b0 })); pad.visible = false; group.add(pad);
    const ball = hull(new THREE.Mesh(new THREE.SphereGeometry(0.032, 20, 14), paint(0xd65445, { unique: true })), 0.0015); group.add(ball);
    const stripes = []; for (let i = 0; i < 7; i++) { const ring = new THREE.Mesh(new THREE.TorusGeometry(0.0325, 0.0016, 6, 22), new THREE.MeshBasicMaterial({ color: 0xffe2aa })); ring.rotation.y = Math.PI / 2; ball.add(ring); stripes.push(ring); }
    const energyTag = tag('', 'pill big'); tag('硬地面', 'pill').loc(group, 0, 0.038, 0.11);

    const S = { height: 1.0, e: 0.9, soft: false, y: FLOOR_Y + PX_PER_M, vy: 0, running: false, stopped: false, heat: 0, bounced: false, rows: [] };
    let U = null, tb = null, outs = null;
    const reset = () => { S.y = FLOOR_Y + S.height * PX_PER_M; S.vy = 0; S.running = false; S.stopped = false; S.heat = 0; S.bounced = false; layout(); };
    const energy = () => ({ potential: MASS * 9.8 * ((S.y - FLOOR_Y) / PX_PER_M), kinetic: 0.5 * MASS * S.vy * S.vy });
    const layout = () => {
      ball.position.set(0, S.y, 0);
      ball.rotation.z -= S.vy * 0.02;
      const e = energy();
      energyTag.loc(group, 0, S.y + 0.075, 0).text(`Ep ${e.potential.toFixed(2)} J · Ek ${e.kinetic.toFixed(2)} J`);
      if (outs) { outs.h.textContent = `${((S.y - FLOOR_Y) / PX_PER_M).toFixed(2)} m`; outs.v.textContent = `${Math.abs(S.vy).toFixed(2)} m/s`; outs.heat.textContent = `${S.heat.toFixed(2)} J`; }
    };
    const choose = (height, e) => {
      S.height = height; S.e = e; S.soft = e < 0.8; pad.visible = S.soft; pad.position.set(0, 0.03, 0);
      reset(); U?.status?.(`小球从 ${height} m 高、恢复系数 ${e} 的地面释放。`); U?.sync?.();
    };
    const record = () => {
      if (!S.bounced) return U?.status?.('先释放小球，让它至少反弹一次再记录。');
      const key = `${S.height}/${S.e}`;
      if (S.rows.some((row) => row.key === key)) return U?.status?.('这一组已经记录，换高度或地面。');
      const loss = collisionLoss(MASS, S.height, S.e);
      const row = { key, height: S.height, e: S.e, rebound: bounceHeight(S.height, S.e), loss };
      S.rows.push(row); tb.add([row.height.toFixed(1), row.e.toFixed(1), row.rebound.toFixed(2), row.loss.toFixed(3)]);
      U.need?.(`已记录 ${S.rows.length}/3 组；比较硬地面和软地面。`);
      if (S.rows.length >= 3 && S.rows.some((r) => r.e >= 0.85) && S.rows.some((r) => r.e <= 0.65)) U.unlock?.();
    };
    const start = () => { if (S.running) return; if (S.y <= FLOOR_Y + 0.001 || S.stopped) reset(); S.running = true; S.stopped = false; S.bounced = false; U?.status?.('释放小球：注意它每次反弹的高度。'); };
    const pointer = {
      down(ray) { if (ray.intersectObjects([ball], true).length) { start(); return true; } return false; },
      move(ray) { document.getElementById('c').style.cursor = ray.intersectObjects([ball], true).length ? 'pointer' : ''; return false; },
      up() { return false; },
    };
    reset();

    return {
      group,
      size: { w: 0.64, d: 0.32, h: 0.3 },
      view: { elev: 18, azim: -9, lookY: 0.36, margin: 1.17 },
      pointer,
      mount(ui) {
        outs = { h: h('output'), v: h('output'), heat: h('output') };
        U = { status: (m) => ui.status(m), need: (m) => ui.need?.(m), unlock: () => ui.unlock?.(), sync: null };
        const hBtn = buttons([1.0, 1.5].map((height) => ({ text: `${height} m`, ghost: true, onClick: () => choose(height, S.e) })));
        const eBtn = buttons([0.9, 0.65, 0.3].map((e) => ({ text: e >= 0.85 ? `硬地面 e=${e}` : e > 0.4 ? `地毯 e=${e}` : `软垫 e=${e}`, ghost: true, onClick: () => choose(S.height, e) })));
        const act = buttons([{ text: '释放小球', onClick: start }, { text: '记录这一次', onClick: record }, { text: '全部重来', ghost: true, onClick: () => { S.rows = []; tb.clear(); S.height = 1; S.e = 0.9; choose(1, 0.9); ui.need?.('记录 3 组，比较硬地面与软地面'); } }]);
        ui.controls.append(note('可以点画面里的小球或按钮释放。先选释放高度，再选地面材料。'),
          h('div', { class: 'ctl-label' }, '释放高度'), hBtn.el, h('div', { class: 'ctl-label' }, '地面材料'), eBtn.el,
          h('div', { class: 'note' }, h('p', {}, '当前高度 ', outs.h), h('p', {}, '速率 ', outs.v), h('p', {}, '碰撞损失内能 ', outs.heat)), act.el);
        tb = table(['高度/m', '恢复系数', '理论反弹高度/m', '每次碰撞损失/J']);
        ui.data.append(tb.el, note('模型取小球质量 0.2 kg，空气阻力忽略；恢复系数表示碰撞后反弹速率与入射速率之比。'));
        ui.status('点“释放小球”，观察第一次反弹高度。');
        ui.need?.('记录 3 组，比较硬地面与软地面');
        layout();
      },
      update(dt) {
        if (!S.running) return;
        const steps = Math.max(1, Math.ceil(dt / 0.004)), hdt = Math.min(dt, 0.05) / steps;
        for (let i = 0; i < steps && S.running; i++) {
          S.vy -= 9.8 * hdt; S.y += S.vy * hdt * PX_PER_M;
          if (S.y <= FLOOR_Y) {
            S.y = FLOOR_Y;
            const before = Math.abs(S.vy), after = before * S.e;
            S.heat += 0.5 * MASS * (before * before - after * after);
            S.vy = after; S.bounced = true;
            if (after < 0.18) { S.running = false; S.stopped = true; U?.status?.('小球几乎停止，机械能已大部分转化为内能散失；总能量仍守恒。'); break; }
          }
        }
        layout();
      },
      dispose() { document.getElementById('c').style.cursor = ''; },
      debug: { S, choose, start },
    };
  },
};