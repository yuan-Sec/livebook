// 批量 3D 活页的统一实验台外壳：底台板 + 前侧橙色拖钮 + 绿色记录钮 + 右侧立式大屏。
// 所有网格在 inst.group 局部坐标下 minY >= 0；group.children[0] 为 root，供 qa.mjs 鼠标取景。
import * as THREE from 'three';
import { paint, inked } from '../../live/ink.js';
import { clamp } from './interact.js';

export const RAIL_X0 = -0.27, RAIL_X1 = -0.03, Z_HANDLE = 0.112;
export const SCR_X = 0.145, SCR_Y = 0.122, SCR_Z = -0.04;
export const SCREEN_W = 800, SCREEN_H = 720;

export function createLabShell(ctx, { tagX = -0.15, tagY = 0.19, tagZ = -0.02, vMin = 1, vMax = 5, vInit = 2 } = {}) {
  const group = new THREE.Group();
  const root = new THREE.Group();
  group.add(root);
  const plate = inked(new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.006, 0.31), paint(0x2f3e4f)), { width: 0.6 });
  plate.position.set(0, 0.003, 0); root.add(plate);

  const railBase = inked(new THREE.Mesh(new THREE.BoxGeometry(RAIL_X1 - RAIL_X0 + 0.03, 0.008, 0.036), paint(0xd9e1e8)), { width: 0.4 });
  railBase.position.set((RAIL_X0 + RAIL_X1) / 2, 0.010, Z_HANDLE); root.add(railBase);
  const railBar = new THREE.Mesh(new THREE.BoxGeometry(RAIL_X1 - RAIL_X0 + 0.01, 0.003, 0.008), paint(0x64748b));
  railBar.position.set((RAIL_X0 + RAIL_X1) / 2, 0.0155, Z_HANDLE); root.add(railBar);
  const knobBody = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.022, 24), new THREE.MeshStandardMaterial({ color: 0xff8c38, roughness: 0.35 })), { width: 0.5 });
  knobBody.position.set(RAIL_X0 + (clamp(vInit, vMin, vMax) - vMin) / (vMax - vMin) * (RAIL_X1 - RAIL_X0), 0.025, Z_HANDLE); root.add(knobBody);
  const recBase = inked(new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.012, 0.034), paint(0x44546a)), { width: 0.4 });
  recBase.position.set(0.09, 0.012, 0.114); root.add(recBase);
  const recBtn = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.008, 24), new THREE.MeshStandardMaterial({ color: 0x2f9e6e, emissive: 0x145c3c, emissiveIntensity: 0.3 })), { width: 0.4 });
  recBtn.position.set(0.078, 0.0235, 0.114); root.add(recBtn);

  const frame = inked(new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.226, 0.008), paint(0x26323f)), { width: 0.5 });
  frame.position.set(SCR_X, SCR_Y, SCR_Z); root.add(frame);
  for (const dx of [-0.078, 0.078]) {
    const legTop = SCR_Y - 0.113, legH = Math.max(0.006, legTop - 0.006);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.005, legH, 12), paint(0x556475));
    leg.position.set(SCR_X + dx, 0.006 + legH / 2, SCR_Z); root.add(leg);
  }
  const scCanvas = document.createElement('canvas');
  scCanvas.width = SCREEN_W; scCanvas.height = SCREEN_H;
  const sg = scCanvas.getContext('2d');
  const scTex = new THREE.CanvasTexture(scCanvas);
  scTex.colorSpace = THREE.SRGBColorSpace;
  const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.238, 0.214), new THREE.MeshBasicMaterial({ map: scTex }));
  screenMesh.position.set(SCR_X, SCR_Y, SCR_Z + 0.0045); root.add(screenMesh);
  const tagV = ctx.tag('', 'pill').loc(root, tagX, tagY, tagZ);

  const xOfVal = (v) => RAIL_X0 + (clamp(v, vMin, vMax) - vMin) / (vMax - vMin) * (RAIL_X1 - RAIL_X0);
  const valOfX = (x) => vMin + clamp((x - RAIL_X0) / (RAIL_X1 - RAIL_X0), 0, 1) * (vMax - vMin);

  return {
    group, root, plate, knobBody, recBtn, screenMesh, tagV, scCanvas, sg, scTex,
    xOfVal, valOfX,
    flush() { scTex.needsUpdate = true; },
    dispose() { scTex.dispose(); },
  };
}

export function screenBg(sg, title) {
  sg.clearRect(0, 0, SCREEN_W, SCREEN_H);
  sg.fillStyle = '#fcfaf3'; sg.fillRect(0, 0, SCREEN_W, SCREEN_H);
  sg.strokeStyle = '#243447'; sg.lineWidth = 4; sg.strokeRect(6, 6, 788, 708);
  sg.fillStyle = '#1e2c3c'; sg.font = 'bold 25px sans-serif'; sg.textAlign = 'left';
  sg.fillText(title, 22, 40);
}
