// 选择性必修第三册第 85–89 页，图 4.4-6 氢原子能级图。能级 Eₙ = −13.6/n² eV，跃迁频率条件 hν = Eₙ − Eₘ。
// 左侧 3D 原子与六层轨道；右侧分光屏（Canvas 贴图）实时画严格按比例的能量能级图与已收集的亮线光谱。
// 拖动“入射光子球”射向原子（或点面板按钮发射）：只有光子能量恰等于两能级之差才被吸收，否则光子原样穿过。
import * as THREE from 'three';
import { paint, inked } from '../live/ink.js';
import {
  E1, HC, MAX_N, energyEV, transition, absorbPhoton, wavelengthRGB, rgbCss, BALMER_LINES, isVisible, seriesOf,
} from './kit/bohr.js';
import { clamp, draggable } from './kit/interact.js';
import { buttons, seg, slider, readout, table } from './kit/ui.js';
import { qaFlow } from './kit/chemlesson.js';

const AX = -0.11, AY = 0.105, AZ = 0;
const R_ORB = (n) => (n === Infinity ? 0.172 : 0.024 + 0.025 * (n - 1));   // 轨道间距示意（不等比，屏上能级图严格按比例）
const LAUNCH = new THREE.Vector3(-0.295, AY, 0);
const N_ORBIT_LINES = [1, 2, 3, 4, 5, 6, Infinity];
const BALMER_NAMES = { '3-2': 'Hα', '4-2': 'Hβ', '5-2': 'Hγ', '6-2': 'Hδ' };
const GOAL = '用光子激发氢原子，再让它跃迁到低能级发光。试着把入射光子能量从 10.20 eV 改到 10.00 eV 或 10.50 eV 看吸收规律；集齐巴耳末系 4 条可见谱线（跃迁到 n=2）即可掀开结论。';

