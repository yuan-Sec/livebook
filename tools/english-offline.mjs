import fs from 'node:fs';
import { lessonsOf } from './release-books.mjs';

const readJson = file => JSON.parse(fs.readFileSync(file, 'utf8'));

let missingAudio = 0;

export function addEnglishMedia(files, book) {
  const add = (url, mime) => {
    const file = 'public' + url;
    // 本机朗读音频（public/audio/yingyu-*/*/local/）被 .gitignore 排除，可能不存在；离线时降级为无朗读，不阻塞打包
    if (!fs.existsSync(file)) { missingAudio++; return; }
    const data = fs.readFileSync(file);
    if (!data.length) throw new Error('离线资源为空：' + url);
    files[url] = `data:${mime};base64,${data.toString('base64')}`;
  };
  for (const name of ['cobble', 'parquet', 'thatch', 'wall']) add('/english/u7c/stage/' + name + '.webp', 'image/webp');
  for (const lesson of lessonsOf(book)) {
    // 肖邦是阅读引擎的原型，后续阅读课的段落和词音清单由生成器维护。
    // 高中英语精读活页没有配套朗读音频，跳过即可。
    const source = 'tools/reading/lessons/' + lesson;
    if (!fs.existsSync(source + '/meta.json')) continue;
    const chopin = lesson === 'u7stage';
    const audio = chopin ? '/audio/yingyu-9s/u7a/local/holo/' : readJson(source + '/meta.json').audio;
    const paragraphs = chopin ? ['p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7'] : Object.keys(readJson(source + '/words.json'));
    const wordTracks = chopin ? paragraphs : Object.keys(readJson(source + '/wordaud.json'));
    for (const key of paragraphs) add(audio + key + '.m4a', 'audio/mp4');
    for (const key of wordTracks) add(audio + 'words_' + key + '.m4a', 'audio/mp4');
    if (fs.existsSync('public' + audio + 'sfx_applause2.m4a')) add(audio + 'sfx_applause2.m4a', 'audio/mp4');
  }
  if (missingAudio && !globalThis.__lbAudioWarned) {
    globalThis.__lbAudioWarned = true;
    console.warn(`（离线英语：本机缺 ${missingAudio} 个合成朗读音频，已跳过，阅读与练习不受影响）`);
  }
}
