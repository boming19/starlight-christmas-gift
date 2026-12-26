import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 8080);
const WITH_TUNNEL = process.argv.includes('--tunnel');
let currentPublicUrl = '';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.wasm': 'application/wasm',
  '.tflite': 'application/octet-stream',
  '.data': 'application/octet-stream',
  '.binarypb': 'application/octet-stream',
};
const COMPRESSIBLE = new Set(['.html', '.js', '.mjs', '.css', '.json', '.svg', '.wasm']);

// 缓存预压缩的 index.html（Brotli ~135KB / Gzip ~160KB，省去公网隧道 76% 带宽，秒开不限速）
const gzipCache = new Map();
function getCompressed(filePath, mtimeMs, encoding) {
  const key = `${filePath}:${mtimeMs}:${encoding}`;
  if (gzipCache.has(key)) return gzipCache.get(key);
  const raw = fs.readFileSync(filePath);
  const buf = encoding === 'br'
    ? zlib.brotliCompressSync(raw, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 5 } })
    : zlib.gzipSync(raw, { level: 6 });
  if (gzipCache.size > 24) gzipCache.clear();
  gzipCache.set(key, buf);
  return buf;
}

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
  if (urlPath === '/config.js' && currentPublicUrl) {
    let cfgText = fs.existsSync(path.join(ROOT, 'config.js'))
      ? fs.readFileSync(path.join(ROOT, 'config.js'), 'utf8')
      : 'window.TREE_CONFIG = {};';
    cfgText += `\nwindow.TREE_CONFIG = Object.assign(window.TREE_CONFIG || {}, { publicUrl: ${JSON.stringify(currentPublicUrl)} });\n`;
    res.writeHead(200, { 'Content-Type': MIME['.js'], 'Cache-Control': 'no-cache' });
    res.end(cfgText);
    return;
  }

  let rel = urlPath === '/' ? '/index.html' : urlPath;
  const full = path.resolve(ROOT, '.' + rel);
  if (!full.startsWith(ROOT) || !fs.existsSync(full) || fs.statSync(full).isDirectory()) {
    res.writeHead(404); res.end('Not Found'); return;
  }

  const stat = fs.statSync(full);
  const ext = path.extname(full).toLowerCase();
  const headers = {
    'Content-Type': MIME[ext] || 'application/octet-stream',
    'Cache-Control': ext === '.html' ? 'no-cache' : 'public, max-age=86400',
  };
  const ae = req.headers['accept-encoding'] || '';
  if (COMPRESSIBLE.has(ext) && stat.size > 1024) {
    if (ae.includes('br')) {
      const br = getCompressed(full, stat.mtimeMs, 'br');
      res.writeHead(200, { ...headers, 'Content-Encoding': 'br', 'Content-Length': br.length });
      res.end(br); return;
    }
    if (ae.includes('gzip')) {
      const gz = getCompressed(full, stat.mtimeMs, 'gzip');
      res.writeHead(200, { ...headers, 'Content-Encoding': 'gzip', 'Content-Length': gz.length });
      res.end(gz); return;
    }
  }
  res.writeHead(200, { ...headers, 'Content-Length': stat.size });
  fs.createReadStream(full).pipe(res);
});

server.listen(PORT, () => {
  console.log(`[Server] 本地服务已启动 (Brotli/Gzip 加速): http://localhost:${PORT}`);
  if (WITH_TUNNEL) startAutoTunnel();
});

function setPublicUrl(url) {
  if (!url || url === currentPublicUrl) return;
  currentPublicUrl = url;
  console.log(`\n========================================================`);
  console.log(`🌐 当前最新公网 HTTPS 分享链接: ${url}`);
  console.log(`========================================================\n`);
  try {
    fs.writeFileSync(path.join(ROOT, '当前公网链接.txt'), `当前可直接发给朋友的公网 HTTPS 链接：\n${url}\n\n更新时间：${new Date().toLocaleString()}\n`, 'utf8');
  } catch {}
}

function startAutoTunnel() {
  const run = () => {
    const proc = spawn('ssh', [
      '-T', '-o', 'StrictHostKeyChecking=no', '-o', 'UserKnownHostsFile=NUL',
      '-o', 'ServerAliveInterval=25', '-o', 'ServerAliveCountMax=3',
      '-R', `80:127.0.0.1:${PORT}`, 'nokey@localhost.run',
    ], { stdio: ['ignore', 'pipe', 'pipe'] });

    const onChunk = (buf) => {
      const text = buf.toString();
      const m = text.match(/https:\/\/[a-z0-9-]+\.(?:app\.)?lhr\.life/i);
      if (m) setPublicUrl(m[0]);
    };
    proc.stdout.on('data', onChunk);
    proc.stderr.on('data', onChunk);
    proc.on('close', () => {
      console.log('[Tunnel] 隧道连接断开，3 秒后自动重连...');
      setTimeout(run, 3000);
    });
  };
  run();
}
