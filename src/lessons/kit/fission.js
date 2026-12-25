// 热中子反应堆链式反应二维栅格模型（对应课本图 5.4-2、5.4-4 与 5.4 节正文）：
// - 铀棒按方阵排列在慢化剂（水/石墨）中；中子起初是裂变产生的“快中子”，在慢化剂中散射减速变成“热中子”。
// - 课本原文：中子速度太快会与铀 235“擦肩而过”；速度热中子最易引发裂变。模型里快中子裂变概率远低于慢中子。
// - 镉控制棒从上方插入：插入越深，有效吸收截面越大，吸收中子越多，链式反应越慢。
// - 堆芯大小（临界体积）：铀燃料区半径越小，中子越容易未碰撞就逃逸到区外，小于临界尺寸时链式反应无法自持。

export const ENERGY_PER_FISSION_MEV = 200; // 课本第 121 页：按 200 MeV 估算
export const SUBSTEPS_DT = 0.025;          // 固定物理子步（模拟秒）
export const MAX_NEUTRONS = 900;           // 防止失控时数值溢出（超临界时标注“已达模拟上限”）

export function mulberryNext(rngState) {
  // 返回 [0,1) 并推进状态（纯函数）
  let t = (rngState + 0x6d2b79f5) >>> 0;
  let r = Math.imul(t ^ (t >>> 15), 1 | t);
  r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
  const val = ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  return { state: t >>> 0, value: val };
}

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return {
    next() { const r = mulberryNext(s); s = r.state; return r.value; },
    get state() { return s; },
  };
}

// 燃料栅格坐标：gridRadius = 2 → 5×5，3 → 7×7，4 → 9×9，5 → 11×11（间距 pitch = 1）
export function fuelSites(gridRadius) {
  const sites = [];
  for (let i = -gridRadius; i <= gridRadius; i++) {
    for (let j = -gridRadius; j <= gridRadius; j++) sites.push({ x: i, z: j, id: `${i},${j}` });
  }
  return sites;
}

// 16 根镉棒束（控制棒组件），插在燃料棒之间的通道里（半整数格点，避免与燃料棒重合）
export const ROD_POSITIONS = [
  { x: -3.5, z: -1.5 }, { x: -3.5, z: 1.5 }, { x: -1.5, z: -3.5 }, { x: 1.5, z: -3.5 },
  { x: 3.5, z: -1.5 }, { x: 3.5, z: 1.5 }, { x: -1.5, z: 3.5 }, { x: 1.5, z: 3.5 },
  { x: -1.5, z: -1.5 }, { x: 1.5, z: -1.5 }, { x: -1.5, z: 1.5 }, { x: 1.5, z: 1.5 },
  { x: -2.5, z: 0.5 }, { x: 2.5, z: 0.5 }, { x: 0.5, z: -2.5 }, { x: 0.5, z: 2.5 },
];

// 当前堆芯尺寸内实际存在的控制棒
export function activeRods(state) {
  return ROD_POSITIONS.filter((r) => Math.abs(r.x) <= state.gridRadius - 0.4 && Math.abs(r.z) <= state.gridRadius - 0.4);
}

export const ROD_COOL_RADIUS = 0.85; // 控制棒正下方区域吸收能力最强

export function makeChainState({ seed = 2026, gridRadius = 4, rodDepth = 0.85, moderatorOn = true } = {}) {
  const rng = makeRng(seed);
  const state = {
    seed, rng,
    time: 0,
    gridRadius,
    rodDepth,               // 0 = 全拔出（0 吸收），1 = 全插入
    moderatorOn,
    sourceOn: true,
    sourceRate: 9,          // 初始中子源每秒注入的中子数（反应堆启动中子源）
    sourceAcc: 0,
    neutrons: [],
    nextId: 1,
    sites: fuelSites(gridRadius).map((s) => ({ ...s, cooldown: 0 })),
    fissions: 0,
    escaped: 0,
    absorbedRod: 0,
    moderatedCount: 0,
    fastFissions: 0,
    slowFissions: 0,
    emittedNeutrons: 0,     // 裂变放出的中子累计数（不含中子源）
    fissionsWindow: [],     // { t } 用于估算功率（每秒裂变数）
    history: [],            // { t, n, fissions, power } 每 0.5 s 一个点
    histTimer: 0,
    power: 0,
    energyJ: 0,
    events: [],             // 本帧事件 { type:'fission'|'absorbRod'|'escape'|'birth', x, z, nx?, nz? } 供 3D 闪光/粒子显示
  };
  // 初始放几颗中子进去
  for (let i = 0; i < 4; i++) spawnNeutron(state, (rng.next() - 0.5) * gridRadius, (rng.next() - 0.5) * gridRadius, true);
  return state;
}

