import test from 'node:test';
import assert from 'node:assert/strict';
import { MATH_SENIOR } from '../src/lessons/kit/mathSeniorData.js';
test('高中数学五册每章核心模型齐全', () => {
  assert.equal(Object.keys(MATH_SENIOR).length, 18);
  for (const [id, c] of Object.entries(MATH_SENIOR)) {
    assert.ok(c.actions.length >= 2, id);
    const r = c.reduce(c.initial(), c.actions[1].key); assert.ok(r.result, id);
  }
});