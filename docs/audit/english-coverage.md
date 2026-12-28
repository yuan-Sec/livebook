# 英语教材覆盖审计（阶段一）

日期：2026-12-27。基线：最新仓库 `a8591ba` 加本工作副本物理完整补丁。

## 目标范围（13 册）

- 初中人教版：七年级上册、七年级下册、八年级上册、八年级下册、九年级上册、九年级下册（新版九下仍待正式出版/上线核验）。
- 高中人教版：必修第一、二、三册；选择性必修第一、二、三、四册，共 7 册。
- 目标合计 13 册：已有教材清单和书架 5 册；高中 7 册、初中九下 1 册尚未接入。

## 阶段一完成：现有阅读资产全部接入

此前仓库已有通用阅读引擎、音频/词卡数据与 19 篇按元数据生成的阅读模块，但 `books.json` 只挂了九上 2 个模块。现已通过 `tools/merge_english_readings.mjs` 按 `tools/reading/lessons/<id>/meta.json` 自动接入。

| 册 | book_id | 书架模块 | 阅读篇数 | 已覆盖单元（8 单元制） | 尚缺单元 |
|---|---|---:|---:|---|---|
| 英语七上 | yingyu-7s | 8 | 8 | U1–U8 | 无 |
| 英语七下 | yingyu-7x | 8 | 8 | U1–U8 | 无 |
| 英语八上 | yingyu-8s | 8 | 8 | U1–U8 | 无 |
| 英语八下 | yingyu-8x | 8 | 8 | U1–U8 | 无 |
| 英语九上 | yingyu-9s | 9 | 8 | U1,U2,U3,U5,U6,U7,U8 | U4 |
| **合计** | **5 册** | **41** | **40** | **39 / 40 单元** | **1 单元** |

说明：

- 九上 7 个模块 = 6 篇阅读（`starreach`、`u6space` 同属 U6 两篇）+ 1 个 `u6open` 单元首页，所以模块数比覆盖单元多 2。
- `u4peak` 是八下 U4 的旧版，继续保持隐藏；现行 `u4peak5` 已上架。
- `u8gamesB`、多个 `u7*` 试做/比较版本不重复挂书，避免同一单元堆叠草稿。
- 七上新增 `u1youandme`、`u2family`、`u4favouritesubject`、`u5funclubs`、`u8different` 五篇：原文由出版社官方 HTML5 电子教材页图逐字核对，使用轻量精读引擎（点词释义、浏览器朗读、理解题、生词卡），不是带录音时间轴的旧 3D 阅读引擎，也没有伪造音频。
- 七下新增 `u2rules`、`u3keepfit`、`u4eatwell`、`u6rainshine` 四篇：同样由出版社官方页图核对原文，使用轻量精读引擎；U3 原文填空按课本给出的 skateboarding / use an exercise app / play baseball 补全。
- 八上新增 `u1holiday`、`u3similar`、`u5foodforthought`、`u6resolutions` 四篇：同样由出版社官方页图核对原文。U1 为跨页两日日记，U3 为跨页论坛，U6 句子填空按课本选项 D/A/B/C 补入。
- 八下新增 `u1hobbies`、`u3winorlose`、`u6france`、`u8rescue`；九上新增 `u1fasttrack`、`u3learner`，均由官方页图核对原文（八下 U1/U6/U8、九上 U3 跨页已补后续页）。
- 全部通用阅读引擎模块与新增精读均使用仓库/官方真实内容，不使用占位文字或假词卡。

## 验证

- `npm run build`：通过。
- 书架核验：33 册（原 29 + 英语补齐 4 册），英语配置 22 / 实际模块 22。
- `node tools/qa.mjs` 21 个通用阅读模块 `--flow` 全部完成；`starreach` 基础 QA 通过，`--flow` 因定制场景无通用 `debug.qa` 会跳入质检脚本空对象错误，课程本身可打开与交互。
- 为 `starreach`/`u7stage` 英语场景补齐 `public/english/**` 110 个运行资源，修复此工作副本因按需下载漏资源导致的 GLB 404。

## 阶段二（2026-12-28）：高中英语必修第一册接入

按“一门课一门课来”的顺序，先接入高中英语必修第一册（`yingyu-hs1`）：

