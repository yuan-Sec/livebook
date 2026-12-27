// 问题栏目“工人与起重机”：同一台起重机提升不同质量、不同高度，比较做功快慢 P=W/t。
import * as THREE from 'three';
import { buttons, note, table, h } from './kit/ui.js';
import { paint, inked } from '../live/ink.js';
import { craneLift } from './kit/juniorMechanics.js';

const MASSES = [4, 8, 12], HEIGHTS = [1, 2], SPEED = 1, PX_PER_M = 0.125;

export default {
  id: 'power',
  fig: '问题',
  title: '工人与起重机：比较做功的快慢',
  stampText: '功率',
  predict: {
    q: '把 4 kg 和 8 kg 的货物都匀速提升 1 m，用时相同。哪一次做功更快？',
    hint: '做功快慢不能只看时间，还要看做功多少',
    options: ['两次一样快', '提升 8 kg 时做功更快', '提升 4 kg 时做功更快'],
    answer: 1,
  },
  conclusion: {
    quote: '功与做功所用时间之比叫作功率。',
    formula: '<i>P</i> = <i>W</i> / <i>t</i>',
    why: '把质量 m 的货物匀速提升 h，起重机克服重力做的功 W=Gh=mgh，用时 t=h/v，所以功率 P=W/t=mgv。本模型提升速度取 1 m/s，质量 4、8、12 kg 时功率分别约 39.2、78.4、117.6 W；同一台起重机速度不变时，提升不同高度的同种货物功率相同，但做的功和时间都随高度增大。',
    src: '课本第88页 · 第十一章 第2节 功率',
  },

  create({ tag }) {
    const group = new THREE.Group();
    const steel = paint(0x526b78), yellow = paint(0xd5a535), dark = paint(0x313c44);
    const base = inked(new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.025, 0.22), dark)); base.position.set(-0.16, 0.013, 0); group.add(base);
    const tower = inked(new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.48, 0.06), steel)); tower.position.set(-0.24, 0.24, 0); group.add(tower);
    const jib = inked(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.035, 0.045), yellow)); jib.position.set(-0.07, 0.47, 0); group.add(jib);
    const motor = inked(new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.07, 0.08), paint(0xc84b3d)), { width: 1.2 }); motor.position.set(-0.2, 0.42, 0.055); group.add(motor);
    const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.0035, 0.0035, 1, 8), new THREE.MeshBasicMaterial({ color: 0x26323a })); group.add(cable);
    const load = inked(new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.085, 0.085), paint(0x5d8fba, { unique: true })), { width: 1.2 }); group.add(load);
    const hook = new THREE.Mesh(new THREE.TorusGeometry(0.016, 0.004, 8, 16, Math.PI * 1.5), paint(0x37434a)); hook.rotation.z = 0.6; group.add(hook);
    const loadTag = tag('', 'pill big'), powerTag = tag('', 'pill');
    const loadX = 0.08;

    const S = { mass: 4, height: 1, lifting: false, elapsed: 0, y: 0, completed: false, rows: [] };
    let U = null, tb = null, outs = null;
    const data = () => craneLift({ mass: S.mass, height: S.height, speed: SPEED });
    const layout = () => {
      const liftPx = S.y * PX_PER_M, loadY = 0.07 + liftPx;
      load.position.set(loadX, loadY, 0); hook.position.set(loadX, loadY + 0.055, 0);
      load.scale.set(1, 0.7 + S.mass / 24, 1);
      const topY = 0.455, bottomY = loadY + 0.075, len = Math.max(0.01, topY - bottomY);
      cable.scale.y = len; cable.position.set(loadX, bottomY + len / 2, 0);
      loadTag.loc(group, loadX, loadY + 0.14, 0).text(`${S.mass} kg · 高 ${S.y.toFixed(2)} m`);
      const target = data();
      powerTag.loc(group, loadX, 0.49, 0.04).text(`P = ${target.powerW.toFixed(1)} W（模型）`);
      if (outs) { outs.mass.textContent = `${S.mass} kg`; outs.h.textContent = `${S.y.toFixed(2)} m`; outs.t.textContent = `${S.elapsed.toFixed(2)} s`; outs.w.textContent = `${(target.force * S.y).toFixed(1)} J`; }
    };
    const toggle = () => {
      if (S.lifting) return;
      if (S.completed) { S.y = 0; S.elapsed = 0; S.completed = false; U?.status?.('吊钩已放回地面，可以重新选择质量或高度。'); layout(); return; }
      S.lifting = true; S.elapsed = 0; S.y = 0;
      U?.status?.(`开始提升 ${S.mass} kg 到 ${S.height} m，速度 ${SPEED} m/s。观察计时和做功。`); layout();
    };
    const complete = () => {
      S.lifting = false; S.completed = true; S.y = S.height;
      const row = { mass: S.mass, height: S.height, ...data() };
      const key = `${row.mass}/${row.height}`;
      if (!S.rows.some((item) => item.key === key)) {
        S.rows.push({ key, ...row }); tb?.add([`${row.mass}`, row.height.toFixed(0), row.timeS.toFixed(2), row.workJ.toFixed(1), row.powerW.toFixed(1)]);
      }
      U?.need?.(`已记录 ${S.rows.length}/2 组；比较不同质量或高度的功与功率。`);
      const masses = new Set(S.rows.map((item) => item.mass));
      if (S.rows.length >= 2 && masses.size >= 2) U.unlock?.();
      U?.status?.(`完成：W=Gh=${row.workJ.toFixed(1)} J，t=${row.timeS.toFixed(2)} s，P=W/t=${row.powerW.toFixed(1)} W。点一次让吊钩回到地面。`);
      layout();
    };
    const pointer = {
      down(ray) { if (ray.intersectObjects([motor, load], true).length) { toggle(); return true; } return false; },
      move(ray) { document.getElementById('c').style.cursor = ray.intersectObjects([motor, load], true).length ? 'pointer' : ''; return false; },
      up() { return false; },
    };
    layout();

    return {
      group,
      size: { w: 0.64, d: 0.24, h: 0.56 },
      view: { elev: 14, azim: 0, lookY: 0.56, margin: 1.18 },
      pointer,
      mount(ui) {
        outs = { mass: h('output'), h: h('output'), t: h('output'), w: h('output') };
        U = { status: (m) => ui.status(m), need: (m) => ui.need?.(m), unlock: () => ui.unlock?.() };
        const massBtn = buttons(MASSES.map((mass) => ({ text: `${mass} kg`, ghost: true, onClick: () => { if (S.lifting) return; S.mass = mass; S.y = 0; S.elapsed = 0; S.completed = false; layout(); ui.status(`货物质量改为 ${mass} kg。`); } })));
        const heightBtn = buttons(HEIGHTS.map((height) => ({ text: `${height} m`, ghost: true, onClick: () => { if (S.lifting) return; S.height = height; S.y = 0; S.elapsed = 0; S.completed = false; layout(); ui.status(`提升高度改为 ${height} m。`); } })));
        const act = buttons([{ text: '开始提升', onClick: toggle }, { text: '全部重来', ghost: true, onClick: () => { S.lifting = false; S.mass = 4; S.height = 1; S.y = 0; S.elapsed = 0; S.completed = false; S.rows = []; tb.clear(); ui.need?.('记录至少 2 组不同质量的提升数据'); ui.status('已重来。'); layout(); } }]);
        ui.controls.append(note('选择货物质量和提升高度，点红色电机或按钮开始；也可点吊钩上的货物开始。'),
          h('div', { class: 'ctl-label' }, '货物质量'), massBtn.el,
          h('div', { class: 'ctl-label' }, '提升高度'), heightBtn.el,
          h('div', { class: 'note' }, h('p', {}, '质量 ', outs.mass), h('p', {}, '高度 ', outs.h), h('p', {}, '时间 ', outs.t), h('p', {}, '已做功 ', outs.w)), act.el);
        tb = table(['质量/kg', '高度/m', '时间/s', '功 W/J', '功率 P/W']);
        ui.data.append(tb.el, note('模型：匀速提升，速度 1 m/s，g 取 9.8 N/kg；不计吊钩和钢绳质量、摩擦。'));
        ui.status('先选 4 kg、1 m，开始提升并观察。');
        ui.need?.('记录至少 2 组不同质量的提升数据');
        layout();
      },
      update(dt) {
        if (!S.lifting) return;
        S.elapsed = Math.min(S.height / SPEED, S.elapsed + Math.min(dt, 0.05));
        S.y = S.elapsed * SPEED;
        if (S.elapsed >= S.height / SPEED - 1e-9) complete(); else layout();
      },
      dispose() { document.getElementById('c').style.cursor = ''; },
      debug: { S, toggle },
    };
  },
};