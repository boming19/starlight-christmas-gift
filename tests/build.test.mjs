import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { renderGiftHtml, makeTitle } from '../scripts/build.mjs';

test('makeTitle handles Chinese, French and custom prefix', () => {
  assert.equal(makeTitle({ to: '小星' }), '致 小星 · 圣诞快乐');
  assert.equal(makeTitle({ to: 'Camille', lang: 'fr' }), 'À Camille · Joyeux Noël');
  assert.equal(makeTitle({ to: 'Camille', lang: 'fr', toPrefix: 'Pour ' }), 'Pour Camille · Joyeux Noël');
  assert.equal(makeTitle({ to: '' }), '星光圣诞树 · 圣诞快乐');
});

test('interactive mode injects lottery module and configurable prizes', async () => {
  const html = await renderGiftHtml({
    to: '测试', message: '圣诞快乐', from: '朋友', interactive: true,
    lottery: {
      attempts: ['empty', 'giftB', 'giftA'],
      gifts: [{ code: 'TEST-001', tip: 'test' }, { code: 'TEST-002', tip: 'test2' }],
    },
  });
  assert.ok(html.includes('id="xwRoot"'));
  assert.ok(html.includes('id="xw-script"'));
  assert.ok(html.includes('window.XW_USER_CONFIG='));
  assert.ok(html.includes('TEST-001') && html.includes('TEST-002'));
  assert.ok(html.includes('"interactive":true'));
  assert.ok(!html.includes('#xwReplayBtn{display:none!important}'));
});

test('pure mode excludes lottery DOM/JS and hides replay button', async () => {
  const html = await renderGiftHtml({ to: '纯展示', message: '平安喜乐', from: '朋友', interactive: false, letter: '一封测试长信。' });
  assert.ok(!html.includes('id="xwRoot"'));
  assert.ok(!html.includes('id="xw-script"'));
  assert.ok(html.includes('#xwReplayBtn{display:none!important}'));
  assert.ok(html.includes('"letter":"一封测试长信。"'));
});

test('local image paths in config are converted to inline base64 data URLs', async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'xmas-test-'));
  // 1x1 red pixel PNG
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
  fs.writeFileSync(path.join(tmp, 'pic.png'), png);
  const html = await renderGiftHtml({
    to: '图床测试', message: 'msg', from: 'from', interactive: false,
    photos: [{ src: 'pic.png', caption: '测试图' }],
    lottery: {},
  }, { baseDir: tmp });
  assert.ok(html.includes('data:image/png;base64,iVBORw0KGgo'));
});

test('iceblue and french themes apply preset flags and titles, with no private leftovers', async () => {
  const fr = await renderGiftHtml({ to: 'Camille', lang: 'fr', message: 'Joyeux Noël', from: 'Alex', theme: 'iceblue' });
  assert.ok(fr.includes('<title>À Camille · Joyeux Noël</title>'));
  assert.ok(fr.includes('"theme":"iceblue"'));
  assert.ok(!fr.includes('菲菲') && !fr.includes('五年很短'));
});
