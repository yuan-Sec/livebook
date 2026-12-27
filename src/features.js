// 功能开关（改了要重新部署才到线上）
export const FEATURES = {
  // 下载离线版（U 盘上双击打开的那个 HTML，见 tools/build_offline.mjs）。
  // false：线上不放，首页没有“下载离线版”，部署时也不做分科离线包；本地开发（npm run dev）照常显示，方便试。
  offline: true,
  // 还没准备好上线的书：线上书架不放、网址也打不开；本地开发（npm run dev）照常显示，方便接着做。准备好了就从这里删掉。
  // 英语五本（七上到九上）这次一起上：20 篇阅读都按现行标准做完、审过（分支 english）
  hiddenBooks: [],
  // 还没准备好上线的单张活页：线上书页上不挂、网址也打不开（网址加 ?draft 或本地开发照常显示）。改好一张就从这里删掉一张。
  // 物理：34 张旧版活页已完成自动复检（QA 打开/布局/鼠标与模型测试），按 docs/audit/physics-hidden-reactivation.md 重新上线。
  hiddenLessons: [
    // 英语：八下 Unit 4 登峰那一课的旧版（现行的是 u4peak5）；u4peak 另有会话在重做，做完再放
    'u4peak',
  ],
};
