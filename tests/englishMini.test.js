import test from 'node:test';
import assert from 'node:assert/strict';
import { ENGLISH_MINI_7S } from '../src/lessons/kit/englishMini7s.js';
import { ENGLISH_MINI_7X } from '../src/lessons/kit/englishMini7x.js';
import { ENGLISH_MINI_8S } from '../src/lessons/kit/englishMini8s.js';
import { ENGLISH_MINI_8X_9S } from '../src/lessons/kit/englishMini8x9s.js';
import { ENGLISH_MINI_HS1 } from '../src/lessons/kit/englishMiniHs1.js';
import { ENGLISH_MINI_HS2 } from '../src/lessons/kit/englishMiniHs2.js';
import { ENGLISH_MINI_HS3 } from '../src/lessons/kit/englishMiniHs3.js';
import { ENGLISH_MINI_HSX1 } from '../src/lessons/kit/englishMiniHsx1.js';
import { ENGLISH_MINI_HSX2 } from '../src/lessons/kit/englishMiniHsx2.js';
import { ENGLISH_MINI_HSX3 } from '../src/lessons/kit/englishMiniHsx3.js';
import { ENGLISH_MINI_HSX4 } from '../src/lessons/kit/englishMiniHsx4.js';

test('七上补齐五个单元的官方阅读原文与题目数据完整', () => {
  const entries = Object.values(ENGLISH_MINI_7S);
  assert.equal(entries.length, 5);
  assert.deepEqual(entries.map((entry) => entry.id).sort(), ['u1youandme', 'u2family', 'u4favouritesubject', 'u5funclubs', 'u8different']);
  for (const entry of entries) {
    assert.ok(entry.passage.join(' ').split(/\s+/).length >= 50, entry.id);
    assert.ok(entry.glossary.length >= 5, entry.id);
    assert.ok(entry.quiz.length >= 2, entry.id);
    for (const quiz of entry.quiz) assert.ok(Number.isInteger(quiz.answer) && quiz.answer >= 0 && quiz.answer < quiz.options.length);
    assert.ok(entry.conclusion.quote && entry.conclusion.src);
  }
});

test('七下补齐四个单元的官方阅读原文与题目数据完整', () => {
  const entries = Object.values(ENGLISH_MINI_7X);
  assert.equal(entries.length, 4);
  assert.deepEqual(entries.map((entry) => entry.id).sort(), ['u2rules', 'u3keepfit', 'u4eatwell', 'u6rainshine']);
  for (const entry of entries) {
    assert.ok(entry.passage.join(' ').split(/\s+/).length >= 60, entry.id);
    assert.ok(entry.glossary.length >= 5, entry.id);
    assert.ok(entry.quiz.length >= 2, entry.id);
    for (const quiz of entry.quiz) assert.ok(Number.isInteger(quiz.answer) && quiz.answer >= 0 && quiz.answer < quiz.options.length);
    assert.ok(entry.conclusion.quote && entry.conclusion.src);
  }
});

test('八上补齐四个单元的官方阅读原文与题目数据完整', () => {
  const entries = Object.values(ENGLISH_MINI_8S);
  assert.equal(entries.length, 4);
  assert.deepEqual(entries.map((entry) => entry.id).sort(), ['u1holiday', 'u3similar', 'u5foodforthought', 'u6resolutions']);
  for (const entry of entries) {
    assert.ok(entry.passage.join(' ').split(/\s+/).length >= 60, entry.id);
    assert.ok(entry.glossary.length >= 5, entry.id);
    assert.ok(entry.quiz.length >= 2, entry.id);
    for (const quiz of entry.quiz) assert.ok(Number.isInteger(quiz.answer) && quiz.answer >= 0 && quiz.answer < quiz.options.length);
    assert.ok(entry.conclusion.quote && entry.conclusion.src);
  }
});

test('八下四篇与九上两篇官方阅读原文及题目数据完整', () => {
  const entries = Object.values(ENGLISH_MINI_8X_9S);
  assert.equal(entries.length, 6);
  assert.deepEqual(entries.map((entry) => entry.id).sort(), ['u1fasttrack', 'u1hobbies', 'u3learner', 'u3winorlose', 'u6france', 'u8rescue']);
  for (const entry of entries) {
    assert.ok(entry.passage.join(' ').split(/\s+/).length >= 60, entry.id);
    assert.ok(entry.glossary.length >= 5, entry.id);
    assert.ok(entry.quiz.length >= 2, entry.id);
    for (const quiz of entry.quiz) assert.ok(Number.isInteger(quiz.answer) && quiz.answer >= 0 && quiz.answer < quiz.options.length);
    assert.ok(entry.conclusion.quote && entry.conclusion.src);
  }
});
test('高中必修一 Welcome Unit 与五个单元官方阅读原文及题目数据完整', () => {
  const entries = Object.values(ENGLISH_MINI_HS1);
  assert.equal(entries.length, 6);
  assert.deepEqual(entries.map((entry) => entry.id).sort(), ['h1u1freshman', 'h1u2peru', 'h1u3legends', 'h1u4quake', 'h1u5writing', 'h1welcome']);
  for (const entry of entries) {
    assert.ok(entry.passage.join(' ').split(/\s+/).length >= 120, entry.id);
    assert.ok(entry.glossary.length >= 8, entry.id);
    assert.ok(entry.quiz.length >= 2, entry.id);
    for (const quiz of entry.quiz) assert.ok(Number.isInteger(quiz.answer) && quiz.answer >= 0 && quiz.answer < quiz.options.length);
    assert.ok(entry.conclusion.quote && entry.conclusion.src);
    assert.equal(entry.fig, 'Reading and Thinking');
  }
});

