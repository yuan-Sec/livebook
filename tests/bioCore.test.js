import test from 'node:test';
import assert from 'node:assert/strict';
import { BIO_CORE } from '../src/lessons/kit/bioCoreData.js';
test('生物现有七册逐章核心模型齐全', () => {
  assert.equal(Object.keys(BIO_CORE).length, 36);
  for (const [id, c] of Object.entries(BIO_CORE)) { assert.ok(c.actions.length >= 2, id); const r=c.reduce(c.initial(),c.actions[1].key); assert.ok(r.result,id); }
});