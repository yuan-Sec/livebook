import test from 'node:test';
import assert from 'node:assert/strict';
import {
  H_PLANCK, M_E, M_P, E_CHARGE, deBroglieLambda, electronMomentum, electronLambda,
  electronLambdaNm, electronLambdaRelativistic, particleLambda, fringeSpacing,
  interferenceIntensity, TEXTBOOK_CASES,
} from '../src/lessons/kit/matterWave.js';

const near = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol;

test('德布罗意关系 λ = h/p，动量越大波长越短', () => {
  assert.ok(near(deBroglieLambda(H_PLANCK / 1e-10), 1e-10));
  assert.ok(deBroglieLambda(2e-24) < deBroglieLambda(1e-24));
  assert.equal(deBroglieLambda(0), Infinity);
});

test('电子 100 V 加速后 λ ≈ 0.12 nm，与课本一致', () => {
  const nm = electronLambdaNm(100);
  assert.ok(nm > 0.11 && nm < 0.13, `100 V 电子波长应为 ~0.12 nm，实得 ${nm}`);
  // λ ∝ 1/√U
  assert.ok(near(electronLambdaNm(400) / nm, 0.5, 1e-9));
  assert.ok(near(electronMomentum(400) / electronMomentum(100), 2, 1e-9));
});

test('子弹 0.01 kg、300 m/s 的 λ ≈ 2.2×10⁻³⁴ m，远小于宏观尺度', () => {
  const lam = particleLambda(0.01, 300);
  assert.ok(lam > 2.0e-34 && lam < 2.4e-34, `子弹波长异常：${lam}`);
  assert.ok(lam < 1e-20); // 根本无法观察波动性
  assert.equal(TEXTBOOK_CASES.length, 2);
  assert.equal(TEXTBOOK_CASES[0].visible, false);
  assert.equal(TEXTBOOK_CASES[1].visible, true);
});

test('同动能的电子与质子，质量小的电子波长更长', () => {
  const Ek = 100 * E_CHARGE;
  const pe = Math.sqrt(2 * M_E * Ek), pp = Math.sqrt(2 * M_P * Ek);
  assert.ok(deBroglieLambda(pe) > deBroglieLambda(pp));
  assert.ok(near(deBroglieLambda(pe) / deBroglieLambda(pp), Math.sqrt(M_P / M_E), 1e-6));
});

test('相对论修正小电压下趋近非相对论，高电压下波长更短', () => {
  assert.ok(near(electronLambdaRelativistic(10) / electronLambda(10), 1, 1e-4));
  assert.ok(electronLambdaRelativistic(1e6) < electronLambda(1e6));
});

test('双缝条纹间距 Δx = Lλ/d，中心最亮、相邻间距一致', () => {
  const L = 1, d = 1e-5, lam = 1e-10;
  const dx = fringeSpacing(L, d, lam);
  assert.ok(near(dx, 1e-5));
  assert.ok(near(interferenceIntensity(0, L, d, lam), 1));
  assert.ok(near(interferenceIntensity(dx, L, d, lam), 1)); // 下一个亮纹
  assert.ok(near(interferenceIntensity(dx / 2, L, d, lam), 0)); // 暗纹
  assert.ok(fringeSpacing(L, d, 2 * lam) > dx); // 波长越长条纹越宽
});
