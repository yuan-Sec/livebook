// 选择性必修第三册第 50–53 页，图 3.2-4 位置。以汽缸内封闭空气为系统，ΔU = Q + W（课本符号约定）。
// 拖动活塞手柄改变体积（按梯形压强积分累计做功 W），把冷热源拖到缸壁旁传热（累计 Q）；
// 绝热套隔绝大多数传热，压缩同时加热的内能增加可直接与单独做功、单独加热对比。
import * as THREE from 'three';
import { paint, inked } from '../live/ink.js';
import {
  makeGas, stepGas, L_MIN, L_MAX, HEAT_RATE, COOL_RATE, AREA,
} from './kit/firstLaw.js';
import { clamp, draggable } from './kit/interact.js';
import { table, buttons, seg, readout, note } from './kit/ui.js';
import { qaFlow } from './kit/chemlesson.js';

const XL = -0.20, YC = 0.062, ZC = -0.01;        // 左封闭端 x、汽缸轴线高度与 z
const STOVE_PARK = new THREE.Vector3(0.185, 0.015, 0.085);
const STOVE_CONTACT = new THREE.Vector3(-0.03, 0.015, 0.058);   // 贴近汽缸前下壁的位置
const N_MOL = 110;
const GOAL = '以汽缸里的气体为研究对象：先规定符号（外界对气体做功 W>0，气体吸热 Q>0），分别试一试只做功、只传热、又做功又传热，再记几轮验证 ΔU = Q + W。';