export default {
  id: 'bohratom',
  fig: '图4.4-6',
  title: '氢原子能级与光谱',
  stampText: '模拟',
  predict: {
    q: '基态氢原子（E₁ = −13.6 eV）受到能量为 10.0 eV 的光子照射（升到 n=2 需 10.2 eV），会发生什么？',
    options: [
      '吸收 10.0 eV 里的 10.0 eV 先升到半途，剩下的以后再补',
      '电子先升到 n=2 再到一半停下，退回到 n=1 并放出一点热',
      '完全不吸收这个光子：只有能量恰等于两能级之差的 photon 才能被吸收',
    ].map((s) => s.replace(' photon', '光子')),
    answer: 2,
  },
  conclusion: {
    page: 93,
    rect: [63, 56, 379, 119],
    quote: '由于原子的能级是分立的，所以放出的光子的能量也是分立的。因此，原子的发射光谱只有一些分立的亮线。',
    why: '玻尔频率条件 hν = Eₙ − Eₘ：能级 Eₙ 分立，所以吸收和放出的光子能量都只能取特定值。落到 n=2 的 3→2、4→2、5→2、6→2 四条跃迁发出可见光（巴耳末系）；落到 n=1 是紫外区赖曼系，落到 n=3 是红外区帕邢系。',
    src: '课本第 89 页 · 第四章 第4节 氢原子光谱和玻尔的原子模型',
  },

  create(ctx) {
    const group = new THREE.Group();
    const root = new THREE.Group();
    group.add(root);

    const plate = inked(new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.006, 0.30), paint(0x354352)), { width: 0.6 });
    plate.position.set(-0.015, 0.003, 0); root.add(plate);

    // 原子核 + 光晕
    const nucleus = inked(new THREE.Mesh(new THREE.SphereGeometry(0.009, 24, 18), new THREE.MeshStandardMaterial({ color: 0xe04335, emissive: 0x8a1c10, emissiveIntensity: 0.45, roughness: 0.35 })), { width: 0.4 });
    nucleus.position.set(AX, AY, AZ); root.add(nucleus);
    // 底座细立柱（从台板托住原子展示架底座，示意原子位置）
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.018, 0.006, 20), paint(0x6d7b8a));
    ped.position.set(AX, 0.009, AZ); root.add(ped);

    // 六层轨道环 + 轨道编号小珠
    const ringMeshes = [];
    for (let n = 1; n <= MAX_N; n++) {
      const m = new THREE.Mesh(new THREE.TorusGeometry(R_ORB(n), n === 1 ? 0.0014 : 0.0009, 8, 96), new THREE.MeshBasicMaterial({ color: 0x5f7d95, transparent: true, opacity: 0.45 }));
      m.rotation.x = Math.PI / 2; m.position.set(AX, AY, AZ); root.add(m);
      ringMeshes.push(m);
    }
    // 运动电子
    const electron = new THREE.Mesh(new THREE.SphereGeometry(0.0062, 20, 14), new THREE.MeshStandardMaterial({ color: 0x7ef0ff, emissive: 0x2bd6ff, emissiveIntensity: 1.2, roughness: 0.2 }));
    root.add(electron);
    const electronGlow = new THREE.Mesh(new THREE.SphereGeometry(0.011, 16, 12), new THREE.MeshBasicMaterial({ color: 0x5ce8ff, transparent: true, opacity: 0.22, depthWrite: false }));
    electron.add(electronGlow);

    // 可拖入射光子球（与发射出的飞行光子分开：飞行用 flyBall，发射后光子球回到发射架原位）
    const launcher = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.024, 0.022, 24), paint(0x64748b)), { width: 0.5 });
    launcher.position.set(LAUNCH.x - 0.012, 0.017, LAUNCH.z); root.add(launcher);
    const postH = AY - 0.010 - 0.024;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.0028, 0.0035, postH, 12), paint(0x8d9aa8));
    post.position.set(LAUNCH.x - 0.008, 0.024 + postH / 2, LAUNCH.z); root.add(post);
    const cup = new THREE.Mesh(new THREE.TorusGeometry(0.0115, 0.0022, 8, 28), paint(0x8d9aa8));
    cup.rotation.x = Math.PI / 2; cup.position.set(LAUNCH.x, AY - 0.0085, LAUNCH.z); root.add(cup);
    const photonMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.85, roughness: 0.25 });
    const photonBall = inked(new THREE.Mesh(new THREE.SphereGeometry(0.0105, 24, 18), photonMat), { width: 0.5 });
    photonBall.position.copy(LAUNCH); root.add(photonBall);
    const flyMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const flyBall = new THREE.Mesh(new THREE.SphereGeometry(0.0085, 20, 14), flyMat);
    flyBall.visible = false; root.add(flyBall);
    // 跃迁光束连线（当前电子轨道到目标轨道的径向光线示意）
    const linkGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
    const linkMat = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 });
    const linkLine = new THREE.Line(linkGeo, linkMat); root.add(linkLine);

    // 右侧分光屏：深色背板 + Canvas 贴图平面
    const frame = inked(new THREE.Mesh(new THREE.BoxGeometry(0.236, 0.24, 0.008), paint(0x2b3642)), { width: 0.5 });
    frame.position.set(0.165, 0.126, -0.023); root.add(frame);
    const scCanvas = document.createElement('canvas');
    scCanvas.width = 680; scCanvas.height = 680;
    const sg = scCanvas.getContext('2d');
    const scTex = new THREE.CanvasTexture(scCanvas);
    scTex.colorSpace = THREE.SRGBColorSpace;
    const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.222, 0.222), new THREE.MeshBasicMaterial({ map: scTex }));
    screenMesh.position.set(0.165, 0.126, -0.0185); root.add(screenMesh);

    const tagAtom = ctx.tag('', 'pill').loc(root, AX, AY + 0.20, AZ);

    // ---------- 状态 ----------
    let ui = null, currentN = 1, photonEV = 10.2, elecAngle = 0, done = false;
    let emitted = new Map(), logs = [], lastJump = null, flash = 0, msg = '';
    let photonSlider, targetSeg, readoutApi, rows;
    const shot = { active: false, t: 0, from: new THREE.Vector3(), target: new THREE.Vector3(AX, AY, AZ), ev: 10.2, dur: 0.42 };
    const respawn = { timer: 0 };

    function photonRGB(ev) {
      const nm = HC / ev;
      return { nm, rgb: wavelengthRGB(nm) };
    }

    function syncPhotonLook() {
      const { rgb } = photonRGB(photonEV);
      photonMat.color.setRGB(rgb[0] / 255, rgb[1] / 255, rgb[2] / 255);
      photonMat.emissive.setRGB(rgb[0] / 255, rgb[1] / 255, rgb[2] / 255);
      flyMat.color.setRGB(rgb[0] / 255, rgb[1] / 255, rgb[2] / 255);
    }

    function nextLevelsHint(fromN) {
      if (fromN === Infinity) return '';
      const ns = [];
      for (let n = fromN + 1; n <= MAX_N && ns.length < 2; n++) ns.push(`升到 n=${n} 需 ${(energyEV(n) - energyEV(fromN)).toFixed(2)} eV`);
      return ns.join('，');
    }

    function fmtLam(nm) {
      return nm < 1000 ? `${nm.toFixed(1)} nm` : `${(nm / 1000).toFixed(2)} μm`;
    }

    function describeTransition(tr) {
      const name = BALMER_NAMES[`${tr.from}-${tr.to}`];
      return `${tr.from === Infinity ? '自由电子复合' : `n=${tr.from}→${tr.to}`}：放出 ${tr.dE.toFixed(2)} eV 光子，波长 ${fmtLam(tr.nm)}${name ? `（${name}）` : ''}，属${tr.series}${tr.visible ? '' : '（不可见光）'}`;
    }

    function finishTransition(tr) {
      currentN = tr.to;
      lastJump = tr; flash = 1;
      const key = `${tr.from}-${tr.to}`;
      if (tr.visible) emitted.set(key, tr);
      const line = describeTransition(tr);
      logs.push({ text: `${tr.from === Infinity ? '∞' : tr.from}→${tr.to}`, ev: tr.dE.toFixed(2), lam: fmtLam(tr.nm), kind: `${tr.series}${tr.visible ? '' : '（不可见）'}` });
      rows?.add([`${tr.from === Infinity ? '∞' : tr.from} → ${tr.to}`, tr.dE.toFixed(2), fmtLam(tr.nm), `${tr.series}${tr.visible ? '' : '（不可见）'}`]);
      const got = BALMER_LINES.filter((t) => emitted.has(`${t.from}-${t.to}`)).length;
      msg = line + (tr.visible ? '，已在光谱屏点亮一条亮线！' : '（这条不在可见光区，肉眼看不见，记入表格）。');
      msg += ` 已集齐巴耳末系可见谱线 ${got}/4 条。`;
      checkDone(got);
      redrawScreen(); refreshReadout(); guide();
    }

    function checkDone(got) {
      const nGot = got ?? BALMER_LINES.filter((t) => emitted.has(`${t.from}-${t.to}`)).length;
      if (!done && nGot >= 4) {
        done = true;
        ui?.unlock();
        ui?.observePrediction(`本轮发光实测：${BALMER_LINES.map((t) => `${t.from}→2 发出 ${t.nm.toFixed(1)} nm（${t.dE.toFixed(2)} eV）`).join('，')}。波长由能级差决定，与光强无关，只出现这 4 条可见亮线。`);
      }
    }

    function resolvePhoton(ev) {
      const res = absorbPhoton(currentN, ev);
      if (res) {
        currentN = res.to;
        flash = 1;
        if (res.ionized) {
          msg = `吸收了 ${ev.toFixed(2)} eV 光子：能量超过电离能，电子脱离原子（电离，多余 ${(ev - res.absorbedEV).toFixed(2)} eV 变为电子动能）。现在原子核带正电，选一个能级让自由电子复合发光吧。`;
        } else {
          msg = `吸收了能量为 ${ev.toFixed(2)} eV 的光子：电子从 n=${res.from} 恰好跃迁到 n=${res.to}（能量差 ${res.absorbedEV.toFixed(2)} eV）。现在处于激发态，不稳定，选一个更低能级让它发光！`;
        }
      } else {
        const lamNm = HC / ev;
        msg = `不吸收：能量为 ${ev.toFixed(2)} eV 的光子直接穿过了原子。能级是分立的，电子只能“整套”吸收恰好等于两能级之差的光子。${nextLevelsHint(currentN) ? '当前可吸收的例如：' + nextLevelsHint(currentN) + '。' : '原子已电离，请选能级让电子复合。'}`;
        void lamNm;
      }
      refreshReadout(); guide();
    }

    function firePhoton(ev = photonEV, startPos = photonBall.position.clone()) {
      if (shot.active) return;
      photonEV = ev; photonSlider?.set(photonEV, true);
      photonBall.visible = false;
      shot.active = true; shot.t = 0; shot.ev = ev; shot.from.copy(startPos);
      shot.resolved = false; shot.passThrough = false; shot.passT = 0;
      flyBall.position.copy(startPos); flyBall.visible = true;
      const { rgb } = photonRGB(ev); flyMat.color.setRGB(rgb[0] / 255, rgb[1] / 255, rgb[2] / 255);
    }

    function jumpTo(toN) {
      if (toN === currentN) { msg = `电子已经处在 n=${toN}，能量相同不会辐射光子。`; guide(); return; }
      if (toN > currentN) {
        msg = `从 n=${currentN} 到 n=${toN} 是由低往高跃迁，必须吸收能量，不会自发发生。请用能量为 ${(energyEV(toN) - energyEV(currentN)).toFixed(2)} eV 的光子照射。`;
        guide(); return;
      }
      const tr = transition(currentN, toN);
      if (!tr) return;
      const { rgb } = { rgb: wavelengthRGB(tr.nm) };
      linkMat.color.setRGB(rgb[0] / 255, rgb[1] / 255, rgb[2] / 255); linkMat.opacity = 1;
      const p1 = new THREE.Vector3(AX + R_ORB(currentN), AY, AZ + R_ORB(currentN));
      const p2 = new THREE.Vector3(AX + R_ORB(toN), AY, AZ + R_ORB(toN));
      linkGeo.setFromPoints([p1, p2]);
      finishTransition(tr);
    }

    function clearSpectra() {
      emitted.clear(); logs = [];
      rows?.clear();
      msg = '光谱屏已清空，重新收集谱线。原子当前状态不变。';
      redrawScreen(); refreshReadout(); guide();
    }

    function refreshReadout() {
      if (!readoutApi) return;
      readoutApi.set('n', currentN === Infinity ? '电离态（电子已脱离）' : `n = ${currentN}${currentN === 1 ? '（基态）' : '（激发态）'}`);
      readoutApi.set('E', energyEV(currentN), 2);
      const got = BALMER_LINES.filter((t) => emitted.has(`${t.from}-${t.to}`)).length;
      readoutApi.set('got', `${got} / 4 条`);
      readoutApi.set('ev', `${photonEV.toFixed(2)} eV（对应波长 ${fmtLam(HC / photonEV)}）`);
    }

    function guide() {
      if (!ui) return;
      ui.status(msg ? msg : GOAL);
    }

    // ---------- 分光屏绘制（上半：严格按比例能级图；下半：可见光谱亮线） ----------
    function redrawScreen() {
      sg.clearRect(0, 0, 680, 680);
      sg.fillStyle = '#141d26'; sg.fillRect(0, 0, 680, 680);
      sg.strokeStyle = '#2d3e4e'; sg.lineWidth = 3; sg.strokeRect(6, 6, 668, 668);
      sg.fillStyle = '#e9f2fa'; sg.font = 'bold 26px sans-serif'; sg.textAlign = 'left';
      sg.fillText('氢原子能级图（严格按能量比例）', 24, 40);

      const topY = 72, botY = 348, hSpan = botY - topY;
      const Y = (E) => topY + (-E / (-E1)) * hSpan;   // E = -13.6 → botY；E = 0 → topY
      // 能级横线
      for (const n of N_ORBIT_LINES) {
        const E = energyEV(n), y = Y(E);
        const cur = n === currentN;
        sg.strokeStyle = cur ? '#52e0ff' : n === Infinity ? '#6c8296' : '#a9bfd4';
        sg.lineWidth = cur ? 5 : 3;
        sg.beginPath(); sg.moveTo(70, y); sg.lineTo(470, y); sg.stroke();
        if (cur) {
          sg.fillStyle = '#52e0ff'; sg.beginPath(); sg.arc(290, y, 8, 0, Math.PI * 2); sg.fill();
        }
      }
      // 左侧 n 标签（n=4..6 挤在一起：引线错开标注）
      const sideLabel = (text, yLine, yText, color = '#d7e4f2') => {
        sg.strokeStyle = '#556d82'; sg.lineWidth = 2;
        sg.beginPath(); sg.moveTo(472, yLine); sg.lineTo(500, yText - 6); sg.stroke();
        sg.fillStyle = color; sg.font = '20px sans-serif'; sg.textAlign = 'left';
        sg.fillText(text, 506, yText);
      };
      sg.font = 'bold 22px sans-serif';
      sg.fillStyle = currentN === 1 ? '#52e0ff' : '#e6eef7'; sg.textAlign = 'left';
      sg.fillText('n=1  −13.60 eV（基态）', 76, Y(energyEV(1)) - 12);
      sg.fillStyle = currentN === 2 ? '#52e0ff' : '#e6eef7';
      sg.fillText('n=2  −3.40 eV', 76, Y(energyEV(2)) + 30);
      // 高 n 错开标注（右侧均匀排开）
      const stagger = [[3, 104, 108], [4, 136, 138], [5, 164, 166], [6, 192, 192], [Infinity, 66, 66]];
      for (const [n, , yt] of stagger) {
        const txt = n === Infinity ? 'n=∞  0 eV（电离）' : `n=${n}  ${energyEV(n).toFixed(2)} eV`;
        sideLabel(txt, Y(energyEV(n)), yt + 6, currentN === n ? '#52e0ff' : '#d7e4f2');
      }
      // 上次跃迁箭头
      if (lastJump) {
        const y1 = Y(energyEV(lastJump.from)), y2 = Y(energyEV(lastJump.to));
        sg.strokeStyle = rgbCss(wavelengthRGB(lastJump.nm)); sg.fillStyle = sg.strokeStyle; sg.lineWidth = 4;
        const xa = 250;
        sg.beginPath(); sg.moveTo(xa, y1); sg.lineTo(xa, y2); sg.stroke();
        sg.beginPath(); sg.moveTo(xa - 8, y2 - Math.sign(y2 - y1) * 14); sg.lineTo(xa + 8, y2 - Math.sign(y2 - y1) * 14); sg.lineTo(xa, y2); sg.closePath(); sg.fill();
        sg.font = 'bold 20px sans-serif'; sg.textAlign = 'left';
        sg.fillText(`${lastJump.dE.toFixed(2)} eV`, 24, (y1 + y2) / 2 + 6);
      }
      sg.strokeStyle = '#2d3e4e'; sg.lineWidth = 2; sg.beginPath(); sg.moveTo(20, 374); sg.lineTo(660, 374); sg.stroke();
      sg.fillStyle = '#e9f2fa'; sg.font = 'bold 24px sans-serif'; sg.textAlign = 'left';
      sg.fillText('发射光谱（可见区 380–780 nm）', 24, 408);

      // 光谱条
      const sx0 = 56, sx1 = 632, sy0 = 434, sy1 = 526;
      const X = (nm) => sx0 + ((nm - 380) / 400) * (sx1 - sx0);
      const grad = sg.createLinearGradient(sx0, 0, sx1, 0);
      grad.addColorStop(0, '#6b3fa0'); grad.addColorStop(0.2, '#3f6ad8'); grad.addColorStop(0.38, '#2aa876');
      grad.addColorStop(0.56, '#d7c83a'); grad.addColorStop(0.74, '#e06a2b'); grad.addColorStop(1, '#b8292f');
      sg.globalAlpha = 0.22; sg.fillStyle = grad; sg.fillRect(sx0, sy0, sx1 - sx0, sy1 - sy0); sg.globalAlpha = 1;
      sg.strokeStyle = '#3c4f61'; sg.lineWidth = 2; sg.strokeRect(sx0, sy0, sx1 - sx0, sy1 - sy0);
      for (const tr of emitted.values()) {
        if (!tr.visible) continue;
        sg.strokeStyle = rgbCss(wavelengthRGB(tr.nm)); sg.lineWidth = 7;
        sg.shadowColor = sg.strokeStyle; sg.shadowBlur = 16;
        sg.beginPath(); sg.moveTo(X(tr.nm), sy0 - 4); sg.lineTo(X(tr.nm), sy1 + 4); sg.stroke();
        sg.shadowBlur = 0;
        const nmB = BALMER_NAMES[`${tr.from}-${tr.to}`];
        if (nmB) {
          sg.fillStyle = '#ffffff'; sg.font = 'bold 20px sans-serif'; sg.textAlign = 'center';
          sg.fillText(nmB, X(tr.nm), sy0 - 10);
        }
      }
      sg.fillStyle = '#b8c8d8'; sg.font = '20px sans-serif'; sg.textAlign = 'center';
      for (const nm of [400, 500, 600, 700]) {
        sg.fillText(String(nm), X(nm), sy1 + 32);
        sg.strokeStyle = '#7c8fa3'; sg.lineWidth = 2; sg.beginPath(); sg.moveTo(X(nm), sy1); sg.lineTo(X(nm), sy1 + 8); sg.stroke();
      }
      const got = BALMER_LINES.filter((t) => emitted.has(`${t.from}-${t.to}`)).length;
      sg.textAlign = 'left'; sg.fillStyle = '#52e0ff'; sg.font = 'bold 22px sans-serif';
      sg.fillText(`巴耳末可见亮线：${got} / 4（Hα 红 · Hβ 青蓝 · Hγ 蓝紫 · Hδ 紫）`, 30, 614);
      sg.fillStyle = '#8fa3b8'; sg.font = '19px sans-serif';
      sg.fillText('轨道半径在左侧模型为示意间距；能级高度严格按 Eₙ = −13.6/n²', 26, 652);
      scTex.needsUpdate = true;
    }

    function reset() {
      currentN = 1; photonEV = 10.2; emitted.clear(); logs = []; lastJump = null; done = false;
      shot.active = false; flyBall.visible = false; photonBall.visible = true; photonBall.position.copy(LAUNCH);
      photonEV = 10.2; photonSlider?.set(10.2); photonBall.position.copy(LAUNCH);
      syncPhotonLook();
      targetSeg?.set(1);   // 默认目标 n=2（只改高亮，不触发跃迁）
      rows?.clear();
      msg = '';
      redrawScreen(); refreshReadout(); guide();
      ui?.relock();
    }

    const tip = ctx.tag('', 'pill');
    const pointer = draggable(root, [
      {
        obj: photonBall, plane: 'xz', offset: AY,
        hint: () => `把 ${photonEV.toFixed(2)} eV 光子推向原子（松手发射）`,
        onDrag(p) {
          photonBall.position.set(clamp(p.x, -0.32, AX - 0.03), AY, clamp(p.z, -0.06, 0.08));
        },
        onEnd(moved) {
          if (moved) firePhoton(photonEV, photonBall.position.clone());
          else { photonBall.position.copy(LAUNCH); firePhoton(photonEV, LAUNCH.clone()); }
        },
      },
    ], {
      tip,
      taps: [
        { obj: screenMesh, hint: '点一下：清空光谱屏亮线', onTap: clearSpectra },
      ],
    });
    const hideTip = () => tip.loc(root, 0, -9, 0);
    const canvas = document.getElementById('c');
    canvas.addEventListener('pointerleave', hideTip);
    reset();

    return {
      group, card: false, toggles: [], reset,
      size: { w: 0.66, d: 0.31, h: 0.26 },
      view: { elev: 29, azim: 6, margin: 1.06 },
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
        photonSlider = slider('入射光子能量 hν', { min: 0.8, max: 13.6, step: 0.01, value: photonEV, fmt: (v) => `${v.toFixed(2)} eV`, onInput(v) {
          photonEV = v; syncPhotonLook(); refreshReadout();
        } });
        const fireRow = buttons([
          { text: '发射这颗光子', onClick() { firePhoton(photonEV); } },
          { text: '全部重做', onClick: reset },
        ]);
        targetSeg = seg('让它跃迁到（从高往低放光子；电离后选则复合）', ['落到 n=1', '落到 n=2', '落到 n=3', '落到 n=4', '落到 n=5'], (_v, i) => jumpTo(i + 1), { value: 1 });
        panel.controls.append(photonSlider.el, fireRow.el, targetSeg.el);
        readoutApi = readout([
          { key: 'n', label: '电子所在能级', span: true },
          { key: 'E', label: '原子当前能量', unit: 'eV' },
          { key: 'got', label: '巴耳末可见线' },
          { key: 'ev', label: '发射架上光子', span: true },
        ]);
        rows = table(['跃迁（n）', '光子能量 / eV', '波长', '谱系 / 波段']);
        panel.data.append(readoutApi.el, rows.el);
        panel.notes.append(buttons([{ text: '清空光谱屏', onClick: clearSpectra }]).el);
        const srcEl = panel.el.querySelector('.answer .src'); if (srcEl) { srcEl.style.minHeight = '64px'; srcEl.style.paddingRight = '76px'; }
        syncPhotonLook();
        targetSeg.set(1);
        redrawScreen(); refreshReadout();
      },
      update(dt) {
        dt = Math.min(dt * (window.__lbTimeScale || 1), 0.1);
        elecAngle += dt * (currentN === Infinity ? 0.8 : 2.2 / currentN);
        const r = R_ORB(currentN);
        electron.position.set(AX + Math.cos(elecAngle) * r, AY, AZ + Math.sin(elecAngle) * r);
        ringMeshes.forEach((m, i) => {
          const n = i + 1, isCur = n === currentN;
          m.material.color.setHex(isCur ? 0x52e0ff : 0x5f7d95);
          m.material.opacity = isCur ? 0.95 : 0.42;
        });
        // 电子云一闪（跃迁反馈）
        if (flash > 0) { flash = Math.max(0, flash - dt * 2.5); electronGlow.material.opacity = 0.22 + flash * 0.55; electronGlow.scale.setScalar(1 + flash * 0.8); }
        if (linkMat.opacity > 0) { linkMat.opacity = Math.max(0, linkMat.opacity - dt * 1.8); }

        if (shot.active) {
          shot.t += dt;
          const k = Math.min(1, shot.t / shot.dur);
          // 沿直线飞向原子核；若不被吸收，继续穿过原子核再飞 0.14 m 后消失
          const endP = shot.target.clone();
          if (k < 1) flyBall.position.lerpVectors(shot.from, endP, k);
          else {
            if (!shot.resolved) {
              shot.resolved = true;
              const willAbsorb = !!absorbPhoton(currentN, shot.ev);
              if (!willAbsorb) { shot.passThrough = true; shot.passDir = endP.clone().sub(shot.from).normalize(); }
              resolvePhoton(shot.ev);
              if (!shot.passThrough) { shot.active = false; flyBall.visible = false; photonBall.visible = true; photonBall.position.copy(LAUNCH); respawn.timer = 0; }
              else { shot.passT = 0; }
            }
          }
          if (shot.passThrough) {
            shot.passT = (shot.passT || 0) + dt;
            flyBall.position.copy(endP).addScaledVector(shot.passDir, 0.36 * shot.passT);
            if (shot.passT > 0.45) {
              shot.active = false; shot.passThrough = false; flyBall.visible = false;
              photonBall.visible = true; photonBall.position.copy(LAUNCH);
            }
          }
        }
        tagAtom.text(currentN === Infinity ? '氢离子 H⁺（电子已电离）' : `氢原子 · n=${currentN}`);
      },
      debug: {
        get state() { return { currentN, photonEV, emitted: emitted.size, done, shotActive: shot.active, E: energyEV(currentN) }; },
        qa: qaFlow(pointer, [
          { name: '先把 10.20 eV 光子发射出去，从基态激发到 n=2', run() { photonSlider.set(10.2, true); firePhoton(10.2); }, wait: 4 },
          { name: '确认吸收并到了 n=2', run() { if (currentN !== 2) throw Error(`10.2 eV 未吸收到 n=2：当前 n=${currentN}`); } },
          { name: '真鼠标点一下右侧分光屏（试清空功能）', tap: screenMesh },
          { name: '试不匹配的光子（n=2 吸 0.5 eV 应不吸收）', run() { photonSlider.set(0.5, true); firePhoton(0.5); }, wait: 5 },
          { name: '确认 0.5 eV 没被吸收', run() { if (currentN !== 2) throw Error('错误吸收了不匹配的光子'); } },
          { name: '设光子能量 1.89 eV（n=2→n=3）', run() { photonSlider.set(1.89, true); } },
          { name: '真鼠标拖动入射光子球射向原子', drag: photonBall, to: new THREE.Vector3(AX - 0.06, AY, AZ), wait: 5 },
          { name: '确认已到 n=3', run() { if (currentN !== 3) throw Error(`1.89 eV 后未在 n=3：当前 n=${currentN}`); } },
          { name: '从 n=3 落到 n=2 发 Hα 红光', run() { jumpTo(2); if (currentN !== 2 || !emitted.has('3-2')) throw Error('Hα 未发出'); } },
          { name: '激发到 n=4（2.55 eV）', run() { photonSlider.set(2.55, true); firePhoton(2.55); }, wait: 5 },
          { name: '落到 n=2 发 Hβ', run() { if (currentN !== 4) throw Error('未到 n=4'); jumpTo(2); } },
          { name: '激发到 n=5（2.86 eV）', run() { photonSlider.set(2.86, true); firePhoton(2.86); }, wait: 5 },
          { name: '落到 n=2 发 Hγ', run() { if (currentN !== 5) throw Error('未到 n=5'); jumpTo(2); } },
          { name: '激发到 n=6（3.02 eV）', run() { photonSlider.set(3.02, true); firePhoton(3.02); }, wait: 5 },
          { name: '落到 n=2 发 Hδ，集齐四条巴耳末线并解锁', run() { if (currentN !== 6) throw Error('未到 n=6'); jumpTo(2); if (!done) throw Error('四条巴耳末线未集齐'); } },
          { name: '掀开课本结论', run() { ui.go(2); ui.el.querySelector('.flap-front').click(); if (!ui.el.querySelector('.flap.open')) throw Error('结论未打开'); } },
        ]),
      },
      dispose() {
        canvas.removeEventListener('pointerleave', hideTip);
        pointer.dispose();
        scTex.dispose(); linkGeo.dispose(); linkMat.dispose();
      },
    };
  },
};
