import test from 'node:test';
import assert from 'node:assert/strict';
import {
  uEnergyMeV, deuteriumExample, specificBE, totalBE, NUCLIDES, TEXTBOOK_LABELS, REACTIONS, reactionSummary,
} from '../src/lessons/kit/bindingEnergy.js';

const near = (a, b, eps) => assert.ok(Math.abs(a - b) < eps, `${a} != ${b} (eps=${eps})`);

test('1 u 对应 931.5 MeV（课本练习第 4 题）；课本氘核例题 Δm=3.90e-30 kg、ΔE=3.51e-13 J≈2.19 MeV、比结合能≈1.10 MeV', () => {
  near(uEnergyMeV(), 931.5, 0.01);
  const d = deuteriumExample();
  near(d.mSumKg, 3.3475e-27, 1e-40);
  near(d.dmKg, 3.90e-30, 1e-40);
  near(d.dE_J, 3.51e-13, 0.01e-13);        // 3.505e-13 四舍五入即 3.51e-13
  near(d.dE_MeV, 2.19, 0.01);              // 2.188 MeV ≈ 2.19
  near(d.perNucleonMeV, 1.10, 0.01);       // 1.094 ≈ 1.09–1.10（课本用 c=3.00e8 与 1.60e-19 得精确 1.095→1.10）
  // 课本原文公式核算：2.19 / 2 = 1.095 → 1.10
  near(d.textbookMeV / 2, 1.095, 1e-9);
});

test('比结合能数据表覆盖课本图 5.3-4 标出的全部核素，峰值在中等核（Fe/Ni 附近约 8.8 MeV），两端低', () => {
  const labels = new Set(NUCLIDES.map((n) => n.label));
  for (const l of TEXTBOOK_LABELS) assert.ok(labels.has(l), `缺少课本标注核素 ${l}`);
  const beHe = specificBE(4), beFe = specificBE(56), beU = specificBE(235), beH2 = specificBE(2);
  assert.ok(beH2 < 1.2);
  assert.ok(beHe > 7.0 && beHe < 7.1);
  assert.ok(beFe > 8.7 && beFe < 8.85 && beFe > beU && beU > 7.5 && beU < 7.7);
  // 比结合能 × 核子数 × 1.6605e-27 kg 量级自洽：⁴He 总结合能约 28.3 MeV
  near(totalBE(NUCLIDES.find((n) => n.key === 'He4')), 28.30, 0.01);
});

test('聚变 ²H+³H→⁴He+n 放能 17.6 MeV；铀 235 裂变单次质量亏损放能约 173 MeV（计入衰变课本按 200 MeV 估算）', () => {
  const dt = reactionSummary(REACTIONS.find((r) => r.id === 'dt'));
  near(dt.QmeV, 17.6, 0.05);
  assert.ok(dt.deltaPer > 3.5 && dt.afterPer > dt.beforePer); // 平均每个核子比结合能提升

  const u = reactionSummary(REACTIONS.find((r) => r.id === 'u235'));
  near(u.QmeV, 173.3, 1.0);
  assert.equal(u.nBefore, u.nAfter); // 质量数守恒
  assert.ok(u.afterPer - u.beforePer > 0.7 && u.afterPer - u.beforePer < 0.8); // 每核子多放约 0.73 MeV
  // 课本“按 200 MeV 估算，1 kg 铀235 相当于 2800 t 标准煤”量级检验：1 kg U-235 裂变总能量
  const nU = 1000 / (235 * 1.660539e-24); // mol? 这里用克/克每摩尔：1000 g / 235 g·mol⁻¹ × N_A
  void nU;
  const nAtoms = (1000 / 235) * 6.02214076e23;
  const E_J = nAtoms * 200 * 1.602176634e-13; // J
  const coalT = E_J / 2.93e10; // 1 t 标准煤放 2.93e10 J（课本脚注）
  near(coalT, 2800, 60); // ≈ 2772 t ≈ 2800 t
});

test('反例验证：铁 56 拆成两个硅 28 或氦 4 拆成自由核子都是吸能（Q<0），不是“裂变就必然放能”', () => {
  for (const id of ['fe2si', 'hesplit']) {
    const r = reactionSummary(REACTIONS.find((x) => x.id === id));
    assert.ok(r.QmeV < 0, `${id} 应吸能，实测 Q=${r.QmeV}`);
    assert.ok(r.deltaPer < 0);
  }
});
