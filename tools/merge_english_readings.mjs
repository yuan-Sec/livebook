#!/usr/bin/env node
// 依据 tools/reading/lessons/*/meta.json 汇总已上线的英语阅读，更新 src/content/books.json。
// 不生成课文、不冒充资料：只接入仓库中已有真实模块的阅读与定制阅读。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const booksPath = path.join(root, 'src/content/books.json');
const books = JSON.parse(fs.readFileSync(booksPath, 'utf8'));
const mapping = {
  'yingyu-7s': ['u3school', 'u6timo', 'u7birthday'],
  'yingyu-7x': ['u1elephant', 'u5world', 'u7trip', 'u8duck'],
  'yingyu-8s': ['u2home', 'u4bees', 'u7future', 'u8talk'],
  'yingyu-8x': ['u2fire', 'u4peak5', 'u5tsunami', 'u7garden'],
  'yingyu-9s': ['u2seeds', 'u5paper', 'u6space', 'u8games'],
  'yingyu-hs1': [],
  'yingyu-hs2': [],
  'yingyu-hs3': [],
  'yingyu-hsx1': [],
  'yingyu-hsx2': [],
  'yingyu-hsx3': [],
  'yingyu-hsx4': [],
};
const existing = {
  'yingyu-7s': {
    u1youandme: { lesson: { title: 'Making New Friends（交新朋友）', fig: 'Section B 1b', sec: 'Unit 1 You and Me', cap: 'Section B 1b' }, spot: { page: 32, bbox: [45, 110, 480, 670], label: 'Section B 1b · 翻开活页', noFigure: true } },
    u2family: { lesson: { title: 'Meet My Family（介绍我的家人）', fig: 'Section B 1b', sec: 'Unit 2 We’re Family!', cap: 'Section B 1b' }, spot: { page: 40, bbox: [45, 110, 480, 670], label: 'Section B 1b · 翻开活页', noFigure: true } },
    u4favouritesubject: { lesson: { title: 'What’s Your Favourite Subject?（最喜欢的学科）', fig: 'Section B 1b', sec: 'Unit 4 My Favourite Subject', cap: 'Section B 1b' }, spot: { page: 56, bbox: [45, 110, 480, 670], label: 'Section B 1b · 翻开活页', noFigure: true } },
    u5funclubs: { lesson: { title: 'We Want You! 社团招新', fig: 'Section B 1b', sec: 'Unit 5 Fun Clubs', cap: 'Section B 1b' }, spot: { page: 64, bbox: [45, 110, 480, 670], label: 'Section B 1b · 翻开活页', noFigure: true } },
    u8different: { lesson: { title: 'Family Ties in Names（姓名里的家庭联系）', fig: 'Section B 1b', sec: 'Unit 8 We’re Different!', cap: 'Section B 1b' }, spot: { page: 84, bbox: [45, 110, 480, 670], label: 'Section B 1b · 翻开活页', noFigure: true } },
  },
  'yingyu-7x': {
    u2rules: { lesson: { title: 'No Rules, No Order（没有规矩，不成方圆）', fig: 'Section B 1b', sec: 'Unit 2 No Rules, No Order', cap: 'Section B 1b' }, spot: { page: 22, bbox: [45, 110, 480, 670], label: 'Section B 1b · 翻开活页', noFigure: true } },
    u3keepfit: { lesson: { title: 'How Is Exercise Good for Us?（锻炼如何有益）', fig: 'Section B 1b', sec: 'Unit 3 Keep Fit', cap: 'Section B 1b' }, spot: { page: 30, bbox: [45, 110, 480, 670], label: 'Section B 1b · 翻开活页', noFigure: true } },
    u4eatwell: { lesson: { title: 'Improve Your Eating Habits（改善饮食习惯）', fig: 'Section B 1b', sec: 'Unit 4 Eat Well', cap: 'Section B 1b' }, spot: { page: 38, bbox: [45, 110, 480, 670], label: 'Section B 1b · 翻开活页', noFigure: true } },
    u6rainshine: { lesson: { title: 'Climbing Mount Huangshan（雨中登黄山）', fig: 'Section B 1b', sec: 'Unit 6 Rain or Shine', cap: 'Section B 1b' }, spot: { page: 54, bbox: [45, 110, 480, 670], label: 'Section B 1b · 翻开活页', noFigure: true } },
  },
  'yingyu-8s': {
    u1holiday: { lesson: { title: 'Vincent’s Holiday Diary（莫斯科假日日记）', fig: 'Section B 1b', sec: 'Unit 1 Happy Holiday', cap: 'Section B 1b' }, spot: { page: 14, bbox: [45, 110, 480, 670], label: 'Section B 1b · 翻开活页', noFigure: true } },
    u3similar: { lesson: { title: 'Should Friends Be Similar or Different?（朋友应相似还是不同）', fig: 'Section B 1b', sec: 'Unit 3 Same or Different?', cap: 'Section B 1b' }, spot: { page: 34, bbox: [45, 110, 480, 670], label: 'Section B 1b · 翻开活页', noFigure: true } },
    u5foodforthought: { lesson: { title: 'Food for Thought: Pumpkin Pie（南瓜派的回忆）', fig: 'Section B 1b', sec: 'Unit 5 What a Delicious Meal!', cap: 'Section B 1b' }, spot: { page: 54, bbox: [45, 110, 480, 670], label: 'Section B 1b · 翻开活页', noFigure: true } },
    u6resolutions: { lesson: { title: 'Making Resolutions（制定新年决心）', fig: 'Section B 1b', sec: 'Unit 6 Plan for Yourself', cap: 'Section B 1b' }, spot: { page: 64, bbox: [45, 110, 480, 670], label: 'Section B 1b · 翻开活页', noFigure: true } },
  },
  'yingyu-8x': {
    u1hobbies: { lesson: { title: 'Hobbies That Are Good for You（有益身心的爱好）', fig: 'Section B 1b', sec: 'Unit 1 Time to Relax', cap: 'Section B 1b' }, spot: { page: 14, bbox: [45, 110, 480, 670], label: 'Section B 1b · 翻开活页', noFigure: true } },
    u3winorlose: { lesson: { title: 'You Can’t Win Them All（不能场场都赢）', fig: 'Section B 1b', sec: 'Unit 3 Growing Up', cap: 'Section B 1b' }, spot: { page: 34, bbox: [45, 110, 480, 670], label: 'Section B 1b · 翻开活页', noFigure: true } },
    u6france: { lesson: { title: 'How’s Life in France?（法国生活小贴士）', fig: 'Section B 1b', sec: 'Unit 6 Crossing Cultures', cap: 'Section B 1b' }, spot: { page: 64, bbox: [45, 110, 480, 670], label: 'Section B 1b · 翻开活页', noFigure: true } },
    u8rescue: { lesson: { title: 'Blue Sky Rescue（蓝天救援队演讲）', fig: 'Section B 1b', sec: 'Unit 8 Making a Difference', cap: 'Section B 1b' }, spot: { page: 84, bbox: [45, 110, 480, 670], label: 'Section B 1b · 翻开活页', noFigure: true } },
  },
  'yingyu-9s': {
    u1fasttrack: { lesson: { title: 'On the Fast Track（蒙内铁路快车道）', fig: 'Section B 1b', sec: 'Unit 1 The Changing World', cap: 'Section B 1b' }, spot: { page: 14, bbox: [45, 110, 480, 670], label: 'Section B 1b · 翻开活页', noFigure: true } },
    u3learner: { lesson: { title: 'How to Become a Successful Learner（怎样成为成功学习者）', fig: 'Section B 1b', sec: 'Unit 3 Smart Learning', cap: 'Section B 1b' }, spot: { page: 34, bbox: [45, 110, 480, 670], label: 'Section B 1b · 翻开活页', noFigure: true } },
    u6open: { lesson: { title: 'Beyond Earth · 单元首页', fig: 'Unit 6', sec: 'Unit 6 Beyond Earth', cap: 'Unit 6' }, spot: { page: 59, bbox: [40, 40, 480, 600], label: 'Unit 6 · 翻开活页' } },
    starreach: { lesson: { title: 'Reaching for the Stars：从李白到旅行者 1 号', fig: 'Section B 1b', sec: 'Unit 6 Beyond Earth', cap: 'Section B 1b' }, spot: { page: 64, bbox: [60, 195, 505, 360], label: 'Section B 1b · 翻开活页' } },
    u7stage: { lesson: { title: 'Chopin: A Great Inspiration', fig: 'Section B 1b', sec: 'Unit 7 Feel the Rhythm', cap: 'Section B 1b' }, spot: { page: 74, bbox: [60, 162, 458, 198], label: 'Section B 1b · 翻开活页', noFigure: true } },
  },
  'yingyu-hs1': {
    h1welcome: { lesson: { title: 'First Impressions（韩静的高中第一天）', fig: 'Reading and Thinking', sec: 'Welcome Unit', cap: 'Reading and Thinking' }, spot: { page: 10, bbox: [45, 110, 480, 670], label: 'Reading and Thinking · 翻开活页', noFigure: true } },
    h1u1freshman: { lesson: { title: 'The Freshman Challenge（新生的挑战）', fig: 'Reading and Thinking', sec: 'Unit 1 Teenage Life', cap: 'Reading and Thinking' }, spot: { page: 20, bbox: [45, 110, 480, 670], label: 'Reading and Thinking · 翻开活页', noFigure: true } },
    h1u2peru: { lesson: { title: 'Explore Peru（探索秘鲁）', fig: 'Reading and Thinking', sec: 'Unit 2 Travelling Around', cap: 'Reading and Thinking' }, spot: { page: 32, bbox: [45, 110, 480, 670], label: 'Reading and Thinking · 翻开活页', noFigure: true } },
    h1u3legends: { lesson: { title: 'Living Legends of Sports（体坛传奇）', fig: 'Reading and Thinking', sec: 'Unit 3 Sports and Fitness', cap: 'Reading and Thinking' }, spot: { page: 44, bbox: [45, 110, 480, 670], label: 'Reading and Thinking · 翻开活页', noFigure: true } },
    h1u4quake: { lesson: { title: 'The Night the Earth Didn’t Sleep（地球不眠之夜）', fig: 'Reading and Thinking', sec: 'Unit 4 Natural Disasters', cap: 'Reading and Thinking' }, spot: { page: 56, bbox: [45, 110, 480, 670], label: 'Reading and Thinking · 翻开活页', noFigure: true } },
    h1u5writing: { lesson: { title: 'The Chinese Writing System（汉字：连接古今）', fig: 'Reading and Thinking', sec: 'Unit 5 Languages Around the World', cap: 'Reading and Thinking' }, spot: { page: 68, bbox: [45, 110, 480, 670], label: 'Reading and Thinking · 翻开活页', noFigure: true } },
  },
  'yingyu-hs2': {
    h2u1heritage: { lesson: { title: 'From Problems to Solutions（从问题到解决）', fig: 'Reading and Thinking', sec: 'Unit 1 Cultural Heritage', cap: 'Reading and Thinking' }, spot: { page: 10, bbox: [45, 110, 480, 670], label: 'Reading and Thinking · 翻开活页', noFigure: true } },
    h2u2antelope: { lesson: { title: 'A Day in the Clouds（云间一日）', fig: 'Reading and Thinking', sec: 'Unit 2 Wildlife Protection', cap: 'Reading and Thinking' }, spot: { page: 22, bbox: [45, 110, 480, 670], label: 'Reading and Thinking · 翻开活页', noFigure: true } },
    h2u3internet: { lesson: { title: 'Stronger Together（互联网改变我们的生活）', fig: 'Reading and Thinking', sec: 'Unit 3 The Internet', cap: 'Reading and Thinking' }, spot: { page: 34, bbox: [45, 110, 480, 670], label: 'Reading and Thinking · 翻开活页', noFigure: true } },
    h2u4uk: { lesson: { title: 'What’s in a Name?（名字里有什么）', fig: 'Reading and Thinking', sec: 'Unit 4 History and Traditions', cap: 'Reading and Thinking' }, spot: { page: 46, bbox: [45, 110, 480, 670], label: 'Reading and Thinking · 翻开活页', noFigure: true } },
    h2u5choir: { lesson: { title: 'The Virtual Choir（虚拟合唱团）', fig: 'Reading and Thinking', sec: 'Unit 5 Music', cap: 'Reading and Thinking' }, spot: { page: 58, bbox: [45, 110, 480, 670], label: 'Reading and Thinking · 翻开活页', noFigure: true } },
  },
  'yingyu-hs3': {
    h3u1festivals: { lesson: { title: 'Why Do We Celebrate Festivals?（我们为什么庆祝节日？）', fig: 'Reading and Thinking', sec: 'Unit 1 Festivals and Celebrations', cap: 'Reading and Thinking' }, spot: { page: 10, bbox: [45, 110, 480, 670], label: 'Reading and Thinking · 翻开活页', noFigure: true } },
    h3u2linqiaozhi: { lesson: { title: 'Mother of Ten Thousand Babies（万婴之母林巧稚）', fig: 'Reading and Thinking', sec: 'Unit 2 Morals and Virtues', cap: 'Reading and Thinking' }, spot: { page: 22, bbox: [45, 110, 480, 670], label: 'Reading and Thinking · 翻开活页', noFigure: true } },
    h3u3cultures: { lesson: { title: 'Li Lan’s Travel Journal（旧金山多元文化之旅）', fig: 'Reading and Thinking', sec: 'Unit 3 Diverse Cultures', cap: 'Reading and Thinking' }, spot: { page: 34, bbox: [45, 110, 480, 670], label: 'Reading and Thinking · 翻开活页', noFigure: true } },
    h3u4space: { lesson: { title: 'Space: The Final Frontier（太空：最后的边疆）', fig: 'Reading and Thinking', sec: 'Unit 4 Space Exploration', cap: 'Reading and Thinking' }, spot: { page: 46, bbox: [45, 110, 480, 670], label: 'Reading and Thinking · 翻开活页', noFigure: true } },
    h3u5money: { lesson: { title: 'The Million Pound Bank Note, Act 1, Scene 3（百万英镑 第一幕第三场）', fig: 'Reading and Thinking', sec: 'Unit 5 The Value of Money', cap: 'Reading and Thinking' }, spot: { page: 58, bbox: [45, 110, 480, 670], label: 'Reading and Thinking · 翻开活页', noFigure: true } },
  },
  'yingyu-hsx1': {
    hx1u1tu: { lesson: { title: 'Tu Youyou Awarded Nobel Prize（屠呦呦获诺贝尔奖）', fig: 'Reading and Thinking', sec: 'Unit 1 People of Achievement', cap: 'Reading and Thinking' }, spot: { page: 8, bbox: [45, 110, 480, 670], label: 'Reading and Thinking · 翻开活页', noFigure: true } },
    hx1u2smart: { lesson: { title: 'Smart Homes to Make Life Easier（让生活更轻松的智能家居）', fig: 'Reading and Thinking', sec: 'Unit 2 Looking into the Future', cap: 'Reading and Thinking' }, spot: { page: 20, bbox: [45, 110, 480, 670], label: 'Reading and Thinking · 翻开活页', noFigure: true } },
    hx1u3sarek: { lesson: { title: 'Sarek National Park — Europe’s Hidden Natural Treasure（萨勒克国家公园）', fig: 'Reading and Thinking', sec: 'Unit 3 Fascinating Parks', cap: 'Reading and Thinking' }, spot: { page: 32, bbox: [45, 110, 480, 670], label: 'Reading and Thinking · 翻开活页', noFigure: true } },
    hx1u4body: { lesson: { title: 'Listening to How Bodies Talk（读懂肢体语言）', fig: 'Reading and Thinking', sec: 'Unit 4 Body Language', cap: 'Reading and Thinking' }, spot: { page: 44, bbox: [45, 110, 480, 670], label: 'Reading and Thinking · 翻开活页', noFigure: true } },
    hx1u5yuan: { lesson: { title: 'A Pioneer for All People（造福万民的先驱——袁隆平）', fig: 'Reading and Thinking', sec: 'Unit 5 Working the Land', cap: 'Reading and Thinking' }, spot: { page: 56, bbox: [45, 110, 480, 670], label: 'Reading and Thinking · 翻开活页', noFigure: true } },
  },
  'yingyu-hsx2': {
    hx2u1snow: { lesson: { title: 'John Snow Defeats “King Cholera”（约翰·斯诺战胜“霍乱王”）', fig: 'Reading and Thinking', sec: 'Unit 1 Science and Scientists', cap: 'Reading and Thinking' }, spot: { page: 8, bbox: [45, 110, 480, 670], label: 'Reading and Thinking · 翻开活页', noFigure: true } },
    hx2u2xielei: { lesson: { title: 'Business Student Building Bridges（架起文化桥梁的商科留学生）', fig: 'Reading and Thinking', sec: 'Unit 2 Bridging Cultures', cap: 'Reading and Thinking' }, spot: { page: 20, bbox: [45, 110, 480, 670], label: 'Reading and Thinking · 翻开活页', noFigure: true } },
    hx2u3cuisine: { lesson: { title: 'Culture and Cuisine（文化与美食）', fig: 'Reading and Thinking', sec: 'Unit 3 Food and Culture', cap: 'Reading and Thinking' }, spot: { page: 32, bbox: [45, 110, 480, 670], label: 'Reading and Thinking · 翻开活页', noFigure: true } },
    hx2u4canada: { lesson: { title: 'Seeing the True North via Rail: Vancouver and the Heart of Canada（乘火车看真正的北方）', fig: 'Reading and Thinking', sec: 'Unit 4 Journey Across a Vast Land', cap: 'Reading and Thinking' }, spot: { page: 44, bbox: [45, 110, 480, 670], label: 'Reading and Thinking · 翻开活页', noFigure: true } },
    hx2u5burns: { lesson: { title: 'First Aid for Burns（烧烫伤的急救）', fig: 'Reading and Thinking', sec: 'Unit 5 First Aid', cap: 'Reading and Thinking' }, spot: { page: 56, bbox: [45, 110, 480, 670], label: 'Reading and Thinking · 翻开活页', noFigure: true } },
  },
  'yingyu-hsx3': {
    hx3u1painting: { lesson: { title: 'A Short History of Western Painting（西方绘画简史）', fig: 'Reading and Thinking', sec: 'Unit 1 Art', cap: 'Reading and Thinking' }, spot: { page: 8, bbox: [45, 110, 480, 670], label: 'Reading and Thinking · 翻开活页', noFigure: true } },
    hx3u2habits: { lesson: { title: 'Habits for a Healthy Lifestyle（健康生活方式的习惯）', fig: 'Reading and Thinking', sec: 'Unit 2 Healthy Lifestyle', cap: 'Reading and Thinking' }, spot: { page: 20, bbox: [45, 110, 480, 670], label: 'Reading and Thinking · 翻开活页', noFigure: true } },
    hx3u3climate: { lesson: { title: 'Climate Change Requires the World’s Attention（气候变化需要全世界的关注）', fig: 'Reading and Thinking', sec: 'Unit 3 Environmental Protection', cap: 'Reading and Thinking' }, spot: { page: 32, bbox: [45, 110, 480, 670], label: 'Reading and Thinking · 翻开活页', noFigure: true } },
    hx3u4failure: { lesson: { title: 'A Successful Failure（一次成功的失败）', fig: 'Reading and Thinking', sec: 'Unit 4 Adversity and Courage', cap: 'Reading and Thinking' }, spot: { page: 44, bbox: [45, 110, 480, 670], label: 'Reading and Thinking · 翻开活页', noFigure: true } },
    hx3u5poems: { lesson: { title: 'A Few Simple Forms of English Poems（几种简单的英语诗歌形式）', fig: 'Reading and Thinking', sec: 'Unit 5 Poems', cap: 'Reading and Thinking' }, spot: { page: 56, bbox: [45, 110, 480, 670], label: 'Reading and Thinking · 翻开活页', noFigure: true } },
  },
  'yingyu-hsx4': {
    hx4u1satisfaction: { lesson: { title: 'Satisfaction Guaranteed（Adapted）（满意的保证·节选）', fig: 'Reading and Thinking', sec: 'Unit 1 Science Fiction', cap: 'Reading and Thinking' }, spot: { page: 8, bbox: [45, 110, 480, 670], label: 'Reading and Thinking · 翻开活页', noFigure: true } },
    hx4u2iconic: { lesson: { title: 'Iconic Attractions: A Blog About Australia（澳大利亚标志性风物·博客）', fig: 'Reading and Thinking', sec: 'Unit 2 Iconic Attractions', cap: 'Reading and Thinking' }, spot: { page: 20, bbox: [45, 110, 480, 670], label: 'Reading and Thinking · 翻开活页', noFigure: true } },
    hx4u3sea: { lesson: { title: 'Reaching Out Across the Sea（向海而兴）', fig: 'Reading and Thinking', sec: 'Unit 3 Sea Exploration', cap: 'Reading and Thinking' }, spot: { page: 32, bbox: [45, 110, 480, 670], label: 'Reading and Thinking · 翻开活页', noFigure: true } },
    hx4u4bush: { lesson: { title: 'Volunteering in the Bush（在 bush 地区做志愿教师）', fig: 'Reading and Thinking', sec: 'Unit 4 Sharing', cap: 'Reading and Thinking' }, spot: { page: 44, bbox: [45, 110, 480, 670], label: 'Reading and Thinking · 翻开活页', noFigure: true } },
    hx4u5career: { lesson: { title: 'Working Out What You Want to Do（规划你的职业）', fig: 'Reading and Thinking', sec: 'Unit 5 Launching Your Career', cap: 'Reading and Thinking' }, spot: { page: 56, bbox: [45, 110, 480, 670], label: 'Reading and Thinking · 翻开活页', noFigure: true } },
  },
};
for (const [bookId, ids] of Object.entries(mapping)) {
  const manifest = JSON.parse(fs.readFileSync(path.join(root, 'public/books', bookId, 'book.json'), 'utf8'));
  const old = books[bookId] || { lessons: {}, spots: [] };
  const cfg = { id: bookId, title: manifest.title, base: `/books/${bookId}/`, lessons: {}, spots: [] };
  for (const [id, item] of Object.entries(existing[bookId] || {})) {
    if (!fs.existsSync(path.join(root, 'src/lessons', id + '.js'))) throw new Error(`缺少定制模块：${id}`);
    cfg.lessons[id] = item.lesson;
    cfg.spots.push({ lesson: id, ...item.spot });
  }
  for (const id of ids) {
    const meta = JSON.parse(fs.readFileSync(path.join(root, 'tools/reading/lessons', id, 'meta.json'), 'utf8'));
    if (meta.book && meta.book !== bookId) throw new Error(`${id} 属于 ${meta.book}，不是 ${bookId}`);
    if (!fs.existsSync(path.join(root, 'src/lessons', id + '.js'))) throw new Error(`缺少模块：${id}`);
    const bbox = Array.isArray(meta.bbox) ? meta.bbox.map(Number) : String(meta.bbox).split(/\s+/).map(Number);
    cfg.lessons[id] = { title: meta.title, fig: meta.fig, sec: meta.unit, cap: meta.label };
    cfg.spots.push({ lesson: id, page: meta.page, bbox, label: meta.label, noFigure: true });
  }
  for (const [id, lesson] of Object.entries(old.lessons || {})) if (!cfg.lessons[id]) {
    cfg.lessons[id] = lesson;
    const spot = (old.spots || []).find((item) => item.lesson === id);
    if (spot) cfg.spots.push(spot);
  }
  cfg.spots.sort((a, b) => a.page - b.page);
  cfg.lessons = Object.fromEntries(cfg.spots.map((spot) => [spot.lesson, cfg.lessons[spot.lesson]]));
  if (cfg.spots.some((spot) => spot.page >= manifest.pageCount)) throw new Error(`${bookId} 热点超出 PDF 页数`);
  books[bookId] = cfg;
  console.log(`${bookId}: ${cfg.spots.length} 个上架模块`);
}
fs.writeFileSync(booksPath, JSON.stringify(books, null, 1) + '\n', 'utf8');
console.log('已更新 src/content/books.json');