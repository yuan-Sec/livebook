// 选择性必修第三册第 71–75 页，图 4.2-1 研究光电效应的电路（结论取图 4.2-2 相关的实验规律）。
// 同一金属换频率测遏止电压，作 Uc–ν 图，从直线斜率得到普朗克常量；光强只改变饱和电流。
import * as THREE from 'three';
import { paint, inked } from '../live/ink.js';
import {
  METALS, NU_MIN, NU_MAX, U_MIN, U_MAX, ISAT_REF,
  photonEnergyEV, cutoffNu14, canEmit, maxKineticEV, stoppingVoltage, photocurrentUA, fitUcLine, lightRGB,
} from './kit/photoelectric.js';
import { chart, table, buttons, seg, slider, readout, note } from './kit/ui.js';

const KX = -0.032, AX = 0.042, DKA = AX - KX, YT = 0.075;   // 阴极、阳极位置（模型坐标，米）
const NPH = 40, NEL = 60;

export default {
  id: 'photoelectric',
  fig: '图4.2-1',
  title: '研究光电效应的规律',
  stampText: '探究',
  predict: {
    q: '用频率不变的光照射同一块金属，只把光强加大一倍，遏止电压 Uc 会怎样变化？',
    options: ['变大', '不变', '变小'],
    answer: 1,
  },
  conclusion: {
    page: 78, rect: [212, 630, 535, 700],
    quote: '这个方程还表明，光电子的最大初动能Ek与入射光的频率v有关，而与光的强弱无关。',
    why: '光电子的最大初动能 Ek ＝ hν － W0，而 eUc ＝ Ek，所以 Uc 只跟频率 ν 和金属逸出功 W0 有关；光强只决定单位时间内逸出的光电子数，也就是饱和电流的大小。对同种金属，Uc–ν 是一条斜率为 h/e 的直线。',
    src: '课本第 74 页 · 第四章 第2节 光电效应',
  },
  create(ctx) {
    const group = new THREE.Group();

    // 底板
    const base = inked(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.006, 0.20), paint(0x394554)), { width: 0.7 });
    base.position.y = 0.003; group.add(base);

    // 真空玻璃管与支架
    const glassMat = new THREE.MeshStandardMaterial({ color: 0xcdeaf5, transparent: true, opacity: 0.16, depthWrite: false, roughness: 0.15 });
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.14, 28, 1, true), glassMat);
    tube.rotation.z = Math.PI / 2; tube.position.set(0, YT, 0); tube.renderOrder = 1; group.add(tube);
    for (const x of [-0.07, 0.07]) {
      const cap = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.033, 0.033, 0.008, 24), paint(0x3b4250)), { width: 0.5 });
      cap.rotation.z = Math.PI / 2; cap.position.set(x, YT, 0); group.add(cap);
    }
    for (const x of [-0.05, 0.05]) {
      const foot = inked(new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.036, 0.034), paint(0x6b7686)), { width: 0.5 });
      foot.position.set(x, 0.024, 0); group.add(foot);
    }
    // 阴极 K（圆片）与阳极 A（圆环）
    const kMat = paint(0xd8b16a, { unique: true });
    const K = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.021, 0.004, 24), kMat);
    K.rotation.z = Math.PI / 2; K.position.set(-0.036, YT, 0); group.add(K);
    const A = inked(new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.0028, 12, 28), paint(0x9aa3b2)), { width: 0.4 });
    A.rotation.y = Math.PI / 2; A.position.set(0.042, YT, 0); group.add(A);

    // 光源灯筒与透镜
    const housing = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.06, 24), paint(0x2f3745)), { width: 0.6 });
    housing.rotation.z = Math.PI / 2; housing.position.set(-0.19, YT, 0); group.add(housing);
    const lampStand = inked(new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.045, 0.05), paint(0x6b7686)), { width: 0.5 });
    lampStand.position.set(-0.19, 0.0285, 0); group.add(lampStand);
    const lensMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.004, 24), lensMat);
    lens.rotation.z = Math.PI / 2; lens.position.set(-0.159, YT, 0); group.add(lens);

    // 光束（从透镜到 K）
    const beamLen = (-0.038) - (-0.156);
    const beamMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide });
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.021, beamLen, 24, 1, true), beamMat);
    beam.rotation.z = Math.PI / 2; beam.position.set((-0.038 + -0.156) / 2, YT, 0); group.add(beam);

    // 光子（沿光束飞行）与光电子（从 K 飞向 A 或被反向电压拉回）
    const photons = new THREE.InstancedMesh(new THREE.SphereGeometry(0.0022, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }), NPH);
    photons.name = '光子';
    group.add(photons);
    const electrons = new THREE.InstancedMesh(new THREE.SphereGeometry(0.0020, 8, 6), new THREE.MeshBasicMaterial({ color: 0x2f8de4 }), NEL);
    electrons.name = '光电子';
    group.add(electrons);

    const phPhase = Float32Array.from({ length: NPH }, (_, i) => i / NPH);
    const phOff = Array.from({ length: NPH }, () => {
      const a = Math.random() * Math.PI * 2, r = Math.random() * 0.012;
      return [Math.cos(a) * r, Math.sin(a) * r];
    });
    const ex = new Float32Array(NEL), ey = new Float32Array(NEL), ez = new Float32Array(NEL);
    const active = new Uint8Array(NEL);
    const dummy = new THREE.Object3D();
    const hide = (mesh, i) => { dummy.position.set(0, -10, 0); dummy.scale.setScalar(0); dummy.updateMatrix(); mesh.setMatrixAt(i, dummy.matrix); dummy.scale.setScalar(1); };

    // 状态
    let metalIdx = 2, W0 = METALS[metalIdx].W0, nu14 = 6.5, intensity = 60, U = 0, mode = 0, done = false;
    const records = [];               // { nu, uc }
    const iuMarks = [];               // { nu, intensity, U, I }
    let emitAcc = 0, readoutApi, plot, rows, ui, metalSeg, freqSlider, intSlider, uSlider, modeSeg, ucBtn;
    let lightCol = new THREE.Color();

    function applyLightLook() {
      const { rgb } = lightRGB(nu14);
      lightCol.setRGB(rgb[0] / 255, rgb[1] / 255, rgb[2] / 255, THREE.SRGBColorSpace);
      lensMat.color.copy(lightCol);
      beamMat.color.copy(lightCol);
      beamMat.opacity = 0.06 + 0.30 * (intensity / 100);
      beam.visible = intensity > 0;
      photons.material.color.copy(lightCol);
      for (let i = 0; i < NPH; i++) hide(photons, i);
      photons.instanceMatrix.needsUpdate = true;
    }

    function currentI() { return photocurrentUA({ W0, nu14, intensity, U }); }

    function refreshReadout() {
      if (!readoutApi) return;
      const rec = records.find((r) => Math.abs(r.nu14 - nu14) < 0.03);
      readoutApi.set('e', photonEnergyEV(nu14), 2);
      readoutApi.set('i', currentI(), 2);
      readoutApi.set('w', W0, 2);
      readoutApi.set('uc', rec ? `${rec.uc.toFixed(2)} V` : (canEmit(W0, nu14) ? '未测' : '不能逸出'), 2);
    }

    function drawIUSeries(g, X, Y) {
      // 当前频率、光强下的 I–U 曲线
      g.strokeStyle = '#2a6f97'; g.lineWidth = 3; g.setLineDash([]);
      g.beginPath();
      for (let u = U_MIN; u <= U_MAX + 1e-6; u += 0.05) {
        const v = photocurrentUA({ W0, nu14, intensity, U: u });
        if (u === U_MIN) g.moveTo(X(u), Y(v)); else g.lineTo(X(u), Y(v));
      }
      g.stroke();
      // 记过的 I–U 点（同频率、同光强）
      g.fillStyle = '#1f6f8b';
      for (const m of iuMarks) {
        if (Math.abs(m.nu - nu14) > 0.02 || Math.abs(m.intensity - intensity) > 1) continue;
        g.beginPath(); g.arc(X(m.U), Y(m.I), 5, 0, Math.PI * 2); g.fill();
      }
      // 当前点
      g.beginPath(); g.arc(X(U), Y(currentI()), 7, 0, Math.PI * 2);
      g.strokeStyle = '#e07a2f'; g.lineWidth = 3; g.stroke();
    }

    function drawUcSeries(g, X, Y) {
      // 理论直线（灰色虚线，参考）
      g.strokeStyle = '#98a5b4'; g.lineWidth = 2.4; g.setLineDash([7, 6]);
      g.beginPath();
      const nuStart = Math.max(NU_MIN, cutoffNu14(W0));
      g.moveTo(X(nuStart), Y(maxKineticEV(W0, nuStart)));
      g.lineTo(X(NU_MAX), Y(maxKineticEV(W0, NU_MAX)));
      g.stroke(); g.setLineDash([]);
      // 拟合直线（学生点）
      const f = fitUcLine(records);
      if (f) {
        g.strokeStyle = '#2a6f97'; g.lineWidth = 2.8;
        g.beginPath();
        g.moveTo(X(NU_MIN), Y(f.slope * NU_MIN + f.intercept));
        g.lineTo(X(NU_MAX), Y(f.slope * NU_MAX + f.intercept));
        g.stroke();
      }
      g.fillStyle = '#1f6f8b';
      for (const r of records) { g.beginPath(); g.arc(X(r.nu14), Y(r.uc), 6.5, 0, Math.PI * 2); g.fill(); }
    }

    function drawChart() { plot?.draw(); }
    plot = chart({
      x: { min: U_MIN, max: U_MAX, ticks: [-2, -1, 0, 1, 2], label: 'U / V' },
      y: { min: 0, max: 9, ticks: [0, 2, 4, 6, 8], label: 'I / μA' },
      height: 158,
      series: [],
    });
    plot.extra = (g, X, Y) => (mode === 0 ? drawIUSeries(g, X, Y) : drawUcSeries(g, X, Y));

    function setMode(i) {
      mode = i;
      plot.x = mode === 0 ? { min: U_MIN, max: U_MAX, ticks: [-2, -1, 0, 1, 2], label: 'U / V' } : { min: NU_MIN, max: NU_MAX, ticks: [4, 6, 8, 10], label: 'ν / (10¹⁴ Hz)' };
      plot.y = mode === 0 ? { min: 0, max: 9, ticks: [0, 2, 4, 6, 8], label: 'I / μA' } : { min: 0, max: 3, ticks: [0, 1, 2], label: 'Uc / V' };
      plot.draw();
      guide();
    }

    function say(html) { ui?.status(html); }

    function guide(prefix = '') {
      if (!ui) return;
      const line = say;
      if (done) {
        const f = fitUcLine(records);
        return line(prefix + `已测 ${records.length} 个频率，Uc 随频率增大而增大。拟合直线斜率对应 h/e ≈ ${f ? (f.h / 1e-34).toFixed(2) : '—'}×10⁻³⁴ J·s，可掀开结论。`);
      }
      if (!canEmit(W0, nu14)) return line(prefix + `频率 ${nu14.toFixed(2)}×10¹⁴ Hz 低于 ${METALS[metalIdx].name} 的截止频率 ${cutoffNu14(W0).toFixed(2)}×10¹⁴ Hz：光再强也没有光电子。把频率调高或换逸出功小的金属。`);
      if (intensity <= 0) return line(prefix + '光强为 0，没有光子打到阴极。把光强调大。');
      if (mode === 0) return line(prefix + `当前光电流 ${currentI().toFixed(2)} μA。把 U 往负方向调，观察电流减小到 0；电流刚消失时的反向电压就是遏止电压。`);
      return line(prefix + `测遏止电压：把 U 调到电流刚消失的反向位置，点“记下遏止电压”。已测 ${records.length} 个频率，再换一个频率测（至少 3 个）。`);
    }

    function setMetal(i) {
      metalIdx = i; W0 = METALS[i].W0;
      const had = records.length > 0;
      records.length = 0; iuMarks.length = 0;
      done = false;
      rows?.clear();
      if (had) say(`已换为${METALS[i].name}，上一金属的记录清空，请重新测。`);
      refreshReadout(); drawChart(); guide();
    }

    function recordIU() {
      iuMarks.push({ nu: nu14, intensity, U, I: currentI() });
      if (mode !== 0) setMode(0);
      drawChart();
      say(`已记下 I–U 图上的一点：U = ${U.toFixed(2)} V，I = ${currentI().toFixed(2)} μA（ν = ${nu14.toFixed(2)}×10¹⁴ Hz，光强 ${intensity}%）。`);
    }

    function recordUc() {
      if (!canEmit(W0, nu14)) { guide('现在测不出遏止电压：'); return; }
      if (intensity <= 0) { say('光强为 0，测不出遏止电压。先把光强调大。'); return; }
      const ucTheory = stoppingVoltage(W0, nu14);
      const diff = U + ucTheory;                 // 与“电流刚消失”的位置差（V）
      if (Math.abs(diff) > 0.06) {
        say(diff > 0
          ? `现在电流还有 ${currentI().toFixed(2)} μA：反向电压还不够，把 U 再往负方向调。`
          : '现在电流早已是 0：反向电压加得过头了，把 U 往 0 的方向回调，找电流刚消失的那一点。');
        return;
      }
      if (records.some((r) => Math.abs(r.nu14 - nu14) < 0.03)) { say('这个频率已经记过遏止电压了。换一个频率再测。'); return; }
      records.push({ nu14, uc: -U });
      rows.add([nu14.toFixed(2), (-U).toFixed(2)]);
      refreshReadout();
      if (!done && records.length >= 3) {
        const f = fitUcLine(records);
        if (f && f.slope > 0.35 && f.slope < 0.48) {
          done = true;
          mode = 1; if (modeSeg) setMode(1);
          ui?.unlock();
          const per = records.map((r) => `ν=${r.nu14.toFixed(2)} 时 Uc=${r.uc.toFixed(2)} V`).join('，');
          ui?.observePrediction(`${per}。同种金属：遏止电压随频率增大而增大，换光强时不变；饱和电流随光强增大。拟合斜率算得 h ≈ ${(f.h / 1e-34).toFixed(2)}×10⁻³⁴ J·s。`);
        }
      }
      drawChart();
      guide(`已记下 ν = ${nu14.toFixed(2)} 时 Uc = ${(-U).toFixed(2)} V。`);
    }

    function reset() {
      metalIdx = 2; W0 = METALS[metalIdx].W0;
      nu14 = 6.5; intensity = 60; U = 0; mode = 0; done = false;
      records.length = 0; iuMarks.length = 0;
      for (let i = 0; i < NEL; i++) { active[i] = 0; hide(electrons, i); }
      electrons.instanceMatrix.needsUpdate = true;
      metalSeg?.set(2); modeSeg?.set(0);
      freqSlider?.set(nu14); intSlider?.set(intensity); uSlider?.set(U);
      applyLightLook();
      rows?.clear();
      refreshReadout(); drawChart();
      ui?.relock();
      guide();
    }

    // 面板控件
    metalSeg = seg('阴极金属（逸出功 W₀ / eV）', METALS.map((m) => `${m.name} ${m.W0.toFixed(2)}`), (v, i) => setMetal(i), { value: 2 });
    freqSlider = slider('入射光频率 ν', { min: NU_MIN, max: NU_MAX, step: 0.05, value: nu14, fmt: (v) => `${v.toFixed(2)} ×10¹⁴ Hz`, onInput(v) { nu14 = v; refreshReadout(); drawChart(); guide(); } });
    intSlider = slider('光强', { min: 0, max: 100, step: 5, value: intensity, fmt: (v) => `${v}%`, onInput(v) { intensity = v; applyLightLook(); refreshReadout(); drawChart(); guide(); } });
    uSlider = slider('电压 U（U>0：A 接正极；U<0：反向电压）', { min: U_MIN, max: U_MAX, step: 0.05, value: U, fmt: (v) => `${v > 0 ? '+' : ''}${v.toFixed(2)} V`, onInput(v) { U = v; refreshReadout(); drawChart(); guide(); } });
    modeSeg = seg('坐标图', ['I–U 曲线', 'Uc–ν 直线'], (v, i) => setMode(i), { value: 0 });
    const btnRow = buttons([
      { text: '记下遏止电压', onClick: recordUc },
      { text: '记录 I–U 点', onClick: recordIU },
      { text: '全部重做', onClick: reset },
    ]);
    ucBtn = btnRow.btns[0];
    readoutApi = readout([
      { key: 'e', label: '光子能量 hν', unit: ' eV' },
      { key: 'i', label: '光电流 I', unit: ' μA' },
      { key: 'w', label: '逸出功 W₀', unit: ' eV' },
      { key: 'uc', label: '遏止电压 Uc' },
    ]);
    rows = table(['ν / (10¹⁴ Hz)', 'Uc / V'], { note: 'Uc 由学生调到电流刚消失时的反向电压读出。' });

    applyLightLook();

    return {
      group,
      card: false,
      toggles: [],
      reset,
      size: { w: 0.44, d: 0.22, h: 0.14 },
      view: { elev: 24, azim: 8, margin: 1.08 },
      mount(panel) {
        ui = panel;
        panel.status(goalText());
        panel.controls.append(metalSeg.el, freqSlider.el, intSlider.el, uSlider.el, modeSeg.el, btnRow.el);
        panel.data.append(readoutApi.el, plot.el, rows.el);
        panel.notes.append(
          note('玻璃管里 K 是阴极、A 是阳极（圆环）。蓝点是逸出的光电子，彩色小点是入射光子；电压为正时 A 吸引电子，电压为负时电子被减速、一部分被拉回 K。'),
          note('模型按爱因斯坦光电效应方程 Ek = hν − W₀：光电子都用最大初动能表示，未模拟动能分布；饱和电流大小与光强的比例及趋近饱和的电压尺度为模型约定。金属逸出功取课本第 73 页表。'),
        );
        refreshReadout();
        drawChart();
        guide();
      },
      update(dt) {
        dt = Math.min(dt, 0.05);
        // 光子沿光束飞
        const activeCount = Math.round((intensity / 100) * NPH);
        for (let i = 0; i < NPH; i++) {
          if (i >= activeCount) { hide(photons, i); continue; }
          phPhase[i] = (phPhase[i] + dt * 0.9) % 1;
          const p = phPhase[i], x = -0.152 + (KX - 0.006 - -0.152) * p;
          const spread = 0.012 + (0.021 - 0.012) * p;
          dummy.position.set(x, YT + phOff[i][0] * (spread / 0.012), phOff[i][1] * (spread / 0.012));
          dummy.scale.setScalar(1);
          dummy.updateMatrix();
          photons.setMatrixAt(i, dummy.matrix);
        }
        photons.instanceMatrix.needsUpdate = true;

        // 光电子发射与运动
        const emit = canEmit(W0, nu14) && intensity > 0;
        if (emit) {
          emitAcc += dt * (intensity / 100) * 110;
          const toSpawn = Math.floor(emitAcc);
          emitAcc -= toSpawn;
          for (let k = 0; k < toSpawn; k++) {
            const j = active.indexOf(0);
            if (j < 0) break;
            const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * 0.015;
            active[j] = 1; ex[j] = KX; ey[j] = YT + Math.cos(a) * r; ez[j] = Math.sin(a) * r;
          }
        }
        const ke0 = maxKineticEV(W0, nu14);
        for (let i = 0; i < NEL; i++) {
          if (!active[i]) { hide(electrons, i); continue; }
          const x = ex[i];
          const ke = ke0 - U * ((x - KX) / DKA);       // 电子从 K 到 x 后剩下的动能（eV）
          const v = 0.05 * Math.sqrt(Math.max(0, ke));
          ex[i] = x + (ke >= 0 ? v : -0.04) * dt;
          if (ex[i] >= AX - 0.002 || ex[i] <= KX - 0.004) { active[i] = 0; hide(electrons, i); continue; }
          dummy.position.set(ex[i], ey[i], ez[i]);
          dummy.scale.setScalar(1);
          dummy.updateMatrix();
          electrons.setMatrixAt(i, dummy.matrix);
        }
        electrons.instanceMatrix.needsUpdate = true;
      },
      debug: {
        get state() { return { W0, nu14, intensity, U, mode, done, records: records.length, I: currentI() }; },
        qa: [
          { name: '光强加大但先看电流为 0 的情况：把频率调到截止频率以下', run() { freqSlider.set(4.5, true); uSlider.set(1, true); intSlider.set(100, true); if (currentI() !== 0) throw Error('低于截止频率仍有电流'); } },
          { name: '调回能逸出的频率 6.5', run() { freqSlider.set(6.5, true); } },
          { name: '把 U 调到第一个遏止电压附近', run() { uSlider.set(-stoppingVoltage(W0, nu14), true); if (Math.abs(U + stoppingVoltage(W0, nu14)) > 0.06) throw Error('电压未到位'); } },
          { name: '记下第一个遏止电压', run() { ucBtn.click(); if (records.length !== 1) throw Error('第一个未记下'); } },
          { name: '测第二个频率 8.0 的遏止电压', run() { freqSlider.set(8.0, true); uSlider.set(-stoppingVoltage(W0, 8.0), true); ucBtn.click(); if (records.length !== 2) throw Error('第二个未记下'); } },
          { name: '测第三个频率 9.5 的遏止电压', run() { freqSlider.set(9.5, true); uSlider.set(-stoppingVoltage(W0, 9.5), true); ucBtn.click(); if (records.length !== 3 || !done) throw Error('第三个未记下'); } },
          { name: '加大光强看饱和电流变大', run() { intSlider.set(100, true); uSlider.set(1, true); if (currentI() < ISAT_REF * 0.8) throw Error('饱和电流未随光强增大'); } },
          { name: '掀开结论', run() { ui.go(2); ui.el.querySelector('.flap-front').click(); if (!ui.el.querySelector('.flap.open')) throw Error('结论未打开'); } },
        ],
      },
      dispose() {
        photons.geometry.dispose(); photons.material.dispose();
        electrons.geometry.dispose(); electrons.material.dispose();
        tube.geometry.dispose(); glassMat.dispose();
        beam.geometry.dispose(); beamMat.dispose();
        lensMat.dispose();
      },
    };

    function goalText() { return '同一金属换不同频率的光测遏止电压 Uc，看它与频率、光强的关系。'; }
  },
};
