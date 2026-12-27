// 图21.3-7 光导纤维：光从纤芯射向包层，入射角大于临界角时发生全反射，光被约束在纤芯中传播。
import * as THREE from 'three';
import { buttons, note, table } from './kit/ui.js';
import { fiberRay, criticalAngle } from './kit/juniorEnergy.js';

const ANGLES = [45, 70, 78, 82];
export default {
  id: 'fiber', fig: '图21.3-7', title: '光导纤维：全反射传光', stampText: '全反射',
  predict: { q: '光从光密纤芯射向光疏包层，入射角增大到超过临界角时会怎样？', hint: '不再有折射光进入包层', options: ['全部折射出去', '全部反射回纤芯', '光被吸收'], answer: 1 },
  conclusion: { quote: '光从光密介质射向光疏介质时，入射角大于临界角，折射光消失，入射光全部反射回原介质，这就是全反射。', formula: 'sin <i>C</i> = <i>n</i><sub>包层</sub> / <i>n</i><sub>纤芯</sub>', why: '教学模型取纤芯折射率 1.50、包层 1.45，临界角约 arcsin(1.45/1.50)=75.2°。入射角 70° 小于临界角，有光折射泄漏；78°、82° 大于临界角，光在纤芯与包层界面连续全反射，沿光纤传到远端。光纤通信利用这一原理减少光能泄漏。', src: '课本第185页 · 第二十一章 第3节 卫星通信和光纤通信' },
  create({ tag }) {
    const group = new THREE.Group();
    const core = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.72, 32, 1, true), new THREE.MeshLambertMaterial({ color: 0xb9d9e3, transparent: true, opacity: 0.28, side: THREE.DoubleSide })); core.rotation.z = Math.PI / 2; core.position.set(0, 0.22, 0); group.add(core);
    const clad = new THREE.Mesh(new THREE.CylinderGeometry(0.067, 0.067, 0.72, 32, 1, true), new THREE.MeshLambertMaterial({ color: 0x6d93b1, transparent: true, opacity: 0.18, side: THREE.DoubleSide })); clad.rotation.z = Math.PI / 2; clad.position.set(0, 0.22, 0); group.add(clad);
    const ends = [-0.36, 0.36].map((x) => { const e = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.14, 0.14), new THREE.MeshLambertMaterial({ color: 0x596975 })); e.position.set(x, 0.22, 0); group.add(e); return e; });
    tag('纤芯 n=1.50', 'pill').loc(group, 0, 0.33, 0.02); tag('包层 n=1.45', 'pill').loc(group, 0, 0.105, 0.02);
    const positions = new Float32Array(160 * 3), geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const rayLine = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: 0xe6a52f, linewidth: 2 })); group.add(rayLine);
    const statusTag = tag('', 'pill big');
    const S = { angle: 78, rows: [] }; let U = null, tb = null, count = 0;
    const trace = () => {
      const r = fiberRay(S.angle), cy = 0.22, R = 0.048; count = 0; positions.fill(0);
      let x = -0.36, y = cy, dx = 1, dy = 0; const rad = S.angle * Math.PI / 180; dx = Math.sin(rad); dy = -Math.cos(rad);
      const push = (px, py) => { positions[count * 3] = px; positions[count * 3 + 1] = py; positions[count * 3 + 2] = 0.02; count++; };
      push(x, y); let bounces = 0, escaped = false;
      while (count < 158 && x < 0.36) {
        const tY = ((dy > 0 ? R : -R) - (y - cy)) / dy;
        const tX = (0.36 - x) / dx;
        const t = Math.min(tY, tX);
        x += dx * t; y += dy * t;
        for (let k = 1; k <= 4 && count < 158; k++) push(x - dx * t * (1 - k / 4), y - dy * t * (1 - k / 4));
        if (x >= 0.36) break;
        if (r.totalInternal) { dy = -dy; bounces++; }
        else { // 折射进包层并向法线外侧偏离
          escaped = true; const ndx = Math.sin((r.refractedDeg || 60) * Math.PI / 180); for (let k = 1; k <= 12 && count < 158; k++) push(Math.min(0.4, x + k * 0.004), y + Math.sign(dy) * k * 0.004 * (ndx + 0.35)); break;
        }
      }
      geo.setDrawRange(0, count); geo.attributes.position.needsUpdate = true; geo.computeBoundingSphere(); rayLine.material.color.setHex(escaped ? 0xd64b3c : 0xe6a52f);
      statusTag.loc(group, 0, 0.43, 0).text(escaped ? `${S.angle}° 小于临界角：有光泄漏` : `${S.angle}° 大于临界角：全反射 ${bounces} 次`);
      U?.status?.(`入射角 ${S.angle}°，临界角约 ${r.critical.toFixed(1)}°：${r.totalInternal ? `发生全反射，光在纤芯内反射 ${bounces} 次传到右端。` : `未达到临界角，光折射泄漏到包层外。`}`);
    };
    const record = () => { const r = fiberRay(S.angle), key = String(S.angle); if (S.rows.some((row) => row.angle === S.angle)) return U?.status?.('这个入射角已记录，换一个角度。'); S.rows.push({ angle: S.angle, totalInternal: r.totalInternal }); tb.add([`${S.angle}`, r.totalInternal ? '大于' : '小于', r.totalInternal ? '全反射' : '折射泄漏', r.totalInternal ? '传光' : '光能损失']); U.need?.(`已记录 ${S.rows.length}/3 个角度；至少比较一次泄漏和一次全反射。`); if (S.rows.length >= 3 && S.rows.some((x) => x.totalInternal) && S.rows.some((x) => !x.totalInternal)) U.unlock?.(); };
    const pointer = { down(ray) { if (ray.intersectObjects([core], true).length) { S.angle = ANGLES[(ANGLES.indexOf(S.angle) + 1) % ANGLES.length]; trace(); return true; } return false; }, move(ray) { document.getElementById('c').style.cursor = ray.intersectObjects([core], true).length ? 'pointer' : ''; return false; }, up() { return false; } };
    trace();
    return {
      group, size: { w: 0.82, d: 0.24, h: 0.36 }, view: { elev: 10, azim: 0, lookY: 0.48, margin: 1.17 }, pointer,
      mount(ui) {
        U = { status: (m) => ui.status(m), need: (m) => ui.need?.(m), unlock: () => ui.unlock?.() };
        const b = buttons(ANGLES.map((a) => ({ text: `${a}°`, ghost: true, onClick: () => { S.angle = a; trace(); } })));
        const act = buttons([{ text: '记录这次光路', onClick: record }, { text: '全部重来', ghost: true, onClick: () => { S.rows = []; tb.clear(); S.angle = 78; trace(); ui.need?.('记录 3 个角度，比较泄漏与全反射'); } }]);
        ui.controls.append(note(`临界角约 ${criticalAngle().toFixed(1)}°。选择入射角或点击纤芯切换，观察光是否泄漏。`), b.el, act.el);
        tb = table(['入射角/°', '与临界角比较', '界面现象', '传播结果']); ui.data.append(tb.el, note('模型取 n芯=1.50、n包层=1.45，只演示子午光线；实际光纤还有多种模式和弯曲损耗。'));
        ui.status('当前 78° 大于临界角，观察光在纤芯内反射。'); ui.need?.('记录 3 个角度，比较泄漏与全反射'); trace();
      },
      update() {}, dispose() { document.getElementById('c').style.cursor = ''; }, debug: { S, trace },
    };
  },
};