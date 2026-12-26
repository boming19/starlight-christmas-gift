/**
 * 星光圣诞树礼物 · 构建引擎
 * 功能：
 *   1. 使用 esbuild 将 src/app.js + template.html 打包为内联脚本（ Three.js / 后处理全部内联，离线可用 ）
 *   2. 按 JSON 配置生成「单文件独立 HTML」（无需服务器，双击即开，可直接发微信）
 *   3. 支持 interactive: true（抽奖礼盒转盘） / false（纯展示）两种模式
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const req = createRequire(import.meta.url);
const esbuild = req('esbuild');

const readSrc = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

let cachedBundle = null;
export async function bundleEngine() {
  if (cachedBundle) return cachedBundle;
  const template = readSrc('src/template.html');
  const res = await esbuild.build({
    entryPoints: [path.join(ROOT, 'src/app.js')],
    bundle: true,
    minify: true,
    format: 'iife',
    target: ['es2020'],
    write: false,
    define: {
      __HTML_SHELL__: JSON.stringify(template).replace(/<\//g, '<\\/'),
    },
  });
  cachedBundle = res.outputFiles[0].text.split('</script').join('<\\/script');
  return cachedBundle;
}

const MIME_MAP = {
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png',
  '.webp': 'image/webp', '.gif': 'image/gif', '.svg': 'image/svg+xml',
};

/** 将本地图片路径转为 data URL；已是 http/data/blob 的原样返回 */
function toDataUrl(src, baseDir) {
  if (!src || /^(data:|https?:|blob:)/i.test(src)) return src;
  const candidates = [path.resolve(baseDir, src), path.resolve(ROOT, src)];
  const found = candidates.find((p) => fs.existsSync(p) && fs.statSync(p).isFile());
  if (!found) throw new Error(`找不到照片文件：${src}\n（可填写相对于配置文件目录的路径，或 data:image/... 地址）`);
  const ext = path.extname(found).toLowerCase();
  const mime = MIME_MAP[ext] || 'image/jpeg';
  return `data:${mime};base64,${fs.readFileSync(found).toString('base64')}`;
}

function safeJson(obj) {
  return JSON.stringify(obj).replace(/</g, '\\u003c');
}

export function makeTitle(cfg) {
  const isFr = cfg.lang === 'fr';
  if (!cfg.to) return isFr ? 'Joyeux Noël' : '星光圣诞树 · 圣诞快乐';
  const prefix = cfg.toPrefix !== undefined ? cfg.toPrefix : (isFr ? 'À ' : '致 ');
  return isFr ? `${prefix}${cfg.to} · Joyeux Noël` : `${prefix}${cfg.to} · 圣诞快乐`;
}

