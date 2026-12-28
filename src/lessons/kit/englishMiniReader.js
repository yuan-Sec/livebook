// 英语轻量精读活页：官方课文原文 + 点词释义 + 浏览器朗读 + 理解题。
// 用于缺少录音时间轴/3D 场景数据的单元；不伪造原音频或动画。
import * as THREE from 'three';
import { h } from '../../ui/Panel.js';

const escapeRegExp = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function makeEnglishReading(entry) {
  return {
    id: entry.id,
    fig: entry.fig || 'Section B 1b',
    title: entry.title,
    stampText: '阅读理解',
    predict: entry.predict,
    need: `读完课文并答对 ${entry.quiz.length} 道理解题`,
    conclusion: entry.conclusion,

    create({ tag }) {
      let U = null;
      let doneRef = null;
      const quizButtons = [];
      const group = new THREE.Group();
      const canvas = document.createElement('canvas');
      canvas.width = 900; canvas.height = 1160;
      const g = canvas.getContext('2d');
      g.fillStyle = '#f5eedc'; g.fillRect(0, 0, 900, 1160);
      g.strokeStyle = '#c9b992'; g.lineWidth = 8; g.strokeRect(28, 28, 844, 1104);
      g.fillStyle = '#9a4e36'; g.font = 'bold 37px Georgia, serif'; g.textAlign = 'center';
      g.fillText(entry.unit, 450, 152);
      g.fillStyle = '#253d4b'; g.font = 'bold 54px Georgia, serif';
      let y = 262; for (const line of entry.coverLines) { g.fillText(line, 450, y); y += 68; }
      g.strokeStyle = '#9a4e36'; g.lineWidth = 4; g.beginPath(); g.moveTo(250, y - 20); g.lineTo(650, y - 20); g.stroke();
      g.fillStyle = '#52636e'; g.font = '30px Georgia, serif';
      g.fillText('Read · Think · Talk', 450, y + 52);
      g.font = '25px Georgia, serif'; g.fillText(`Official textbook pages: ${entry.sourcePages}`, 450, 1034);
      const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
      const cover = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.54), new THREE.MeshBasicMaterial({ map: tex })); cover.position.set(0, 0.3, 0.02); group.add(cover);
      const backing = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.57, 0.022), new THREE.MeshLambertMaterial({ color: 0xbca97e })); backing.position.set(0, 0.3, 0); group.add(backing);
      tag('English Reading', 'pill').loc(group, 0, 0.61, 0);

      return {
        group,
        size: { w: 0.52, d: 0.16, h: 0.66 },
        view: { elev: 5, azim: 0, lookY: 0.5, margin: 1.2 },
        mount(ui) {
          U = ui;
          const visited = new Set();
          const lowerGlossary = new Map(entry.glossary.map((item) => [item.word.toLowerCase(), item]));
          const done = new Array(entry.quiz.length).fill(false);
          doneRef = done;
          const progress = (text) => ui.need?.(`${text}：理解题 ${done.filter(Boolean).length}/${done.length}，已查词 ${visited.size}/${entry.glossary.length}`);
          let speaking = false;
          const readBtn = h('button', { class: 'go', onclick: () => {
            if (!('speechSynthesis' in window)) return ui.status('当前浏览器不支持朗读；请直接阅读课文。');
            if (speaking) { speechSynthesis.cancel(); speaking = false; readBtn.textContent = '朗读课文'; return; }
            const utterance = new SpeechSynthesisUtterance(entry.passage.join('\n\n'));
            utterance.lang = 'en-US'; utterance.rate = 0.88;
            utterance.onend = () => { speaking = false; readBtn.textContent = '朗读课文'; };
            speaking = true; readBtn.textContent = '停止朗读'; speechSynthesis.cancel(); speechSynthesis.speak(utterance);
            ui.status('正在用浏览器朗读官方课文；可边听边点生词。');
          } }, '朗读课文');

          const article = h('div', { class: 'english-mini-article', style: 'font:16px/1.85 Georgia,serif;color:#243746;max-height:none' });
          for (const paragraph of entry.passage) {
            const p = h('p', { style: 'margin:0 0 12px' });
            const pattern = new RegExp(`(${[...lowerGlossary.values()].map((item) => escapeRegExp(item.word)).join('|')})`, 'gi');
            const parts = paragraph.split(pattern);
            for (const part of parts) {
              if (!part) continue;
              const item = lowerGlossary.get(part.toLowerCase());
              if (item) {
                const button = h('button', {
                  style: 'font:inherit;color:#8b3f2c;background:#f6e7d9;border:0;border-bottom:1px dotted #b95b42;border-radius:4px;padding:0 2px;cursor:pointer',
                  onclick: () => {
                    visited.add(item.word); readBtn.textContent = readBtn.textContent;
                    const first = !glossaryRows.has(item.word);
                    if (first) {
                      glossaryRows.add(item.word);
                      tb.add([item.word, item.pos || '', item.meaning]);
                    }
                    ui.status(`<b>${item.word}</b>${item.ipa ? ` /${item.ipa}/` : ''} ${item.pos || ''} — ${item.meaning}。`);
                    progress('继续精读');
                  },
                }, part);
                p.append(button);
              } else p.append(document.createTextNode(part));
            }
            article.append(p);
          }
          const tb = h('table', { class: 'data' }, h('thead', {}, h('tr', {}, ...['生词', '词性', '释义'].map((text) => h('th', {}, text)))), h('tbody'));
          const tableBody = tb.querySelector('tbody'); const glossaryRows = new Set();
          const addGlossaryRow = (...cells) => { tableBody.append(h('tr', {}, ...cells.map((text) => h('td', {}, text)))); };
          tb.add = addGlossaryRow;
          const quizBox = h('div');
          entry.quiz.forEach((question, qi) => {
            const options = h('div', { class: 'btn-row', style: 'flex-wrap:wrap' });
            const feedback = h('p', { class: 'note' });
            const btns = [];
            quizButtons[qi] = btns;
            question.options.forEach((option, oi) => {
              const button = h('button', { class: 'go ghost', onclick: () => {
                if (done[qi]) return;
                if (oi === question.answer) {
                  done[qi] = true; feedback.innerHTML = `✓ ${question.why || '正确。'}`;
                  [...options.querySelectorAll('button')].forEach((btn) => { btn.disabled = true; });
                  if (done.every(Boolean)) ui.unlock?.();
                  progress('理解正确');
                } else { feedback.textContent = '再回课文中找一找相关句子，然后重试。'; ui.status('这一项还不正确，回到课文定位证据。'); }
              } }, option);
              btns[oi] = button;
              options.append(button);
            });
            quizBox.append(h('div', { class: 'ctl', style: 'margin:8px 0;padding:8px;border-top:1px solid #ddd1b6' }, h('b', {}, `${qi + 1}. ${question.q}`), options, feedback));
          });
          ui.controls.append(h('p', { class: 'note' }, `本页为出版社官方课文原文的轻量精读版（课本第 ${entry.sourcePages} 页）；点带下划线的词可查看释义。`), h('div', { class: 'btn-row' }, readBtn), article);
          ui.data.append(h('p', { class: 'note' }, '读后理解'), quizBox, h('p', { class: 'note' }, '生词卡（点课文中的词加入）'), tb);
          ui.status('先通读全文，再点生词并完成理解题。');
          progress('任务进度');
        },
        debug: {
          get state() { return { quizDone: doneRef ? doneRef.filter(Boolean).length : 0, total: entry.quiz.length }; },
          qa: [
            { name: '点课文生词查看释义', wait: 0.4, run() {
              const words = [...U.controls.querySelectorAll('.english-mini-article button')];
              if (!words.length) throw Error('课文里没有可点的生词');
              words.slice(0, Math.min(3, words.length)).forEach((b) => b.click());
            } },
            { name: '答对全部理解题', wait: 0.5, run() {
              entry.quiz.forEach((q, i) => { const btns = quizButtons[i]; if (!btns || !btns[q.answer]) throw Error(`找不到第 ${i + 1} 题选项`); btns[q.answer].click(); });
              if (!doneRef || !doneRef.every(Boolean)) throw Error(`还有理解题没答对（${doneRef ? doneRef.filter(Boolean).length : 0}/${entry.quiz.length}）`);
            } },
            { name: '掀开课本结论', wait: 0.2, run() {
              U.go(2); U.el.querySelector('.flap-front').click();
              if (!U.el.querySelector('.flap.open')) throw Error('结论未解锁或未打开');
            } },
          ],
        },
        update() {},
        dispose() { if ('speechSynthesis' in window) speechSynthesis.cancel(); },
      };
    },
  };
}