// 选择性必修第三册第 110–111 页，图 5.2-4 氡的衰变。240 个氡222 核各自有一个随机的衰变时刻，
// 拖时间看它们一个个衰变；每到一个半衰期记一次剩余比例，再和 2^(-t/3.8) 对照。
import * as THREE from 'three';
import { paint, inked } from '../live/ink.js';
import {
  HALF_LIFE_DAYS, MAX_DAYS, SAMPLE_N, HALF_MARKS,
  drawDecayTimes, remainingAt, fractionAt, samplePositions,
} from './kit/halfLife.js';
import { clamp } from './kit/interact.js';
import { chart, table, buttons, seg, slider, readout, note } from './kit/ui.js';

const SPEED = 1.1;                       // 自动计时：每秒走 1.1 d
const NUC_Y = 0.030;                     // 核在盘里的高度
const LIVE = new THREE.Color(0x36b6c6);  // 未衰变的氡核
const DEAD = new THREE.Color(0xb98544);  // 已衰变的钋核
const PLATE = new THREE.Color(0x8d97a6);
const HOT = new THREE.Color(0xff5a1f);
const CURVE = Array.from({ length: 77 }, (_, i) => { const t = +(i * 0.2).toFixed(1); return [t, fractionAt(t)]; });
const goal = '240 个氡222 核，半衰期 3.8 d。每过一个半衰期，剩下的氡怎样变？';