- 平台条目：`普通高中教科书·英语必修 第一册`（id `8e62f140-1990-411e-8831-59a69bb53c1d`，138 页，约 27.7 MB，公开 CDN 可匿名下载）。
- 登记：`tools/pdf_paths.py`、`tools/fetch_textbooks.py`、`tools/render_pages.py`、`src/content/editions.js`、`public/books/yingyu-hs1/book.json`；同时把高中英语 7 册（必修一～三、选必一～四）全部加入 PDF 下载清单（40 册，约 0.93 GB）。
- 活页：Welcome Unit「First Impressions」+ Unit 1–5「The Freshman Challenge / Explore Peru / Living Legends of Sports / The Night the Earth Didn’t Sleep / The Chinese Writing System」共 6 篇，全部按官方 PDF 原文逐段核对，用轻量精读引擎（`kit/englishMiniReader.js`），数据在 `kit/englishMiniHs1.js`。
- 精读引擎补充：`fig` 可由条目配置（高中为 Reading and Thinking）；新增 `debug.qa` 自动流程（点生词 → 答对全部理解题 → 掀开结论），所有精读页（含初中 19 篇）都能跑完整 QA。
- 页图：本地渲染 138 页（`public/books/yingyu-hs1/`，被 `.gitignore` 排除，未入库）。

| 册 | book_id | 单元覆盖 | 挂载模块 | 说明 |
|---|---|---|---|---|
| 英语 必修第一册 | yingyu-hs1 | Welcome Unit + 5 / 5 | 6 | Reading and Thinking 板块 |

验证：`node --test tests/englishMini.test.js` 5/5 通过；全库 500/500 通过；`node tools/qa.mjs h1welcome h1u1freshman h1u2peru h1u3legends h1u4quake h1u5writing u1youandme --flow --shots` 7/7 通过。

## 阶段三（2026-12-28）：高中英语必修第二册接入

- 平台条目：`普通高中教科书·英语必修 第二册`（id `144425f4-87a0-4a3a-82b7-ea7be112856c`，126 页，约 24.6 MB，公开 CDN 可匿名下载）。
- 登记：`tools/render_pages.py`（5 个单元，page_offset 6，每单元 Listening and Speaking / Reading and Thinking / Reading for Writing 三节）、`src/content/editions.js`、`public/books/yingyu-hs2/book.json`；本地渲染 126 页书页图（未入库）。
- 活页：Unit 1「From Problems to Solutions」、Unit 2「A Day in the Clouds」、Unit 3「Stronger Together」、Unit 4「What’s in a Name?」、Unit 5「The Virtual Choir」共 5 篇，官方 PDF 原文逐段核对，数据在 `kit/englishMiniHs2.js`。

| 册 | book_id | 单元覆盖 | 挂载模块 | 说明 |
|---|---|---|---|---|
| 英语 必修第二册 | yingyu-hs2 | 5 / 5 | 5 | Reading and Thinking 板块 |

验证：`tests/englishMini.test.js` 6/6 通过；`node tools/qa.mjs h2u1heritage h2u2antelope h2u3internet h2u4uk h2u5choir --flow --shots` 5/5 通过。

## 阶段四（2026-12-28）：高中英语必修第三册接入

- 平台条目：`普通高中教科书·英语必修 第三册`（id `bf54b36f-4c75-4c91-8b9c-53ce15e4f903`，130 页，约 27.3 MB，公开 CDN 可匿名下载）。
- 登记：`tools/render_pages.py`（5 个单元，page_offset 6，印刷页 1/13/25/37/49，每单元 LS +1 / RT +3 / RW +7）、`src/content/editions.js`、`public/books/yingyu-hs3/book.json`；本地渲染 130 页书页图（未入库）。
- 活页：Unit 1「Why Do We Celebrate Festivals?」、Unit 2「Mother of Ten Thousand Babies」（林巧稚）、Unit 3「Li Lan’s Travel Journal」（旧金山多元文化）、Unit 4「Space: The Final Frontier」（原文四处删句按 A–D 补回）、Unit 5「The Million Pound Bank Note, Act 1, Scene 3」共 5 篇，官方 PDF 原文逐段核对，数据在 `kit/englishMiniHs3.js`。
- 书架：`merge_english_readings.mjs` 增加 `yingyu-hs3`，`books.json` 变为 36 册 / 413 个活页（英语 57 张）。

