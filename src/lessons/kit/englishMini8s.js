// 八上 U1/U3/U5/U6 官方课文原文轻量精读数据；U6 1b 的句子填空按课本选项补入 D/A/B/C。
export const ENGLISH_MINI_8S = {
  u1holiday: {
    id: 'u1holiday', title: 'Vincent’s Holiday Diary（莫斯科假日日记）', unit: 'Unit 1 Happy Holiday', coverLines: ['Holiday', 'Diary'], sourcePages: '6',
    passage: [
      '17 July\nToday was our first day visiting Moscow. The weather was fine and everyone felt excited to visit some famous places in Russia.',
      'In the morning, we went to the Victory Museum. The Russian people built this museum to remember their fight against the Nazis during World War II. As we walked through the halls, the tour guide told us stories about the war.',
      'In one hall, I saw an artwork with thousands of glass “tears” falling down. It reminds us that war is terrible and peace does not come easily. We should not forget that.',
      'At noon, we had lunch at a restaurant near the park. I liked the ice cream there, so I ate a lot of it. But, during dinner, I didn’t feel like eating because I felt sick. So now, I just want to get a good night’s sleep.',
      '18 July\nIt rained last night, so this morning the air was fresh and cool. I felt much better today.',
      'We took the Moscow Metro to travel around. The metro stations are really beautiful. Sometimes I felt like I was walking inside a palace. After that, we went to Red Square. We saw some fantastic buildings there.',
      'In the afternoon, we arrived at a school and met a group of Russian students. We played games and soon became friends. Later, someone took out his accordion, and soon everyone got together to sing and dance. We were so happy that we didn\'t notice the time. It was such a good experience!',
    ],
    glossary: [
      { word: 'Moscow', ipa: 'ˈmɒskəʊ', pos: 'n.', meaning: '莫斯科' }, { word: 'Victory Museum', ipa: 'ˈvɪktəri mjuˈziːəm', pos: 'n.', meaning: '胜利博物馆' },
      { word: 'against', ipa: 'əˈɡenst', pos: 'prep.', meaning: '对抗；反对' }, { word: 'guide', ipa: 'ɡaɪd', pos: 'n.', meaning: '导游' },
      { word: 'peace', ipa: 'piːs', pos: 'n.', meaning: '和平' }, { word: 'palace', ipa: 'ˈpæləs', pos: 'n.', meaning: '宫殿' },
      { word: 'Red Square', ipa: 'red skweə', pos: 'n.', meaning: '红场' }, { word: 'accordion', ipa: 'əˈkɔːdiən', pos: 'n.', meaning: '手风琴' },
    ],
    predict: { q: 'Vincent 7月17日的日记主要记录了什么？', options: ['参观胜利博物馆和俄罗斯见闻，也写了身体不舒服', '只记录购物和天气', '只记录学校考试'], answer: 0, hint: '按日期找地点和感受' },
    quiz: [
      { q: 'What did Vincent see in one hall of the Victory Museum?', options: ['An artwork with thousands of glass “tears”', 'A football match', 'A new ice cream shop'], answer: 0, why: '原文写 “I saw an artwork with thousands of glass ‘tears’ falling down.”' },
      { q: 'How did Vincent feel on the morning of 18 July?', options: ['He felt much better after the rain', 'He felt sicker than before', 'He was angry with the students'], answer: 0, why: '18 July 日记说雨后的空气清新凉爽，“I felt much better today.”' },
      { q: 'What did Vincent and the Russian students do together?', options: ['Played games and sang and danced', 'Took a maths test', 'Stayed silent all afternoon'], answer: 0, why: '他们做游戏、交朋友，并一起唱歌跳舞。' },
    ],
    conclusion: { quote: 'It reminds us that war is terrible and peace does not come easily. We should not forget that. ... We were so happy that we didn’t notice the time. It was such a good experience!', why: '日记按日期和时间顺序写见闻与感受，用一般过去时叙述经历；既有对战争与和平的思考，也记录身体感受、地铁建筑和与俄罗斯学生交往的快乐。', src: '人教版《英语 八年级上册》Unit 1 Section B 1b · 官方电子教材第6页（跨页日记）' },
  },
  u3similar: {
    id: 'u3similar', title: 'Should Friends Be Similar or Different?（朋友应相似还是不同）', unit: 'Unit 3 Same or Different?', coverLines: ['Same or', 'Different?'], sourcePages: '26',
    passage: [
      `Forum
5 hours ago
Tom
Some people think that friends should be alike, but some other people think that friends should be different. What do you think? Should friends be similar or different?`,
      `4 hours ago
Matt
I think a good friend is like a mirror. You can understand people by knowing their friends. My friend, Stephen, is a great example. We often hang out together because we have similar hobbies and interests. For example, we both love sport. He plays badminton better than I do, so he always wins our matches. Because of that, I try harder when I practise, and now I’m getting better at badminton.
Stephen and I are similar in other ways. He is as serious as me. When we aren’t playing sport, we enjoy reading together. I read more history books than he does, and he reads a lot of novels. We often share interesting books with each other.`,
      `3 hours ago
Diana
I don’t agree. For me, friends who are different make me better. I think we should respect each other’s differences and learn from each other. For example, I am kind of shy, but my best friend, Yuan Lei, is outgoing. She has a great sense of humour too. Thanks to her, I am becoming more outgoing. Now I think meeting new people is really fun!
I have another friend, Zhang Yong. He is not afraid to give his opinion, especially when he thinks I am making a mistake. I am less straightforward than he is, but I am glad to have an honest friend.`,
    ],
    glossary: [
      { word: 'alike', ipa: 'əˈlaɪk', pos: 'adj.', meaning: '相似的；相像的' }, { word: 'mirror', ipa: 'ˈmɪrə', pos: 'n.', meaning: '镜子' },
      { word: 'badminton', ipa: 'ˈbædmɪntən', pos: 'n.', meaning: '羽毛球' }, { word: 'serious', ipa: 'ˈsɪəriəs', pos: 'adj.', meaning: '认真的；严肃的' },
      { word: 'respect', ipa: 'rɪˈspekt', pos: 'v.', meaning: '尊重' }, { word: 'shy', ipa: 'ʃaɪ', pos: 'adj.', meaning: '害羞的' },
      { word: 'outgoing', ipa: 'ˈaʊtɡəʊɪŋ', pos: 'adj.', meaning: '外向的' }, { word: 'honest', ipa: 'ˈɒnɪst', pos: 'adj.', meaning: '诚实的' },
    ],
    predict: { q: 'Matt 和 Diana 对“朋友应相似还是不同”各持什么观点？', options: ['Matt 赞成相似，Diana 赞成不同', '两人都赞成不同', '两人都没有表达观点'], answer: 0, hint: '找 I think / I don’t agree' },
    quiz: [
      { q: 'How is Matt similar to Stephen?', options: ['They both love sport and enjoy reading', 'They both dislike books', 'They are both outgoing'], answer: 0, why: 'Matt 说两人都喜欢运动、一起读书，而且同样认真。' },
      { q: 'What does Diana learn from her outgoing friend Yuan Lei?', options: ['She is becoming more outgoing', 'She is becoming shyer', 'She stops meeting people'], answer: 0, why: 'Diana 说 “Thanks to her, I am becoming more outgoing.”' },
      { q: 'Why is Diana glad to have Zhang Yong as a friend?', options: ['He is honest and gives his opinion', 'He always agrees with her', 'He never talks to her'], answer: 0, why: 'Diana 说张勇敢提意见，她很高兴有一个诚实的朋友。' },
    ],
    conclusion: { quote: 'I think a good friend is like a mirror. ... I don’t agree. For me, friends who are different make me better.', why: '论坛中 Tom 提问，Matt 用自己和 Stephen 的例子支持“相似的朋友互相促进”，Diana 用 Yuan Lei 和 Zhang Yong 的例子说明不同的朋友能让自己成长。比较结构 as...as、than 和 because/because of 用来表达相似、差异和原因。', src: '人教版《英语 八年级上册》Unit 3 Section B 1b · 官方电子教材第26页（跨页论坛）' },
  },
  u5foodforthought: {
    id: 'u5foodforthought', title: 'Food for Thought: Pumpkin Pie（南瓜派的回忆）', unit: 'Unit 5 What a Delicious Meal!', coverLines: ['Food for', 'Thought'], sourcePages: '46',
    passage: [
      `Food for Thought
“Cooking is love made visible.” That is what my grandmother always told me. Thanks to her, I love cooking. It’s a great way for me to share my love with others. Every time I sit at the table, after cooking for my family, we create memories. The smells and the food’s taste, along with our conversations, connect us to each other. What wonderful memories I have!`,
      `One of my favourite memories is my grandmother’s pumpkin pie. She always made it in autumn, when the weather got colder. Her friendly kitchen was the perfect place to warm up and enjoy a taste of the changing seasons. I still remember the days when the smell of cinnamon filled the room with sweetness. Now, every time I smell cinnamon, I think of my grandmother’s pumpkin pie.`,
      `My grandmother told me about her first pumpkin pie. When she was a college student in the US, she stayed with a host family. One year around Thanksgiving, the hostess taught her how to make a pumpkin pie. Many years later, she taught me how to make it too.`,
      `Pumpkin Pie Recipe
Ingredients: eggs, sugar, cinnamon, salt, pumpkin, cream, pie crust
Instructions:
• First, mix the eggs.
• Then, add the sugar, cinnamon, salt, pumpkin, and cream.
• Next, pour the mixture into the pie crust.
• After that, place the pie in the oven and cook for 40 to 50 minutes.
• Finally, let the pie cool for at least an hour before serving.`,
    ],
    glossary: [
      { word: 'visible', ipa: 'ˈvɪzəbl', pos: 'adj.', meaning: '看得见的' }, { word: 'memories', ipa: 'ˈmeməriz', pos: 'n.', meaning: '回忆；记忆' },
      { word: 'pumpkin', ipa: 'ˈpʌmpkɪn', pos: 'n.', meaning: '南瓜' }, { word: 'cinnamon', ipa: 'ˈsɪnəmən', pos: 'n.', meaning: '肉桂' },
      { word: 'college', ipa: 'ˈkɒlɪdʒ', pos: 'n.', meaning: '大学；学院' }, { word: 'Thanksgiving', ipa: 'ˌθæŋksˈɡɪvɪŋ', pos: 'n.', meaning: '感恩节' },
      { word: 'ingredients', ipa: 'ɪnˈɡriːdiənts', pos: 'n.', meaning: '原料；成分' }, { word: 'oven', ipa: 'ˈʌvn', pos: 'n.', meaning: '烤箱' },
    ],
    predict: { q: '为什么作者闻到肉桂香味就会想起祖母？', options: ['祖母常在秋天做肉桂南瓜派', '祖母卖肉桂', '作者不喜欢厨房'], answer: 0, hint: '看第二段' },
    quiz: [
      { q: 'Who taught the writer’s grandmother to make pumpkin pie?', options: ['Her hostess in the US', 'The writer’s mother', 'A restaurant cook in autumn'], answer: 0, why: '祖母在美国做交换学生时，寄宿家庭的 hostess 在感恩节前教她做南瓜派。' },
      { q: 'How long should the pie cook in the oven?', options: ['5 to 10 minutes', '40 to 50 minutes', 'At least one hour'], answer: 1, why: '食谱写 “cook for 40 to 50 minutes”；至少一小时是取出后冷却。' },
      { q: 'What does the writer think cooking is?', options: ['Love made visible', 'A difficult exam', 'A waste of time'], answer: 0, why: '开头引用祖母的话 “Cooking is love made visible.”' },
    ],
    conclusion: { quote: '“Cooking is love made visible.” ... The smells and the food’s taste, along with our conversations, connect us to each other.', why: '文章把南瓜派的味道、声音和家庭对话与记忆联系起来，并附食谱。食谱用 First、Then、Next、After that、Finally 等顺序连接词，动词用祈使句原形。', src: '人教版《英语 八年级上册》Unit 5 Section B 1b · 官方电子教材第46页' },
  },
  u6resolutions: {
    id: 'u6resolutions', title: 'Making Resolutions（制定新年决心）', unit: 'Unit 6 Plan for Yourself', coverLines: ['Making', 'Resolutions'], sourcePages: '56',
    passage: [
      `Making Resolutions
Do you know what a resolution is? A resolution is a promise that you make to yourself. People make resolutions to improve their life. The most common kind is a New Year's resolution. After all, the start of the year is often a perfect time for making resolutions.`,
      `Resolutions can be about anything. Some are about physical health. For example, some people may promise to exercise more or eat more healthily. Some resolutions have to do with learning new things. People might decide they are going to take up a hobby, like painting or photography. And some resolutions have to do with self-improvement, like becoming more confident or organized. For example, a student may decide to start a new study plan.`,
      `Although there are differences, most resolutions have one thing in common: People hardly ever keep them! But there are good reasons for this. Sometimes the resolutions may be too difficult to keep. And sometimes people just forget about them.`,
      `To make your resolutions work, you need to plan them wisely. Always make sure your resolution is possible to achieve. Don't set a goal that is too difficult or too much for you. Try to set mini-goals to help you achieve your resolution. And if you don't want to forget your resolutions, write them down. Also, talk about them with your family and friends. Encourage them to remind you of your goals. So what resolutions are you going to make? How are you going to keep them?`,
    ],
    glossary: [
      { word: 'resolution', ipa: 'ˌrezəˈluːʃn', pos: 'n.', meaning: '决心；决定' }, { word: 'promise', ipa: 'ˈprɒmɪs', pos: 'n.', meaning: '承诺' },
      { word: 'physical', ipa: 'ˈfɪzɪkl', pos: 'adj.', meaning: '身体的；物质的' }, { word: 'self-improvement', ipa: 'ˌself ɪmˈpruːvmənt', pos: 'n.', meaning: '自我提升' },
      { word: 'confident', ipa: 'ˈkɒnfɪdənt', pos: 'adj.', meaning: '自信的' }, { word: 'organized', ipa: 'ˈɔːɡənaɪzd', pos: 'adj.', meaning: '有条理的' },
      { word: 'achieve', ipa: 'əˈtʃiːv', pos: 'v.', meaning: '实现；达到' }, { word: 'remind', ipa: 'rɪˈmaɪnd', pos: 'v.', meaning: '提醒' },
    ],
    predict: { q: '为什么很多人难以坚持新年决心？', options: ['目标可能太难，或者人们会忘记', '所有决心都太容易', '家人从不提醒'], answer: 0, hint: '看第三段“good reasons”' },
    quiz: [
      { q: 'What is a resolution according to the text?', options: ['A promise you make to yourself', 'A gift from a friend', 'A kind of exam'], answer: 0, why: '第一段定义 “A resolution is a promise that you make to yourself.”' },
      { q: 'What does the text suggest if you don’t want to forget your resolutions?', options: ['Write them down and talk about them', 'Never tell anyone', 'Make the goal more difficult'], answer: 0, why: '最后一段建议 write them down，与家人朋友交流并请他们提醒。' },
      { q: 'Which sentence explains why New Year is a common time for resolutions?', options: ['After all, the start of the year is often a perfect time for making resolutions.', 'Try to set mini-goals to help you achieve your resolution.', 'A resolution is a promise that you make to yourself.'], answer: 0, why: 'D 句承接“新年决心最常见”，解释年初适合制定决心。' },
    ],
    conclusion: { quote: 'A resolution is a promise that you make to yourself. ... People hardly ever keep them! ... Try to set mini-goals to help you achieve your resolution.', why: '本文定义 resolution，分类举例，再分析难坚持的原因并提出可行建议。1b 的句子填空按课本四句补入：第一空 D（年初适合定决心）、第二空 A（学习新事物类）、第三空 B（学习计划例子）、第四空 C（分解成小目标）。', src: '人教版《英语 八年级上册》Unit 6 Section B 1b · 官方电子教材第56页（句子填空按课本选项补全）' },
  },
};