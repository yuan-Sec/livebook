// 图20.5-2 简易直流电动机：通电线圈在磁场中受力转动，换向器适时改变电流方向。
import * as THREE from 'three';
import { buttons, note, table } from './kit/ui.js';
import { paint, inked } from '../live/ink.js';
import { motorDirection } from './kit/juniorEnergy.js';

export default {
  id: 'simplemotor', fig: '图20.5-2', title: '跨学科实践：简易直流电动机', stampText: '电动机',
  predict: { q: '只把电池正负极对调，通电线圈的转向会怎样？', hint: '电流方向和受力方向', options: ['反转', '不变', '停止转动'], answer: 0 },
  conclusion: { quote: '通电导线在磁场中受到力的作用，力的方向跟电流方向和磁场方向有关。', formula: '<i>F</i> ∝ <i>I</i><i>B</i><i>L</i>', why: '对调电池正负极会改变线圈中电流方向，转向反转；只对调磁体两极也会反转；两者同时对调，两个方向都改变，转向恢复不变。换向器在线圈刚越过平衡位置时改变电流方向，使线圈能持续同向转动，把电能转化为机械能。', src: '课本第166页 · 第二十章 第5节 跨学科实践：简易直流电动机' },
  create({ tag }) {
    const group = new THREE.Group();
    const N = inked(new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.18, 0.18), paint(0xd65a4d))); N.position.set(-0.24, 0.22, 0); group.add(N);
    const Sp = inked(new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.18, 0.18), paint(0x4e76b0))); Sp.position.set(0.24, 0.22, 0); group.add(Sp);
    tag('N', 'pill big').loc(group, -0.24, 0.34, 0); tag('S', 'pill big').loc(group, 0.24, 0.34, 0);
    const rotor = new THREE.Group(); rotor.position.set(0, 0.22, 0); const coil = new THREE.Group(); rotor.add(coil);
    const wireMat = new THREE.MeshLambertMaterial({ color: 0xc8893f });
    const loop = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.009, 10, 36), wireMat); loop.rotation.x = Math.PI / 2; loop.scale.set(1, 1, 1.25); coil.add(loop);
    const axis = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.28, 12), paint(0x4a5861)); axis.rotation.z = Math.PI / 2; rotor.add(axis);
    for (const side of [-1, 1]) { const seg = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.03, 0.04), wireMat); seg.position.set(side * 0.035, 0, 0); coil.add(seg); }
    group.add(rotor);
    const battery = inked(new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.09, 0.08), paint(0x536b78))); battery.position.set(0, 0.06, 0); group.add(battery);
    const switchMesh = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.025, 0.035), new THREE.MeshLambertMaterial({ color: 0x384246 })); switchMesh.position.set(0.16, 0.075, 0.08); group.add(switchMesh);
    tag('开关', 'pill').loc(group, 0.16, 0.115, 0.08);
    const statusTag = tag('', 'pill big');
    const S = { on: false, current: 1, field: 1, omega: 0, angle: 0, time: 0, rows: [] }; let U = null, tb = null;
    const direction = () => motorDirection(S.on ? S.current : 0, S.field);
    const sync = () => { const d = direction(); statusTag.loc(group, 0, 0.39, 0).text(S.on ? `通电 · 转向 ${d > 0 ? '逆时针' : '顺时针'}` : '断路 · 惯性转动后会停止'); U?.status?.(S.on ? `电路接通：电流方向 ${S.current > 0 ? '+' : '−'}，磁场 ${S.field > 0 ? '左N右S' : '左S右N'}，转向 ${d > 0 ? '逆时针' : '顺时针'}。` : '开关断开，线圈中没有电流，不会继续获得磁力驱动。'); };
    const record = () => { if (!S.on) return U?.status?.('先闭合开关，让线圈通电转动再记录。'); const d = direction(), key = `${S.current}/${S.field}`; if (S.rows.some((r) => r.key === key)) return U?.status?.('这个电流、磁场组合已经记录。'); S.rows.push({ key, direction: d }); tb.add([S.current > 0 ? '正向' : '反向', S.field > 0 ? '左N右S' : '左S右N', d > 0 ? '逆时针' : '顺时针']); U.need?.(`已记录 ${S.rows.length}/3 组转向；至少比较只换电流、只换磁场和同时换两者。`); if (S.rows.length >= 3) U.unlock?.(); };
    const click = () => { S.on = !S.on; sync(); };
    const pointer = { down(ray) { if (ray.intersectObjects([switchMesh, battery], true).length) { click(); return true; } return false; }, move(ray) { document.getElementById('c').style.cursor = ray.intersectObjects([switchMesh, battery], true).length ? 'pointer' : ''; return false; }, up() { return false; } };
    sync();
    return {
      group, size: { w: 0.66, d: 0.28, h: 0.4 }, view: { elev: 20, azim: 0, lookY: 0.44, margin: 1.16 }, pointer,
      mount(ui) {
        U = { status: (m) => ui.status(m), need: (m) => ui.need?.(m), unlock: () => ui.unlock?.() };
        const act = buttons([{ text: '闭合 / 断开开关', onClick: click }, { text: '对调电池正负极', ghost: true, onClick: () => { S.current *= -1; S.omega *= 0.25; sync(); } }, { text: '对调磁体两极', ghost: true, onClick: () => { S.field *= -1; S.omega *= 0.25; sync(); } }, { text: '记录转向', onClick: record }]);
        ui.controls.append(note('可点画面中的开关或按钮操作；每次只改一个条件，比较线圈转向。'), act.el);
        tb = table(['电流方向', '磁场方向', '线圈转向']); ui.data.append(tb.el, note('模型用换向器使线圈持续同向转动；只演示转向规律，不对真实转速作定量预测。'));
        ui.status('点开关接通电路，观察线圈转向。'); ui.need?.('记录 3 组转向，比较电流和磁场方向'); sync();
      },
      update(dt) {
        S.time += dt; const d = direction();
        S.omega += (d * 5.5 - S.omega * (S.on ? 0.25 : 1.8)) * Math.min(dt, 0.05);
        if (Math.abs(S.omega) < 0.01) S.omega = 0;
        S.angle += S.omega * dt; rotor.rotation.x = S.angle;
      },
      dispose() { document.getElementById('c').style.cursor = ''; }, debug: { S, click },
    };
  },
};