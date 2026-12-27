// 密度鉴别物质的纯模型：质量、体积、密度及常见金属判断。
export const METALS = {
  silver: { name: '银', rho: 10.5, tolerance: 0.55 },
  copper: { name: '铜合金', rho: 8.8, tolerance: 0.65 },
  aluminum: { name: '铝', rho: 2.7, tolerance: 0.35 },
};

export function density(mass, volume) {
  if (!Number.isFinite(mass) || mass <= 0) throw new RangeError('质量必须为正数');
  if (!Number.isFinite(volume) || volume <= 0) throw new RangeError('体积必须为正数');
  return mass / volume;
}

export function identifyMetal(rho) {
  if (!Number.isFinite(rho) || rho <= 0) throw new RangeError('密度必须为正数');
  for (const [key, metal] of Object.entries(METALS)) {
    if (Math.abs(rho - metal.rho) <= metal.tolerance) return { key, name: metal.name, certain: key === 'silver' ? '可能是银，还需结合其他性质确认' : `可能是${metal.name}` };
  }
  return { key: 'unknown', name: '未知', certain: '仅凭密度不能确定' };
}

export function readingAfterSample(initialMl, mass, trueDensity) {
  return initialMl + mass / trueDensity;
}

export function readingChoices(initialMl, sample) {
  const correct = Math.round(readingAfterSample(initialMl, sample.mass, sample.rho) * 10) / 10;
  return [...new Set([correct, correct + 1.2, correct - 1.5].map((value) => Math.round(value * 10) / 10))].sort(() => 0.5 - Math.random());
}