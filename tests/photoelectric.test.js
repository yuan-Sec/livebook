import test from 'node:test';
import assert from 'node:assert/strict';
import {
  E_CHARGE, H_J, ISAT_REF, METALS, U_MAX,
  canEmit, cutoffNu14, fitUcLine, lightRGB, maxKineticEV, photocurrentUA, stoppingVoltage,
} from '../src/lessons/kit/photoelectric.js';

const near = (a, b, eps = 0.01) => assert.ok(Math.abs(a - b) < eps, `${a} != ${b}`);

test('逸出功与课本表中的截止频率互相吻合，hν = W0 为临界', () => {
  assert.equal(METALS.length, 5);
  for (const m of METALS) {
    const nuC = cutoffNu14(m.W0);
    near(nuC, m.nuC, 0.04);
    assert.ok(!canEmit(m.W0, nuC - 0.01), `${m.name} 低于截止频率不应逸出`);
    assert.ok(canEmit(m.W0, nuC + 0.01), `${m.name} 高于截止频率应逸出`);
    near(stoppingVoltage(m.W0, nuC + 0.02), 0.02 * 4.135667696e-15 * 1e14, 0.005);
  }
});

test('低于截止频率时任何光强、任何电压都没有光电流（截止频率只由金属决定）', () => {
  const w0 = 2.29; // 钠
  for (const nu of [4.0, 5.0, 5.52]) {
    for (const intensity of [5, 50, 100]) {
      for (const U of [-3, -1, 0, 1, 3]) {
        assert.equal(photocurrentUA({ W0: w0, nu14: nu, intensity, U }), 0);
      }
    }
    assert.equal(stoppingVoltage(w0, nu), null);
  }
});

test('存在遏止电压且与光强无关；饱和电流随光强增大', () => {
  const W0 = 2.29, nu = 7.5;                       // 钠，hν = 3.10 eV，Ek = 0.81 eV
  const uc = stoppingVoltage(W0, nu);
  near(uc, maxKineticEV(W0, nu), 1e-9);
  assert.equal(photocurrentUA({ W0, nu14: nu, intensity: 100, U: -uc }), 0);
  assert.equal(photocurrentUA({ W0, nu14: nu, intensity: 20, U: -uc }), 0);
  assert.ok(photocurrentUA({ W0, nu14: nu, intensity: 100, U: -uc + 0.02 }) > 0);
  // 饱和电流与光强成正比
  near(photocurrentUA({ W0, nu14: nu, intensity: 50, U: U_MAX }), ISAT_REF * 0.5, 0.02);
  near(photocurrentUA({ W0, nu14: nu, intensity: 100, U: U_MAX }), ISAT_REF, 0.01);
  assert.ok(photocurrentUA({ W0, nu14: nu, intensity: 100, U: U_MAX }) < ISAT_REF);
  // 在 0 V 时电流不为 0（U=0 时电流并不为 0）
  assert.ok(photocurrentUA({ W0, nu14: nu, intensity: 100, U: 0 }) > 0);
  // I–U 单调不减
  let prev = -1;
  for (let U = -3; U <= 3.001; U += 0.05) {
    const I = photocurrentUA({ W0, nu14: nu, intensity: 60, U });
    assert.ok(I >= prev - 1e-9, `非单调：${U} 处 ${I} < ${prev}`);
    prev = I;
  }
});

test('Uc–ν 是线性关系，斜率为 h/e，拟合能反推普朗克常量', () => {
  const W0 = 3.20, pts = [8.0, 9.0, 10.0, 11.0].map((nu14) => ({ nu14, uc: stoppingVoltage(W0, nu14) }));
  assert.ok(pts.every((p) => p.uc != null));
  const fit = fitUcLine(pts);
  near(fit.slope, H_J / E_CHARGE * 1e14, 1e-6);
  near(fit.h, H_J, H_J * 0.001);
  near(fit.intercept, -W0, 1e-9);
  assert.equal(fitUcLine(pts.slice(0, 1)), null);
});

test('光的颜色与频率对应：波长越长频率越低，紫外标为紫外线', () => {
  const uv = lightRGB(10), red = lightRGB(4.5), green = lightRGB(6.0);
  assert.equal(uv.name, '紫外线');
  assert.ok(uv.nm < 400);
  assert.equal(red.name, '可见光');
  assert.ok(red.nm > green.nm);
  assert.ok(red.rgb[0] > red.rgb[2]);       // 红光偏红
  assert.ok(green.rgb[1] >= green.rgb[0]);  // 绿光偏绿
});
