// 高中地理概念模型卡：统一 3D 展示板、按钮操作、观察记录与完成判定；具体内容由数据模块提供。
import * as THREE from 'three';
import { h } from '../../ui/Panel.js';

export function makeGeoLab(def) {
  return {
    id: def.id, fig: def.fig || '核心模型', title: def.title, stampText: '地理模型',
    predict: def.predict, need: def.need, conclusion: def.conclusion,
    create({ tag }) {
      const group = new THREE.Group();
      const canvas = document.createElement('canvas'); canvas.width = 900; canvas.height = 620;
      const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace; texture.anisotropy = 8;
      const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.427), new THREE.MeshBasicMaterial({ map: texture })); screen.position.set(0, 0.34, 0.022); group.add(screen);
      const frame = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.47, 0.02), new THREE.MeshLambertMaterial({ color: 0x566975 })); frame.position.set(0, 0.34, 0); group.add(frame);
      const stand = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.025, 0.16), new THREE.MeshLambertMaterial({ color: 0x8a7255 })); stand.position.set(0, 0.012, 0); group.add(stand);
      tag('地理模型卡', 'pill').loc(group, 0, 0.6, 0);
      return {
        group, size: { w: 0.76, d: 0.26, h: 0.62 }, view: { elev: 10, azim: 0, lookY: 0.5, margin: 1.2 },
        mount(ui) {
          let state = def.initial();
          const tb = h('table', { class: 'data' }, h('thead', {}, h('tr', {}, ...['操作', '要点'].map((text) => h('th', {}, text)))), h('tbody'));
          const tbody = tb.querySelector('tbody');
          const buttonsBox = h('div', { class: 'btn-row', style: 'flex-wrap:wrap' });
          let api = { cards: h('div') };
          const draw = () => { const g = canvas.getContext('2d'); g.fillStyle = '#f4f0e3'; g.fillRect(0, 0, canvas.width, canvas.height); def.render(g, canvas.width, canvas.height, state); texture.needsUpdate = true; };
          const refresh = () => { draw(); api.cards.replaceChildren(...(def.status(state) || []).map((text) => h('p', { class: 'note', style: 'font-size:14px' }, text))); };
          const act = (action) => {
            const result = def.reduce(state, action); state = result.state;
            const obs = result.result || result.label;
            tbody.append(h('tr', {}, h('td', {}, result.label), h('td', {}, obs)));
            ui.status(result.status || obs); refresh();
            if (def.done(state)) ui.unlock?.();
          };
          for (const action of def.actions) buttonsBox.append(h('button', { class: 'go ghost', onclick: () => act(action.key) }, action.label));
          buttonsBox.append(h('button', { class: 'go ghost', onclick: () => { state = def.initial(); tbody.replaceChildren(); refresh(); ui.status('已重来，重新选择操作。'); } }, '全部重来'));
          ui.controls.append(h('p', { class: 'note' }, def.bench), buttonsBox, api.cards);
          ui.data.append(tb, h('p', { class: 'note' }, def.modelNote || '模型为高中地理教学示意，具体结论按教材与学科共识。'));
          refresh(); ui.status(def.start); ui.need?.(def.need);
        },
        update() {}, dispose() { texture.dispose(); },
        debug: { getState: () => state },
      };
    },
  };
}