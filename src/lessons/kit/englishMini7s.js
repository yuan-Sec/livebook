// 七上 U1/U2/U4/U5/U8 官方课文原文轻量精读数据（用于补齐缺失单元，不使用旧教材文本）。
export const ENGLISH_MINI_7S = {
  u1youandme: {
    id: 'u1youandme', title: 'Making New Friends（交新朋友）', unit: 'Unit 1 You and Me', coverLines: ['Making', 'New Friends'], sourcePages: '24',
    passage: [
      'Making new friends',
      'Pauline Lee\n11:35\nHi, I’m Pauline Lee, and I’m 14 years old. I live in Singapore with my big family. I have a pet. It’s a parrot. Her name is Coco. She can speak some Chinese! My favourite sport is tennis. I often play it with my friends after school. Do you want to be my friend?',
      'Peter Brown\n13:40\nHi there! My name is Peter Brown. I’m 13 years old. I’m from London, in the UK. Now, I live in Beijing with my family. My favourite food is Beijing roast duck, and my favourite place is the Great Wall. I like music, and I play the guitar. Would you like to be my friend?',
    ],
    glossary: [
      { word: 'Singapore', ipa: 'ˌsɪŋəˈpɔː', pos: 'n.', meaning: '新加坡' }, { word: 'parrot', ipa: 'ˈpærət', pos: 'n.', meaning: '鹦鹉' },
      { word: 'favourite', ipa: 'ˈfeɪvərɪt', pos: 'adj.', meaning: '最喜欢的' }, { word: 'tennis', ipa: 'ˈtenɪs', pos: 'n.', meaning: '网球' },
      { word: 'roast duck', ipa: 'rəʊst dʌk', pos: 'n.', meaning: '烤鸭' }, { word: 'the Great Wall', ipa: 'ˌɡreɪt ˈwɔːl', pos: 'n.', meaning: '长城' },
      { word: 'guitar', ipa: 'ɡɪˈtɑː', pos: 'n.', meaning: '吉他' },
    ],
    predict: { q: 'Pauline 和 Peter 的自我介绍有什么共同点？', options: ['都想和别人交朋友', '都来自英国', '都喜欢网球'], answer: 0, hint: '看两段最后一句' },
    quiz: [
      { q: 'Where does Pauline live?', options: ['Singapore', 'London', 'Beijing'], answer: 0, why: 'Pauline 说 “I live in Singapore with my big family.”' },
      { q: 'What is Peter’s favourite place?', options: ['The library', 'The Great Wall', 'Singapore'], answer: 1, why: 'Peter 说 “my favourite place is the Great Wall.”' },
    ],
    conclusion: { quote: 'Hi, I’m Pauline Lee... Do you want to be my friend? — Hi there! My name is Peter Brown... Would you like to be my friend?', why: '两篇自我介绍都包含姓名、年龄、居住地、家庭和爱好，并用友好问句邀请新朋友。介绍自己时可以先给基本信息，再补充一个兴趣和一个开放问题。', src: '人教版《英语 七年级上册》Unit 1 Section B 1b · 官方电子教材第24页' },
  },
  u2family: {
    id: 'u2family', title: 'Meet My Family（介绍我的家人）', unit: 'Unit 2 We’re Family!', coverLines: ['Meet My', 'Family'], sourcePages: '32',
    passage: [
      'Hi, I’m Lily from Ireland. I love my big family. Here’s a photo of us. I’m the one with the pink hat.',
      'This is my dad, Fred. He’s very handsome. He often plays tennis with me. My little brother, Sam, is on his knee. Sam is seven, and he really likes chess. This is my mum, Jane. She’s beautiful and kind. She always reads with me at night. These are my grandparents, Jack and Sarah. They’re my dad’s parents. They have a dog. His name is Oscar.',
      'My grandparents have three grandchildren: Sam, my cousin Lucy, and me. They often say I’m their favourite grandchild, but I think they say the same thing to all of us!',
    ],
    glossary: [
      { word: 'Ireland', ipa: 'ˈaɪələnd', pos: 'n.', meaning: '爱尔兰' }, { word: 'handsome', ipa: 'ˈhænsəm', pos: 'adj.', meaning: '英俊的' },
      { word: 'knee', ipa: 'niː', pos: 'n.', meaning: '膝盖' }, { word: 'chess', ipa: 'tʃes', pos: 'n.', meaning: '国际象棋' },
      { word: 'kind', ipa: 'kaɪnd', pos: 'adj.', meaning: '和蔼的；友善的' }, { word: 'grandparents', ipa: 'ˈɡrænpeərənts', pos: 'n.', meaning: '祖父母；外祖父母' },
      { word: 'grandchildren', ipa: 'ˈɡræntʃɪldrən', pos: 'n.', meaning: '孙辈' }, { word: 'cousin', ipa: 'ˈkʌzn', pos: 'n.', meaning: '堂/表兄弟姐妹' },
    ],
    predict: { q: 'Lily 为什么说祖父母可能对每个孙辈都说“你是最喜欢的”？', options: ['她认为祖父母同样爱每个孙辈', '她不喜欢祖父母', '她只喜欢小狗 Oscar'], answer: 0, hint: '看最后一段' },
    quiz: [
      { q: 'Who is Sam?', options: ['Lily’s cousin', 'Lily’s little brother', 'Lily’s father'], answer: 1, why: '原文说 “My little brother, Sam, is on his knee.”' },
      { q: 'How many grandchildren do Lily’s grandparents have?', options: ['Two', 'Three', 'Four'], answer: 1, why: '原文列出 Sam、Lucy 和 Lily，共三个孙辈。' },
    ],
    conclusion: { quote: 'My grandparents have three grandchildren: Sam, my cousin Lucy, and me. They often say I’m their favourite grandchild...', why: '介绍家庭照片时，可以按照人物关系逐个说明，并补充外貌、性格、共同活动。最后一句幽默地表达祖父母对每个孙辈都同样疼爱。', src: '人教版《英语 七年级上册》Unit 2 Section B 1b · 官方电子教材第32页' },
  },
  u4favouritesubject: {
    id: 'u4favouritesubject', title: 'What’s Your Favourite Subject?（最喜欢的学科）', unit: 'Unit 4 My Favourite Subject', coverLines: ['Favourite', 'Subject'], sourcePages: '48',
    passage: [
      'Mike Davis\n@musicfan\n7:09 PM 19 October\nI\'m a student in Canada. I\'m very busy this year. I study maths, music, French, history, English, IT, science, and have gym. My favourite subject is music because the class is fun and we learn a lot of new songs. Music always makes me happy. My music teacher is excellent. He lets us play all kinds of interesting instruments. I want to be a singer in the future. How about you? What do you study? What\'s your favourite class and why?',
      'Wu Binbin\n@mathswhiz\n8:12 PM 19 October\nI\'m from China. This term, I have subjects like Chinese, history, maths, English, PE, and IT. I like all the subjects, but my favourite is maths. I like it because I\'m good with numbers. We learn how to work out maths problems in class. It feels like magic and is really fun. Maths is very useful in our life, and I want to be a scientist in the future.',
    ],
    glossary: [
      { word: 'busy', ipa: 'ˈbɪzi', pos: 'adj.', meaning: '忙碌的' }, { word: 'subject', ipa: 'ˈsʌbdʒɪkt', pos: 'n.', meaning: '学科；科目' },
      { word: 'excellent', ipa: 'ˈeksələnt', pos: 'adj.', meaning: '优秀的' }, { word: 'instruments', ipa: 'ˈɪnstrəmənts', pos: 'n.', meaning: '乐器' },
      { word: 'singer', ipa: 'ˈsɪŋə', pos: 'n.', meaning: '歌手' }, { word: 'numbers', ipa: 'ˈnʌmbəz', pos: 'n.', meaning: '数字' },
      { word: 'scientist', ipa: 'ˈsaɪəntɪst', pos: 'n.', meaning: '科学家' }, { word: 'useful', ipa: 'ˈjuːsfl', pos: 'adj.', meaning: '有用的' },
    ],
    predict: { q: 'Mike 和 Wu Binbin 喜欢各自学科的原因分别是什么？', options: ['音乐课有趣、数学让他擅长数字', '两门课都不用考试', '他们都想当歌手'], answer: 0, hint: '找 because 后面的内容' },
    quiz: [
      { q: 'What does Mike want to be in the future?', options: ['A scientist', 'A singer', 'A maths teacher'], answer: 1, why: 'Mike 说 “I want to be a singer in the future.”' },
      { q: 'Why does Wu Binbin like maths?', options: ['Because he is good with numbers', 'Because it is easy', 'Because his friend likes it'], answer: 0, why: '原文说 “I like it because I\'m good with numbers.”' },
    ],
    conclusion: { quote: 'My favourite subject is music because the class is fun... My favourite is maths. I like it because I\'m good with numbers.', why: '谈最喜欢的学科时，可以用 because 给原因，再举例说明课堂活动和未来职业愿望。两篇文本都是社交媒体帖子，包含账号、时间和话题标签等格式。', src: '人教版《英语 七年级上册》Unit 4 Section B 1b · 官方电子教材第48页' },
  },
  u5funclubs: {
    id: 'u5funclubs', title: 'We Want You! 社团招新', unit: 'Unit 5 Fun Clubs', coverLines: ['We Want', 'You!'], sourcePages: '56',
    passage: [
      'We Want You!',
      'Cooking Club\nDo you love Chinese food? Can you cook? Join our cooking club! Let\'s learn to cook your favourite Chinese food. Mapo tofu, beef noodles, jiaozi, baozi ... You name it! You can soon cook for your family. Join us in Room 303 at 4:30 p.m. on Wednesdays.\nEmail Ma Xiaohui at maxh.food@happymail.com for more information.',
      'Book Club\nDo you like reading? Join our book club! It\'s more than reading. We act out stories, talk about books, and make new friends. Books can open your mind and make you think. Come to the library on Tuesdays after school and fall in love with books!\nEmail Bill at billwhite@happymail.com for more information.',
      'Nature Club\nDo you love nature? Can you take good photos? Come hiking with us every Sunday afternoon! We watch birds, take photos, and collect plants and insects. We also visit nature parks. Discover wildlife right under your nose!\nEmail Jenny at jenny66@happymail.com for more information.',
    ],
    glossary: [
      { word: 'Cooking Club', ipa: 'ˈkʊkɪŋ klʌb', pos: 'n.', meaning: '烹饪社团' }, { word: 'jiaozi', ipa: 'dʒaʊˈzɜː', pos: 'n.', meaning: '饺子' },
      { word: 'Book Club', ipa: 'bʊk klʌb', pos: 'n.', meaning: '读书社团' }, { word: 'act out', ipa: 'ækt aʊt', pos: 'v.', meaning: '表演；把……演出来' },
      { word: 'library', ipa: 'ˈlaɪbrəri', pos: 'n.', meaning: '图书馆' }, { word: 'nature', ipa: 'ˈneɪtʃə', pos: 'n.', meaning: '大自然' },
      { word: 'hiking', ipa: 'ˈhaɪkɪŋ', pos: 'n.', meaning: '徒步旅行' }, { word: 'insects', ipa: 'ˈɪnsekts', pos: 'n.', meaning: '昆虫' },
      { word: 'wildlife', ipa: 'ˈwaɪldlaɪf', pos: 'n.', meaning: '野生动植物' },
    ],
    predict: { q: '这些社团广告想让读者做什么？', options: ['了解活动并报名参加', '购买厨具和书本', '只在周末写作业'], answer: 0, hint: '看标题和每段最后一个 Email' },
    quiz: [
      { q: 'When does the Cooking Club meet?', options: ['Tuesday after school', 'Every Sunday afternoon', 'Wednesday at 4:30 p.m.'], answer: 2, why: '原文说 “Join us in Room 303 at 4:30 p.m. on Wednesdays.”' },
      { q: 'Which club visits nature parks?', options: ['Cooking Club', 'Book Club', 'Nature Club'], answer: 2, why: 'Nature Club 的广告写 “We also visit nature parks.”' },
    ],
    conclusion: { quote: 'Do you love Chinese food? Can you cook? Join our cooking club! ... Do you like reading? Join our book club! ... Do you love nature? ... Come hiking with us!', why: '招新广告常用问句吸引读者，再说明活动、时间地点、联系邮箱。三段都用 “Do you...? Join/Come...” 结构，读者可以根据兴趣、时间和活动内容选择社团。', src: '人教版《英语 七年级上册》Unit 5 Section B 1b · 官方电子教材第56页' },
  },
  u8different: {
    id: 'u8different', title: 'Family Ties in Names（姓名里的家庭联系）', unit: 'Unit 8 We’re Different!', coverLines: ['Family Ties', 'in Names'], sourcePages: '76',
    passage: [
      'Family Ties in Names',
      'Hello! My name is Alan, and I’m from the UK. Here most people have a first, middle, and last name. My full name is Alan Luke Wood. Alan is my first name, Luke is my middle name, and Wood is my last name. We also call the last name a “family name” or “surname”.',
      'My grandfather also has three names. His full name is George Charles Wood. My father’s name is the same as my grandfather’s. Can you guess why? It shows great respect for my grandfather. People call my father George Charles Wood Junior, and they call my grandfather George Charles Wood Senior.',
      'My mother’s name was Linda Grant, but now her name is Linda Wood. Why is that? Because in the UK, a woman often changes her family name to her husband’s family name. Sometimes, however, the woman’s last name and the man’s last name are joined together. This allows both family names to live on.',
      'Names show family ties. What do you think?',
    ],
    glossary: [
      { word: 'middle', ipa: 'ˈmɪdl', pos: 'adj./n.', meaning: '中间的；中间名' }, { word: 'surname', ipa: 'ˈsɜːneɪm', pos: 'n.', meaning: '姓氏' },
      { word: 'respect', ipa: 'rɪˈspekt', pos: 'n.', meaning: '尊重' }, { word: 'Junior', ipa: 'ˈdʒuːniə', pos: 'adj.', meaning: '较年幼的（父子同名时称儿子）' },
      { word: 'Senior', ipa: 'ˈsiːniə', pos: 'adj.', meaning: '年长的（父子同名时称父亲）' }, { word: 'husband', ipa: 'ˈhʌzbənd', pos: 'n.', meaning: '丈夫' },
      { word: 'however', ipa: 'haʊˈevə', pos: 'adv.', meaning: '然而' }, { word: 'joined', ipa: 'dʒɔɪnd', pos: 'v.', meaning: '连接；结合' },
    ],
    predict: { q: '在英国，为什么父亲和祖父可以都叫 George Charles Wood？', options: ['为了表示对祖父的尊重', '他们不是一家人', '学校规定必须同名'], answer: 0, hint: '看第二段 “It shows...”' },
    quiz: [
      { q: 'What is Alan’s middle name?', options: ['Alan', 'Luke', 'Wood'], answer: 1, why: '原文说 “Alan is my first name, Luke is my middle name, and Wood is my last name.”' },
      { q: 'Why does the text mention Junior and Senior?', options: ['To show respect for the grandfather', 'To call two strangers', 'To name a place'], answer: 0, why: '原文说父子同名 “shows great respect for my grandfather”，并用 Junior/Senior 区分。' },
    ],
    conclusion: { quote: 'Names show family ties. What do you think?', why: '英文姓名常由 first name、middle name、last name 组成；last name 也叫 family name 或 surname。英国有儿子沿用父亲姓名并以 Junior/Senior 区分的做法，也有婚后改姓或合并姓氏的情况；这些姓名习惯反映家庭联系与文化差异。', src: '人教版《英语 七年级上册》Unit 8 Section B 1b · 官方电子教材第76页' },
  },
};