export default {
  id: 'halflife',
  fig: '图5.2-4',
  title: '模拟放射性元素的衰变',
  stampText: '模拟',
  predict: {
    q: '氡222 的半衰期是 3.8 d。经过 7.6 d（两个半衰期），还剩多少氡没有衰变？',
    options: ['原来的 1/2', '原来的 1/4', '原来的 1/8', '全部衰变完'],
    answer: 1,
  },
  conclusion: {
    page: 115, rect: [60, 54, 386, 123],
    quote: '因此，我们可以用“半衰期”来表示放射性元素衰变的快慢。放射性元素的原子核有半数发生衰变所需的时间，叫作这种元素的半衰期（half life）。',
    why: '单个氡核什么时候衰变无法预测，但 240 个核里每过一个 3.8 d 大约剩下一半：3.8 d 约 1/2，7.6 d 约 1/4，11.4 d 约 1/8，15.2 d 约 1/16。升温、加压只改变分子热运动，不改变核内部的衰变快慢。',
    src: '课本第 111 页 · 第五章 第2节 放射性元素的衰变',
  },
  create(ctx) {
    const group = new THREE.Group();
    const positions = samplePositions();

    // 加热板、样品盘、盘沿
    const plateMat = paint(0x8d97a6, { unique: true });
    const plate = inked(new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.006, 0.27), plateMat), { width: 0.6 });
    plate.position.y = 0.003; group.add(plate);
    const tray = inked(new THREE.Mesh(new THREE.BoxGeometry(0.37, 0.016, 0.24), paint(0x33404f)), { width: 0.7 });
    tray.position.y = 0.014; group.add(tray);
    const floor = new THREE.Mesh(new THREE.BoxGeometry(0.352, 0.002, 0.222), paint(0x1f2a36));
    floor.position.y = 0.0225; floor.receiveShadow = true; group.add(floor);
    for (const [w, d, x, z] of [[0.008, 0.24, 0.181, 0], [0.008, 0.24, -0.181, 0], [0.362, 0.008, 0, 0.116], [0.362, 0.008, 0, -0.116]]) {
      const rim = inked(new THREE.Mesh(new THREE.BoxGeometry(w, 0.018, d), paint(0xb08a57)), { width: 0.5 });
      rim.position.set(x, 0.031, z); group.add(rim);
    }
    // 加压用的两块压铁（放在盘沿左右两侧）
    const weights = new THREE.Group();
    for (const x of [-0.181, 0.181]) {
      const w = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.018, 18), paint(0x6e7684)), { width: 0.5 });
      w.position.set(x, 0.049, 0); weights.add(w);
    }
    weights.visible = false; group.add(weights);

    // 240 个核：一个 InstancedMesh，逐个改颜色和大小
    const nuclei = new THREE.InstancedMesh(
      new THREE.SphereGeometry(0.0052, 14, 10),
      new THREE.MeshStandardMaterial({ roughness: 0.42, metalness: 0.08 }),
      SAMPLE_N,
    );
    nuclei.castShadow = true; nuclei.receiveShadow = true;
    nuclei.name = '氡核样品';
    const dummy = new THREE.Object3D();
    for (let i = 0; i < SAMPLE_N; i++) {
      dummy.position.set(positions[i][0], NUC_Y, positions[i][1]);
      dummy.updateMatrix();
      nuclei.setMatrixAt(i, dummy.matrix);
      nuclei.setColorAt(i, LIVE);
    }
    nuclei.instanceMatrix.needsUpdate = true; nuclei.instanceColor.needsUpdate = true;
    group.add(nuclei);

    // 衰变时飞出的 α 粒子（小球，几秒钟后消失）
    const bursts = [];
    for (let i = 0; i < 18; i++) {
      const m = new THREE.Mesh(
        new THREE.SphereGeometry(0.0042, 10, 8),
        new THREE.MeshBasicMaterial({ color: 0xffb347, transparent: true, opacity: 0.95 }),
      );
      m.visible = false; group.add(m);
      bursts.push({ mesh: m, life: 0, vel: new THREE.Vector3() });
    }

    // 模型状态
    let times = drawDecayTimes(SAMPLE_N);
    let t = 0, playing = false, condition = '常温', done = false;
    const records = [];                 // { t, n }
    let ui, timeSlider, condSeg, playBtn, recordBtn, readoutApi, rows, plot;

    const marksDone = () => HALF_MARKS.filter((m) => records.some((r) => Math.abs(r.t - m) < 0.06)).length;
    const countNow = () => remainingAt(times, t);

    function say(html) { ui?.status(html); }

    function renderNuclei() {
      for (let i = 0; i < SAMPLE_N; i++) {
        const dead = times[i] <= t;
        dummy.position.set(positions[i][0], NUC_Y, positions[i][1]);
        dummy.scale.setScalar(dead ? 0.78 : 1);
        dummy.updateMatrix();
        nuclei.setMatrixAt(i, dummy.matrix);
        nuclei.setColorAt(i, dead ? DEAD : LIVE);
      }
      nuclei.instanceMatrix.needsUpdate = true;
      nuclei.instanceColor.needsUpdate = true;
    }

    function refreshReadout() {
      if (!readoutApi) return;
      const n = countNow();
      readoutApi.set('t', t, 1);
      readoutApi.set('n', n, 0);
      readoutApi.set('f', n / SAMPLE_N, 3);
    }

    function drawChart() {
      if (!plot) return;
      plot.series[0].points = done ? CURVE : [];
      plot.series[1].points = records.map((r) => [r.t, r.n / SAMPLE_N]);
      plot.draw();
    }

    function burstAt(i) {
      const b = bursts.find((x) => x.life <= 0);
      if (!b) return;
      b.life = 0.85;
      b.mesh.visible = true;
      b.mesh.position.set(positions[i][0], NUC_Y, positions[i][1]);
      b.mesh.scale.setScalar(1);
      b.mesh.material.opacity = 0.95;
      b.vel.set((Math.random() - 0.5) * 0.10, 0.13 + Math.random() * 0.05, (Math.random() - 0.5) * 0.10);
    }

    function setT(next, animate = false) {
      const prev = t;
      next = clamp(next, 0, MAX_DAYS);
      if (Math.abs(next - prev) < 1e-9) return;
      if (animate && next > prev) {
        let spawned = 0;
        for (let i = 0; i < SAMPLE_N && spawned < 6; i++) {
          if (times[i] > prev && times[i] <= next) { burstAt(i); spawned++; }
        }
      }
      t = next;
      timeSlider?.set(t);
      renderNuclei();
      refreshReadout();
    }

    function syncPlayBtn() { if (playBtn) playBtn.textContent = playing ? '暂停' : '开始计时'; }

    function setCondition(value) {
      condition = value;
      weights.visible = condition === '加压';
      plateMat.color.copy(condition === '加热' ? HOT : PLATE);
      plateMat.emissive.copy(condition === '加热' ? HOT : new THREE.Color(0x000000));
      plateMat.emissiveIntensity = condition === '加热' ? 0.55 : 0;
      guide();
    }

    function guide(prefix = '') {
      if (!ui) return;
      if (done) return say(prefix + '四个点落在同一条 1/2^(t/3.8) 曲线上：每过一个半衰期，剩下的氡约减半。点“去看结论”对照课本原文。');
      if (condition !== '常温') return say(prefix + `${condition}时，同一时刻剩下的氡核数没有变：半衰期由核内部自身决定，跟温度、压强无关。`);
      const next = HALF_MARKS.find((m) => !records.some((r) => Math.abs(r.t - m) < 0.06));
      if (!records.length && t === 0) return say(prefix + '点“开始计时”看 240 个氡核陆续衰变，或直接把时间滑块拖到 3.8 d。');
      if (next != null && Math.abs(t - next) < 0.06) return say(prefix + `现在 t = ${next.toFixed(1)} d（${Math.round(next / HALF_LIFE_DAYS)} 个半衰期），点“记录读数”。`);
      if (next != null) return say(prefix + `把时间滑块拖到 ${next.toFixed(1)} d（${Math.round(next / HALF_LIFE_DAYS)} 个半衰期），再点“记录读数”。`);
      return say(prefix + '记录完成。');
    }

    function record() {
      if (records.some((r) => Math.abs(r.t - t) < 0.05)) { guide('这个时刻已经记过了。'); return; }
      const n = countNow();
      records.push({ t, n });
      rows.add([t.toFixed(1), String(n), (n / SAMPLE_N).toFixed(3)]);
      const line = `已记下：t = ${t.toFixed(1)} d，剩 ${n} 个（${(n / SAMPLE_N * 100).toFixed(0)}%）。`;
      if (!done && marksDone() === HALF_MARKS.length) {
        done = true;
        const summary = HALF_MARKS.map((m) => {
          const r = records.find((x) => Math.abs(x.t - m) < 0.06);
          return `${m.toFixed(1)} d 剩 ${(r.n / SAMPLE_N * 100).toFixed(0)}%`;
        }).join('，');
        ui?.unlock();
        ui?.observePrediction(`本轮四次记录：${summary}。每过一个 3.8 d，剩下的氡约减半。`);
        drawChart();
        guide(line);
        return;
      }
      drawChart();
      guide(line);
    }

    function togglePlay() {
      if (playing) { playing = false; syncPlayBtn(); guide(); return; }
      if (t >= MAX_DAYS) { guide('已经到 15.2 d 了。点“全部重做”换一组新的氡核重来。'); return; }
      playing = true; syncPlayBtn();
      say('正在计时：看小球一个个变成棕色的钋核，橙色的是飞出的 α 粒子。');
    }

    function clearBursts() {
      for (const b of bursts) { b.life = 0; b.mesh.visible = false; }
    }

    function reset() {
      playing = false;
      times = drawDecayTimes(SAMPLE_N);
      t = 0; done = false; records.length = 0;
      clearBursts();
      setCondition('常温');
      condSeg?.set(0);
      timeSlider?.set(0);
      rows?.clear();
      syncPlayBtn();
      renderNuclei();
      refreshReadout();
      drawChart();
      ui?.relock();
      guide();
    }

    // 面板
    timeSlider = slider('时间 t / d', { min: 0, max: MAX_DAYS, step: 0.1, value: 0, fmt: (v) => `${v.toFixed(1)} d`, onInput(v) {
      if (playing) { playing = false; syncPlayBtn(); }
      setT(v);
      guide();
    } });
    condSeg = seg('外部条件', ['常温', '加热', '加压'], (v) => setCondition(v), { value: 0 });
    const btnRow = buttons([
      { text: '开始计时', onClick: togglePlay },
      { text: '记录读数', onClick: record },
      { text: '全部重做', onClick: reset },
    ]);
    playBtn = btnRow.btns[0]; recordBtn = btnRow.btns[1];
    readoutApi = readout([
      { key: 't', label: '时间 t', unit: ' d' },
      { key: 'n', label: '未衰变的氡核', unit: ' 个' },
      { key: 'f', label: '剩余比例 N/N₀' },
    ]);
    rows = table(['t / d', '未衰变的氡核', 'N / N₀']);
    plot = chart({
      x: { min: 0, max: MAX_DAYS, ticks: HALF_MARKS.slice(0, 3), label: 't / d' },
      y: { min: 0, max: 1, ticks: [0, 0.25, 0.5, 0.75, 1], label: 'N / N₀' },
      height: 158,
      series: [
        { color: '#7b8ea3', points: [], line: true, dash: true, width: 3 },
        { color: '#1f6f8b', points: [], dots: true, line: false },
      ],
    });

    renderNuclei();

    return {
      group,
      card: false,
      toggles: [],
      reset,
      size: { w: 0.42, d: 0.28, h: 0.10 },
      view: { elev: 54, azim: 0, margin: 1.06 },
      mount(panel) {
        ui = panel;
        panel.status(goal);
        panel.controls.append(condSeg.el, timeSlider.el, btnRow.el);
        panel.data.append(readoutApi.el, plot.el, rows.el);
        panel.notes.append(
          note('240 个氡222 核排在这个样品盘里，每个核的衰变时刻按半衰期 3.8 d 的指数分布随机抽取。点“开始计时”自动走时，也可以拖滑块或点“记录读数”记下四个半衰期整点。'),
          note('模型只描述大量核的统计规律，不表示某个核会在哪一刻衰变；小球变棕色表示已衰变成钋218，橙色小球表示放出的 α 粒子（示意）。升温、加压只改变显示状态，不改变每个核的衰变时刻。'),
        );
        refreshReadout();
        drawChart();
        guide();
      },
      update(dt) {
        if (playing) {
          const next = Math.min(MAX_DAYS, t + dt * SPEED);
          setT(next, true);
          if (next >= MAX_DAYS) { playing = false; syncPlayBtn(); guide(); }
        }
        for (const b of bursts) {
          if (b.life <= 0) continue;
          b.life -= dt;
          if (b.life <= 0) { b.mesh.visible = false; continue; }
          b.mesh.position.addScaledVector(b.vel, dt);
          b.vel.y -= 0.16 * dt;
          b.mesh.material.opacity = Math.min(0.95, b.life / 0.6);
          b.mesh.scale.setScalar(0.6 + 0.5 * b.life);
        }
      },
      debug: {
        get state() { return { t, condition, playing, done, records: records.length, n: countNow() }; },
        qa: [
          { name: '时间调到 3.8 d', run() { timeSlider.set(3.8, true); if (Math.abs(t - 3.8) > 1e-6) throw Error('滑块未生效'); } },
          { name: '记录第一个点', run() { recordBtn.click(); if (records.length !== 1) throw Error('没有记下'); } },
          { name: '时间调到 7.6 d', run() { timeSlider.set(7.6, true); } },
          { name: '记录第二个点', run() { recordBtn.click(); if (records.length !== 2) throw Error('没有记下'); } },
          { name: '时间调到 11.4 d', run() { timeSlider.set(11.4, true); } },
          { name: '记录第三个点', run() { recordBtn.click(); if (records.length !== 3) throw Error('没有记下'); } },
          { name: '时间调到 15.2 d', run() { timeSlider.set(15.2, true); } },
          { name: '记录第四个点', run() { recordBtn.click(); if (records.length !== 4 || !done) throw Error('四个半衰期未记完'); } },
          { name: '加热样品', run() { condSeg.set(1, true); if (condition !== '加热') throw Error('条件未切换'); } },
          { name: '掀开结论', run() { ui.go(2); ui.el.querySelector('.flap-front').click(); if (!ui.el.querySelector('.flap.open')) throw Error('结论未打开'); } },
        ],
      },
      dispose() {
        nuclei.geometry.dispose();
        nuclei.material.dispose();
        for (const b of bursts) { b.mesh.geometry.dispose(); b.mesh.material.dispose(); }
      },
    };
  },
};