test('高中必修二五个单元官方阅读原文及题目数据完整', () => {
  const entries = Object.values(ENGLISH_MINI_HS2);
  assert.equal(entries.length, 5);
  assert.deepEqual(entries.map((entry) => entry.id).sort(), ['h2u1heritage', 'h2u2antelope', 'h2u3internet', 'h2u4uk', 'h2u5choir']);
  for (const entry of entries) {
    assert.ok(entry.passage.join(' ').split(/\s+/).length >= 150, entry.id);
    assert.ok(entry.glossary.length >= 8, entry.id);
    assert.ok(entry.quiz.length >= 2, entry.id);
    for (const quiz of entry.quiz) assert.ok(Number.isInteger(quiz.answer) && quiz.answer >= 0 && quiz.answer < quiz.options.length);
    assert.ok(entry.conclusion.quote && entry.conclusion.src);
    assert.equal(entry.fig, 'Reading and Thinking');
  }
});

test('高中必修三五个单元官方阅读原文及题目数据完整', () => {
  const entries = Object.values(ENGLISH_MINI_HS3);
  assert.equal(entries.length, 5);
  assert.deepEqual(entries.map((entry) => entry.id).sort(), ['h3u1festivals', 'h3u2linqiaozhi', 'h3u3cultures', 'h3u4space', 'h3u5money']);
  for (const entry of entries) {
    assert.ok(entry.passage.join(' ').split(/\s+/).length >= 150, entry.id);
    assert.ok(entry.glossary.length >= 8, entry.id);
    assert.ok(entry.quiz.length >= 2, entry.id);
    for (const quiz of entry.quiz) assert.ok(Number.isInteger(quiz.answer) && quiz.answer >= 0 && quiz.answer < quiz.options.length);
    assert.ok(entry.conclusion.quote && entry.conclusion.src);
    assert.equal(entry.fig, 'Reading and Thinking');
  }
});

test('高中选择性必修一五个单元官方阅读原文及题目数据完整', () => {
  const entries = Object.values(ENGLISH_MINI_HSX1);
  assert.equal(entries.length, 5);
  assert.deepEqual(entries.map((entry) => entry.id).sort(), ['hx1u1tu', 'hx1u2smart', 'hx1u3sarek', 'hx1u4body', 'hx1u5yuan']);
  for (const entry of entries) {
    assert.ok(entry.passage.join(' ').split(/\s+/).length >= 150, entry.id);
    assert.ok(entry.glossary.length >= 8, entry.id);
    assert.ok(entry.quiz.length >= 2, entry.id);
    for (const quiz of entry.quiz) assert.ok(Number.isInteger(quiz.answer) && quiz.answer >= 0 && quiz.answer < quiz.options.length);
    assert.ok(entry.conclusion.quote && entry.conclusion.src);
    assert.equal(entry.fig, 'Reading and Thinking');
  }
});

test('高中选择性必修二五个单元官方阅读原文及题目数据完整', () => {
  const entries = Object.values(ENGLISH_MINI_HSX2);
  assert.equal(entries.length, 5);
  assert.deepEqual(entries.map((entry) => entry.id).sort(), ['hx2u1snow', 'hx2u2xielei', 'hx2u3cuisine', 'hx2u4canada', 'hx2u5burns']);
  for (const entry of entries) {
    assert.ok(entry.passage.join(' ').split(/\s+/).length >= 150, entry.id);
    assert.ok(entry.glossary.length >= 8, entry.id);
    assert.ok(entry.quiz.length >= 2, entry.id);
    for (const quiz of entry.quiz) assert.ok(Number.isInteger(quiz.answer) && quiz.answer >= 0 && quiz.answer < quiz.options.length);
    assert.ok(entry.conclusion.quote && entry.conclusion.src);
    assert.equal(entry.fig, 'Reading and Thinking');
  }
});

test('高中选择性必修三五个单元官方阅读原文及题目数据完整', () => {
  const entries = Object.values(ENGLISH_MINI_HSX3);
  assert.equal(entries.length, 5);
  assert.deepEqual(entries.map((entry) => entry.id).sort(), ['hx3u1painting', 'hx3u2habits', 'hx3u3climate', 'hx3u4failure', 'hx3u5poems']);
  for (const entry of entries) {
    assert.ok(entry.passage.join(' ').split(/\s+/).length >= 150, entry.id);
    assert.ok(entry.glossary.length >= 8, entry.id);
    assert.ok(entry.quiz.length >= 2, entry.id);
    for (const quiz of entry.quiz) assert.ok(Number.isInteger(quiz.answer) && quiz.answer >= 0 && quiz.answer < quiz.options.length);
    assert.ok(entry.conclusion.quote && entry.conclusion.src);
    assert.equal(entry.fig, 'Reading and Thinking');
  }
});

test('高中选择性必修四五个单元官方阅读原文及题目数据完整', () => {
  const entries = Object.values(ENGLISH_MINI_HSX4);
  assert.equal(entries.length, 5);
  assert.deepEqual(entries.map((entry) => entry.id).sort(), ['hx4u1satisfaction', 'hx4u2iconic', 'hx4u3sea', 'hx4u4bush', 'hx4u5career']);
  for (const entry of entries) {
    assert.ok(entry.passage.join(' ').split(/\s+/).length >= 150, entry.id);
    assert.ok(entry.glossary.length >= 8, entry.id);
    assert.ok(entry.quiz.length >= 2, entry.id);
    for (const quiz of entry.quiz) assert.ok(Number.isInteger(quiz.answer) && quiz.answer >= 0 && quiz.answer < quiz.options.length);
    assert.ok(entry.conclusion.quote && entry.conclusion.src);
    assert.equal(entry.fig, 'Reading and Thinking');
  }
});
