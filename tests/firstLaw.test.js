import test from 'node:test';
import assert from 'node:assert/strict';
import { makeGas, stepGas, stateAt, CV, GAMMA, V0, L_MAX, HEAT_RATE } from '../src/lessons/kit/firstLaw.js';

const near = (a, b, eps) => assert.ok(Math.abs(a - b) < eps, `${a} != ${b} (eps=${eps})`);

test('绝热压缩只做功（Q=0）：ΔU = W > 0，温度升高且满足绝热方程 TV^(γ-1) 守恒', () => {
  let g = makeGas();
  const Vstart = g.V, Tstart = g.T;
  let W = 0, Q = 0;
  for (let i = 1; i <= 200; i++) {
    const ln = Vstart / 0.01 - (i / 200) * 0.06;   // 体积压缩约一半以上
    const r = stepGas(g, ln, 0, true, 0.01);
    g = r.gas; W += r.dW; Q += r.dQ;
  }
  assert.equal(Q, 0);
  assert.ok(W > 0 && g.U - 1000 > 0);
  near(g.U - 1000, W, 1e-6);
  near(g.T * Math.pow(g.V, GAMMA - 1), Tstart * Math.pow(Vstart, GAMMA - 1), 0.05);
});

test('绝热膨胀气体对外做功：W < 0、Q = 0，内能与温度都下降', () => {
  let g = makeGas();
  let W = 0;
  for (let i = 1; i <= 200; i++) {
    const ln = 0.2 + (i / 200) * 0.12;
    const r = stepGas(g, ln, 100, true, 0.01);
    g = r.gas; W += r.dW;
  }
  assert.ok(W < 0);
  assert.ok(g.U < 1000 && g.T < 300);
  near(g.U - 1000, W, 1e-6);
});

test('活塞固定时纯传热：W = 0，定容吸热 ΔU = Q 升温升压；放热 Q < 0 则降温', () => {
  let g = makeGas();
  let Q = 0;
  for (let i = 0; i < 50; i++) {
    const r = stepGas(g, g.l, HEAT_RATE, false, 0.02);
    g = r.gas; Q += r.dQ;
  }
  near(Q, HEAT_RATE * 1.0, 1e-9);
  near(g.U - 1000, Q, 1e-6);
  near(g.T - 300, Q / CV, 1e-6);
  assert.ok(g.p > 200e3);
  // 绝热套隔绝加热：同样开加热器，Q 仍为 0
  let h = makeGas();
  for (let i = 0; i < 50; i++) h = stepGas(h, h.l, HEAT_RATE, true, 0.02).gas;
  near(h.U, 1000, 1e-9);
});

test('压缩同时加热：内能变化等于做功与传热之和，超过单一方式（课本问题栏目）', () => {
  // 单做功
  let g1 = makeGas(), W1 = 0;
  for (let i = 1; i <= 100; i++) { const r = stepGas(g1, 0.2 - (i / 100) * 0.05, 0, true, 0.01); g1 = r.gas; W1 += r.dW; }
  // 单加热
  let g2 = makeGas(), Q2 = 0;
  for (let i = 0; i < 100; i++) { const r = stepGas(g2, 0.2, HEAT_RATE, false, 0.01); g2 = r.gas; Q2 += r.dQ; }
  // 又压缩又加热
  let g3 = makeGas(), W3 = 0, Q3 = 0;
  for (let i = 1; i <= 100; i++) { const r = stepGas(g3, 0.2 - (i / 100) * 0.05, HEAT_RATE, false, 0.01); g3 = r.gas; W3 += r.dW; Q3 += r.dQ; }
  assert.ok(W3 >= W1 - 1e-6 && W3 < W1 * 1.2);   // 边加热边压缩时气体压强更高，推动同一位移所需外力做功略多
  near(Q3, Q2, 1e-9);
  near(g3.U - 1000, W3 + Q3, 1e-6);          // 第一定律严格成立：ΔU = W + Q
  near((g3.U - 1000) - (g1.U - 1000), Q3, 5.5);   // 与单独压缩相比，多出的内能就是额外传入的热量
  assert.ok(g3.U - 1000 > Math.max(g1.U - 1000, g2.U - 1000));
  // 状态方程自洽核对：pV = nR·T
  const st = stateAt(V0, 1000);
  near(st.T, 300, 1e-9);
  assert.equal(L_MAX, 0.35);
});
