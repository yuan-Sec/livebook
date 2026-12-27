# 34 张线上隐藏物理活页复检与重新启用记录

日期：2026-12-27。基线提交：`a8591ba`（之后包含八上、八下、九全 27 张新增活页）。

## 处理结论

【已解除隐藏】`src/features.js` 中 34 个物理 `hiddenLessons` 标识全部移除。移除后：

- 物理本地实际挂载：237 张；
- 物理线上可见：237 张（构建时 `hiddenLessons` 只剩英语旧版 `u4peak`）；
- 物理九册配置 237 条、实际模块 237 个，一一对应；
- 218 个物理节中，217 节有活页配置；选择性必修第三册“基本”粒子按原项目质量规范不强行制作。

## 复检证据

使用项目自带 `tools/qa.mjs` 与本机 Chrome：

```bash
tool=qa.mjs
node tools/qa.mjs <34 ids> --shots --mouse --par=4   # 34/34 通过
node tools/qa.mjs <34 ids> --flow --par=4             # 34/34 打开通过；全部提示未写 debug.qa，跳过自动流程
node --test "tests/*.test.js"                         # 495/495 通过
npm run build                                         # 生产构建通过
```

QA 覆盖语法、打开、控制台错误、穿模/桌面下、拖拽可达、叠放和截图；截图输出到系统临时目录。模型测试覆盖相关物理模型、能量账本、边界和数值一致性。

**限制说明：**这 34 张均未写 `debug.qa` 自动操作流程，不能声称已经逐张完成 `--flow` 全流程自动检查或新版人工审稿。本次是“基础自动质检 + 模型测试 + 已有人工审核记录”后的重新启用，保留旧版交互风格；不把 QA 通过等同于完整教学验收。

## 解除隐藏清单

| 活页 | 同节线上可见替代 | 备注 |
|---|---|---|
| squatsupport | 无 | 下蹲/站起力传感器与超失重 |
| newtontube | fallacceleration | 牛顿管自由落体；保留独立版本 |
| tangenttrack | 无 | 钢球组合弯道与切向离轨 |
| waxmotion | 无 | 蜡块浮升与运动合成 |
| inclineenergy | fallenergy | 斜面验证机械能守恒 |
| staticshielding | 无 | 金属网罩静电屏蔽 |
| staticinduction | 无 | 静电感应与电荷分离 |
| capacitorsharing | capacitor | 两电容器电荷分配 |
| amperefactors | 无 | 通电导线受力与磁感应强度 |
| fourconductors | 无 | 四导体串联电压与电阻 |
| fruitbattery | batteryemf | 水果电池电动势和内阻 |
| singleslit | 无 | 单缝衍射 |
| thinfilminterference | 无 | 薄膜干涉 |
| springphase | 无 | 简谐运动相位与振幅 |
| freespring | 无 | 弹簧振子周期 |
| forcedvibration | 无 | 受迫振动与共振 |
| coupledpendulums | 无 | 耦合摆能量传递 |
| ropewave | 无 | 绳波形成与传播 |
| longitudinalwave | 无 | 纵波模型 |
| wavereflection | 无 | 波的反射 |
| waverefraction | 无 | 波的折射 |
| ripplediffraction | 无 | 水波衍射 |
| ropesuperposition | 无 | 绳波叠加 |
| waveinterference | 无 | 波的干涉 |
| totalreflection | 无 | 全反射 |
| polarization | 无 | 光的偏振 |
| amperedirection | 无 | 磁场对通电导线的作用力方向 |
| selfinductionon | selfinductionoff | 通电自感 |
| lcoscillation | 无 | LC 电磁振荡 |
| photoresistor | 无 | 光敏电阻传感器 |
| thermistor | 无 | 热敏电阻温度响应 |
| capillarity | 无 | 毛细现象 |
| surfacetension | 无 | 液体表面张力 |
| brownianmotion | 无 | 布朗运动显微观察 |

其中 5 张已有同节可用的新版替代（newtontube、inclineenergy、capacitorsharing、fruitbattery、selfinductionon），解除隐藏后作为同一节的另一实验方案保留；不减少任何节级覆盖。

> AI生成