export async function renderGiftHtml(rawCfg, { baseDir = ROOT } = {}) {
  if (!rawCfg || typeof rawCfg !== 'object') throw new Error('配置必须是 JSON 对象');
  const template = readSrc('src/template.html');
  const code = await bundleEngine();
  const interactive = rawCfg.interactive === true;

  const preset = {
    to: String(rawCfg.to || ''),
    message: String(rawCfg.message || ''),
    from: String(rawCfg.from || ''),
    theme: rawCfg.theme || 'rose',
    interactive,
    ceremony: true,
    shared: true,
    adminHash: 'locked',
    settings: { count: 300000, snowAmt: 0.75, bloom: 0.32, ...(rawCfg.settings || {}) },
  };

  if (Array.isArray(rawCfg.photos) && rawCfg.photos.length) {
    preset.photos = rawCfg.photos
      .filter((p) => p && (p.src || typeof p === 'string'))
      .map((p) => {
        const item = typeof p === 'string' ? { src: p } : p;
        return {
          src: toDataUrl(String(item.src || ''), baseDir),
          caption: item.caption ? String(item.caption) : '',
          faceSticker: !!item.faceSticker,
        };
      });
  }

  if (rawCfg.letter && String(rawCfg.letter).trim()) preset.letter = String(rawCfg.letter).trim();
  if (rawCfg.lang) preset.lang = String(rawCfg.lang);
  if (rawCfg.toPrefix !== undefined) preset.toPrefix = String(rawCfg.toPrefix);

  // 样式注入：基础皮肤 + 视觉皮肤 + 冰蓝皮肤（无冰蓝需求时浏览器不应用对应 body 类）
  let styleBlock = '';
  for (const f of ['src/styles/gift-base.css', 'src/styles/gift-skin.css', 'src/styles/iceblue-skin.css']) {
    styleBlock += `<style data-skin="${path.basename(f)}">\n${readSrc(f)}\n</style>\n`;
  }
  if (!interactive) styleBlock += '<style>#xwReplayBtn{display:none!important}</style>\n';

  let html = template
    .replace(/<title>[\s\S]*?<\/title>/, () => `<title>${makeTitle(preset)}</title>`)
    .replace('<!--CONFIG_SLOT-->', () =>
      `<script id="tree-preset">window.__STANDALONE__=true;window.TREE_CONFIG=${safeJson(preset)};</script>`
    )
    .replace('<!--BUNDLE_SLOT-->', () => `<script id="tree-bundle">\n${code}\n</script>`);

  const headIdx = html.indexOf('</head>');
  if (headIdx < 0) throw new Error('模板缺少 </head>');
  html = html.slice(0, headIdx) + styleBlock + html.slice(headIdx);

  // 互动抽奖模式：注入转盘 DOM、抽奖引擎与视觉桥接
  if (interactive) {
    const lotCfg = rawCfg.lottery || {};
    const lotOut = {};
    if (Array.isArray(lotCfg.attempts) && lotCfg.attempts.length) lotOut.attempts = lotCfg.attempts;
    if (lotCfg.storageKey) lotOut.storageKey = String(lotCfg.storageKey);
    if (Array.isArray(lotCfg.gifts) && lotCfg.gifts.length) {
      lotOut.gifts = lotCfg.gifts.map((g) => {
        const item = { ...g };
        if (item.codeImage && typeof item.codeImage === 'string') {
          item.codeImage = toDataUrl(item.codeImage, baseDir);
        }
        return item;
      });
    }
    const lotDom = readSrc('src/lottery/lottery.html');
    const lotJs = readSrc('src/lottery/lottery.js').split('</script').join('<\\/script');
    const bridgeJs = readSrc('src/lottery/visual-bridge.js').split('</script').join('<\\/script');
    const inject =
      '\n' + lotDom + '\n' +
      `<script>window.XW_USER_CONFIG=${safeJson(lotOut)};</script>\n` +
      `<script id="xw-script">\n${lotJs}\n</script>\n` +
      `<script id="xw-visual-bridge">\n${bridgeJs}\n</script>\n`;
    const bodyIdx = html.lastIndexOf('</body>');
    html = html.slice(0, bodyIdx) + inject + html.slice(bodyIdx);
  }

  return html;
}

/** 生成本地开发版 index.html（读取外部 config.js，改配置免重新编译） */
export async function buildDevIndex() {
  const template = readSrc('src/template.html');
  const code = await bundleEngine();
  let html = template
    .replace('<!--CONFIG_SLOT-->', () => '<script src="config.js"></script>')
    .replace('<!--BUNDLE_SLOT-->', () => `<script id="tree-bundle">\n${code}\n</script>`);
  let styleBlock = '';
  for (const f of ['src/styles/gift-base.css', 'src/styles/gift-skin.css']) {
    styleBlock += `<style>\n${readSrc(f)}\n</style>\n`;
  }
  const hi = html.indexOf('</head>');
  html = html.slice(0, hi) + styleBlock + html.slice(hi);
  fs.writeFileSync(path.join(ROOT, 'index.html'), html, 'utf8');
  return path.join(ROOT, 'index.html');
}

// CLI 直接运行本文件时：生成 index.html + 默认配置演示成品
if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
  const args = process.argv.slice(2);
  if (args.includes('--dev')) {
    const p = await buildDevIndex();
    console.log('已生成开发入口：', p);
  } else {
    await buildDevIndex();
    const cfgFile = args[0] ? path.resolve(args[0]) : path.join(ROOT, 'gift.config.json');
    const outFile = args[1] ? path.resolve(args[1]) : path.join(ROOT, 'dist/starlight-gift-demo.html');
    const cfg = JSON.parse(fs.readFileSync(cfgFile, 'utf8'));
    const html = await renderGiftHtml(cfg, { baseDir: path.dirname(cfgFile) });
    fs.mkdirSync(path.dirname(outFile), { recursive: true });
    fs.writeFileSync(outFile, html, 'utf8');
    console.log(`构建完成：\n  开发入口 index.html\n  单文件礼物 ${path.relative(ROOT, outFile)} (${(Buffer.byteLength(html) / 1024).toFixed(0)} KB)`);
  }
}