| 册 | book_id | 单元覆盖 | 挂载模块 | 说明 |
|---|---|---|---|---|
| 英语 必修第三册 | yingyu-hs3 | 5 / 5 | 5 | Reading and Thinking 板块 |

验证：`tests/englishMini.test.js` 7/7 通过；`node tools/qa.mjs h3u1festivals h3u2linqiaozhi h3u3cultures h3u4space h3u5money --flow --shots --par=3` 5/5 通过；全库 502/502 通过。

## 阶段五（2026-12-28）：高中英语选择性必修第一册接入

- 平台条目：`普通高中教科书·英语选择性必修 第一册`（id `ec1adf40-7bf0-48a4-9902-89162f59277d`，130 页，约 26.2 MB，公开 CDN 可匿名下载）。
- 登记：`tools/render_pages.py`（5 个单元，page_offset 6，印刷页 1/13/25/37/49；本册 Reading and Thinking 在第 2 页，即 +1；Using Language +5、Reading for Writing +7）、`src/content/editions.js`、`public/books/yingyu-hsx1/book.json`；本地渲染 130 页书页图（未入库）。
- 活页：Unit 1「Tu Youyou Awarded Nobel Prize」、Unit 2「Smart Homes to Make Life Easier」、Unit 3「Sarek National Park — Europe’s Hidden Natural Treasure」（原文四个小标题在结语中对应说明）、Unit 4「Listening to How Bodies Talk」、Unit 5「A Pioneer for All People」（袁隆平）共 5 篇，官方 PDF 原文逐段核对，数据在 `kit/englishMiniHsx1.js`。
- 书架：`merge_english_readings.mjs` 增加 `yingyu-hsx1`，`books.json` 变为 37 册 / 418 个活页（英语 62 张）。

| 册 | book_id | 单元覆盖 | 挂载模块 | 说明 |
|---|---|---|---|---|
| 英语 选择性必修第一册 | yingyu-hsx1 | 5 / 5 | 5 | Reading and Thinking 板块 |

验证：`tests/englishMini.test.js` 8/8 通过；`node tools/qa.mjs hx1u1tu hx1u2smart hx1u3sarek hx1u4body hx1u5yuan --flow --shots --par=3` 5/5 通过；全库 503/503 通过。

## 阶段六（2026-12-28）：高中英语选择性必修第二册接入

- 平台条目：`普通高中教科书·英语选择性必修 第二册`（id `0d537335-d02c-4774-85e2-7554c86fea7e`，134 页，约 21.8 MB，公开 CDN 可匿名下载）。
- 登记：`tools/render_pages.py`（5 个单元，page_offset 6，印刷页 1/13/25/37/49；Reading and Thinking 在第 2 页 +1，Using Language +5、Reading for Writing +7）、`src/content/editions.js`、`public/books/yingyu-hsx2/book.json`；本地渲染 134 页书页图（未入库）。
- 活页：Unit 1「John Snow Defeats “King Cholera”」、Unit 2「Business Student Building Bridges」（谢蕾留学）、Unit 3「Culture and Cuisine」、Unit 4「Seeing the True North via Rail: Vancouver and the Heart of Canada」、Unit 5「First Aid for Burns」（医院宣传单体，按 Causes / Types / Characteristics / First-aid treatment 分块整理）共 5 篇，官方 PDF 原文逐段核对，数据在 `kit/englishMiniHsx2.js`。
- 说明：本册 PDF 第 38 页（印刷页 32）页眉误标 WORKBOOK，内容实为 Unit 3 的 Reading for Writing（healthy diet 一文），不影响本册 Reading and Thinking 取页；Unit 4 的 Reading and Thinking 正文在印刷页 38–39 结束（多伦多），其续篇（多伦多→蒙特利尔）在印刷页 44 的 Reading for Writing 板块，未纳入本篇。
- 书架：`merge_english_readings.mjs` 增加 `yingyu-hsx2`，`books.json` 变为 38 册 / 423 个活页（英语 67 张）。

| 册 | book_id | 单元覆盖 | 挂载模块 | 说明 |
|---|---|---|---|---|
| 英语 选择性必修第二册 | yingyu-hsx2 | 5 / 5 | 5 | Reading and Thinking 板块 |

验证：`tests/englishMini.test.js` 9/9 通过；`node tools/qa.mjs hx2u1snow hx2u2xielei hx2u3cuisine hx2u4canada hx2u5burns --flow --shots --par=3` 5/5 通过；全库 504/504 通过。