function rand(state) { return state.rng.next(); }

export const SPEED_FAST = 5.2; // 快中子速度（栅格间距 / 模拟秒）：快中子容易直接飞出燃料区
export const SPEED_SLOW = 1.7; // 热中子速度慢，在燃料区停留时间久

export function spawnNeutron(state, x, z, fast = true, dirAngle = null) {
  if (state.neutrons.length >= MAX_NEUTRONS) return null;
  const a = dirAngle ?? rand(state) * Math.PI * 2;
  const speed = fast ? SPEED_FAST : SPEED_SLOW;
  const n = { id: state.nextId++, x, z, vx: Math.cos(a) * speed, vz: Math.sin(a) * speed, fast, age: 0, cool: 0 };
  state.neutrons.push(n);
  return n;
}

export function setRodDepth(state, d) {
  state.rodDepth = Math.max(0, Math.min(1, d));
}

export function setGridRadius(state, r) {
  const g = Math.max(2, Math.min(5, Math.round(r)));
  if (g === state.gridRadius) return;
  state.gridRadius = g;
  state.sites = fuelSites(g).map((s) => ({ ...s, cooldown: 0 }));
}

export function coreBoundary(state) {
  // 燃料活性区边界（栅格单位）：最外圈燃料棒外再留 0.85 格慢化剂层
  return state.gridRadius + 0.85;
}

