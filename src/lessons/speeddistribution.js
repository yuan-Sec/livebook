// 选择性必修第三册第 10–11 页，图 1.3-2 氧气分子的速率分布情况。
// 容器里 360 个氧气分子按麦克斯韦速率分布运动；切换 0 ℃ / 100 ℃，比较各速率档占比与平均速率。
import * as THREE from 'three';
import { paint, inked } from '../live/ink.js';
import {
  TEMPS, SPEED_BINS,
  maxwellPdf, sampleVelocities, speedsOf, binPercents, theoryBinPercents, theoryPeakBin,
  meanSpeed, fractionAbove, fractionAboveSample,
} from './kit/gasSpeed.js';
import { chart, table, buttons, seg, readout, note } from './kit/ui.js';

const N = 360;
const TIME_SCALE = 2.2e-4;               // 1 s 动画对应 0.22 ms 真实时间（慢放）
const HALF = { x: 0.152, y: 0.088, z: 0.092 };   // 分子能到达的半宽（离玻璃内壁留一点）
const CENTER = { y: 0.108 };
const R = 0.0030;
const COOL = new THREE.Color(0x3f9fd6), WARM = new THREE.Color(0xef8a3a);
const BINS_LABEL = ['100 以下', '100~200', '200~300', '300~400', '400~500', '500~600', '600~700', '700~800', '800~900', '900 以上'];
const goal = '360 个氧气分子在容器里无规则运动。0 ℃ 和 100 ℃ 的速率分布有什么不同？';

function tempText(T) { return T === TEMPS[0] ? '0 ℃' : '100 ℃'; }