## 阶段七（2026-12-28）：高中英语选择性必修第三册接入

- 平台条目：`普通高中教科书·英语选择性必修 第三册`（id `671e59b0-608f-49c6-8f23-e076decf27e2`，130 页，约 31.2 MB，公开 CDN 可匿名下载）。
- 登记：`tools/render_pages.py`（5 个单元，page_offset 6，印刷页 1/13/25/37/49；Reading and Thinking 在第 2 页 +1，Using Language +5、Reading for Writing +7）、`src/content/editions.js`、`public/books/yingyu-hsx3/book.json`；本地渲染 130 页书页图（未入库）。
- 活页：Unit 1「A Short History of Western Painting」、Unit 2「Habits for a Healthy Lifestyle」、Unit 3「Climate Change Requires the World's Attention」、Unit 4「A Successful Failure」（沙克尔顿“坚忍号”南极远征）、Unit 5「A Few Simple Forms of English Poems」（按 5 种诗歌形式分节）共 5 篇，官方 PDF 原文逐段核对，数据在 `kit/englishMiniHsx3.js`。
- 书架：`merge_english_readings.mjs` 增加 `yingyu-hsx3`，`books.json` 变为 39 册 / 428 个活页（英语 72 张）。

| 册 | book_id | 单元覆盖 | 挂载模块 | 说明 |
|---|---|---|---|---|
| 英语 选择性必修第三册 | yingyu-hsx3 | 5 / 5 | 5 | Reading and Thinking 板块 |

验证：`tests/englishMini.test.js` 10/10 通过；`node tools/qa.mjs hx3u1painting hx3u2habits hx3u3climate hx3u4failure hx3u5poems --flow --shots --par=3` 5/5 通过；全库 505/505 通过。

## 阶段八（2026-12-28）：高中英语选择性必修第四册接入（高中 7 册全部完成）

- 平台条目：`普通高中教科书·英语选择性必修 第四册`（id `5f0829b2-fc05-479b-a51e-47f871598eba`，130 页，约 26.7 MB，公开 CDN 可匿名下载）。
- 登记：`tools/render_pages.py`（5 个单元，page_offset 6，印刷页 1/13/25/37/49；Reading and Thinking 在第 2 页 +1，Using Language +5、Reading for Writing +7）、`src/content/editions.js`、`public/books/yingyu-hsx4/book.json`；本地渲染 130 页书页图（未入库）。
- 活页：Unit 1「Satisfaction Guaranteed (Adapted)」（阿西莫夫科幻小说，Claire 与机器人 Tony）、Unit 2「Iconic Attractions」（四篇日期博客：25 Sep / 1 Oct / 3 Oct / 6 Oct，澳大利亚食物与原住民文化、迪吉里杜管）、Unit 3「Reaching Out Across the Sea」（海上丝绸之路、郑和下西洋、21 世纪海上丝绸之路与北极科考）、Unit 4「Volunteering in the Bush」（Jo 在巴布亚新几内亚的志愿教师博客，8 March / 17 April）、Unit 5「Working Out What You Want to Do」（职业倾向测试与 RIASEC 六种工作性格）共 5 篇，官方 PDF 原文逐段核对，数据在 `kit/englishMiniHsx4.js`。
- 书架：`merge_english_readings.mjs` 增加 `yingyu-hsx4`，`books.json` 变为 **40 册 / 433 个活页**（英语 77 张，其中高中 7 册 36 张 Reading and Thinking 全部完成）。

| 册 | book_id | 单元覆盖 | 挂载模块 | 说明 |
|---|---|---|---|---|
| 英语 选择性必修第四册 | yingyu-hsx4 | 5 / 5 | 5 | Reading and Thinking 板块 |

验证：`tests/englishMini.test.js` 11/11 通过；`node tools/qa.mjs hx4u1satisfaction hx4u2iconic hx4u3sea hx4u4bush hx4u5career --flow --shots --par=3` 5/5 通过；全库 506/506 通过。

## 下一步

1. 补齐九上 U4 Our Memory（官方页图接口触发滑动验证，待恢复后用官方页面或音频核实，不绕过验证码）。
2. 九年级下册：平台目前没有人教版新版条目，待正式上线后再核验接入。

> AI生成
