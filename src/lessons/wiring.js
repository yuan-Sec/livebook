// 图19.3-1 跨学科：为家庭电路做设计——检查开关、照明灯与三孔插座的连接。
import * as THREE from 'three';
import { buttons, note, table } from './kit/ui.js';
import { canvasTex } from './kit/props.js';
import { wiringVerdict } from './kit/juniorEnergy.js';

const VARIANTS = [
  { id: 'correct', name: 'A 开关控火线' }, { id: 'switchNeutral', name: 'B 开关接零线' },
  { id: 'series', name: 'C 插座与灯串联' }, { id: 'noGround', name: 'D 三孔插座不接地' },
];
export default {
  id: 'wiring', fig: '图19.3-1', title: '跨学科实践：家庭电路分支回路设计', stampText: '家庭电路',
  predict: { q: '家庭电路中，控制电灯的开关应该接在火线还是零线上？', hint: '开关断开后灯头不应带电', options: ['火线', '零线', '都可以'], answer: 0 },
  conclusion: { quote: '家庭电路中各用电器之间是并联的，开关与它控制的用电器串联。', formula: '火线 → 开关 → 用电器 → 零线', why: '开关应接在火线上，断开后灯头不带电；插座与照明灯应并联，才能各自独立工作；三孔插座的地线必须可靠接地，金属外壳漏电时才能把危险电流导入大地。保险丝或空气开关起过载、短路保护作用。', src: '课本第142页 · 第十九章 第3节 跨学科实践：为家庭电路做设计' },
  create({ tag }) {
    const group = new THREE.Group();
    const tex = canvasTex(800, 430, () => {});
    const board = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.36), new THREE.MeshBasicMaterial({ map: tex })); board.position.set(0, 0.22, 0.02); group.add(board);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.4, 0.025), new THREE.MeshLambertMaterial({ color: 0xc7b897 })); frame.position.set(0, 0.22, 0); group.add(frame);
    tag('家庭电路示教板', 'pill').loc(group, 0, 0.46, 0);
    const S = { variant: 'correct', tested: new Set(), time: 0 };
    let U = null, tb = null;
    const draw = () => {
      const g = tex.image.getContext('2d'); g.fillStyle = '#f7f1e3'; g.fillRect(0, 0, 800, 430);
      g.lineWidth = 8; g.lineCap = 'round'; g.font = 'bold 25px sans-serif';
      const red = '#d3473f', blue = '#3574b6', green = '#4b8c5b';
      g.strokeStyle = red; g.beginPath(); g.moveTo(40, 80); g.lineTo(760, 80); g.stroke();
      g.fillStyle = red; g.fillText('火线 L', 42, 55);
      g.strokeStyle = blue; g.beginPath(); g.moveTo(40, 350); g.lineTo(760, 350); g.stroke(); g.fillStyle = blue; g.fillText('零线 N', 42, 388);
      g.strokeStyle = green; g.beginPath(); g.moveTo(40, 210); g.lineTo(220, 210); g.stroke(); g.fillStyle = green; g.fillText('地线 PE', 42, 195);
      const swX = 270, lampX = 460, socketX = 650;
      g.strokeStyle = red; g.beginPath(); g.moveTo(160, 80); g.lineTo(swX, 80); g.stroke();
      if (S.variant === 'switchNeutral') { g.beginPath(); g.moveTo(160, 80); g.lineTo(lampX, 80); g.stroke(); g.beginPath(); g.moveTo(swX, 350); g.lineTo(swX, 145); g.stroke(); }
      else { g.beginPath(); g.moveTo(swX, 80); g.lineTo(swX, 145); g.stroke(); }
      g.strokeStyle = '#38434a'; g.lineWidth = 7; g.beginPath(); g.moveTo(swX - 28, 160); g.lineTo(swX + 25, 128); g.stroke(); g.fillStyle = '#38434a'; g.fillText('开关 S', swX - 42, 198);
      g.lineWidth = 8; g.strokeStyle = red; g.beginPath(); g.moveTo(swX, S.variant === 'switchNeutral' ? 160 : 145); g.lineTo(lampX, 210); g.stroke(); g.strokeStyle = blue; g.beginPath(); g.moveTo(lampX, 350); g.lineTo(lampX, 210); g.stroke();
      g.beginPath(); g.arc(lampX, 210, 42, 0, Math.PI * 2); g.strokeStyle = '#38434a'; g.lineWidth = 7; g.stroke(); g.beginPath(); g.moveTo(lampX - 30, 180); g.lineTo(lampX + 30, 240); g.moveTo(lampX + 30, 180); g.lineTo(lampX - 30, 240); g.stroke(); g.fillStyle = '#38434a'; g.fillText('照明灯', lampX - 52, 282);
      if (S.variant === 'series') { g.strokeStyle = red; g.beginPath(); g.moveTo(lampX, 210); g.lineTo(socketX, 210); g.lineTo(socketX, 350); g.stroke(); }
      else { g.strokeStyle = red; g.beginPath(); g.moveTo(430, 80); g.lineTo(socketX, 80); g.lineTo(socketX, 155); g.stroke(); g.strokeStyle = blue; g.beginPath(); g.moveTo(socketX, 350); g.lineTo(socketX, 305); g.stroke(); if (S.variant !== 'noGround') { g.strokeStyle = green; g.beginPath(); g.moveTo(220, 210); g.lineTo(socketX, 210); g.lineTo(socketX, 255); g.stroke(); } }
      g.strokeStyle = '#38434a'; g.lineWidth = 6; g.strokeRect(socketX - 45, 150, 90, 160); g.fillStyle = '#38434a'; g.fillText('三孔插座', socketX - 62, 342);
      g.fillStyle = S.variant === 'correct' ? '#247746' : '#b03c34'; g.font = 'bold 28px sans-serif'; g.fillText(VARIANTS.find((v) => v.id === S.variant).name, 40, 422);
      tex.needsUpdate = true;
    };
    const choose = (id) => { S.variant = id; S.tested.add(id); draw(); const verdict = wiringVerdict(id); U?.status?.(`${verdict.safe ? '✓' : '✗'} ${verdict.reason}`); if (verdict.safe && S.tested.size >= 3) U.unlock?.(); if (tb && !S.rows?.includes(id)) { S.rows ??= []; S.rows.push(id); tb.add([VARIANTS.find((v) => v.id === id).name, verdict.safe ? '安全' : '不安全', verdict.reason]); } U?.need?.(`已检查 ${S.tested.size}/3 个以上方案；找出安全方案并说明原因。`); };
    const pointer = { down(ray) { if (ray.intersectObjects([frame, board], true).length) { const ids = VARIANTS.map((v) => v.id); choose(ids[(ids.indexOf(S.variant) + 1) % ids.length]); return true; } return false; }, move(ray) { document.getElementById('c').style.cursor = ray.intersectObjects([frame, board], true).length ? 'pointer' : ''; return false; }, up() { return false; } };
    draw();
    return {
      group, size: { w: 0.76, d: 0.16, h: 0.52 }, view: { elev: 6, azim: 0, lookY: 0.5, margin: 1.2 }, pointer,
      mount(ui) {
        U = { status: (m) => ui.status(m), need: (m) => ui.need?.(m), unlock: () => ui.unlock?.() };
        const vB = buttons(VARIANTS.map((v) => ({ text: v.name, ghost: true, onClick: () => choose(v.id) })));
        const reset = buttons([{ text: '全部重来', ghost: true, onClick: () => { S.tested = new Set(); S.rows = []; tb.clear(); S.variant = 'correct'; draw(); ui.need?.('检查至少 3 个方案，找出安全设计'); ui.status('点方案或画面切换接线。'); } }]);
        ui.controls.append(note('逐个检查接线方案；点击画面也可切换下一方案。'), vB.el, reset.el);
        tb = table(['方案', '判断', '原因']); ui.data.append(tb.el, note('家庭电路必须由专业人员按要求施工；模型用于理解开关控火线、用电器并联和接地保护。'));
        ui.status('当前显示方案 A，点其他方案检查是否安全。'); ui.need?.('检查至少 3 个方案，找出安全设计');
      },
      update() {}, dispose() { document.getElementById('c').style.cursor = ''; }, debug: { S, choose },
    };
  },
};