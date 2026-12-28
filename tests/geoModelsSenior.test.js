import test from 'node:test';
import assert from 'node:assert/strict';
import { earthLayer, soilInfo, disasterInfo, populationInfo, urbanizationInfo, transportInfo, sustainInfo, regionInfo, resourceCity, cityRadiation, industryTransfer } from '../src/lessons/kit/geoModelsSenior.js';

test('地球圈层与土壤剖面模型正确', () => {
  assert.match(earthLayer('swave').text, /只能通过固体/);
  assert.match(earthLayer('gutenberg').text, /2900千米/);
  assert.match(earthLayer('layers').text, /地壳、地幔、地核/);
  assert.match(soilInfo('forest').text, /淋溶层/);
  assert.match(soilInfo('sand').text, /保水保肥弱/);
  assert.throws(() => earthLayer('unknown'), RangeError);
  assert.throws(() => soilInfo('unknown'), RangeError);
});

test('自然灾害、人口、城镇化与交通模型正确', () => {
  assert.equal(disasterInfo('earthquake').title, '地震灾害');
  assert.match(disasterInfo('gis').text, /GIS/);
  assert.match(populationInfo('migration').note, /春运/);
  assert.match(urbanizationInfo('signs').text, /城镇人口所占|城镇人口占/);
  assert.match(transportInfo('mode').text, /铁路运量大/);
  assert.throws(() => disasterInfo('unknown'), RangeError);
  assert.throws(() => urbanizationInfo('unknown'), RangeError);
});

test('可持续发展与选必2区域发展模型正确', () => {
  assert.match(sustainInfo('principles').text, /公平性原则/);
  assert.match(sustainInfo('circular').text, /减量化/);
  assert.match(regionInfo('integrity').text, /相互联系/);
  assert.match(resourceCity('path').text, /延长产业链/);
  assert.match(cityRadiation('function').text, /生产、服务、管理/);
  assert.match(industryTransfer('cause').note, /劳动力、市场和政策/);
  assert.throws(() => regionInfo('unknown'), RangeError);
  assert.throws(() => industryTransfer('unknown'), RangeError);
});