export default {
  id: 'firstlaw',
  fig: '图3.2-4',
  title: '探究热力学第一定律',
  stampText: '探究',
  predict: {
    q: '压缩汽缸里的气体，同时给汽缸加热。跟只做同样压缩（不加热）相比，气体的内能怎样变化？',
    options: [
      '增加得更多：内能的增加量等于做功与传入热量的和',
      '一样多：内能只取决于压缩后的体积',
      '更少：加热会抵消压缩做的功',
    ],
    answer: 0,
  },
  conclusion: {
    page: 54,
    rect: [216, 598, 530, 694],
    quote: '也就是说，一个热力学系统的内能变化量等于外界向它传递的热量与外界对它所做的功的和。这个关系叫作热力学第一定律',
    why: '按课本约定：外界对气体做功 W 为正（气体膨胀对外做功时 W 为负）；外界向气体传热 Q 为正（气体向外放热时 Q 为负）。绝热时 Q = 0，只有做功也能改变内能——所以“热”不等于热质流动，而是能量在转移或转化。',
    src: '课本第 50 页 · 第三章 第2节 热力学第一定律',
  },

  create(ctx) {
    const group = new THREE.Group();
    const root = new THREE.Group();
    group.add(root);

    const plate = inked(new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.006, 0.26), paint(0x384654)), { width: 0.6 });
    plate.position.set(-0.02, 0.003, 0); root.add(plate);

    // 两个支承木座（顶面贴着圆筒底部 y = YC - 0.045 = 0.017）
    for (const sx of [XL + 0.02, XL + 0.33]) {
      const block = inked(new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.011, 0.07), paint(0x7b6248)), { width: 0.5 });
      block.position.set(sx, 0.006 + 0.0055, ZC); root.add(block);
    }

    const BARREL_L = 0.37, R_OUT = 0.045;
    const glassMat = new THREE.MeshPhysicalMaterial({ color: 0xdceef4, transparent: true, opacity: 0.16, roughness: 0.08, depthWrite: false });
    const barrelGeo = new THREE.CylinderGeometry(R_OUT, R_OUT, BARREL_L, 40, 1, true);
    const barrelMat = glassMat.clone(); barrelMat.opacity = 0.28;
    const barrel = new THREE.Mesh(barrelGeo, barrelMat);
    barrel.rotation.z = Math.PI / 2; barrel.position.set(XL + BARREL_L / 2, YC, ZC); root.add(barrel);
    const endCap = inked(new THREE.Mesh(new THREE.CylinderGeometry(R_OUT + 0.002, R_OUT + 0.002, 0.008, 36), paint(0x4d5b6a)), { width: 0.6 });
    endCap.rotation.z = Math.PI / 2; endCap.position.set(XL - 0.004, YC, ZC); root.add(endCap);
    // 右端口法兰环（装饰，不挡活塞杆）
    const flange = inked(new THREE.Mesh(new THREE.CylinderGeometry(R_OUT + 0.004, R_OUT + 0.004, 0.01, 36, 1, true), paint(0x4d5b6a)), { width: 0.5 });
    flange.rotation.z = Math.PI / 2; flange.position.set(XL + BARREL_L - 0.005, YC, ZC); root.add(flange);
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(R_OUT + 0.004, R_OUT + 0.004, 0.01, 36, 1, true), paint(0x4d5b6a));
    collar.rotation.z = Math.PI / 2; collar.position.set(XL + 0.005, YC, ZC); root.add(collar);

    // 气体体积（圆柱随活塞长度伸缩）
    const gasMat = new THREE.MeshStandardMaterial({ color: 0x63b8e0, transparent: true, opacity: 0.28, roughness: 0.4, depthWrite: false });
    const gasVol = new THREE.Mesh(new THREE.CylinderGeometry(0.0405, 0.0405, 1, 32), gasMat);
    gasVol.rotation.z = Math.PI / 2; root.add(gasVol);

    // 活塞与拉杆（pistonGroup 原点 = 活塞中心 (xPist, YC, ZC)）
    const pistonGroup = new THREE.Group(); root.add(pistonGroup);
    const head = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.040, 0.040, 0.012, 32), paint(0x5d6d7e)), { width: 0.6 });
    head.rotation.z = Math.PI / 2; pistonGroup.add(head);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.15, 16), paint(0xc2ccd6));
    rod.rotation.z = Math.PI / 2; rod.position.x = 0.078; pistonGroup.add(rod);
    const handle = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.058, 24), paint(0xe07b28)), { width: 0.6 });
    handle.position.set(0.155, 0, 0); pistonGroup.add(handle);

    // 绝热半壳套（盖住后半缸壁，不挡正面视线；绝热关闭时退到后方）
    const jacketGeo = new THREE.CylinderGeometry(0.052, 0.052, 0.25, 36, 1, true, Math.PI / 2, Math.PI);
    const jacketMat = new THREE.MeshStandardMaterial({ color: 0xd98a3c, roughness: 0.7, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false });
    const jacket = new THREE.Mesh(jacketGeo, jacketMat);
    jacket.rotation.z = Math.PI / 2;
    jacket.position.set(XL + 0.15, YC, ZC - 0.08); root.add(jacket);

    // 绝热闸刀开关（固定在左前方台面上，点一下切换套上/取下）
    const swBase = inked(new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.008, 0.024), paint(0x596675)), { width: 0.5 });
    swBase.position.set(XL - 0.025, 0.01, 0.085); root.add(swBase);
    const swKnob = inked(new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.026, 0.012), paint(0xc9442f)), { width: 0.5 });
    swKnob.position.set(XL - 0.025, 0.026, 0.085); root.add(swKnob);

    // 冷热源（可拖动靠近汽缸前下壁传热；切冷源时变蓝色冰袋外观）
    const stoveGroup = new THREE.Group();
    stoveGroup.position.copy(STOVE_PARK); root.add(stoveGroup);
    const stoveBody = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.027, 0.03, 0.02, 28), paint(0xc9412e)), { width: 0.6 });
    stoveGroup.add(stoveBody);
    const flameRing = new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.003, 10, 32), new THREE.MeshStandardMaterial({ color: 0xff8c2a, emissive: 0xff6a00, emissiveIntensity: 0.2 }));
    flameRing.rotation.x = Math.PI / 2; flameRing.position.y = 0.012; stoveGroup.add(flameRing);
    // 冷热源与缸壁之间的传热光带（靠近时亮起）
    const fluxMat = new THREE.MeshBasicMaterial({ color: 0xff9d3c, transparent: true, opacity: 0, depthWrite: false });
    const flux = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1, 12), fluxMat);
    root.add(flux);

    // 压强表（左侧立盘 + 指针，指针角度随压强变化）
    const gaugeX = XL - 0.01, gaugeY = 0.155;
    const gaugePole = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, gaugeY - 0.1, 10), paint(0x6a7785));
    gaugePole.position.set(gaugeX, (gaugeY + 0.1) / 2, ZC - 0.03); root.add(gaugePole);
    const dial = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.008, 32), paint(0xf3efe4)), { width: 0.6 });
    dial.rotation.x = Math.PI / 2; dial.position.set(gaugeX, gaugeY, ZC - 0.03); root.add(dial);
    const needle = new THREE.Mesh(new THREE.BoxGeometry(0.002, 0.019, 0.002), new THREE.MeshBasicMaterial({ color: 0xc9302c }));
    needle.geometry.translate(0, 0.0085, 0);
    needle.position.set(gaugeX, gaugeY, ZC - 0.025); root.add(needle);

    // 气体分子（在封闭体积内碰撞反弹，速度随 sqrt(T) 变化）
    const molGeo = new THREE.SphereGeometry(0.0019, 8, 6);
    const molMat = new THREE.MeshBasicMaterial({ color: 0x1f5f7d });
    const mols = new THREE.InstancedMesh(molGeo, molMat, N_MOL);
    mols.instanceMatrix.setUsage(THREE.DynamicDrawUsage); root.add(mols);
    const molP = [], molV = [];
    for (let i = 0; i < N_MOL; i++) {
      const a = Math.random() * Math.PI * 2, r = Math.random() * 0.034;
      molP.push(new THREE.Vector3(XL + 0.02 + Math.random() * 0.18, YC + Math.sin(a) * r, ZC + Math.cos(a) * r));
      molV.push(new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize());
    }
    const dummy = new THREE.Object3D();

    const tagPiston = ctx.tag('', 'pill').loc(root, 0, 0.14, ZC);
    const tagHeat = ctx.tag('', 'pill').loc(root, STOVE_CONTACT.x, 0.048, STOVE_CONTACT.z + 0.02);

    // ---------- 状态 ----------
    let gas = makeGas();
    let ui = null, adiabatic = false, coolMode = false;
    let roundW = 0, roundQ = 0, baseU = gas.U;
    let logs = [], done = false;
    let readoutApi, rows, heatSeg, adiabBtn;
    let draggingStove = false, readAcc = 0;

    const xPist = () => XL + gas.l;
    const jacketTargetZ = () => (adiabatic ? ZC : ZC - 0.08);

    function proxFactor() {
      const d = Math.hypot(stoveGroup.position.x - STOVE_CONTACT.x, stoveGroup.position.z - STOVE_CONTACT.z);
      return clamp(1 - d / 0.045, 0, 1);
    }

    function applyHeatPower() {
      const f = proxFactor();
      return (coolMode ? -COOL_RATE : HEAT_RATE) * f;
    }

    function movePistonTo(lTarget) {
      const target = clamp(lTarget, L_MIN, L_MAX);
      const n = Math.max(1, Math.ceil(Math.abs(target - gas.l) / 0.004));
      for (let i = 1; i <= n; i++) {
        const li = gas.l + (target - gas.l) / (n - i + 1);
        const r = stepGas(gas, li, 0, true, 0);   // 拖动位移本身只改变 V，传热在 update 里按时间另算
        gas = r.gas; roundW += r.dW;
      }
      drawReadout();
    }

    function drawReadout() {
      if (!readoutApi) return;
      const dU = gas.U - baseU;
      readoutApi.set('W', roundW, 1); readoutApi.set('Q', roundQ, 1);
      readoutApi.set('dU', dU, 1); readoutApi.set('chk', dU - roundW - roundQ, 1);
      readoutApi.set('T', gas.T - 273.15, 1); readoutApi.set('p', gas.p / 1000, 1);
      readoutApi.set('V', gas.V * 1000, 2);
    }

    function statusText(extra) {
      if (!ui) return;
      const ad = adiabatic ? '已套上绝热套（Q ≈ 0，只试做功）' : '未套绝热套（热源靠近时可传热）';
      ui.status(extra || `<b>${GOAL}</b><br>当前：${ad}；冷热源现在是<b>${coolMode ? '冷源（气体放热 Q < 0）' : '热源（气体吸热 Q > 0）'}</b>。`);
    }

    function recordRound() {
      const dU = gas.U - baseU;
      if (Math.abs(roundW) + Math.abs(roundQ) < 10) {
        statusText('这一轮还没做多少功、也没传多少热。先拖活塞手柄压缩或膨胀气体，或把冷热源拖到汽缸前下方贴近缸壁传热。');
        return;
      }
      const wSum = roundW + roundQ;
      logs.push({ W: roundW, Q: roundQ, dU });
      rows.add([roundW.toFixed(1), roundQ.toFixed(1), (roundW + roundQ).toFixed(1), dU.toFixed(1),
        Math.abs(roundW) < 2 ? '只传热' : Math.abs(roundQ) < 2 ? '只做功（近绝热）' : '做功＋传热']);
      roundW = 0; roundQ = 0; baseU = gas.U;
      drawReadout();
      const hasBoth = logs.some((r) => r.W > 10 && r.Q > 10);
      const types = new Set(logs.map((r) => Math.abs(r.W) < 2 ? 'Q' : Math.abs(r.Q) < 2 ? 'W' : 'WQ'));
      if (!done && logs.length >= 3 && types.size >= 2) {
        done = true;
        ui?.unlock();
        ui?.observePrediction(logs.map((r, i) => `第${i + 1}轮：W=${r.W.toFixed(0)} J，Q=${r.Q.toFixed(0)} J → ΔU=${r.dU.toFixed(0)} J（W+Q=${(r.W + r.Q).toFixed(0)} J）`).join('；') +
          (hasBoth ? '。压缩同时加热时，内能增量等于两者之和，比只做压缩时更多。' : '。每一轮的内能变化都等于 W + Q。'));
      } else {
        statusText(`已结算第 ${logs.length} 轮：本轮 ΔU = ${dU.toFixed(1)} J，W + Q = ${wSum.toFixed(1)} J（新一轮计数已归零，气体状态保留）。${done ? '可以掀开结论了。' : ''}`);
      }
    }

    function reset() {
      gas = makeGas(); roundW = 0; roundQ = 0; baseU = gas.U;
      adiabatic = false; coolMode = false; logs = []; done = false; draggingStove = false;
      stoveGroup.position.copy(STOVE_PARK);
      rows?.clear();
      heatSeg?.set(0); updateAdiabBtn();
      drawReadout(); statusText();
      ui?.relock();
    }

    function updateAdiabBtn() {
      if (adiabBtn) adiabBtn.textContent = adiabatic ? '绝热套：已套上（点一下取下）' : '绝热套：未套（点一下套上）';
    }

    function toggleAdiabatic() {
      adiabatic = !adiabatic; updateAdiabBtn();
      statusText(adiabatic ? '绝热套已套上：隔热后传热 Q ≈ 0。现在压缩或拉活塞，内能的变化就全来自做功 W！' : '绝热套已取下：把冷热源拖到汽缸前下方贴紧，就能对气体传热或放热。');
    }

    const tip = ctx.tag('', 'pill');
    const pointer = draggable(root, [
      {
        obj: handle, anchor: pistonGroup, keepOffset: true, plane: 'xy', offset: ZC,
        hint: '左右拖：推拉活塞做功',
        onDrag(p) { movePistonTo(p.x - XL); },
        onEnd(moved) {
          if (moved) statusText(`拖动结束：本轮累计外界对气体做功 W = ${roundW.toFixed(1)} J。${adiabatic ? '绝热下 W > 0 时温度升高（被压缩发热），W < 0 时温度降低。' : '点“结算并记录本轮”把数据写进表里。'}`);
        },
      },
      {
        obj: stoveBody, anchor: stoveGroup, keepOffset: true, plane: 'xz', offset: STOVE_PARK.y,
        hint: () => (coolMode ? '拖到缸边：让气体向冷源放热' : '拖到缸边：给气体加热'),
        onStart() { draggingStove = true; },
        onDrag(p) {
          stoveGroup.position.set(clamp(p.x, XL - 0.02, 0.23), STOVE_PARK.y, clamp(p.z, -0.02, 0.11));
        },
        onEnd() {
          draggingStove = false;
          const f = proxFactor();
          statusText(f > 0.1
            ? `冷热源贴近汽缸（传热功率约 ${Math.round(Math.abs(applyHeatPower()))} J/s，${coolMode ? '气体放热' : '气体吸热'}）。放一会儿让它传热，再拖远停止。`
            : '冷热源离汽缸较远，基本不传热。把它拖到汽缸正前方带色标记处就能传热。');
        },
      },
    ], {
      tip,
      taps: [
        { obj: swKnob, hint: '点一下：套上 / 取下绝热套', onTap: toggleAdiabatic },
      ],
    });
    const hideTip = () => tip.loc(root, 0, -9, 0);
    const canvas = document.getElementById('c');
    canvas.addEventListener('pointerleave', hideTip);
    reset();

    return {
      group, card: false, toggles: [], reset,
      size: { w: 0.55, d: 0.26, h: 0.19 },
      view: { elev: 25, azim: 6, margin: 1.06 },
      pointer: {
        items: () => pointer.items(),
        down(ray, e) {
          const handled = pointer.down(ray, e);
          if (handled && ui?.step === 0) ui.go(1);
          return handled;
        },
        move: (ray, e) => pointer.move(ray, e),
        up: (ray, e) => pointer.up(ray, e),
      },
      mount(panel) {
        ui = panel;
        panel.status(GOAL);
        heatSeg = seg('桌前的冷热源（拖到缸边生效）', ['热源（Q > 0）', '冷源（Q < 0）'], (_v, i) => {
          coolMode = i === 1;
          stoveBody.material = paint(coolMode ? 0x3f86d6 : 0xc9412e);
          flameRing.material.color.setHex(coolMode ? 0x7fd0ff : 0xff8c2a);
          flameRing.material.emissive.setHex(coolMode ? 0x2c8cff : 0xff6a00);
          tagHeat.text(coolMode ? '冷源（吸热）' : '热源（加热）');
          statusText();
        }, { value: 0 });
        const adiabRow = buttons([{ text: '', onClick: toggleAdiabatic }]);
        adiabBtn = adiabRow.btns[0];
        const bRow = buttons([
          { text: '结算并记录本轮', onClick: recordRound },
          { text: '全部重做', onClick: reset },
        ]);
        panel.controls.append(heatSeg.el, adiabRow.el, bRow.el);
        updateAdiabBtn();
        readoutApi = readout([
          { key: 'W', label: '本轮做功 W', unit: 'J' },
          { key: 'Q', label: '本轮传热 Q', unit: 'J' },
          { key: 'dU', label: '本轮内能变化 ΔU', unit: 'J' },
          { key: 'chk', label: '核对 ΔU − (Q+W)', unit: 'J' },
          { key: 'T', label: '气体温度', unit: '℃' },
          { key: 'p', label: '气体压强', unit: 'kPa' },
          { key: 'V', label: '气体体积', unit: 'L' },
        ]);
        rows = table(['W / J', 'Q / J', 'W+Q / J', 'ΔU / J', '过程']);
        panel.data.append(readoutApi.el, rows.el);
        panel.notes.append(note('符号约定：W > 0 为外界对气体做功，W < 0 为气体对外做功；Q > 0 为气体从外界净吸热，Q < 0 为净放热（未绝热时自动计入向周围环境的散热）。'), buttons([{ text: '回到初始状态重来', onClick: reset }]).el);
        const srcEl = panel.el.querySelector('.answer .src'); if (srcEl) { srcEl.style.minHeight = '64px'; srcEl.style.paddingRight = '76px'; }
        tagHeat.text('热源（加热）');
        drawReadout();
      },
      update(dt) {
        dt = Math.min(dt * (window.__lbTimeScale || 1), 0.2);
        // 传热积分（分小步累加 Q）
        const hp = applyHeatPower() - (adiabatic ? 0 : 0.4 * Math.max(0, gas.T - 300));   // 扣除未绝热时向周围环境的散热，仍全部计入 Q
        if (hp !== 0 && dt > 0) {
          const r = stepGas(gas, gas.l, hp, adiabatic, dt);
          gas = r.gas; roundQ += r.dQ;
        }
        const len = xPist() - XL;
        gasVol.scale.set(1, len, 1);
        gasVol.position.set(XL + len / 2, YC, ZC);
        pistonGroup.position.set(xPist(), YC, ZC);
        jacket.position.z += (jacketTargetZ() - jacket.position.z) * Math.min(1, dt * 8);
        jacketMat.opacity = adiabatic ? 0.62 : 0.22;
        swKnob.position.y = adiabatic ? 0.03 : 0.022;
        swKnob.material = paint(adiabatic ? 0xd98a2b : 0xc9442f);

        // 压强表指针（p 范围约 100–600 kPa → 转角 -120° ~ +120°）
        const pk = gas.p / 1000;
        needle.rotation.set(0, 0, THREE.MathUtils.degToRad(120 - clamp((pk - 100) / 500, 0, 1) * 240));

        // 传热光带与热源颜色反馈
        const pf = proxFactor();
        flux.visible = pf > 0.05;
        fluxMat.opacity = pf * (adiabatic ? 0.12 : 0.55);
        fluxMat.color.setHex(coolMode ? 0x66c6ff : 0xff9d3c);
        const fStart = new THREE.Vector3(stoveGroup.position.x, 0.03, stoveGroup.position.z);
        const fEnd = new THREE.Vector3(STOVE_CONTACT.x, YC - R_OUT + 0.01, ZC + 0.03);
        const fLen = Math.max(0.001, fStart.distanceTo(fEnd));
        flux.scale.set(1, fLen, 1);
        flux.position.copy(fStart).lerp(fEnd, 0.5);
        flux.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), fEnd.clone().sub(fStart).normalize());
        flameRing.material.emissiveIntensity = pf > 0.05 ? 0.4 + pf * 1.5 : 0.15;

        // 分子速度与温度挂钩，在 [XL+0.005, xPist-0.005] 与圆截面内反弹
        const xp = xPist(), v = 0.13 * Math.sqrt(Math.max(20, gas.T) / 300);
        molMat.color.setRGB(0.12 + clamp((gas.T - 300) / 220, 0, 1) * 0.8, 0.37, 0.49 - clamp((gas.T - 300) / 220, 0, 1) * 0.25);
        const R = 0.037;
        for (let i = 0; i < N_MOL; i++) {
          const p = molP[i], d = molV[i];
          d.setLength(v);
          p.addScaledVector(d, dt);
          if (p.x < XL + 0.004) { p.x = XL + 0.004; d.x = Math.abs(d.x) + 0.02; }
          if (p.x > xp - 0.005) { p.x = Math.max(XL + 0.005, xp - 0.005); d.x = -Math.abs(d.x) - 0.02; }
          const dy = p.y - YC, dz = p.z - ZC, r = Math.hypot(dy, dz);
          if (r > R) {
            const ny = dy / r, nz = dz / r;
            p.y = YC + ny * R; p.z = ZC + nz * R;
            const vn = d.y * ny + d.z * nz;
            d.y -= 2 * vn * ny; d.z -= 2 * vn * nz;
          }
          dummy.position.copy(p); dummy.updateMatrix(); mols.setMatrixAt(i, dummy.matrix);
        }
        mols.instanceMatrix.needsUpdate = true;
        tagPiston.text(`T = ${(gas.T - 273.15).toFixed(1)} ℃ · p = ${(gas.p / 1000).toFixed(0)} kPa`);
        if (!ui || ui.step !== 1) return;
        // 读数节流：每 0.12 s 刷新一次面板数字
        readAcc += dt; if (readAcc > 0.12) { readAcc = 0; drawReadout(); }
      },
      debug: {
        get state() { return { l: gas.l, V: gas.V, T: gas.T, p: gas.p, U: gas.U, roundW, roundQ, adiabatic, logs: logs.length, done }; },
        qa: qaFlow(pointer, [
          { name: '套上绝热套（点 3D 闸刀开关）', tap: swKnob },
          { name: '确认绝热状态已开', run() { if (!adiabatic) throw Error('绝热套未打开'); } },
          { name: '绝热下真鼠标向右压缩活塞', drag: handle, to: () => new THREE.Vector3(XL + 0.12, YC, ZC), wait: 1 },
          { name: '压缩后温度升高且 Q=0、ΔU=W', run() {
            if (gas.T <= 300 || Math.abs(roundQ) > 0.5) throw Error(`绝热压缩温度未升高: T=${gas.T}`);
            recordRound();
          } },
          { name: '绝热下拉回活塞（气体膨胀对外做功）', drag: handle, to: () => new THREE.Vector3(XL + 0.26, YC, ZC), wait: 1 },
          { name: '记录膨胀这一轮', run() { recordRound(); } },
          { name: '取下绝热套，让冷热源参与传热', tap: swKnob },
          { name: '确认绝热套已取下', run() { if (adiabatic) throw Error('绝热套未取下'); } },
          { name: '真鼠标把热源拖到汽缸前下方贴近传热', drag: stoveBody, to: () => STOVE_CONTACT.clone(), wait: 2 },
          { name: '让热源持续供热约 4 秒', run() {}, wait: 4, scale: 1 },
          { name: '结算这一轮纯传热（W≈0，Q>0）', run() { recordRound(); } },
          { name: '压缩气体的同时继续加热（课本问题栏目）', drag: handle, to: () => new THREE.Vector3(XL + 0.13, YC, ZC), wait: 1 },
          { name: '保持接触再加热并结算，应解锁结论', run() { recordRound(); if (!done) throw Error('未满足解锁条件'); } },
          { name: '掀开课本结论', run() { ui.go(2); ui.el.querySelector('.flap-front').click(); if (!ui.el.querySelector('.flap.open')) throw Error('结论未打开'); } },
        ]),
      },
      dispose() {
        canvas.removeEventListener('pointerleave', hideTip);
        pointer.dispose();
        molGeo.dispose(); molMat.dispose(); glassMat.dispose(); gasMat.dispose(); jacketGeo.dispose(); jacketMat.dispose(); barrelGeo.dispose();
      },
    };
  },
};