export default {
  id: 'speeddistribution',
  fig: '图1.3-2',
  title: '模拟氧气分子的速率分布',
  stampText: '模拟',
  predict: {
    q: '温度从 0 ℃ 升到 100 ℃，氧气分子的速率分布会怎样变化？',
    options: ['整体向速率大的方向移动，平均速率变大', '分布形状不变，只是分子数变多', '速率小的分子变多，平均速率变小'],
    answer: 0,
  },
  conclusion: {
    page: 15, rect: [60, 496, 250, 744],
    quote: '可以看到，0 ℃和100 ℃氧气分子的速率都呈“中间多、两头少”的分布，但这两个温度下具有最大比例的速率区间是不同的：0 ℃时，速率在300〜400 m/s 的分子最多；100 ℃时，速率在400〜500 m/s的分子最多。100 ℃的氧气，速率大的分子比例较多，其分子的平均速率比0 ℃的大。从这里我们可以直观地体会到温度越高，分子的热运动越剧烈。',
    why: '温度升高，麦克斯韦速率分布整体向速率大的方向移动：峰值区间从 300~400 m/s 移到 400~500 m/s，平均速率从约 425 m/s 增到约 497 m/s。单个分子的速率仍然随机，但大量分子的分布服从统计规律。',
    src: '课本第 11 页 · 第一章 第3节 分子运动速率分布规律',
  },
  create(ctx) {
    const group = new THREE.Group();

    // 底座、玻璃容器
    const base = inked(new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.006, 0.26), paint(0x3a4656)), { width: 0.7 });
    base.position.y = 0.003; group.add(base);
    const glass = new THREE.Mesh(
      new THREE.BoxGeometry(0.34, 0.20, 0.22),
      new THREE.MeshStandardMaterial({ color: 0xbfe3ee, transparent: true, opacity: 0.10, depthWrite: false, roughness: 0.2, metalness: 0 }),
    );
    glass.position.y = 0.105; glass.renderOrder = 1; group.add(glass);
    const edges = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(0.34, 0.20, 0.22)),
      new THREE.LineBasicMaterial({ color: 0x4a6079, transparent: true, opacity: 0.85 }),
    );
    edges.position.y = 0.105; group.add(edges);

    // 分子
    const molecules = new THREE.InstancedMesh(
      new THREE.SphereGeometry(R, 10, 8),
      new THREE.MeshStandardMaterial({ roughness: 0.45, metalness: 0.05 }),
      N,
    );
    molecules.name = '氧气分子';
    const dummy = new THREE.Object3D();
    group.add(molecules);

    // 状态
    const pos = new Float32Array(N * 3);
    let vel = new Float32Array(N * 3);
    let speeds = new Float32Array(N);
    let T = TEMPS[0], done = false, sampleBins = theoryBinPercents(T);
    const records = [];
    let ui, tempSeg, readoutApi, rows, plot, recordBtn, resampleBtn, tempColor = COOL.clone();

    function scatter() {
      for (let i = 0; i < N; i++) {
        pos[3 * i] = (Math.random() * 2 - 1) * HALF.x;
        pos[3 * i + 1] = CENTER.y + (Math.random() * 2 - 1) * HALF.y;
        pos[3 * i + 2] = (Math.random() * 2 - 1) * HALF.z;
      }
    }

    function drawMolecules() {
      for (let i = 0; i < N; i++) {
        dummy.position.set(pos[3 * i], pos[3 * i + 1], pos[3 * i + 2]);
        dummy.updateMatrix();
        molecules.setMatrixAt(i, dummy.matrix);
      }
      molecules.instanceMatrix.needsUpdate = true;
    }

    function tint() {
      const f = (T - TEMPS[0]) / (TEMPS[1] - TEMPS[0]);
      tempColor.copy(COOL).lerp(WARM, f);
      for (let i = 0; i < N; i++) molecules.setColorAt(i, tempColor);
      molecules.instanceColor.needsUpdate = true;
    }

    function sampleStats() {
      speeds = speedsOf(vel);
      sampleBins = binPercents(speeds);
      const mean = speeds.reduce((a, b) => a + b, 0) / N;
      return { mean, above: fractionAboveSample(speeds, 500) };
    }

    function say(html) { ui?.status(html); }

    function refresh() {
      const { mean, above } = sampleStats();
      if (readoutApi) {
        readoutApi.set('T', T - 273.15, 0);
        readoutApi.set('mean', mean, 0);
        readoutApi.set('above', above, 0);
        const peak = theoryPeakBin(T);
        readoutApi.set('peak', BINS_LABEL[peak].replace('~', '~') + ' m/s', 0);
      }
      plot?.draw();
      return { mean, above };
    }

    function drawPlot(g, X, Y) {
      // 本轮 360 个分子的分档占比（柱）
      for (let i = 0; i < sampleBins.length; i++) {
        const lo = SPEED_BINS[i], hi = SPEED_BINS[i + 1];
        const x0 = X(lo) + 2, x1 = X(hi) - 2, y0 = Y(0), y1 = Y(sampleBins[i]);
        g.fillStyle = 'rgba(47,127,158,0.30)';
        g.fillRect(x0, y1, x1 - x0, y0 - y1);
        g.strokeStyle = '#2f7f9e'; g.lineWidth = 1.6;
        g.strokeRect(x0, y1, x1 - x0, y0 - y1);
      }
      // 理论曲线：每 100 m/s 档的占比 = f(v)×100×100%
      g.strokeStyle = '#d4692a'; g.lineWidth = 2.8; g.setLineDash([]);
      g.beginPath();
      for (let v = 0; v <= 1000; v += 10) {
        const pct = 10000 * maxwellPdf(v, T);
        if (v === 0) g.moveTo(X(v), Y(pct)); else g.lineTo(X(v), Y(pct));
      }
      g.stroke();
    }

    function setTemp(index) {
      T = TEMPS[index];
      vel = sampleVelocities(N, T);
      tint();
      refresh();
      guide();
    }

    function resample() {
      vel = sampleVelocities(N, T);
      refresh();
      say(`重新取样：还是 ${N} 个分子、${tempText(T)}，各档占比略有涨落，但“中间多、两头少”的形状不变。`);
    }

    function record() {
      if (records.some((r) => r.T === T)) { say(`${tempText(T)} 已经记过了。切到另一个温度再记。`); return; }
      const { mean, above } = refresh();
      const peak = theoryPeakBin(T);
      records.push({ T, mean, above, peak });
      rows.add([tempText(T), mean.toFixed(0), above.toFixed(0) + '%', BINS_LABEL[peak] + ' m/s']);
      if (!done && records.length === 2) {
        done = true;
        const a = records.find((r) => r.T === TEMPS[0]), b = records.find((r) => r.T === TEMPS[1]);
        ui?.unlock();
        ui?.observePrediction(`本轮实测：0 ℃ 平均速率约 ${a.mean.toFixed(0)} m/s，速率大于 500 m/s 的约占 ${a.above.toFixed(0)}%；100 ℃ 平均速率约 ${b.mean.toFixed(0)} m/s，速率大于 500 m/s 的约占 ${b.above.toFixed(0)}%。温度越高，速率大的分子比例越多。`);
      }
      guide();
    }

    function guide(prefix = '') {
      if (!ui) return;
      if (done) return say(prefix + '两个温度都记下了：温度升高，分布整体向速率大的方向移动，平均速率变大。点“去看结论”对照课本原文。');
      if (records.length === 1) {
        const other = records[0].T === TEMPS[0] ? 1 : 0;
        return say(prefix + `再点上面的“${tempText(TEMPS[other])}”，等分子速率换成新的分布，再点“记录读数”。`);
      }
      if (T === TEMPS[1]) return say(prefix + '100 ℃ 的分布整体向速率大的方向移动了。点“记录读数”记下这个温度。');
      return say(prefix + '看 360 个氧气分子在容器里无规则运动；点上面的“100 ℃”比较速率分布，再分别点“记录读数”。');
    }

    function reset() {
      T = TEMPS[0]; done = false; records.length = 0;
      tempSeg?.set(0);
      scatter();
      vel = sampleVelocities(N, T);
      tint();
      drawMolecules();
      rows?.clear();
      refresh();
      ui?.relock();
      guide();
    }

    tempSeg = seg('温度', ['0 ℃', '100 ℃'], (v, i) => setTemp(i), { value: 0 });
    const btnRow = buttons([
      { text: '记录读数', onClick: record },
      { text: '重新取样', onClick: resample },
      { text: '全部重做', onClick: reset },
    ]);
    recordBtn = btnRow.btns[0]; resampleBtn = btnRow.btns[1];
    readoutApi = readout([
      { key: 'T', label: '温度', unit: ' ℃' },
      { key: 'mean', label: '样本平均速率', unit: ' m/s' },
      { key: 'above', label: '速率>500 m/s 的占比', unit: '%' },
      { key: 'peak', label: '占比最大的区间（模型）' },
    ]);
    rows = table(['温度', '样本平均速率 / (m·s⁻¹)', '速率>500 m/s 占比', '占比最大的区间（模型）']);
    plot = chart({
      x: { min: 0, max: 1000, ticks: [0, 200, 400, 600, 800], label: 'v / (m·s⁻¹)' },
      y: { min: 0, max: 25, ticks: [0, 5, 10, 15, 20], label: '占比 / %' },
      height: 170,
      series: [],
      legend: '<span style="color:#2f7f9e">▮ 本轮 360 个分子</span>　<span style="color:#d4692a">— 麦克斯韦分布（理论）</span>',
    });
    plot.extra = drawPlot;

    scatter();
    vel = sampleVelocities(N, T);
    tint();
    drawMolecules();

    return {
      group,
      card: false,
      toggles: [],
      reset,
      size: { w: 0.40, d: 0.28, h: 0.22 },
      view: { elev: 20, azim: 0, margin: 1.08 },
      mount(panel) {
        ui = panel;
        panel.status(goal);
        panel.controls.append(tempSeg.el, btnRow.el);
        panel.data.append(readoutApi.el, plot.el, rows.el);
        panel.notes.append(
          note('容器里 360 个氧气分子的位置和速度按 0 ℃ 或 100 ℃ 的麦克斯韦速率分布随机抽取；分子间碰撞没有逐个模拟，只保证大量分子的速率服从分布。'),
          note('柱：本轮 360 个分子在每 100 m/s 档里的占比；橙线：同一温度下麦克斯韦分布的理论占比。分子颜色只表示温度（蓝 0 ℃ → 橙 100 ℃），不是速度读数。'),
        );
        refresh();
        guide();
      },
      update(dt) {
        dt = Math.min(dt, 0.05);
        const k = dt * TIME_SCALE;
        for (let i = 0; i < N; i++) {
          let x = pos[3 * i] + vel[3 * i] * k;
          let y = pos[3 * i + 1] + vel[3 * i + 1] * k;
          let z = pos[3 * i + 2] + vel[3 * i + 2] * k;
          if (x > HALF.x) { x = 2 * HALF.x - x; vel[3 * i] = -vel[3 * i]; } else if (x < -HALF.x) { x = -2 * HALF.x - x; vel[3 * i] = -vel[3 * i]; }
          if (y > CENTER.y + HALF.y) { y = 2 * (CENTER.y + HALF.y) - y; vel[3 * i + 1] = -vel[3 * i + 1]; } else if (y < CENTER.y - HALF.y) { y = 2 * (CENTER.y - HALF.y) - y; vel[3 * i + 1] = -vel[3 * i + 1]; }
          if (z > HALF.z) { z = 2 * HALF.z - z; vel[3 * i + 2] = -vel[3 * i + 2]; } else if (z < -HALF.z) { z = -2 * HALF.z - z; vel[3 * i + 2] = -vel[3 * i + 2]; }
          pos[3 * i] = x; pos[3 * i + 1] = y; pos[3 * i + 2] = z;
        }
        drawMolecules();
      },
      debug: {
        get state() { return { T, done, records: records.length, mean: speeds.reduce((a, b) => a + b, 0) / N }; },
        qa: [
          { name: '记录 0 ℃', run() { recordBtn.click(); if (records.length !== 1) throw Error('0 ℃ 未记下'); } },
          { name: '切到 100 ℃', run() { tempSeg.set(1, true); if (T !== TEMPS[1]) throw Error('温度未切换'); } },
          { name: '记录 100 ℃', run() { recordBtn.click(); if (records.length !== 2 || !done) throw Error('100 ℃ 未记下'); } },
          { name: '重新取样', run() { resampleBtn.click(); } },
          { name: '掀开结论', run() { ui.go(2); ui.el.querySelector('.flap-front').click(); if (!ui.el.querySelector('.flap.open')) throw Error('结论未打开'); } },
        ],
      },
      dispose() {
        molecules.geometry.dispose(); molecules.material.dispose();
        glass.geometry.dispose(); glass.material.dispose();
        edges.geometry.dispose(); edges.material.dispose();
      },
    };
  },
};
