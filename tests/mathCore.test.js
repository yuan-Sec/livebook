import test from 'node:test';
import assert from 'node:assert/strict';
import { MATH_CORE } from '../src/lessons/kit/mathCoreData.js';

test('数学核心模型覆盖21个缺章主题', () => {
  const ids = Object.keys(MATH_CORE);
  assert.equal(ids.length, 21);
  for (const id of ids) {
    const c = MATH_CORE[id];
    assert.ok(c.actions.length >= 2, id);
    assert.ok(c.conclusion.quote && c.conclusion.why, id);
    const s0 = c.initial(); const r = c.reduce(s0, c.actions[1].key);
    assert.ok(r.result, id);
  }
});