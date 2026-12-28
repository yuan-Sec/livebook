import test from 'node:test';
import assert from 'node:assert/strict';
import { ecoService, resourceSecurity, environmentSecurity, greenStrategy } from '../src/lessons/kit/geoModelsXb3.js';

test('自然环境服务功能四类与资源环境问题模型正确', () => {
  assert.equal(ecoService('supply').title, '供给服务');
  assert.match(ecoService('regulating').text, /调节气候/);
  assert.match(ecoService('supporting').note, /基础/);
  assert.match(ecoService('environment').note, /资源枯竭/);
  assert.throws(() => ecoService('unknown'), RangeError);
});
test('资源与环境安全模型正确', () => {
  assert.match(resourceSecurity('food').text, /耕地/);
  assert.match(resourceSecurity('ocean').note, /海洋权益/);
  assert.match(environmentSecurity('climate').text, /海平面上升/);
  assert.match(greenStrategy('cooperation').note, /共同但有区别/);
  assert.throws(() => resourceSecurity('unknown'), RangeError);
  assert.throws(() => greenStrategy('unknown'), RangeError);
});