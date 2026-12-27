// 图19.1-5 安全用电：人体电阻一定时，电压越高或皮肤潮湿使电阻减小时，通过人体电流越大。
import * as THREE from 'three';
import { buttons, note, table, h } from './kit/ui.js';
import { paint, inked } from '../live/ink.js';
import { bodyCurrent } from './kit/juniorEnergy.js';

const VOLTS = [36, 220];

export default {
  id: 'shock', fig: '图19.1-5', title: '安全用电：电流对人体的危险', stampText: '安全用电',
  predict: { q: '干燥时人体电阻约 1000 Ω。接触 220 V 火线时通过人体的电流约是多少？', hint: 'I=U/R', options: ['0.22 A（220 mA）', '22 mA', '2200 mA'], answer: 0 },
  conclusion: { quote: '人体是导体，电压越高、人体电阻越小时，通过人体的电流越大。', formula: '<i>I</i> = <i>U</i> / <i>R</i>', why: '干燥的 36 V 电压加在 2000 Ω 人体上，电流约 18 mA；220 V 时可达 110 mA，远大于 30 mA 危险参考值。皮肤潮湿时电阻降至约 1000 Ω，36 V 也有 36 mA，已不安全。不要接触低压带电体，不靠近高压带电体；发现触电应先切断电源或用绝缘物使触电者脱离电源，不能直接用手拉。', src: '课本第130页 · 第十九章 第1节 安全用电' },
  create({ tag }) {
    const group = new THREE.Group();
    const body = inked(new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.2, 6, 14), paint(0xd7b092)), { width: 1.2 }); body.position.set(-0.1, 0.2, 0); group.add(body);
    const head = inked(new THREE.Mesh(new THREE.SphereGeometry(0.055, 20, 14), paint(0xe0b99c))); head.position.set(-0.1, 0.42, 0); group.add(head);
    const wireMat = new THREE.MeshLambertMaterial({ color: 0xd95645 });
    const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.36, 10), wireMat); wire.rotation.z = Math.PI / 2; wire.position.set(0.12, 0.29, 0); group.add(wire);
    const source = inked(new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 0.1), paint(0x4e6679))); source.position.set(0.32, 0.24, 0); group.add(source);
    const ground = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.025, 0.2), paint(0x706b61)); ground.position.set(-0.12, 0.012, 0); group.add(ground);
    const sparks = Array.from({ length: 6 }, (_, i) => { const s = new THREE.Mesh(new THREE.SphereGeometry(0.009, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffe061 })); group.add(s); return s; });
    const tag1 = tag('', 'pill big'), tag2 = tag('', 'pill');
    const S = { voltage: 36, resistance: 2000, wet: false, time: 0, rows: [] }; let U = null, tb = null;
    const result = () => bodyCurrent(S.voltage, S.resistance);
    const sync = () => { const r = result(); wireMat.color.setHex(r.dangerous ? 0xe33b32 : 0xb18743); tag1.loc(group, 0.1, 0.39, 0).text(`${S.voltage} V · R=${S.resistance} Ω`); tag2.loc(group, 0.12, 0.19, 0).text(`I=${r.mA.toFixed(1)} mA ${r.dangerous ? '达到危险参考值' : ''}`); U?.status?.(`${r.dangerous ? '危险！' : '未达 30 mA 仍须遵守安全规则：'} ${S.voltage} V / ${S.resistance} Ω = ${r.mA.toFixed(1)} mA。`); };
    const record = () => { const key = `${S.voltage}/${S.resistance}`; if (S.rows.some((r) => r.key === key)) return U?.status?.('这组已记录，换电压或皮肤状态。'); const r = result(); S.rows.push({ key }); tb.add([`${S.voltage}`, `${S.resistance}`, r.mA.toFixed(1), r.dangerous ? '达到危险参考值' : '低于 30 mA']); U.need?.(`已记录 ${S.rows.length}/3 组；比较电压和湿度的影响。`); if (S.rows.length >= 3) U.unlock?.(); };
    const pointer = { down(ray) { if (ray.intersectObjects([source, body], true).length) { sync(); return true; } return false; }, move(ray) { document.getElementById('c').style.cursor = ray.intersectObjects([source, body], true).length ? 'pointer' : ''; return false; }, up() { return false; } };
    sync();
    return {
      group, size: { w: 0.58, d: 0.24, h: 0.4 }, view: { elev: 14, azim: 0, lookY: 0.38, margin: 1.18 }, pointer,
      mount(ui) {
        U = { status: (m) => ui.status(m), need: (m) => ui.need?.(m), unlock: () => ui.unlock?.() };
        const vB = buttons(VOLTS.map((v) => ({ text: `${v} V`, ghost: true, onClick: () => { S.voltage = v; sync(); } })));
        const wB = buttons([{ text: '皮肤干燥 R≈2000 Ω', ghost: true, onClick: () => { S.resistance = 2000; S.wet = false; sync(); } }, { text: '皮肤潮湿 R≈1000 Ω', ghost: true, onClick: () => { S.resistance = 1000; S.wet = true; sync(); } }]);
        const act = buttons([{ text: '记录这组数据', onClick: record }, { text: '全部重来', ghost: true, onClick: () => { S.rows = []; tb.clear(); S.voltage = 36; S.resistance = 2000; sync(); ui.need?.('记录 3 组，比较电压和皮肤电阻'); } }]);
        ui.controls.append(note('选择接触电压和皮肤状态，观察通过人体的电流；30 mA 为教学危险参考值。'), vB.el, wB.el, act.el);
        tb = table(['电压/V', '人体电阻/Ω', '电流/mA', '判断']); ui.data.append(tb.el, note('模型是欧姆定律估算，不表示触电后果只由电流一个量决定；任何电压等级都应遵守安全用电规则。'));
        ui.status('先比较干燥皮肤的 36 V 和 220 V。'); ui.need?.('记录 3 组，比较电压和皮肤电阻'); sync();
      },
      update(dt) { S.time += dt; const r = result(); sparks.forEach((s, i) => { const a = S.time * (r.dangerous ? 8 : 2) + i; s.position.set(0.02 + Math.cos(a) * 0.03, 0.29 + Math.sin(a * 1.4) * 0.025, Math.sin(a) * 0.02); s.visible = S.voltage === 220 || S.wet; }); },
      dispose() { document.getElementById('c').style.cursor = ''; }, debug: { S },
    };
  },
};