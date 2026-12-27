// 图9.4-2 活塞式抽水机：提起活塞时下方阀门开、井水进入；压下活塞时上方阀门开、水从出水口排出。
import * as THREE from 'three';
import { buttons, note, table } from './kit/ui.js';
import { paint, inked, hull } from '../live/ink.js';
import { pumpDischarge, pumpValves } from './kit/juniorMechanics.js';

const AREA = 40, STROKE = 20, DISCHARGE = pumpDischarge(AREA, STROKE);

export default {
  id: 'pump',
  fig: '图9.4-2',
  title: '跨学科实践：活塞式抽水机',
  stampText: '抽水机',
  predict: {
    q: '提起活塞时，井水为什么会沿管子上升到泵体里？',
    hint: '想想大气压和阀门的方向',
    options: ['活塞把水向上吸上来', '大气压把水压进低压的泵体', '水自己会往上流'],
    answer: 1,
  },
  conclusion: {
    quote: '活塞式抽水机是利用大气压来工作的。',
    formula: '<i>V</i> = <i>S</i><i>L</i>',
    why: '提起活塞时，活塞下方的泵内气体体积变大、压强减小，井水在外界大气压作用下推开下方阀门进入泵体；压下活塞时，下方阀门关闭，水推开上方阀门，从出水口排出。模型活塞面积 40 cm²、行程 20 cm，一个理想冲程排水 800 cm³。实际抽水机受漏气、摩擦和大气压能支持的水柱高度限制。',
    src: '课本第57页 · 第九章 第4节 跨学科实践：活塞式抽水机',
  },

  create({ tag }) {
    const group = new THREE.Group();
    const metal = paint(0xaebbc4), dark = paint(0x394752), blue = new THREE.MeshLambertMaterial({ color: 0x4f9ed6, transparent: true, opacity: 0.72 });
    const cylinder = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.37, 28, 1, true), new THREE.MeshLambertMaterial({ color: 0x9cc9d8, transparent: true, opacity: 0.32, side: THREE.DoubleSide }));
    cylinder.position.set(-0.07, 0.215, 0); group.add(cylinder);
    const base = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.018, 28), dark)); base.position.set(-0.07, 0.012, 0); group.add(base);
    const inlet = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.13, 20), metal)); inlet.position.set(-0.07, 0.018, 0.09); inlet.rotation.x = Math.PI / 2; group.add(inlet);
    const well = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.018, 28), new THREE.MeshLambertMaterial({ color: 0x4f9ed6, transparent: true, opacity: 0.68 })); well.position.set(-0.07, 0.011, 0.14); group.add(well);
    const wellRim = inked(new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.007, 10, 28), paint(0x9b8a71)), { width: 0.8 }); wellRim.rotation.x = Math.PI / 2; wellRim.position.set(-0.07, 0.016, 0.14); group.add(wellRim);
    tag('水井', 'pill').loc(group, -0.07, 0.048, 0.14);
    const spout = inked(new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.035, 0.045), metal)); spout.position.set(0.08, 0.31, 0); group.add(spout);

    const waterBelow = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 1, 24), blue); group.add(waterBelow);
    const waterStream = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1, 12), blue); group.add(waterStream);
    const piston = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.018, 24), paint(0xd9b56b)), { width: 1 });
    group.add(piston);
    const rod = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 1, 12), metal), { width: 0.8 }); group.add(rod);
    const handle = new THREE.Group(); handle.position.set(0.02, 0.425, 0);
    const beam = inked(new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.022, 0.036), paint(0xd1a14d)), { width: 1 }); beam.position.x = -0.1; handle.add(beam);
    const grip = hull(new THREE.Mesh(new THREE.SphereGeometry(0.022, 16, 12), paint(0x34424e)), 0.001); grip.position.x = -0.21; handle.add(grip);
    group.add(handle);
    // 两个单向阀门：下阀在泵底，上阀在出水口。
    const lowerValve = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.008, 20), paint(0xd05a47)); lowerValve.position.set(-0.07, 0.055, 0); group.add(lowerValve);
    const upperValve = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.008, 20), paint(0x3d8d64)); upperValve.position.set(0, 0.294, 0); group.add(upperValve);
    const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.06, 0.11, 24, 1, true), new THREE.MeshLambertMaterial({ color: 0xd2bc90, transparent: true, opacity: 0.45, side: THREE.DoubleSide }));
    bucket.position.set(0.17, 0.06, 0); group.add(bucket);
    const bucketRim = inked(new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.006, 10, 28), paint(0x8d7a5d)), { width: 0.8 }); bucketRim.rotation.x = Math.PI / 2; bucketRim.position.set(0.17, 0.116, 0); group.add(bucketRim);
    const bucketHandle = inked(new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.004, 8, 20, Math.PI), paint(0x7d6b51)), { width: 0.7 }); bucketHandle.position.set(0.17, 0.118, 0); group.add(bucketHandle);
    const bucketWater = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.049, 1, 24), blue); group.add(bucketWater);
    tag('接水桶', 'pill').loc(group, 0.17, 0.165, 0);
    // 手柄固定支架与转轴
    const stand = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.014, 0.4, 14), dark), { width: 0.9 }); stand.position.set(0.02, 0.21, 0); group.add(stand);
    const foot = inked(new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.014, 0.07), dark), { width: 0.8 }); foot.position.set(0.02, 0.008, 0); group.add(foot);
    const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.06, 16), paint(0x2f3a43)); axle.rotation.x = Math.PI / 2; axle.position.set(0.02, 0.425, 0); group.add(axle);
    tag('活塞', 'pill').loc(group, -0.07, 0.39, 0);
    tag('下方阀门', 'pill').loc(group, -0.07, 0.04, 0.035);
    tag('上方阀门', 'pill').loc(group, 0.02, 0.3, -0.03);
    tag('出水口', 'pill').loc(group, 0.09, 0.33, 0);

    const S = { y: 0.075, target: 0.075, phase: 'idle', delivered: 0, strokes: 0, rows: [] };
    let U = null, tb = null;
    const rise = 0.34 - 0.075;
    const toggle = () => {
      if (S.phase !== 'idle' && S.phase !== 'up' && S.phase !== 'down') return;
      if (S.y < 0.12) { S.phase = 'lift'; S.target = 0.355; U.status('提起活塞：下方阀门打开，上方阀门关闭，井水在大气压作用下进入泵体。'); }
      else { S.phase = 'press'; S.target = 0.075; U.status('压下活塞：下方阀门关闭，上方阀门打开，水从出水口排出。'); }
    };
    const finish = () => {
      if (S.phase === 'lift') { S.phase = 'up'; U.status('活塞已提到上端。再压下活塞，把水排到出水管。'); }
      else if (S.phase === 'press') {
        S.delivered += DISCHARGE; S.strokes++;
        tb?.add([String(S.strokes), '40', '20', String(DISCHARGE), String(S.delivered)]);
        S.rows.push({ stroke: S.strokes, volume: DISCHARGE });
        S.phase = 'idle'; U.status(`完成第 ${S.strokes} 个冲程，排水 ${DISCHARGE} cm³。本次共排出 ${S.delivered} cm³。`);
        U.need?.(`已完成 ${Math.min(S.strokes, 2)}/2 个完整冲程；继续提起、压下活塞。`);
        if (S.strokes >= 2) U.unlock?.();
      }
      S.phase = S.phase === 'lift' || S.phase === 'press' ? S.phase : S.phase;
    };

    const layout = () => {
      piston.position.set(-0.07, S.y, 0);
      const progress = Math.max(0, Math.min(1, (S.y - 0.075) / rise));
      const theta = -0.32 + 0.62 * progress;
      handle.rotation.z = theta;
      const attachX = 0.02 - 0.09 * Math.cos(theta), attachY = 0.425 - 0.09 * Math.sin(theta);
      const rodBottom = S.y + 0.01, rodLen = Math.max(0.012, attachY - rodBottom);
      rod.scale.y = rodLen; rod.position.set((-0.07 + attachX) / 2, rodBottom + rodLen / 2, 0);
      const duringLift = S.phase === 'lift' || S.phase === 'up';
      const waterHeight = duringLift ? Math.max(0.01, S.y - 0.058) : Math.max(0.01, 0.045 * (1 - progress * 0.4));
      waterBelow.scale.y = waterHeight; waterBelow.position.set(-0.07, 0.024 + waterHeight / 2, 0);
      const pressing = S.phase === 'press' && S.y < 0.352;
      waterStream.visible = pressing;
      if (pressing) { const h = 0.06 + 0.12 * progress; waterStream.scale.y = h; waterStream.position.set(0.17, 0.29 - h / 2, 0); }
      const valve = pumpValves(S.phase === 'lift' || S.phase === 'up' ? 'lift' : S.phase === 'press' ? 'press' : 'idle');
      lowerValve.rotation.x = valve.lower ? 0.65 : 0; upperValve.rotation.x = valve.upper ? -0.65 : 0;
      const level = Math.min(0.085, S.delivered / 1600 * 0.085);
      bucketWater.visible = level > 0; bucketWater.scale.y = Math.max(0.001, level); bucketWater.position.set(0.17, 0.012 + level / 2, 0);
    };
    layout();
    const clickable = [handle, piston];
    const pointer = {
      down(ray) { if (ray.intersectObjects(clickable, true).length) { toggle(); return true; } return false; },
      move(ray) { document.getElementById('c').style.cursor = ray.intersectObjects(clickable, true).length ? 'pointer' : ''; return false; },
      up() { return false; },
    };

    return {
      group,
      size: { w: 0.5, d: 0.22, h: 0.44 },
      view: { elev: 16, azim: 0, lookY: 0.52, margin: 1.12 },
      pointer,
      mount(ui) {
        U = { status: (m) => ui.status(m), need: (m) => ui.need?.(m), unlock: () => ui.unlock?.() };
        tb = table(['冲程', '活塞面积/cm²', '行程/cm', '本冲程排水/cm³', '累计/cm³']);
        const btn = buttons([{ text: '提起 / 压下活塞', onClick: toggle }, { text: '全部重来', ghost: true, onClick: () => { S.y = 0.075; S.target = 0.075; S.phase = 'idle'; S.delivered = 0; S.strokes = 0; S.rows = []; tb.clear(); layout(); ui.need?.('完成 2 个完整冲程，观察两个阀门交替开闭'); ui.status('已重来，点手柄或按钮提起活塞。'); } }]);
        ui.controls.append(note('点击<b>手柄</b>或按钮操作。每完成“提起、压下”两个动作算一个完整冲程。'), btn.el);
        ui.data.append(tb.el, note('理想模型：活塞面积 40 cm²，行程 20 cm，不计漏气、摩擦和水柱重力。'));
        ui.status('先提起活塞，观察下方阀门和井水。');
        ui.need?.('完成 2 个完整冲程，观察两个阀门交替开闭');
      },
      update(dt) {
        if (S.phase === 'lift' || S.phase === 'press') {
          const d = S.target - S.y, step = 0.26 * Math.min(dt, 0.05);
          if (Math.abs(d) <= step) S.y = S.target; else S.y += Math.sign(d) * step;
          layout();
          if (S.y === S.target) finish();
        }
      },
      dispose() { document.getElementById('c').style.cursor = ''; },
      debug: { S, toggle },
    };
  },
};