export function stepChain(state, dtSim) {
  if (!(dtSim > 0)) return state;
  const scale = typeof window !== 'undefined' && window.__lbTimeScale ? window.__lbTimeScale : 1;
  void scale; // 调用方负责乘时间倍率，模型内部只负责精确积分 dtSim
  let remaining = Math.min(dtSim, 10); // 单次调用最多积 10 s，防卡死
  state.events = [];
  const bound = coreBoundary(state);
  const sites = state.sites;
  const rods = activeRods(state);

  while (remaining > 1e-9) {
    const h = Math.min(SUBSTEPS_DT, remaining);
    remaining -= h;
    state.time += h;

    // 中子源注入
    if (state.sourceOn) {
      state.sourceAcc += state.sourceRate * h;
      while (state.sourceAcc >= 1) {
        state.sourceAcc -= 1;
        spawnNeutron(state, (rand(state) - 0.5) * 0.6, (rand(state) - 0.5) * 0.6, true);
      }
    }

    for (const s of sites) if (s.cooldown > 0) s.cooldown = Math.max(0, s.cooldown - h);

    const survivors = [];
    const born = [];
    const rodRadius = 0.06 + 0.50 * state.rodDepth; // 镉棒有效吸收半径随插入深度增大

    for (const n of state.neutrons) {
      n.age += h;
      n.cool = Math.max(0, n.cool - h);
      const nx = n.x + n.vx * h, nz = n.z + n.vz * h;

      // 1) 逃出堆芯活性区（临界体积效应）
      if (Math.abs(nx) > bound || Math.abs(nz) > bound) {
        state.escaped++;
        state.events.push({ type: 'escape', x: nx, z: nz });
        continue;
      }

      // 2) 镉控制棒吸收：插入越深、吸收区越大且吸收越强
      if (state.rodDepth > 0.01) {
        let hitRod = false;
        for (const r of rods) {
          if (Math.hypot(nx - r.x, nz - r.z) < rodRadius) {
            if (rand(state) < 0.18 + 0.82 * state.rodDepth) { hitRod = true; break; }
          }
        }
        if (hitRod) {
          state.absorbedRod++;
          state.events.push({ type: 'absorbRod', x: nx, z: nz });
          continue;
        }
      }

      n.x = nx; n.z = nz;

      // 3) 慢化剂碰撞：快中子在慢化剂里散射减速成热中子，方向随机化（扩散）
      if (n.fast && state.moderatorOn) {
        if (rand(state) < 1.6 * h) {
          n.fast = false;
          const a = rand(state) * Math.PI * 2;
          n.vx = Math.cos(a) * SPEED_SLOW; n.vz = Math.sin(a) * SPEED_SLOW;
          state.moderatedCount++;
        }
      } else if (!n.fast && state.moderatorOn) {
        // 热中子在慢化剂中也会扩散改变方向（提高与燃料棒碰撞机会）
        if (rand(state) < 0.9 * h) {
          const a = Math.atan2(n.vz, n.vx) + (rand(state) - 0.5) * 1.5;
          n.vx = Math.cos(a) * SPEED_SLOW; n.vz = Math.sin(a) * SPEED_SLOW;
        }
      }

      // 4) 与铀核作用（按行进路程的宏观截面概率：燃料棒截面区为 |Δx|,|Δz| < 0.26）
      const gx = Math.round(n.x), gz = Math.round(n.z);
      if (Math.abs(gx) <= state.gridRadius && Math.abs(gz) <= state.gridRadius && n.cool <= 0) {
        if (Math.abs(n.x - gx) < 0.26 && Math.abs(n.z - gz) < 0.26) {
          const site = sites.find((s) => s.x === gx && s.z === gz);
          // 热中子裂变率远高于快中子（快中子容易“擦肩而过”）
          const rateFiss = n.fast ? 1.2 : 9.0; // 每秒裂变概率（处于燃料棒截面内时）
          if (site && site.cooldown <= 0 && rand(state) < rateFiss * h) {
            // 裂变放出 2 或 3 个中子（课本：以铀235为例产生两或三个中子）
            const nOut = rand(state) < 0.45 ? 3 : 2;
            site.cooldown = 0.45;
            state.fissions++;
            state.energyJ += ENERGY_PER_FISSION_MEV * 1.602176634e-13;
            if (n.fast) state.fastFissions++; else state.slowFissions++;
            state.fissionsWindow.push(state.time);
            state.events.push({ type: 'fission', x: gx, z: gz });
            for (let k = 0; k < nOut; k++) {
              const a = rand(state) * Math.PI * 2;
              if (state.neutrons.length + born.length < MAX_NEUTRONS) {
                born.push({ id: state.nextId++, x: gx, z: gz, vx: Math.cos(a) * SPEED_FAST, vz: Math.sin(a) * SPEED_FAST, fast: true, age: 0, cool: 0.15 });
                state.emittedNeutrons++;
              }
            }
            continue; // 入射中子被铀核吸收
          }
        }
      }
      survivors.push(n);
    }

    for (const b of born) survivors.push(b);
    state.neutrons = survivors;

    // 功率平滑（近 1.5 s 平均裂变率）
    const tNow = state.time;
    while (state.fissionsWindow.length && state.fissionsWindow[0] < tNow - 1.5) state.fissionsWindow.shift();
    state.power = state.fissionsWindow.length / 1.5;

    state.histTimer += h;
    if (state.histTimer >= 0.5) {
      state.histTimer = 0;
      state.history.push({ t: tNow, n: state.neutrons.length, fissions: state.fissions, power: state.power });
      if (state.history.length > 240) state.history.shift();
    }
  }
  return state;
}

// 统计最近窗口的增长率 r = ln(N_now/N_prev)/dt 与状态标签
export function chainRegime(state, windowSec = 4) {
  const nowT = state.time;
  if (state.neutrons.length === 0 && state.fissions > 0 && nowT > 2) {
    return { label: '次临界（中子已全部消失，链式反应熄灭）', regime: 'subcritical', ratePerSec: -1, kEff: 0 };
  }
  const targetT = nowT - windowSec;
  const ref = state.history.find((h) => h.t >= targetT);
  if (!ref || nowT - ref.t < 1.0) {
    return { label: '启动采样中', regime: 'unknown', ratePerSec: 0, kEff: null };
  }
  const n0 = Math.max(1, ref.n), n1 = Math.max(1, state.neutrons.length);
  const dt = Math.max(0.5, nowT - ref.t);
  const rate = Math.log(n1 / n0) / dt;
  if (state.neutrons.length <= 3 && state.power < 3) {
    return { label: '次临界（链式反应不能自持，只靠中子源维持零星裂变）', regime: 'subcritical', ratePerSec: rate, kEff: null };
  }
  if (rate < -0.06) return { label: '次临界（中子数衰减，靠中子源维持少量）', regime: 'subcritical', ratePerSec: rate, kEff: null };
  if (rate > 0.06 || state.neutrons.length >= 400) return { label: '超临界（链式反应加速，中子数迅速增多）', regime: 'supercritical', ratePerSec: rate, kEff: null };
  return { label: '临界附近（链式反应自持，中子数大致稳定）', regime: 'critical', ratePerSec: rate, kEff: null };
}
