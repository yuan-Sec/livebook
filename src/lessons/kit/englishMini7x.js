// 七下 U2/U3/U4/U6 官方课文原文轻量精读数据；U3按课本1b给出短语补全原文空格。
export const ENGLISH_MINI_7X = {
  u2rules: {
    id: 'u2rules', title: 'No Rules, No Order（没有规矩，不成方圆）', unit: 'Unit 2 No Rules, No Order', coverLines: ['No Rules,', 'No Order'], sourcePages: '14',
    passage: [
      'Dear Dr Know,\nHelp! There are too many rules in my life! Every morning, I have to make my bed before breakfast. I have to hurry to school because I can’t be late for school. When I’m at school, I mustn’t use my phone in class either. And I have to wear the uniform.\nAfter school, there are even more rules! I have to finish my homework first. I can only play basketball after I practise the piano. I can’t hang out with my friends on weekdays. I know some rules are important, but this is awful! What can I do?\nYours,\nAlice',
      'Dear Alice,\nYes, there are many rules in life! But they can help you to become a better person.\nYou mustn’t be late for class. That shows respect for your class and teacher. You can’t use your phone in class because you need to focus on learning. You have to wear a uniform because it builds school spirit.\nYou can also think about the things you can do! You can use your phone at home. You can relax after you finish your homework. And you can hang out with friends at weekends!\nI know it’s hard, but rules can help to make the world better. Remember: No rules, no order!\nBest,\nDr Know',
    ],
    glossary: [
      { word: 'rules', ipa: 'ruːlz', pos: 'n.', meaning: '规则；规矩' }, { word: 'hurry', ipa: 'ˈhʌri', pos: 'v.', meaning: '匆忙；赶快' },
      { word: 'uniform', ipa: 'ˈjuːnɪfɔːm', pos: 'n.', meaning: '校服；制服' }, { word: 'practise', ipa: 'ˈpræktɪs', pos: 'v.', meaning: '练习' },
      { word: 'hang out', ipa: 'hæŋ aʊt', pos: 'v.', meaning: '闲逛；出去玩' }, { word: 'respect', ipa: 'rɪˈspekt', pos: 'n.', meaning: '尊重' },
      { word: 'focus', ipa: 'ˈfəʊkəs', pos: 'v.', meaning: '集中（注意力）' }, { word: 'weekends', ipa: 'ˌwiːkˈendz', pos: 'n.', meaning: '周末' },
    ],
    predict: { q: 'Dr Know 认为规则的作用是什么？', options: ['只会让人难受', '能帮助人变得更好、让世界更好', '学生完全不需要规则'], answer: 1, hint: '看第二封回信的开头和结尾' },
    quiz: [
      { q: 'Why can’t Alice use her phone in class?', options: ['Because she needs to focus on learning', 'Because her phone is broken', 'Because she must play basketball'], answer: 0, why: '原文说 “You can’t use your phone in class because you need to focus on learning.”' },
      { q: 'When can Alice hang out with friends?', options: ['On weekday mornings', 'At weekends', 'During class'], answer: 1, why: 'Dr Know 说 “you can hang out with friends at weekends!”' },
    ],
    conclusion: { quote: 'I know it’s hard, but rules can help to make the world better. Remember: No rules, no order!', why: 'Alice 用 have to、mustn’t、can 等表达家规校规及感受，Dr Know 解释规则背后的原因并提出可做的替代选择。书信体包含称呼、正文、结束语和署名，语气从求助转向解释与建议。', src: '人教版《英语 七年级下册》Unit 2 Section B 1b · 官方电子教材第14页' },
  },
  u3keepfit: {
    id: 'u3keepfit', title: 'How Is Exercise Good for Us?（锻炼如何有益）', unit: 'Unit 3 Keep Fit', coverLines: ['Keep Fit'], sourcePages: '22',
    passage: [
      'Xia Tian\nI like skateboarding very much. My friends and I practise at a special park twice a week. My skateboard is really cool, and so are theirs. We encourage one another to do tricks. Some tricks are difficult, but once you succeed, you feel great! I like skateboarding because it keeps me fit.',
      'Jenny\nThis year, my goal is to be really fit. I jog, swim, and do sit-ups. But my favourite way of keeping fit is to use an exercise app to work out. The app gives me exercises to do every day. It can show my progress. My friends use the app too. We have fun when we keep fit together!',
      'Steve\nI’m in my school’s baseball club, so I play baseball quite often. It’s my favourite sport. We play many matches. The other teams are great, but I think ours is the best! We usually practise three times a week after school. We also exercise a lot because it keeps us fit and helps us play better. Baseball also builds team spirit. All of us are good friends, both on and off the field. We work as a team, and we win or lose as a team.',
    ],
    glossary: [
      { word: 'skateboarding', ipa: 'ˈskeɪtbɔːdɪŋ', pos: 'n.', meaning: '滑板运动' }, { word: 'encourage', ipa: 'ɪnˈkʌrɪdʒ', pos: 'v.', meaning: '鼓励' },
      { word: 'tricks', ipa: 'trɪks', pos: 'n.', meaning: '技巧；动作' }, { word: 'succeed', ipa: 'səkˈsiːd', pos: 'v.', meaning: '成功' },
      { word: 'sit-ups', ipa: 'ˈsɪtʌps', pos: 'n.', meaning: '仰卧起坐' }, { word: 'progress', ipa: 'ˈprəʊɡres', pos: 'n.', meaning: '进步' },
      { word: 'baseball', ipa: 'ˈbeɪsbɔːl', pos: 'n.', meaning: '棒球' }, { word: 'spirit', ipa: 'ˈspɪrɪt', pos: 'n.', meaning: '精神' },
    ],
    predict: { q: '三位同学保持健康的方式有什么共同点？', options: ['都是团队或结伴活动，并定期坚持', '都只在考试前运动', '都不喜欢运动'], answer: 0, hint: '看 friends、we、team 等词' },
    quiz: [
      { q: 'How often does Xia Tian practise skateboarding?', options: ['Every day', 'Twice a week', 'Three times a year'], answer: 1, why: '原文说 “practise at a special park twice a week.”' },
      { q: 'What is Jenny’s favourite way of keeping fit?', options: ['Using an exercise app', 'Playing baseball', 'Swimming only'], answer: 0, why: 'Jenny 说 “my favourite way of keeping fit is to use an exercise app to work out.”' },
      { q: 'What else does Steve’s baseball team build?', options: ['Team spirit', 'A new app', 'A skateboard park'], answer: 0, why: '原文说 “Baseball also builds team spirit.”' },
    ],
    conclusion: { quote: 'I like skateboarding because it keeps me fit. ... We have fun when we keep fit together! ... Baseball also builds team spirit.', why: '三位学生分别用滑板、运动 App 和棒球保持健康。表达喜好与理由可用 like/favourite because 句型，频率用 twice a week、three times a week，锻炼还能带来友谊、进步和团队精神。', src: '人教版《英语 七年级下册》Unit 3 Section B 1b · 官方电子教材第22页' },
  },
  u4eatwell: {
    id: 'u4eatwell', title: 'Improve Your Eating Habits（改善饮食习惯）', unit: 'Unit 4 Eat Well', coverLines: ['Improve Your', 'Eating Habits'], sourcePages: '30',
    passage: [
      'Improve Your Eating Habits',
      'Healthy eating is important for a healthy body and mind. Both what we eat and how we eat are important!',
      'For example, some people have fast food every week. It is easy and delicious! But it often has lots of salt, fat, and sugar. That makes us put on weight. Eating fast food like pizza and hamburgers too often may cause heart problems later. If you cook your own meals instead, you can make healthy balanced meals.',
      'Eating three meals a day is important. But some people don\'t have breakfast. Maybe they don\'t feel hungry in the morning, or they are too busy to eat anything. But food gives us energy. If we don\'t eat breakfast, it is easy to feel sleepy. It is also hard to focus on our work or studies.',
      'Some people also eat too many sweet things. Ice cream, sweets, and chocolate are delicious, but they usually have lots of sugar. This can cause tooth problems. When you want a snack, why don\'t you have some fruit instead? After all, an apple a day keeps the doctor away.',
      'Remember: You are what you eat. Healthy eating means eating healthy food and having good eating habits.',
    ],
    glossary: [
      { word: 'habits', ipa: 'ˈhæbɪts', pos: 'n.', meaning: '习惯' }, { word: 'balanced', ipa: 'ˈbælənst', pos: 'adj.', meaning: '均衡的' },
      { word: 'weight', ipa: 'weɪt', pos: 'n.', meaning: '体重' }, { word: 'heart', ipa: 'hɑːt', pos: 'n.', meaning: '心脏' },
      { word: 'energy', ipa: 'ˈenədʒi', pos: 'n.', meaning: '能量；精力' }, { word: 'sleepy', ipa: 'ˈsliːpi', pos: 'adj.', meaning: '困倦的' },
      { word: 'snack', ipa: 'snæk', pos: 'n.', meaning: '零食；点心' }, { word: 'instead', ipa: 'ɪnˈsted', pos: 'adv.', meaning: '代替；反而' },
    ],
    predict: { q: '文章认为健康饮食只取决于“吃什么”吗？', options: ['是，只取决于食物种类', '不是，还取决于怎么吃和饮食习惯', '文章没有讨论'], answer: 1, hint: '看第二段最后一句' },
    quiz: [
      { q: 'What is a problem with eating fast food too often?', options: ['It has lots of salt, fat, and sugar', 'It always gives too much energy', 'It makes fruit taste sweet'], answer: 0, why: '原文指出 fast food “often has lots of salt, fat, and sugar”，可使人增重并增加心脏问题风险。' },
      { q: 'Why is breakfast important?', options: ['It gives us energy for work and study', 'It makes us feel sleepy', 'It means eating only fruit'], answer: 0, why: '原文说 “food gives us energy”，不吃早餐容易困倦、难以集中。' },
      { q: 'What healthier snack does the text suggest?', options: ['Ice cream', 'Sweets', 'Fruit'], answer: 2, why: '原文建议 “have some fruit instead”。' },
    ],
    conclusion: { quote: 'Remember: You are what you eat. Healthy eating means eating healthy food and having good eating habits.', why: '文章通过快餐、不吃早餐和过多甜食三个例子说明饮食问题及后果，并提出自己做饭、三餐规律、用水果替代甜零食等建议。说明文常用 make、cause、if... 等表达因果和条件。', src: '人教版《英语 七年级下册》Unit 4 Section B 1b · 官方电子教材第30页' },
  },
  u6rainshine: {
    id: 'u6rainshine', title: 'Climbing Mount Huangshan（雨中登黄山）', unit: 'Unit 6 Rain or Shine', coverLines: ['Weather &', 'Feelings'], sourcePages: '46',
    passage: [
      'We\'re here at Mount Huangshan!\nThe clouds look amazing. It feels like a magical place. The trees and rocks look like a part of a painting.\nHelen 7:22 | 1 May',
      'We\'re at a rest area now. Climbing is hard, but we\'re making good progress. Although the weather is bad, many people here are still in high spirits. I don\'t think my brother Peter is enjoying the experience very much, so I\'m encouraging him.\nHelen 9:18 | 1 May',
      'The sun is shining through the clouds! It\'s a lovely sight. I\'m so glad we\'re here at Bright Peak.\nHelen 10:36 | 1 May',
      'Today I\'m visiting Mount Huangshan with my family. I\'m not really enjoying the experience. Everything looks grey, and you can\'t see much because of the heavy fog. The ground is very wet, so we have to climb slowly.\nPeter 6:35 | 1 May',
      'Climbing is tiring! My shoes are all wet and dirty too. There are many other tourists at this rest area, but they don\'t seem tired at all. Instead, they\'re talking and laughing! My sister Helen is also in high spirits.\nPeter 9:15 | 1 May',
      'We\'re here at Bright Peak. Mount Huangshan is beautiful in the sunlight. I\'m tired and hungry, but it feels good to be at the top!\nPeter 10:40 | 1 May',
    ],
    glossary: [
      { word: 'amazing', ipa: 'əˈmeɪzɪŋ', pos: 'adj.', meaning: '令人惊奇的' }, { word: 'progress', ipa: 'ˈprəʊɡres', pos: 'n.', meaning: '进展；进步' },
      { word: 'although', ipa: 'ɔːlˈðəʊ', pos: 'conj.', meaning: '虽然；尽管' }, { word: 'high spirits', ipa: 'haɪ ˈspɪrɪts', pos: 'n.', meaning: '情绪高涨' },
      { word: 'encouraging', ipa: 'ɪnˈkʌrɪdʒɪŋ', pos: 'v.', meaning: '鼓励（现在分词）' }, { word: 'fog', ipa: 'fɒɡ', pos: 'n.', meaning: '雾' },
      { word: 'tiring', ipa: 'ˈtaɪərɪŋ', pos: 'adj.', meaning: '累人的' }, { word: 'tourists', ipa: 'ˈtʊərɪsts', pos: 'n.', meaning: '游客' },
    ],
    predict: { q: '天气和景色是怎样影响 Helen 与 Peter 的情绪的？', options: ['两人始终都同样兴奋', '天气不好时 Peter 不太享受，放晴后两人都感到值得', '景色对情绪没有任何影响'], answer: 1, hint: '按时间顺序比较两人的帖子' },
    quiz: [
      { q: 'How does Helen feel at 7:22?', options: ['The clouds look amazing', 'She feels bored and cold', 'She wants to go home'], answer: 0, why: 'Helen 在7:22写 “The clouds look amazing. It feels like a magical place.”' },
      { q: 'Why does Peter say they have to climb slowly at first?', options: ['The ground is very wet', 'The sun is too hot', 'They have no shoes'], answer: 0, why: 'Peter 写 “The ground is very wet, so we have to climb slowly.”' },
      { q: 'What changes Peter’s feeling at Bright Peak?', options: ['The sunlight makes the mountain beautiful', 'The visitors all leave', 'It starts raining harder'], answer: 0, why: 'Peter 说阳光下的黄山很美，虽然又累又饿，但在山顶感觉很好。' },
    ],
    conclusion: { quote: 'Although the weather is bad, many people here are still in high spirits. ... Mount Huangshan is beautiful in the sunlight. I\'m tired and hungry, but it feels good to be at the top!', why: '两兄妹按时间顺序发帖，记录不同地点、天气和心情。although 引导让步，so/because 表因果；同一天气对两个人的感受不同，说明人的情绪也受期待、体力和视角影响。', src: '人教版《英语 七年级下册》Unit 6 Section B 1b · 官方电子教材第46页' },
  },
};