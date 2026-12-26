/**
 * 一键生成专属礼物 HTML
 * 用法：
 *   node scripts/generate.mjs 配置文件.json [输出文件.html]
 *   或：npm run generate -- examples/config.lottery.json dist/my-gift.html
 * 默认拒绝覆盖已有文件；如需覆盖加 --force。
 */
import fs from 'node:fs';
import path from 'node:path';
import { renderGiftHtml, makeTitle } from './build.mjs';

const rawArgs = process.argv.slice(2);
const force = rawArgs.includes('--force');
const args = rawArgs.filter((a) => a !== '--force');

if (!args.length || args.includes('--help') || args.includes('-h')) {
  console.log('用法: node scripts/generate.mjs <配置文件.json> [输出文件.html] [--force]');
  console.log('示例: node scripts/generate.mjs examples/config.lottery.json dist/lottery-demo.html');
  process.exit(args.length ? 0 : 1);
}

const cfgPath = path.resolve(args[0]);
if (!fs.existsSync(cfgPath)) {
  console.error('找不到配置文件：' + cfgPath);
  process.exit(1);
}

const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
const outPath = path.resolve(
  args[1] || path.join(path.dirname(cfgPath), `星光礼物_${(cfg.to || 'custom').replace(/[\\/:*?"<>|]/g, '')}.html`)
);

if (fs.existsSync(outPath) && !force) {
  console.error(`输出文件已存在（为保护旧版本不覆盖已停止）：${outPath}\n请换一个文件名，或加 --force 显式覆盖。`);
  process.exit(1);
}

const html = await renderGiftHtml(cfg, { baseDir: path.dirname(cfgPath) });
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, html, 'utf8');

console.log('\n✅ 专属礼物已生成：' + outPath);
console.log(`   页面标题：${makeTitle(cfg)}`);
console.log(`   模式：${cfg.interactive ? '互动抽奖礼盒模式' : '纯展示模式（礼盒不弹转盘）'} | 主题：${cfg.theme || 'rose'} | 语言：${cfg.lang === 'fr' ? '法语' : '中文'}`);
console.log(`   照片：${Array.isArray(cfg.photos) && cfg.photos.length ? cfg.photos.length + ' 张定制照片' : '8 张内置程序示例卡片'} | 树上长信：${cfg.letter ? '有' : '无'} | 大小：${(Buffer.byteLength(html) / 1024 / 1024).toFixed(2)} MB`);
