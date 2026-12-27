// 图6.4-3 密度的应用：用电子秤测质量、排水法测体积，再由 ρ=m/V 鉴别饰品材质。
import * as THREE from 'three';
import { buttons, note, table, h } from './kit/ui.js';
import { canvasTex } from './kit/props.js';
import { paint, inked, hull } from '../live/ink.js';
import { density, identifyMetal, readingAfterSample, readingChoices } from './kit/densityIdentify.js';

const SAMPLES = [
  { id: 'silver', name: '银色手镯', mass: 63.0, rho: 10.5, color: 0xd9e0e6, shape: 'ring' },
  { id: 'copper', name: '红铜色手镯', mass: 52.8, rho: 8.8, color: 0xc77a4a, shape: 'ring' },
  { id: 'aluminum', name: '轻质挂件', mass: 10.8, rho: 2.7, color: 0xc5cbd2, shape: 'tag' },
];
const INITIAL_ML = 40;

export default {
  id: 'identify',
  fig: '图6.4-3',
  title: '密度的应用：鉴别银饰品',
  stampText: '密度鉴别',
  predict: {
    q: '一件饰品测得质量 52.8 g，体积 6 cm³；纯银的密度约 10.5 g/cm³。<br>它能仅凭这组数据判为纯银吗？',
    hint: '先算一算它的密度，再和银比较',
    options: ['能，它就是纯银', '不能，它的密度明显小于银', '无法计算它的密度'],
    answer: 1,
  },
  conclusion: {
    quote: '不同物质的密度一般不同，可以根据密度来鉴别物质。',
    formula: '<i>ρ</i> = <i>m</i> / <i>V</i>',
    why: '银色手镯测得 m=63.0 g、体积增加 6.0 cm³，密度约 10.5 g/cm³，与银相符；红铜色手镯密度约 8.8 g/cm³，轻质挂件约 2.7 g/cm³，都不是银。密度鉴别需要质量和体积都测准，且只能说“可能是”，因为合金或用其他方法制成的仿制品也可能有相近密度。',
    src: '课本第154页 · 第六章 第4节 密度的应用',
  },

  create({ tag }) {
    const group = new THREE.Group();
    const bench = (x, w, d, color = 0xd8c7aa) => {
      const mesh = inked(new THREE.Mesh(new THREE.BoxGeometry(w, 0.008, d), paint(color)), { width: 0.8 });
      mesh.position.set(x, 0.004, 0);
      group.add(mesh);
      return mesh;
    };
    bench(-0.27, 0.28, 0.26);
    bench(0, 0.22, 0.26);
    bench(0.27, 0.28, 0.26);

    // 电子秤
    const scalePos = new THREE.Vector3(-0.27, 0, -0.01);
    const scale = new THREE.Group();
    scale.position.copy(scalePos);
    const body = inked(new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.024, 0.16), paint(0xe6e8eb)), { width: 1 });
    body.position.y = 0.02;
    const pan = inked(new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.004, 0.1), paint(0xbcc3ca)), { width: 0.8 });
    pan.position.set(0, 0.035, -0.018);
    const lcdTex = canvasTex(256, 80, () => {});
    const lcd = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.032), new THREE.MeshBasicMaterial({ map: lcdTex }));
    lcd.rotation.x = -Math.PI / 2;
    lcd.position.set(0, 0.033, 0.057);
    scale.add(body, pan, lcd);
    group.add(scale);
    const lcdCanvas = lcdTex.image.getContext('2d');
    let lcdMass = -1;
    const drawLcd = (value) => {
      if (value === lcdMass) return;
      lcdMass = value;
      lcdCanvas.fillStyle = '#c7dfc0'; lcdCanvas.fillRect(0, 0, 256, 80);
      lcdCanvas.fillStyle = '#172318'; lcdCanvas.textAlign = 'right'; lcdCanvas.font = 'bold 48px monospace';
      lcdCanvas.fillText(value > 0 ? value.toFixed(1) : '0.0', 188, 58);
      lcdCanvas.font = 'bold 27px sans-serif'; lcdCanvas.fillText('g', 232, 58);
      lcdTex.needsUpdate = true;
    };
    drawLcd(0);
    tag('电子秤', 'pill').loc(group, scalePos.x, 0.06, scalePos.z + 0.095);

    // 量筒与 0～100 mL 刻度
    const cylPos = new THREE.Vector3(0, 0, 0);
    const glassMat = new THREE.MeshLambertMaterial({ color: 0xbfe0e4, transparent: true, opacity: 0.28 });
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.037, 0.037, 0.24, 24, 1, true), glassMat);
    glass.position.set(cylPos.x, 0.125, cylPos.z);
    glass.material.side = THREE.DoubleSide;
    group.add(glass);
    const base = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.012, 24), paint(0xd8e5e8)), { width: 0.8 });
    base.position.set(cylPos.x, 0.006, cylPos.z);
    group.add(base);
    const waterMat = new THREE.MeshLambertMaterial({ color: 0x4d9bd5, transparent: true, opacity: 0.68 });
    const water = new THREE.Mesh(new THREE.CylinderGeometry(0.033, 0.033, 1, 24), waterMat);
    group.add(water);
    const waterTop = 0.238;
    const setWater = (ml) => {
      const height = 0.2 * ml / 100;
      water.scale.y = height;
      water.position.set(cylPos.x, 0.014 + height / 2, cylPos.z);
      water.visible = ml > 0;
    };
    setWater(INITIAL_ML);
    const tickTex = canvasTex(320, 800, (g) => {
      g.clearRect(0, 0, 320, 800);
      g.strokeStyle = '#33414a'; g.fillStyle = '#33414a'; g.font = 'bold 27px sans-serif'; g.textAlign = 'left';
      for (let ml = 0; ml <= 100; ml += 5) {
        const y = 780 - ml * 7.6, major = ml % 10 === 0;
        g.lineWidth = major ? 4 : 2;
        g.beginPath(); g.moveTo(10, y); g.lineTo(major ? 62 : 40, y); g.stroke();
        if (major) g.fillText(String(ml), 75, y + 9);
      }
      g.font = 'bold 25px sans-serif'; g.fillText('mL', 200, 35);
    });
    const ticks = new THREE.Mesh(new THREE.PlaneGeometry(0.088, 0.2105), new THREE.MeshBasicMaterial({ map: tickTex, transparent: true }));
    ticks.position.set(cylPos.x + 0.075, 0.114, 0.075);
    ticks.rotation.y = -0.08;
    group.add(ticks);
    tag('量筒', 'pill').loc(group, cylPos.x, 0.265, cylPos.z);

    // 三件待测物
    const sampleGroups = SAMPLES.map((sample, i) => {
      const g = new THREE.Group();
      if (sample.shape === 'ring') {
        const ring = hull(new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.008, 12, 36), paint(sample.color, { unique: true })), 0.0012);
        ring.rotation.x = Math.PI / 2;
        ring.position.y = 0.008;
        g.add(ring);
      } else {
        const plate = inked(new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.012, 0.045), paint(sample.color, { unique: true })), { width: 1 });
        plate.position.y = 0.008;
        const hole = new THREE.Mesh(new THREE.TorusGeometry(0.008, 0.002, 8, 16), paint(0x5e6b75));
        hole.position.set(-0.022, 0.017, 0);
        hole.rotation.x = Math.PI / 2;
        g.add(plate, hole);
      }
      const home = new THREE.Vector3(0.26, 0.004, -0.07 + i * 0.07);
      g.position.copy(home);
      g.userData = {
        sample, i, home,
        onScale: new THREE.Vector3(scalePos.x, 0.04, scalePos.z - 0.01),
        onCylinder: new THREE.Vector3(cylPos.x, 0.06, cylPos.z),
        targetScale: 1,
      };
      group.add(g);
      return g;
    });
    SAMPLES.forEach((sample, i) => tag(sample.name, 'pill').loc(group, 0.26, 0.045, -0.075 + i * 0.07));

    const S = { active: -1, stage: 'bench', rows: [], round: 0, water: INITIAL_ML };
    let choices = null, currentChoices = [], tb = null, W = null;
    const returnAll = () => {
      S.active = -1; S.stage = 'bench'; S.round++; S.water = INITIAL_ML; setWater(S.water); drawLcd(0); currentChoices = [];
      if (choices) choices.el.hidden = true;
      for (const g of sampleGroups) { g.userData.target = g.userData.home; g.userData.targetScale = 1; }
    };
    for (const g of sampleGroups) { g.userData.target = g.userData.home; g.userData.targetScale = 1; }

    const askReading = (g) => {
      const sample = g.userData.sample;
      currentChoices = readingChoices(INITIAL_ML, sample);
      choices.btns.forEach((btn, i) => { btn.hidden = i >= currentChoices.length; btn.textContent = `液面读数 ${currentChoices[i].toFixed(1)} mL`; });
      choices.el.hidden = false;
      S.round++;
      return currentChoices;
    };

    const pick = (g) => {
      if (!g) return;
      const u = g.userData;
      if (S.active !== u.i) {
        for (const other of sampleGroups) { other.userData.target = other.userData.home; other.userData.targetScale = 1; }
        S.active = u.i; S.stage = 'scale'; S.water = INITIAL_ML; setWater(S.water);
        u.target = u.onScale; u.targetScale = 1; drawLcd(u.sample.mass);
        currentChoices = []; choices.el.hidden = true;
        W.status(`${u.sample.name}放在电子秤上，质量 m = ${u.sample.mass.toFixed(1)} g。再点一次，把它放入量筒。`);
      } else if (S.stage === 'scale') {
        S.stage = 'cylinder'; S.water = readingAfterSample(INITIAL_ML, u.sample.mass, u.sample.rho);
        setWater(S.water); lcdMass = -1; drawLcd(0);
        u.target = u.onCylinder; u.targetScale = 0.65;
        const opts = askReading(g);
        W.status(`${u.sample.name}完全浸没后，水面上升到新刻度。请读出量筒读数。`);
        W.guard?.arm?.();
        void opts;
      } else {
        W.status(`${u.sample.name}已取出，量筒回到原来的水位。可以先记录，或换一件饰品。`);
      }
      S.guard?.check?.();
    };

    const onChoice = (index) => {
      if (!currentChoices.length || S.active < 0 || S.stage !== 'cylinder') return;
      const g = sampleGroups[S.active], sample = g.userData.sample;
      const picked = currentChoices[index];
      const correct = Math.round(readingAfterSample(INITIAL_ML, sample.mass, sample.rho) * 10) / 10;
      if (Math.abs(picked - correct) > 1e-6) {
        W.status(`读数 ${picked.toFixed(1)} mL 不对。量筒每一小格表示 5 mL，先看液面最下面所在刻度，再估计 1 mL 以内。`);
        return;
      }
      choices.el.hidden = true; currentChoices = [];
      const volume = Math.round((correct - INITIAL_ML) * 10) / 10;
      const rho = density(sample.mass, volume);
      const result = identifyMetal(rho);
      if (S.rows.some((row) => row.id === sample.id)) return W.status('这件饰品已经测过了，换一件。');
      S.rows.push({ id: sample.id, rho });
      tb.add([sample.name, sample.mass.toFixed(1), volume.toFixed(1), rho.toFixed(1), result.certain]);
      W.status(`量筒初读数 40.0 mL、末读数 ${correct.toFixed(1)} mL，体积 V = ${volume.toFixed(1)} cm³；ρ = m/V = ${rho.toFixed(1)} g/cm³，${result.certain}。`);
      for (const other of sampleGroups) { other.userData.target = other.userData.home; other.userData.targetScale = 1; }
      S.active = -1; S.stage = 'bench'; S.water = INITIAL_ML; setWater(S.water); drawLcd(0);
      U.need?.(`已测 ${S.rows.length}/3 件；测完三件，比较密度后再判断。`);
      if (S.rows.length >= 3) W.unlock?.();
    };

    const pointer = {
      down(ray) {
        const hit = ray.intersectObjects(sampleGroups.flatMap((g) => g.children), true)[0];
        let obj = hit?.object; while (obj && !obj.userData?.sample) obj = obj.parent;
        if (!obj) return false;
        pick(obj); return true;
      },
      move(ray) {
        const hit = ray.intersectObjects(sampleGroups.flatMap((g) => g.children), true)[0];
        document.getElementById('c').style.cursor = hit ? 'pointer' : '';
        return false;
      },
      up() { return false; },
    };
    const U = { need: null };

    return {
      group,
      size: { w: 0.76, d: 0.35, h: 0.34 },
      view: { elev: 24, azim: 0, lookY: 0.35, margin: 1.16 },
      pointer,
      mount(ui) {
        W = { status: (m) => ui.status(m), unlock: () => ui.unlock?.(), guard: null };
        U.need = (m) => ui.need?.(m);
        choices = buttons([0, 1, 2].map((i) => ({ text: '', ghost: true, onClick: () => onChoice(i) })));
        choices.el.hidden = true;
        tb = table(['饰品', 'm/g', 'V/cm³', 'ρ/(g/cm³)', '判断']);
        const reset = buttons([{ text: '全部重来', ghost: true, onClick: () => { returnAll(); tb.clear(); S.rows = []; ui.need?.('测出 3 件饰品的密度，判断哪件可能是纯银'); } }]);
        ui.controls.append(note('<b>点饰品</b>放上电子秤，再点一次放入量筒；每个物体都完全浸没。测完可再点一次取出。'), choices.el, reset.el);
        ui.data.append(tb.el, note('纯银密度约 10.5 g/cm³。实测密度相近也不能只凭一个数据确定真伪。'));
        ui.status('先点“银色手镯”放到电子秤上读质量。');
        ui.need?.('测出 3 件饰品的密度，判断哪件可能是纯银');
      },
      update() {
        for (const g of sampleGroups) {
          if (g.userData.target) g.position.lerp(g.userData.target, 0.24);
          const scale = THREE.MathUtils.lerp(g.scale.x, g.userData.targetScale, 0.24);
          g.scale.setScalar(scale);
        }
      },
      dispose() { document.getElementById('c').style.cursor = ''; },
      debug: { S, sampleGroups },
    };
  },
};