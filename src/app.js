import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import qrcode from 'qrcode-generator';

/* global __HTML_SHELL__ */

/* =========================================================================
 *  基础工具与主题定义
 * ========================================================================= */
const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);
const CFG = window.TREE_CONFIG || {};
const IS_ICEBLUE = CFG.theme === 'iceblue';
const INTERACTIVE_GIFT = CFG.interactive === true;
if (IS_ICEBLUE && typeof document !== 'undefined' && document.body) document.body.classList.add('theme-iceblue');
const STANDALONE = !!window.__STANDALONE__;
const isMobile = matchMedia('(max-width: 760px)').matches || /Android|iPhone|iPad/i.test(navigator.userAgent);

const HANDS_VER = '0.4.1675469240';
const HANDS_CDNS = [
  `https://cdn.jsdelivr.net/npm/@mediapipe/hands@${HANDS_VER}`,
  `https://unpkg.com/@mediapipe/hands@${HANDS_VER}`,
];

const THEMES = {
  iceblue: {
    name: '冰蓝白银',
    gold: '#bfe3ff', gold2: '#eef8ff', btn: '#c8ecff',
    star: 0xdff4ff, starCore: [1.15, 1.85, 2.65], baseGlow: ['rgba(110,195,255,0.30)', 'rgba(60,135,240,0.08)'],
    body: [['#7cc8ff', 26], ['#4da6f5', 20], ['#d8f0ff', 18], ['#a5deff', 14], ['#ffffff', 10], ['#2f7fd6', 8], ['#c8ecff', 4]],
    orn: [['#ffffff', 28], ['#bfe6ff', 24], ['#5db8ff', 20], ['#8fa8c8', 12], ['#2b6cb8', 16]],
    garland: [['#f2faff', 50], ['#a5dcff', 32], ['#5cb8ff', 18]],
    base: [['#9ed4ff', 50], ['#eef9ff', 30], ['#5eaaff', 20]],
    gifts: ['#2a6bb5', '#e8f5ff', '#4a95d8', '#7cc4f2', '#1d4f8f', '#bcdfff'],
    firework: ['#8fd6ff', '#ffffff', '#4aa8ff', '#cfefff', '#7de3ff'],
  },
  classic: {
    name: '翡绿黑金',
    gold: '#f3d27a', gold2: '#ffe9a8', btn: '#f6e6a2',
    star: 0xffd888, starCore: [2.5, 1.95, 0.9], baseGlow: ['rgba(255,200,110,0.32)', 'rgba(255,165,65,0.08)'],
    body: [['#ffc860', 34], ['#ffa83a', 12], ['#fff0c8', 6], ['#22c46a', 26], ['#0f8a48', 16], ['#6be8a4', 6]],
    orn: [['#ff3b47', 30], ['#ff7ab6', 12], ['#4da8ff', 16], ['#b07cff', 10], ['#ffd34d', 24], ['#ffffff', 8]],
    garland: [['#fff4d8', 60], ['#ffd27a', 40]],
    base: [['#ffcf73', 70], ['#fff0c8', 30]],
    gifts: ['#9e1f2c', '#145a38', '#b88428', '#22467a', '#7c2438', '#1f6b48'],
    firework: ['#ffd875', '#fff2c6', '#ff6b6b', '#6be8a4'],
  },
  champagne: {
    name: '流光香槟',
    gold: '#f7dba0', gold2: '#fff2cf', btn: '#faecc0',
    star: 0xffe6aa, starCore: [2.6, 2.15, 1.25], baseGlow: ['rgba(255,215,140,0.34)', 'rgba(235,175,80,0.08)'],
    body: [['#ffd782', 38], ['#e8a948', 20], ['#fff4d8', 18], ['#c98a32', 14], ['#ffe7b0', 10]],
    orn: [['#fff9eb', 34], ['#ffd26a', 30], ['#ff9e44', 18], ['#ffe0a3', 18]],
    garland: [['#fff9ec', 65], ['#ffd984', 35]],
    base: [['#ffd988', 70], ['#fff5dc', 30]],
    gifts: ['#8f6624', '#3d2e16', '#b88938', '#5e451e', '#a6782c', '#4a3718'],
    firework: ['#ffe29a', '#fff8e2', '#ffb957', '#ffd27a'],
  },
  aurora: {
    name: '极光冰雪',
    gold: '#8ceaff', gold2: '#d4f8ff', btn: '#b8f2ff',
    star: 0xbef5ff, starCore: [1.6, 2.35, 2.7], baseGlow: ['rgba(110,220,255,0.30)', 'rgba(110,130,255,0.08)'],
    body: [['#6ee7ff', 32], ['#36b6ff', 20], ['#e2fbff', 16], ['#56f0c8', 18], ['#8c9eff', 14]],
    orn: [['#ffffff', 28], ['#a88bff', 24], ['#5ce6ff', 24], ['#ff8ad8', 12], ['#7affd4', 12]],
    garland: [['#e8fcff', 65], ['#8be9ff', 35]],
    base: [['#7ee8ff', 70], ['#d8faff', 30]],
    gifts: ['#1c4e78', '#2a3575', '#17666b', '#3f3278', '#235c85', '#1d4d5e'],
    firework: ['#84f0ff', '#e2fcff', '#a58cff', '#64ffd6'],
  },
  rose: {
    name: '微醺玫瑰 · 极光星冕',
    gold: '#ffd8a6', gold2: '#fff0d8', btn: '#ffe0c2',
    star: 0xffd27a, starCore: [0.98, 0.68, 0.28], baseGlow: ['rgba(255,185,150,0.30)', 'rgba(255,120,150,0.085)'],
    body: [['#ff9ec4', 24], ['#ff85b4', 20], ['#ffb6d0', 13], ['#ff6fa6', 11], ['#ffc2d8', 10], ['#8ec8ff', 12], ['#a8dcff', 7], ['#d86a9a', 3]],
    orn: [['#a8173a', 26], ['#d02b4d', 16], ['#e2ad4f', 34], ['#ffe4d4', 14], ['#ff8ea8', 10]],
    garland: [['#ffe8f2', 44], ['#ff9ec4', 22], ['#ffd08a', 12], ['#8ec8ff', 22]],
    base: [['#ffb5cd', 55], ['#ffe6f0', 22], ['#a8dcff', 23]],
    gifts: ['#8a1730', '#bb3450', '#b9873f', '#6e1f37', '#d05a68', '#8a5a2b'],
    firework: ['#ffd27a', '#fff0d8', '#ff7c9c', '#ffb0c6'],
  },
};

/* ---------- 外观版：极光夜空 / 缎带 / 装饰球 主题参数 ---------- */
const SKIES = {
  iceblue:   { top: [0.002, 0.005, 0.014], horizon: [0.010, 0.028, 0.060], a: [0.05, 0.32, 0.55], b: [0.10, 0.22, 0.58], c: [0.18, 0.42, 0.62] },
  rose:      { top: [0.009, 0.003, 0.013], horizon: [0.034, 0.011, 0.028], a: [0.56, 0.17, 0.30], b: [0.46, 0.23, 0.42], c: [0.62, 0.35, 0.26] },
  classic:   { top: [0.0009, 0.0020, 0.0065], horizon: [0.0055, 0.0110, 0.0200], a: [0.015, 0.46, 0.28], b: [0.07, 0.19, 0.46], c: [0.30, 0.10, 0.38] },
  champagne: { top: [0.0030, 0.0022, 0.0080], horizon: [0.0160, 0.0090, 0.0140], a: [0.46, 0.26, 0.09], b: [0.28, 0.08, 0.16], c: [0.10, 0.18, 0.40] },
  aurora:    { top: [0.0010, 0.0030, 0.0095], horizon: [0.0060, 0.0170, 0.0320], a: [0.015, 0.44, 0.48], b: [0.13, 0.12, 0.50], c: [0.30, 0.10, 0.48] },
};
const RIBBONS = {
  iceblue:   { deep: [0.012, 0.065, 0.19], bright: [0.07, 0.32, 0.68], edge: [0.72, 0.90, 1.00] },
  rose:      { deep: [0.175, 0.006, 0.024], bright: [0.600, 0.038, 0.078], edge: [1.00, 0.57, 0.25] },
  classic:   { deep: [0.170, 0.006, 0.020], bright: [0.580, 0.036, 0.070], edge: [0.98, 0.58, 0.26] },
  champagne: { deep: [0.160, 0.070, 0.010], bright: [0.560, 0.280, 0.070], edge: [1.00, 0.68, 0.34] },
  aurora:    { deep: [0.015, 0.070, 0.160], bright: [0.080, 0.340, 0.560], edge: [0.56, 0.72, 0.82] },
};
const DECOR = {
  iceblue:   { red: 0x3a8ee0, crimson: 0x1f5fa8, gold: 0xc4ddf5, matteGold: 0x9fbcd9, pearl: 0xf4fbff, roseGold: 0xcfe6ff },
  rose:      { red: 0xe86a97, crimson: 0xd9588a, gold: 0xd8a247, matteGold: 0xc79352, pearl: 0xd9f0ff, roseGold: 0xe6a07e },
  classic:   { red: 0xc41e2a, crimson: 0x8e1420, gold: 0xd8a247, matteGold: 0xc79352, pearl: 0xfff0dc, roseGold: 0xe6a07e },
  champagne: { red: 0xb7332f, crimson: 0x7e1e24, gold: 0xd8a247, matteGold: 0xc79352, pearl: 0xfff1dc, roseGold: 0xe6b07e },
  aurora:    { red: 0xc0203c, crimson: 0x7d1630, gold: 0xc9d8ea, matteGold: 0xaebfd8, pearl: 0xf2fbff, roseGold: 0xbfd2ee },
};
const SPARK_PAL = IS_ICEBLUE ? [['#ffffff', 30], ['#cfeaff', 30], ['#8fd4ff', 25], ['#5cb5ff', 15]] : [['#fff2da', 36], ['#ffd6e8', 30], ['#ffb6c9', 18], ['#b8e2ff', 16]];

const SETTINGS_VER = 3;
const DEFAULTS = {
  theme: 'classic',
  size: 1.0, count: 72000, speed: 0.34, bloom: 0.60, spread: 1.0, snowAmt: 0.55,
  snow: true, lights: true, garland: true, photos: true, gifts: true, stars: true, meteors: true, camView: true,
};

function load(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } }
function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } }
function sGet(k) { try { return sessionStorage.getItem(k); } catch { return null; } }
function sSet(k, v) { try { if (v == null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch {} }

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (t) => t * t * (3 - 2 * t);
const smoother = (t) => t * t * t * (t * (t * 6 - 15) + 10);
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
const easeOutBackSoft = (t) => { const c1 = 1.05, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
const rand = (a = 0, b = 1) => a + Math.random() * (b - a);

const CHECK_KEYS = ['snow', 'lights', 'garland', 'photos', 'gifts', 'stars', 'meteors', 'camView'];
function encodeCfg(st) {
  const bits = CHECK_KEYS.map((k) => (st[k] ? '1' : '0')).join('');
  const clean = (n) => Number(n).toFixed(2).replace(/\.?0+$/, '');
  return [clean(st.size), Math.round(st.count), clean(st.speed), clean(st.bloom), clean(st.spread), clean(st.snowAmt), bits].join(',');
}
function decodeCfg(raw) {
  if (!raw) return null;
  const parts = raw.split(',');
  if (parts.length < 7) return null;
  const nums = parts.slice(0, 6).map(Number);
  if (nums.some((n) => !Number.isFinite(n))) return null;
  const out = {
    size: clamp(nums[0], 0.45, 2.1),
    count: Math.round(clamp(nums[1], 3000, 120000)),
    speed: clamp(nums[2], 0, 1.5),
    bloom: clamp(nums[3], 0, 2.0),
    spread: clamp(nums[4], 0.6, 1.8),
    snowAmt: clamp(nums[5], 0, 1),
  };
  const bits = parts[6] || '';
  CHECK_KEYS.forEach((k, idx) => { if (bits[idx] === '0' || bits[idx] === '1') out[k] = bits[idx] === '1'; });
  return out;
}

const params = new URLSearchParams(location.search);
const isSharedView = params.has('s') || params.has('cfg') || params.has('to') || params.has('msg') || params.has('from') || !!CFG.shared;
const saved = isSharedView ? {} : load('xmasTree.settings', {});
const urlCfg = decodeCfg(params.get('cfg')) || {};
const S = Object.assign({}, DEFAULTS, saved.v === SETTINGS_VER ? saved : {}, CFG.settings || {}, urlCfg);
if (params.get('theme') && THEMES[params.get('theme')]) S.theme = params.get('theme');
else if (CFG.theme && THEMES[CFG.theme]) S.theme = CFG.theme;
if (!THEMES[S.theme]) S.theme = 'classic';
S.v = SETTINGS_VER;

/* ---------- 管理员权限与口令校验 ---------- */
const DEFAULT_ADMIN_HASH = '817c8af8f31fb6b633ec5c2849229aa3';
let isAdmin = false;
function hashPasscode(pwd) {
  const s = 'xmas-starlight-v2:' + String(pwd);
  let a = 0xdeadbeef, b = 0x41c6ce57, c = 0x9e3779b9, d = 0x85ebca6b;
  for (let i = 0; i < s.length; i++) {
    const k = s.charCodeAt(i);
    a = Math.imul(a ^ k, 2654435761);
    b = Math.imul(b ^ k, 1597334677);
    c = Math.imul(c ^ (k + i), 2246822519);
    d = Math.imul(d ^ (k << 1), 3266489917);
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  c = Math.imul(c ^ (c >>> 16), 2246822507) ^ Math.imul(d ^ (d >>> 13), 3266489909);
  d = Math.imul(d ^ (d >>> 16), 2246822507) ^ Math.imul(c ^ (c >>> 13), 3266489909);
  return [a, b, c, d].map((x) => (x >>> 0).toString(16).padStart(8, '0')).join('');
}
function getActiveAdminHash() {
  return load('xmasTree.adminHash', null)
    || (CFG.adminPassword ? hashPasscode(CFG.adminPassword) : null)
    || CFG.adminHash
    || DEFAULT_ADMIN_HASH;
}

let toastTimer;
const FR_TOAST_MAP = {
  '✨ 许个愿吧': '✨ Fais un vœu',
  '✌️ 许愿星火绽放 ✨': '✌️ Feux d’artifice ✨',
  '回忆散落，化作漫天星河': 'Les souvenirs dansent parmi les étoiles',
  '把心动的瞬间，都给你': 'Tous ces instants précieux sont pour toi',
  '让星树，陪伴聚散': 'Que la lumière des étoiles nous réunisse',
  '✦ 星光散作星河': '✦ Les étoiles se répandent en galaxie',
  '❤ 星光凝成一颗心': '❤ Les étoiles forment un cœur',
  '🎄 星光长成圣诞树': '🎄 Le sapin de Noël s’illumine',
  '浏览器限制：本地 file:// 下无法开摄像头，请通过公网 https 链接或双击 启动.bat 使用手势': 'La caméra nécessite un lien https ouvert dans un navigateur.',
  '手势已开启：✊ 聚合  🖐 散开  👌 看照片  ✌️ 放烟花': 'Gestes activés : ✊ Arbre · 🖐 Galaxie · 👌 Photos · ✌️ Feux d’artifice',
  '未获得摄像头权限，请在浏览器地址栏允许访问': 'Caméra non autorisée. Autorisez l’accès dans les réglages du navigateur.',
  '手势启动失败：请检查网络或摄像头': 'Impossible d’activer les gestes. Vérifiez la caméra ou le réseau.',
  '无法加载手势识别模型': 'Impossible de charger le modèle de reconnaissance des gestes.'
};
function toast(text, ms = 2300) {
  if (CFG.lang === 'fr') {
    if (FR_TOAST_MAP[text]) text = FR_TOAST_MAP[text];
    else if (typeof text === 'string' && text.startsWith('切换八音盒：')) text = text.replace('切换八音盒：', '♫ ').replace(/[《》]/g, '');
  }
  const el = $('#toast'); if (!el) return;
  el.textContent = text; el.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), ms);
}

/* =========================================================================
 *  渲染器 / 场景 / 相机
 * ========================================================================= */
const canvas = $('#scene');
let currentPR = Math.min(devicePixelRatio || 1, 3); /* 手机原屏原生物理分辨率 1:1 渲染（最高 3 倍） */
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(currentPR);
renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.80;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x020305);
scene.fog = new THREE.FogExp2(0x020305, 0.011);

const camera = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, 0.1, 320);
const TARGET = new THREE.Vector3(0, 0.35, 0);
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.enablePan = false;
controls.minDistance = 6.5;
controls.maxDistance = 35;
controls.maxPolarAngle = Math.PI * 0.62;
controls.minPolarAngle = Math.PI * 0.18;

function fitCamera() {
  const aspect = innerWidth / innerHeight;
  const d = Math.max(19.5, 7.6 / (0.828 * aspect));
  const dir = new THREE.Vector3(0, 0.11, 1).normalize();
  camera.position.copy(TARGET).addScaledVector(dir, d);
  controls.target.set(0, aspect < 0.8 ? 0.88 : -0.22, 0);
  camera.lookAt(controls.target);
}
fitCamera();

const composer = new EffectComposer(renderer);
composer.setPixelRatio(currentPR);
composer.addPass(new RenderPass(scene, camera));
const bloomPass = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), S.bloom, 0.45, 1.05);
composer.addPass(bloomPass);
composer.addPass(new OutputPass());

const treeGroup = new THREE.Group();
scene.add(treeGroup);

/* =========================================================================
 *  程序化贴图
 * ========================================================================= */
function glowTexture(inner = 'rgba(255,240,200,1)', mid = 'rgba(255,200,90,0.35)') {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  grd.addColorStop(0, inner); grd.addColorStop(0.2, mid); grd.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grd; g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function flareTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const g = c.getContext('2d'); g.translate(256, 256);
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 8; i++) {
    const long = i % 2 === 0;
    g.save(); g.rotate((i * Math.PI) / 4);
    const L = long ? 248 : 128, W = long ? 4.8 : 2.8;
    const grd = g.createLinearGradient(0, 0, L, 0);
    grd.addColorStop(0, 'rgba(255,248,225,0.95)'); grd.addColorStop(1, 'rgba(255,200,100,0)');
    g.fillStyle = grd; g.beginPath(); g.moveTo(0, -W); g.lineTo(L, 0); g.lineTo(0, W); g.closePath(); g.fill();
    g.restore();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

/* ---------- 极光夜空天幕（配合主题切换） ---------- */
const skyDomeMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: {
    uTime: { value: 0 },
    uTop: { value: new THREE.Color(0.004, 0.005, 0.034) },
    uHorizon: { value: new THREE.Color(0.040, 0.018, 0.105) },
    uAurA: { value: new THREE.Color(0.03, 0.82, 0.66) },
    uAurB: { value: new THREE.Color(0.42, 0.22, 1.08) },
    uAurC: { value: new THREE.Color(1.10, 0.18, 0.62) },
  },
  vertexShader: /* glsl */`
    varying vec3 vDir;
    void main(){
      vDir = position;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }`,
  fragmentShader: /* glsl */`
    precision highp float;
    uniform float uTime;
    uniform vec3 uTop, uHorizon, uAurA, uAurB, uAurC;
    varying vec3 vDir;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
    float noise(vec2 p){
      vec2 i = floor(p), f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
                 mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
    }
    float fbm(vec2 p){
      float v = 0.0, a = 0.5;
      for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.03 + vec2(7.1, 3.7); a *= 0.5; }
      return v;
    }
    void main(){
      vec3 d = normalize(vDir);
      float h = d.y;
      vec3 col = mix(uHorizon, uTop, smoothstep(-0.08, 0.72, h));
      /* 用球面投影 (x,z) 代替 atan，避免方位角接缝出现“半屏切块” */
      vec2 q = d.xz / max(0.30, 0.62 + h * 0.72);

      /* 第一道极光：青绿幕帘，偏左 */
      float n1 = fbm(vec2(q.x * 1.35 + 0.55, q.y * 1.35 + h * 0.9 + uTime * 0.020));
      float n1b = fbm(vec2(q.x * 2.6 - uTime * 0.012, q.y * 2.2 - uTime * 0.008));
      float c1 = smoothstep(0.46, 0.72, n1 + 0.20 * n1b);
      float ray1 = 0.30 + 0.70 * smoothstep(0.30, 0.78, noise(vec2(q.x * 17.0 + uTime * 0.05, h * 1.6 + 2.0)));
      float env1 = smoothstep(0.02, 0.22, h) * (1.0 - smoothstep(0.54, 0.90, h));
      float leftMask = 0.28 + 0.72 * (1.0 - smoothstep(-0.55, 0.42, d.x));
      col += uAurA * c1 * ray1 * env1 * leftMask * 0.78;

      /* 第二道极光：蓝紫幕帘，偏右 */
      float n2 = fbm(vec2(q.x * 1.15 - 1.35 - uTime * 0.010, q.y * 1.20 + h * 0.8 + uTime * 0.016));
      float c2 = smoothstep(0.45, 0.74, n2);
      float ray2 = 0.32 + 0.68 * smoothstep(0.30, 0.78, noise(vec2(q.x * 15.0 - uTime * 0.04, h * 1.5 + 4.0)));
      float env2 = smoothstep(0.05, 0.28, h) * (1.0 - smoothstep(0.66, 0.98, h));
      float rightMask = 0.28 + 0.72 * smoothstep(-0.52, 0.42, d.x + 0.12 * h);
      col += uAurB * c2 * ray2 * env2 * rightMask * 0.62;

      /* 玫红余晖 */
      float n3 = fbm(vec2(q.x * 1.9 + 2.2 + uTime * 0.014, q.y * 1.7 + 1.3));
      float c3 = smoothstep(0.50, 0.80, n3) * env2;
      col += uAurC * c3 * 0.20 * smoothstep(-0.3, 0.45, d.x);

      /* 地平线柔光 */
      col += uHorizon * 0.42 * exp(-pow((h + 0.02) * 4.5, 2.0));
      gl_FragColor = vec4(col, 1.0);
    }`,
});
const skyDome = new THREE.Mesh(new THREE.SphereGeometry(170, 40, 24), skyDomeMat);
skyDome.frustumCulled = false;
skyDome.renderOrder = -10;
scene.add(skyDome);

function applySkyTheme(key) {
  const s = SKIES[key] || SKIES.rose;
  skyDomeMat.uniforms.uTop.value.setRGB(...s.top);
  skyDomeMat.uniforms.uHorizon.value.setRGB(...s.horizon);
  skyDomeMat.uniforms.uAurA.value.setRGB(...s.a);
  skyDomeMat.uniforms.uAurB.value.setRGB(...s.b);
  skyDomeMat.uniforms.uAurC.value.setRGB(...s.c);
}

/* 实体装饰（缎带 / 金属球）用的简洁打光 */
scene.add(new THREE.AmbientLight(0xffe6d2, 0.95));
const keyLight = new THREE.DirectionalLight(0xfff1dc, 2.7);
keyLight.position.set(5, 9, 10);
scene.add(keyLight);
const rimLight = new THREE.DirectionalLight(0xff86a8, 1.7);
rimLight.position.set(-7, 3, -6);
scene.add(rimLight);
const fillLight = new THREE.DirectionalLight(0xffc27a, 1.25);
fillLight.position.set(0, -3, 8);
scene.add(fillLight);
if (IS_ICEBLUE) {
  scene.traverse(o => { if (o.isAmbientLight) { o.color.setHex(0xd8ecff); o.intensity = 0.98; } });
  keyLight.color.setHex(0xeef6ff); keyLight.intensity = 2.6;
  rimLight.color.setHex(0x6ec4ff); rimLight.intensity = 1.85;
  fillLight.color.setHex(0x8cc4ff); fillLight.intensity = 1.2;
}

/* =========================================================================
 *  核心 3D 星光粒子圣诞树
 * ========================================================================= */
const TREE_H = 7.2, TREE_R = 2.78, BASE_Y = -3.4, TAU = Math.PI * 2;

const particleMat = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  uniforms: {
    uTime: { value: 0 }, uMix: { value: 0 }, uHeart: { value: 0 }, uSize: { value: S.size },
    uPR: { value: currentPR }, uTwinkle: { value: S.lights ? 1 : 0 },
    uGarland: { value: S.garland ? 1 : 0 }, uSpread: { value: S.spread },
    uDensity: { value: 1 }, uPointScale: { value: 1 }, uGalaxy: { value: 0 }, uGalBoost: { value: 1 }, uGalScale: { value: 1 }, uHeartDim: { value: 1 }, uLoose: { value: 0 }, uGalU: { value: 1 },
  },
  vertexShader: /* glsl */`
    attribute vec3 aScatter; attribute vec3 aColor; attribute float aSize;
    attribute float aPhase; attribute float aDelay; attribute float aKind;
    attribute vec3 aHeart; attribute vec3 aHeartColor;
    attribute vec3 aGalaxy; attribute vec3 aGalaxyColor; attribute float aGalSize;
    uniform float uTime, uMix, uSize, uPR, uTwinkle, uGarland, uSpread, uHeart, uPointScale, uGalaxy, uGalBoost, uGalScale, uHeartDim, uLoose, uGalU;
    varying vec3 vColor; varying float vAlpha; varying float vSoft; varying float vSparkle;
    void main(){
      float uProg = 1.0 - uMix;
      float span = 0.46;
      float raw = clamp((uProg - aDelay * (1.0 - span)) / span, 0.0, 1.0);
      float eG = raw * raw * raw * (raw * (raw * 6.0 - 15.0) + 10.0);
      float flight = sin(raw * 3.14159265);
      float remain = 1.0 - eG;

      vec3 sc = aScatter * uSpread;
      float sAng = uTime * 0.045 * remain;
      float scs = cos(sAng), ssn = sin(sAng);
      sc.xz = mat2(scs, -ssn, ssn, scs) * sc.xz;
      sc += vec3(sin(uTime * 0.35 + aPhase * 19.0), cos(uTime * 0.28 + aPhase * 23.0), sin(uTime * 0.31 + aPhase * 29.0)) * 0.26 * remain;

      float r0 = length(sc.xz) + 1e-4;
      float r1 = length(position.xz) + 1e-4;
      float phi1 = atan(position.z, position.x);
      float phi0 = atan(sc.z, sc.x);
      float dphi = atan(sin(phi0 - phi1), cos(phi0 - phi1));
      float phi = phi1 + dphi * pow(max(remain, 0.0), 1.38) - remain * remain * (0.42 + aPhase * 0.45);
      float rad = r1 + (r0 - r1) * pow(max(remain, 0.0), 1.85);
      float yy = mix(sc.y, position.y, eG) + flight * (0.26 + (aPhase - 0.5) * 0.45);
      vec3 qTree = vec3(cos(phi) * rad, yy, sin(phi) * rad);
      qTree += normalize(vec3(position.x, 0.0, position.z) + 1e-4) * sin(uTime * 1.4 + aPhase * 30.0) * 0.008;

      vec3 hp = aHeart;
      float beat = 1.0 + uHeart * (0.04 * sin(uTime * 2.6) + 0.022 * sin(uTime * 5.2));
      hp = vec3(hp.x * beat, 0.12 + (hp.y - 0.12) * beat, hp.z * beat);
      hp += vec3(sin(uTime * 0.9 + aPhase * 21.0), cos(uTime * 0.7 + aPhase * 17.0), sin(uTime * 0.8 + aPhase * 13.0)) * 0.030;
      vec3 q = mix(qTree, hp, uHeart);
      /* 爱心切换过渡：先松开成小星云再收拢成目标形态，避免直接拉扯变形 */
      q = mix(q, sc * 0.9, uLoose);

      /* 星河：回到旧版星云散开——漫天椭球星云缓慢自转 + 过渡旋涡；不再使用倾斜圆盘 */
      vec3 gp = aGalaxy * uSpread;
      float gAng = uTime * (0.03 + aPhase * 0.05);
      float gcs = cos(gAng), gsn = sin(gAng);
      gp.xz = mat2(gcs, -gsn, gsn, gcs) * gp.xz;
      gp.y += sin(uTime * 0.6 + aPhase * 6.2831) * 0.35;
      float gT = clamp(uGalaxy, 0.0, 1.0);
      gT = gT * gT * (3.0 - 2.0 * gT);
      float gMid = sin(gT * 3.14159265);
      vec3 qGal = mix(q, gp, gT);
      float g2 = gMid * (2.2 + aPhase * 2.6);
      float gc2 = cos(g2), gs2 = sin(g2);
      qGal.xz = mat2(gc2, -gs2, gs2, gc2) * qGal.xz;
      qGal.y += gMid * (aPhase - 0.5) * 2.4;
      q = qGal;

      vec4 mv = modelViewMatrix * vec4(q, 1.0);
      gl_Position = projectionMatrix * mv;

      float tw = 0.72 + 0.28 * sin(uTime * (1.4 + aPhase * 3.0) + aPhase * 50.0);
      float glint = pow(max(0.0, sin(uTime * (1.3 + aPhase * 2.4) + aPhase * 97.0)), 12.0);
      float k = 1.0;
      float soft = 1.0;
      vSparkle = 0.0;
      if (aKind > 2.5) {
        k = 0.40 + 0.28 * tw;
        soft = 0.92;
      } else if (aKind > 0.5) {
        k = 0.78 + 1.40 * glint + 0.22 * tw;
        soft = 0.86;
        vSparkle = glint * 0.85 + 0.14;
      } else {
        k = 1.0 + 0.22 * tw;
        soft = 0.88;
      }
      float lit = clamp(eG + uHeart, 0.0, 1.0);
      /* 星云态普通尘埃很暗（星尘暗雾），碎钻亮星保持闪烁；汇聚成枝时松针星光才点亮 */
      float nebulaDim = aKind > 0.5 && aKind < 2.5 ? mix(0.42, 1.0, eG) : mix(0.13, 1.0, eG);
      float flightGlow = 1.0 + max(flight, 0.0) * 0.42;
      float baseAlpha = k * (0.54 / (0.6 + 0.4 * uSize * uSize)) * mix(0.66, 1.34, lit) * nebulaDim * flightGlow * mix(1.0, 0.56, uHeart) * mix(1.0, uHeartDim, uHeart) * 0.68;
      float starGlint = pow(max(0.0, sin(uTime * (1.6 + aPhase * 2.2) + aPhase * 113.0)), 14.0);
      vSparkle = max(vSparkle, starGlint * uHeart * (aKind > 0.5 && aKind < 2.5 ? 0.62 : 0.22));
      /* 爱心前景包裹层：靠近镜头的前排粒子变成大而柔的粉雾光斑，轻抚照片与礼盒而不撒硬点 */
      float frontVeil = uHeart * smoothstep(0.20, 0.80, hp.z) * uHeartDim;
      baseAlpha *= mix(1.0, 0.42, frontVeil);
      float baseSize = aSize * uSize * uPR * uPointScale * (44.0 / max(1.0, -mv.z)) * (0.88 + 0.24 * k) * mix(0.86, 1.0, eG) * mix(1.0, 1.28, uHeart) * (1.0 + frontVeil * 0.50);
      /* 星河亮度：300k 粒子比旧版多，单独压到与旧版星河相同的总亮度，避免糊成白团 */
      float galBig = step(0.895, fract(aPhase * 19.7 + 0.31));     /* 约 10% 大亮星，拉开层次 */
      float galCore = mix(0.72, 1.04, smoothstep(1.5, 4.6, length(gp.xz)));   /* 核心粒子多而单点更暗，避免糊成白团 */
      float galA = k * (0.54 / (0.6 + 0.4 * uSize * uSize)) * (0.84 + galBig * 0.95) * galCore;
      float galSize = aSize * uSize * uPR * (44.0 / max(1.0, -mv.z)) * (0.88 + 0.24 * k) * 1.46 * (1.0 + galBig * 0.85);
      vAlpha = mix(baseAlpha, galA, uGalaxy);
      vColor = mix(mix(aColor, aHeartColor, uHeart), aGalaxyColor, uGalaxy);
      vSoft = soft;
      gl_PointSize = mix(baseSize, galSize, uGalaxy);
    }`,
  fragmentShader: /* glsl */`
    uniform float uDensity, uGalaxy;
    varying vec3 vColor; varying float vAlpha; varying float vSoft; varying float vSparkle;
    void main(){
      vec2 c = gl_PointCoord - 0.5;
      float d = length(c);
      if (d > 0.5) discard;
      float soft = 1.0 - smoothstep(0.0, 0.5, d);
      float a = pow(soft, mix(2.3, 1.62, vSoft));
      float hot = 1.0 - smoothstep(0.0, 0.22, d);
      float isSpark = step(0.01, vSparkle);
      vec3 col = vColor * (a * 1.12 + hot * mix(0.06, 0.24, isSpark)) + vec3(1.0, 0.95, 0.88) * hot * mix(0.03, 0.22, isSpark);
      if (vSparkle > 0.01) {
        float rays = exp(-abs(c.x) * 26.0) * exp(-abs(c.y) * 4.5) + exp(-abs(c.y) * 26.0) * exp(-abs(c.x) * 4.5);
        col += (vColor * 0.65 + vec3(1.0, 0.92, 0.80) * 0.35) * rays * vSparkle * 0.85;
      }
      gl_FragColor = vec4(col * vAlpha * uDensity, 1.0);
    }`,
});

const tmpColor = new THREE.Color();
function pickColor(list) {
  let total = 0;
  for (let i = 0; i < list.length; i++) total += list[i][1];
  let r = Math.random() * total;
  for (let i = 0; i < list.length; i++) {
    r -= list[i][1];
    if (r <= 0) return tmpColor.set(list[i][0]);
  }
  return tmpColor.set(list[0][0]);
}
const GAL13_TINT = IS_ICEBLUE ? [['#6ec4ff', 30], ['#9ad8ff', 26], ['#d8f2ff', 20], ['#ffffff', 12], ['#3d8ef0', 12]] : [['#ff7eb0', 30], ['#ff9ec4', 28], ['#ffc2da', 20], ['#f45b95', 14], ['#8fd4ff', 8]];
function scatterPoint(out) {
  /* 星河散开坐标：约 28% 粒子铺在视野内（近似旧版 7.2 万星云的密度，保留深空暗部与亮星层次），
     其余撒到远处做稀疏远星尘，让星河既有密度又不糊成一片噪点 */
  const u = Math.random() * 2 - 1, th = Math.random() * TAU;
  const s = Math.sqrt(1 - u * u);
  if (Math.random() < 0.72) {
    const r = 28 + Math.random() * 30;
    return out.set(Math.cos(th) * s * r, u * r * 0.82 + 0.5, Math.sin(th) * s * r);
  }
  const r = 3.4 + Math.pow(Math.random(), 0.75) * 8.6;
  return out.set(Math.cos(th) * s * r * 0.80, u * r * 0.66 + 0.55, Math.sin(th) * s * r * 0.80);
}
function tierRadius(h) {
  const tiers = 11, f = (h * tiers) % 1;
  return TREE_R * (1 - h) * (0.74 + 0.36 * (1 - f));
}

/* 爱心形态配色（粉玫瑰 + 白粉高光 + 金粉点缀） */
const HEART_PAL = [['#ff6f9c', 28], ['#ff8fb3', 22], ['#ffb3c9', 15], ['#ffe0ea', 12], ['#e84a7f', 11], ['#ffd27a', 8], ['#fff6fa', 4]];


function spiralInflowPoint(tx, ty, tz, out) {
  const r1 = Math.hypot(tx, tz), phi1 = Math.atan2(tz, tx);
  const r0 = r1 + rand(1.1, 3.0) + 0.35;
  const phi0 = phi1 + rand(1.0, 2.4);
  const y0 = ty - rand(0.35, 2.0) + rand(-0.3, 0.4);
  return out.set(Math.cos(phi0) * r0, y0, Math.sin(phi0) * r0);
}
/* 心形轮廓：经典参数心形 + 底部对称圆弧（关于 x=0 严格对称，最低点居中） */
const HEART_POLY = (() => {
  const SX = 0.203, SY = 0.190, YOFF = 2.5 * SY + 0.16;
  const at = (th) => {
    const hx = 16 * Math.pow(Math.sin(th), 3);
    const hy = 13 * Math.cos(th) - 5 * Math.cos(2 * th) - 2 * Math.cos(3 * th) - Math.cos(4 * th);
    return [hx * SX, hy * SY + YOFF];
  };
  const DELTA = 0.44;                                  // 底部圆角切点角（左右对称）
  const N = 240;
  const pts = [];
  for (let j = 0; j < N; j++) {                        // 左底 → 顶上两瓣 → 右底
    const th = Math.PI + DELTA + (j / N) * (TAU - 2 * DELTA);
    pts.push(at(th));
  }
  /* 底部尖角改为与两侧轮廓相切的圆弧：圆心必在 x=0 轴上，底点 x=0，左右完全镜像 */
  const pR = at(Math.PI - DELTA), pR2 = at(Math.PI - DELTA + 1e-3);
  let tx = pR2[0] - pR[0], ty = pR2[1] - pR[1];
  const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
  const yc = pR[1] + (tx * pR[0]) / (ty || -1e-6);     // 圆心 y
  const R = Math.hypot(pR[0], pR[1] - yc);             // 圆角半径
  const aR = Math.atan2(pR[1] - yc, pR[0]);
  const aL = Math.atan2(pR[1] - yc, -pR[0]);
  const segs = 56;
  for (let k = 1; k < segs; k++) {
    const a = aR + (aL - aR) * (k / segs);             // 经 -π/2 底点
    pts.push([Math.cos(a) * R, yc + Math.sin(a) * R]);
  }
  return pts;
})();

function pointInPoly(x, y) {
  let inside = false;
  for (let i = 0, j = HEART_POLY.length - 1; i < HEART_POLY.length; j = i++) {
    const xi = HEART_POLY[i][0], yi = HEART_POLY[i][1], xj = HEART_POLY[j][0], yj = HEART_POLY[j][1];
    if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
  }
  return inside;
}
function distToHeartEdge(x, y) {
  let best = 1e9;
  for (let i = 0, j = HEART_POLY.length - 1; i < HEART_POLY.length; j = i++) {
    const ax = HEART_POLY[j][0], ay = HEART_POLY[j][1], bx = HEART_POLY[i][0], by = HEART_POLY[i][1];
    const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1e-9;
    const t = clamp(((x - ax) * dx + (y - ay) * dy) / L2, 0, 1);
    best = Math.min(best, Math.hypot(x - (ax + t * dx), y - (ay + t * dy)));
  }
  return best;
}
const HEART_SAMPLE = (() => {
  const G = 220;
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (const [px, py] of HEART_POLY) { x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py); }
  const cells = [];
  for (let r = 0; r < G; r++) {
    for (let c = 0; c < G; c++) {
      const cx = x0 + ((c + 0.5) / G) * (x1 - x0), cy = y0 + ((r + 0.5) / G) * (y1 - y0);
      if (pointInPoly(cx, cy)) cells.push([(x0 + (c / G) * (x1 - x0)), (x0 + ((c + 1) / G) * (x1 - x0)), (y0 + (r / G) * (y1 - y0)), (y0 + ((r + 1) / G) * (y1 - y0))]);
    }
  }
  return { cells, pick(out) {
    const b = cells[Math.floor(Math.random() * cells.length)] || [-1, 1, -1, 1];
    out.set(b[0] + Math.random() * (b[1] - b[0]), b[2] + Math.random() * (b[3] - b[2]), 0);
    return out;
  } };
})();

/* 3D 圆润心形抱枕厚度查找表：半厚约 0.94（总厚约 1.9，约为心宽的 29%），边缘柔和收圆，不再像柱子
   data 存归一化的“到轮廓距离”（0=轮廓边沿，1=心内最厚处），同时供厚度与亮边使用 */
const HEART_LUT = (() => {
  const G = 180;
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (const [px, py] of HEART_POLY) { x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py); }
  const data = new Float32Array((G + 1) * (G + 1));
  for (let r = 0; r <= G; r++) {
    for (let c = 0; c <= G; c++) {
      const x = x0 + (c / G) * (x1 - x0), y = y0 + (r / G) * (y1 - y0);
      const d = pointInPoly(x, y) ? distToHeartEdge(x, y) : 0;
      data[r * (G + 1) + c] = clamp(d / 2.35, 0.0, 1);
    }
  }
  return { x0, x1, y0, y1, G, data };
})();
function heartLutSample(x, y) {
  const { x0, x1, y0, y1, G, data } = HEART_LUT;
  const gx = clamp(((x - x0) / (x1 - x0)) * G, 0, G - 0.001), gy = clamp(((y - y0) / (y1 - y0)) * G, 0, G - 0.001);
  const ix = Math.floor(gx), iy = Math.floor(gy), fx = gx - ix, fy = gy - iy, w = G + 1;
  const a = data[iy * w + ix], b = data[iy * w + ix + 1], c = data[(iy + 1) * w + ix], d = data[(iy + 1) * w + ix + 1];
  return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy;
}
function heartHalfDepth(x, y) {
  /* 更圆润饱满：半厚 1.32（约为心宽的 40%），中心鼓起、侧视呈圆鼓鼓的心形而非薄片 */
  return 1.22 * Math.pow(clamp(heartLutSample(x, y), 0, 1), 0.42);
}
function heartEdgeFactor(x, y) { return clamp(heartLutSample(x, y), 0, 1); }

function sampleHeartVolume(out) {
  HEART_SAMPLE.pick(out);
  out.z = (Math.random() * 2 - 1) * heartHalfDepth(out.x, out.y);
  return out;
}

/* 星河：圆盘局部坐标（x,y 在盘面，z 为盘厚），shader 内绕盘面法线自转后倾斜成斜挂屏幕的旋涡银河 */
const GAL_PITCH = 1.75;
/* 阿基米德舒展旋臂方程：ang = 基础相角 + GAL_SLOPE * (r - 1.05)，从核内自然旋出、不卷闭环、不挤肩膀 */
/* 三维厚盘多臂银河（盘局部坐标，已乘 GAL_UNIT 转为世界尺度；半径约 0~3.25） */
const GAL_SLOPE = 0.34, GAL_PHASE = 0.42, GAL_UNIT = 0.58;
const GAL_TILT_RAD = 0.41887902, GAL_ROLL_RAD = -0.34906585; // X 倾 24°、Z 斜 -20°
function galaxyScaleForViewport() { const a = innerWidth / innerHeight; return a < 0.8 ? 0.84 : Math.min(2.1, a * 1.32); }
function galaxyArmAngle(r, branch) { return GAL_PHASE + branch * (Math.PI * 0.5) + GAL_SLOPE * (r - 0.30); }
function gaussN() { return (Math.random() + Math.random() + Math.random() - 1.5) * 1.732; }

function galaxyDiskPoint(out) {
  const u = Math.random();
  let r, ang, zSig, w, tag;
  if (u < 0.34) {
    /* 连续指数星盘（暗玫瑰紫尘埃底，托起旋臂之间不留黑洞） */
    r = -Math.log(1 - Math.random() * 0.93) * 1.55 + 0.05;
    ang = Math.random() * TAU;
    zSig = 0.34 + 0.03 * r;
    w = 0.44; tag = 'field';
  } else if (u < 0.48) {
    /* 银核核球：柔和香槟玫瑰光球，不缩成白针尖 */
    r = Math.pow(Math.random(), 1.7) * 1.45 + 0.02;
    ang = Math.random() * TAU;
    zSig = 0.46;
    w = 0.62; tag = 'core';
  } else if (u < 0.07) {
    /* 7% 概率直接聚在 HII 恒星形成区小结上（小半径高亮粉珍珠） */
    const kp = GAL_KNOTS[Math.floor(Math.random() * GAL_KNOTS.length)];
    const jx = gaussN() * 0.085, jy = gaussN() * 0.085;
    out.set((kp[0] + jx) * GAL_UNIT, (kp[1] + jy) * GAL_UNIT, gaussN() * 0.11);
    return { r: Math.hypot(kp[0], kp[1]) * GAL_UNIT, w: 1.18, tag: 'hii' };
  } else if (u < 0.94) {
    /* 多臂旋臂：0/2 主臂、1/3 次臂（次臂略晚起旋、更柔更宽），总扫角 <100° 彼此永不交叉 */
    const branch = Math.floor(Math.random() * 4);
    const isMain = (branch % 2) === 0;
    const rStart = isMain ? 0.30 : 0.85;
    const rSpan = isMain ? 5.30 : 4.45;
    const t = Math.pow(Math.random(), 0.95);
    r = rStart + t * rSpan;
    const centerAng = galaxyArmAngle(r, branch);
    const sigmaPerp = (isMain ? 0.36 : 0.48) + 0.048 * r;
    const dAng = gaussN() * sigmaPerp / Math.max(r, 0.55);
    ang = centerAng + dAng;
    r += gaussN() * 0.15;
    zSig = 0.32 + 0.048 * r; // 三维蓬松厚度：消除透视视线切向叠加焦散
    const fade = (0.60 + 0.40 * smooth(clamp(t / 0.10, 0, 1))) * (1 - 0.56 * smooth(clamp((t - 0.58) / 0.42, 0, 1)));
    w = (isMain ? 0.96 : 0.64) * fade;
    tag = isMain ? 'arm' : 'sec';
  } else {
    r = 1.8 + Math.random() * 4.4;
    ang = Math.random() * TAU;
    zSig = 0.44;
    w = 0.34; tag = 'halo';
  }
  const zThick = gaussN() * zSig * (GAL_UNIT * 1.45);
  out.set(Math.cos(ang) * r * GAL_UNIT, Math.sin(ang) * r * GAL_UNIT, zThick);
  return { r: r * GAL_UNIT, w, tag };
}

const GAL_PAL_CORE = [['#ffdca4', 30], ['#ffc88e', 26], ['#ffbe9c', 22], ['#ffb2cd', 16], ['#fff0d2', 6]];
const GAL_PAL_ARM = [['#ff5f97', 32], ['#ff7fad', 26], ['#ff97c2', 18], ['#f24f8d', 16], ['#ffd07e', 8]];
const GAL_PAL_SEC = [['#ff82b4', 30], ['#e07ae4', 22], ['#ff9dc7', 24], ['#c872df', 16], ['#ffc4a0', 8]];
const GAL_PAL_HII = [['#ff3d88', 34], ['#ff5b9f', 30], ['#ff78b2', 22], ['#ff9fc8', 10], ['#ffd184', 4]];
/* 沿主旋臂预生成 10 个玫瑰红 HII 恒星形成区小结（银河系旋臂上的粉色珍珠链） */
const GAL_KNOTS = [];
for (let b = 0; b < 2; b++) {
  const branch = b * 2;
  for (const rr of [1.25, 2.05, 2.85, 3.70, 4.55]) {
    const a = galaxyArmAngle(rr, branch);
    GAL_KNOTS.push([Math.cos(a) * rr, Math.sin(a) * rr]);
  }
}
const GAL_PAL_FIELD = [['#b34b82', 34], ['#924eb8', 26], ['#c25592', 26], ['#7f4fb0', 14]];
const GAL_PAL_HALO = [['#e39cf0', 34], ['#ff9ec6', 34], ['#a6a8ff', 32]];
function pickGalaxyColor(r, w = 1, tag = 'arm') {
  const pal = tag === 'core' ? GAL_PAL_CORE : tag === 'field' ? GAL_PAL_FIELD : tag === 'sec' ? GAL_PAL_SEC : tag === 'halo' ? GAL_PAL_HALO : tag === 'hii' ? GAL_PAL_HII : GAL_PAL_ARM;
  return pickColor(pal).clone().multiplyScalar(rand(0.85, 1.22) * w);
}
/* 与 shader 完全一致的倾斜+缩放矩阵（绕 X 倾 24°，绕 Z 斜 -20°，乘响应式 uGalScale），供星河照片/礼盒定位 */
const GAL_TCT = 0.7193398003, GAL_TST = 0.6946583705, GAL_RCR = 0.9271838546, GAL_RSR = -0.3746065934;
function galaxyDiskToScene(dx, dy, dz) {
  const y1 = dy * GAL_TCT - dz * GAL_TST, z1 = dy * GAL_TST + dz * GAL_TCT;
  const s = galaxyScaleForViewport();
  return new THREE.Vector3((dx * GAL_RCR - y1 * GAL_RSR) * s, (dx * GAL_RSR + y1 * GAL_RCR) * s, z1 * s);
}

/* ---------- 粉玫瑰螺旋星系：旋臂采样 + 冰蓝星团点缀（仅星河模式使用，不影响树与爱心） ---------- */
const GAL_ROSE = [['#ff5c96', 26], ['#ff82b0', 26], ['#ffa6c8', 22], ['#ffc2da', 14], ['#f2488a', 12]];
const GAL_CORE_PAL = [['#fff6f0', 36], ['#ffe6ee', 34], ['#ffd2e2', 30]];
const GAL_BLUE = [['#82cbff', 38], ['#a8ddff', 34], ['#d2efff', 28]];
const GAL_FIELD = [['#a84070', 44], ['#8a3364', 34], ['#c45a88', 22]];
const GAL_FAR = [['#ffe4ee', 40], ['#ffd0e2', 30], ['#b8dcff', 30]];
/* 12 个冰蓝星形成团，嵌在 3 条主旋臂上 */
const ROSE_KNOTS = [];
for (let b = 0; b < 3; b++) {
  for (const kr of [1.55, 2.55, 3.55, 4.55]) {
    const ka = b * (TAU / 3) + 0.45 + kr * 0.70;
    ROSE_KNOTS.push([Math.cos(ka) * kr, Math.sin(ka) * kr]);
  }
}
const _gOutC = new THREE.Color();
const GAL_PINK_DEEP = [['#ff4388', 32], ['#ff639d', 30], ['#ff82b2', 24], ['#f22f7b', 14]];
const GAL_PINK_SOFT = [['#ff9ec4', 34], ['#ffc0d8', 30], ['#ff82b0', 36]];
const GAL_ICE = [['#4db4ff', 44], ['#78c9ff', 34], ['#a6e2ff', 22]];
const _cTmpA = new THREE.Color(), _cTmpB = new THREE.Color();

/* 按半径取星系色：内圈香槟粉 → 中段玫瑰粉 → 外圈冰蓝渐变（蓝在独立区域，不与粉叠加冲白） */
function galaxyRampColor(r, outCol) {
  if (r < 1.15) {
    outCol.set(pickColor(GAL_CORE_PAL)).multiplyScalar(rand(0.85, 1.08));
  } else if (r < 2.85) {
    _cTmpA.set(pickColor(GAL_PINK_DEEP)); _cTmpB.set(pickColor(GAL_PINK_SOFT));
    outCol.copy(Math.random() < 0.55 ? _cTmpA : _cTmpB).multiplyScalar(rand(0.8, 1.05));
  } else {
    /* 外圈 2.85~4.1 粉→蓝过渡，>4.1 以冰蓝为主 */
    const t = Math.min(1, Math.max(0, (r - 2.95) / 1.15));
    const pink = pickColor(GAL_PINK_SOFT), blue = pickColor(GAL_ICE);
    outCol.setRGB(pink.r * (1 - t) + blue.r * t, pink.g * (1 - t) + blue.g * t, pink.b * (1 - t) + blue.b * t).multiplyScalar(rand(0.88, 1.12));
  }
  return outCol;
}

const GAL5_BASE = [0.0, Math.PI];
const GAL5_JIT = [0.0, 0.0, 0.0, 0.0];
function galaxyLushColor(r, outCol) {
  /* 粉为主：核心柔香槟粉 → 中段玫瑰粉 → 外圈樱花粉；蓝色由旋臂星点单独按 15% 概率点缀，不再成片变紫 */
  if (r < 1.1) {
    outCol.set(pickColor([['#ffb8d2', 40], ['#ff9ec4', 34], ['#ffd4e4', 26]]));
  } else if (r < 3.2) {
    outCol.set(pickColor([['#ff4f92', 30], ['#ff6fa8', 30], ['#ff92bd', 24], ['#ffb8d4', 16]])).multiplyScalar(rand(0.86, 1.08));
  } else {
    outCol.set(pickColor([['#ff6ca6', 30], ['#ff8eba', 28], ['#ffabd0', 24], ['#e86ea4', 18]])).multiplyScalar(rand(0.85, 1.08));
  }
  return outCol;
}

function roseGalaxySample(i, out, outCol) {
  const u = Math.random();
  if (i < 70) {
    /* 少量明亮星（小颗带星芒） */
    const a = Math.random() * TAU, r = 0.6 + Math.random() * 5.0;
    out.set(Math.cos(a) * r, Math.sin(a) * r, gaussN() * 0.42);
    outCol.set(pickColor(Math.random() < 0.35 ? [['#bfe6ff', 1], ['#9ad4ff', 1]] : [['#fff0f6', 1], ['#ffd4e6', 1]]));
    return rand(1.05, 1.45);
  }
  if (u < 0.03) {
    /* 极少量中心星尘过渡，不堆成中心圆球 */
    const a = Math.random() * TAU, r = 0.1 + 0.5 * Math.cbrt(Math.random());
    out.set(Math.cos(a) * r, Math.sin(a) * r, gaussN() * 0.4);
    outCol.set(pickColor([['#ffc4da', 65], ['#ff96c0', 35]]));
    return rand(0.4, 0.6);
  }
  if (u < 0.965) {
    /* 95% 粒子在 4 条粉蓝 S 形悬臂上：内端收细、外端舒展成羽毛状 */
    const b = i % 2;
    const t = Math.pow(Math.random(), 0.9);
    const rBase = 0.25 + t * 4.95;
    const aSpine = GAL5_BASE[b] + rBase * 0.80;
    const wPick = Math.random();
    let sig;
    if (wPick < 0.6) sig = 0.12 + 0.075 * rBase;          // 主悬臂带（从中心连续穿出）
    else sig = 0.26 + 0.13 * rBase;                          // 周围柔羽星尘
    const a = aSpine + gaussN() * sig / Math.max(rBase, 0.5);
    const r = Math.max(0.32, rBase + gaussN() * sig * 0.25);
    const z = gaussN() * (0.22 + 0.025 * rBase);
    out.set(Math.cos(a) * r, Math.sin(a) * r, z);
    if (r > 1.55 && Math.random() < 0.22) {
      outCol.set(pickColor([['#5cc0ff', 46], ['#8fd4ff', 34], ['#bce8ff', 20]])).multiplyScalar(rand(0.95, 1.15));
    } else {
      galaxyLushColor(r, outCol);
    }
    return Math.random() < 0.06 ? rand(0.78, 1.0) : rand(0.36, 0.68);
  }
  /* 少量远景散星 */
  const a = Math.random() * TAU, r = 4.8 + Math.random() * 6.0;
  out.set(Math.cos(a) * r, Math.sin(a) * r, (Math.random() * 2 - 1) * 4.5);
  outCol.set(pickColor([['#ffc8dc', 50], ['#b8e0ff', 50]])).multiplyScalar(0.8);
  return rand(0.36, 0.72);
}

/* 旋臂星云柔雾层：与星点同平面同转速旋转，铺出参考图那种发光星云气体感 */
const galaxyHaze = (() => {
  const N = 340, pos = new Float32Array(N * 3), col = new Float32Array(N * 3), c = new THREE.Color();
  for (let i = 0; i < N; i++) {
    const b = i % 2, t = Math.pow(Math.random(), 0.85), r = 1.0 + t * 4.3;
    const a = GAL5_BASE[b] + r * 0.80 + gaussN() * 0.12;
    const rr = r + gaussN() * 0.28;
    pos[i * 3] = Math.cos(a) * rr; pos[i * 3 + 1] = Math.sin(a) * rr; pos[i * 3 + 2] = gaussN() * 0.30;
    galaxyLushColor(r, c);
    const k = 0.065 * rand(0.7, 1.2);
    col[i * 3] = c.r * k; col[i * 3 + 1] = c.g * k; col[i * 3 + 2] = c.b * k;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const mat = new THREE.PointsMaterial({
    size: 2.1, map: glowTexture('rgba(255,255,255,1)', 'rgba(255,255,255,0.42)'),
    vertexColors: true, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0
  });
  const pts = new THREE.Points(g, mat);
  pts.frustumCulled = false;
  const spin = new THREE.Group(); spin.add(pts);
  const grp = new THREE.Group();
  const qx = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), 0.7679448709);
  const qz = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), -0.3839724354);
  grp.quaternion.copy(qz).multiply(qx);
  grp.add(spin);
  grp.visible = false;
  treeGroup.add(grp);
  return { grp, spin, mat };
})();

let treePoints = null;
let ribbonDustMat = null;
const _hTone = new THREE.Color(), _hRim = new THREE.Color(1.0, 0.93, 0.98);
/* 爱心渐变配色（仿参考图）：底尖冰蓝 → 中部白粉 → 顶部两瓣玫瑰粉；仅最贴近轮廓的一圈提亮成白色亮边 */
function heartTone(y, ef) {
  const t = clamp((y + 2.30) / 5.20, 0, 1);
  if (IS_ICEBLUE) {
    _hRim.setRGB(0.96, 0.99, 1.0);
    if (t < 0.40) { const u = smooth(t / 0.40); _hTone.setRGB(0.16 + 0.25 * u, 0.48 + 0.25 * u, 0.95 + 0.05 * u); }
    else if (t < 0.65) { const u = smooth((t - 0.40) / 0.25); _hTone.setRGB(0.41 + 0.45 * u, 0.73 + 0.22 * u, 1.0); }
    else { const u = smooth((t - 0.65) / 0.35); _hTone.setRGB(0.86 + 0.14 * u, 0.95 + 0.05 * u, 1.0); }
  } else if (t < 0.40) {                                      // 冰蓝 → 淡粉白
    const u = smooth(t / 0.40);
    _hTone.setRGB(0.26 + 0.60 * u, 0.55 + 0.24 * u, 1.02 - 0.05 * u);
  } else if (t < 0.60) {                               // 淡粉白（中段过渡）
    const u = (t - 0.40) / 0.20;
    _hTone.setRGB(0.86 + 0.14 * u, 0.79 - 0.24 * u, 0.97 - 0.14 * u);
  } else {                                             // 淡粉白 → 玫瑰粉
    const u = smooth((t - 0.60) / 0.40);
    _hTone.setRGB(1.00 + 0.12 * u, 0.55 - 0.32 * u, 0.83 - 0.28 * u);
  }
  if (ef < 0.15) {                                     // 轮廓亮边（一圈白粉高光）
    const rim = 1 - ef / 0.15;
    _hTone.lerp(_hRim, rim * 0.62);
    _hTone.multiplyScalar(1 + rim * 0.30);
  }
  return _hTone;
}
const HEART_PAL_V2 = [['#ff5e97', 26], ['#ff82ad', 22], ['#ffa9c8', 16], ['#ffe1ec', 12], ['#ef4c87', 12], ['#ffd27a', 8], ['#fff5fa', 4]];
function buildTree(count) {
  if (treePoints) { treeGroup.remove(treePoints); treePoints.geometry.dispose(); }
  const pal = THEMES[S.theme] || THEMES.rose;
  const pos = new Float32Array(count * 3), sca = new Float32Array(count * 3), col = new Float32Array(count * 3);
  const hea = new Float32Array(count * 3), hcol = new Float32Array(count * 3);
  const gal = new Float32Array(count * 3), gcol = new Float32Array(count * 3), gsize = new Float32Array(count);
  const size = new Float32Array(count), phase = new Float32Array(count), delay = new Float32Array(count), kind = new Float32Array(count);
  const v = new THREE.Vector3(), hv = new THREE.Vector3(), gv = new THREE.Vector3();

  const needleN = Math.floor(count * 0.83);
  const sparkN = Math.floor(count * 0.11);
  const tiers = 11;
  const boughs = 34;
  const boughStep = TAU / boughs;
  /* 各层权重正比于该层锥面半径（面积），避免顶层周长太小却分到同等粒子数而烧白 */
  const tierCum = [];
  { let acc = 0; for (let ti = 0; ti < tiers; ti++) { const hm = 1 - ((ti + 0.5) / tiers) * 0.955; acc += Math.max(0.18, tierRadius(hm)); tierCum.push(acc); } }
  const pickTier = () => { const r = Math.random() * tierCum[tiers - 1]; for (let t = 0; t < tiers; t++) if (r <= tierCum[t]) return t; return tiers - 1; };

  for (let i = 0; i < count; i++) {
    let x, y, z, c, sz, k, h, dh;
    if (i < needleN) {
      const ti = pickTier();
      const h0 = Math.min(0.944, 1.0 - ((ti + 0.12 + Math.random() * 0.88) / tiers) * 0.955);
      const rBase = tierRadius(h0);
      const s = 0.20 + 0.82 * Math.pow(Math.random(), 0.55);
      const tierPhase = ti * 0.6180339 * boughStep;
      const spoke = Math.round((Math.random() * TAU - tierPhase) / boughStep) * boughStep + tierPhase;
      const fan = 0.024 + 0.082 * s;
      const a = spoke + (Math.random() + Math.random() - 1) * fan;
      const r = Math.max(0.13, rBase * s) * rand(0.985, 1.015);
      const droop = 0.085 * s * s * (0.72 + 0.28 * rBase / TREE_R);
      h = Math.min(0.942, Math.max(0.012, h0 - droop));
      x = Math.cos(a) * r; z = Math.sin(a) * r;
      y = BASE_Y + h * TREE_H - (r / TREE_R) * 0.35;
      if (s > 0.84 && Math.random() < 0.28) {
        c = pickColor(SPARK_PAL).clone().multiplyScalar(1.12); sz = rand(0.62, 1.14); k = 1;
      } else {
        c = pickColor(pal.body).clone().multiplyScalar(rand(0.68, 1.16));
        sz = rand(0.58, 1.08); k = 0;
      }
      dh = h;
    } else if (i < needleN + sparkN) {
      h = rand(0.03, 0.935);
      const r = Math.max(0.10, tierRadius(h)) * (0.45 + 0.56 * Math.pow(Math.random(), 0.5));
      const a = Math.random() * TAU;
      x = Math.cos(a) * r; z = Math.sin(a) * r;
      y = BASE_Y + h * TREE_H - (r / TREE_R) * 0.35;
      c = pickColor(SPARK_PAL).clone().multiplyScalar(rand(0.90, 1.20));
      sz = rand(0.80, 1.52); k = 1; dh = h;
    } else {
      h = 0;
      const gr = Math.random();
      const rr = gr < 0.50 ? rand(0.52, 1.12) : gr < 0.85 ? rand(1.02, 1.72) : rand(1.62, 2.35);
      const a = Math.random() * TAU;
      const r = TREE_R * rr;
      x = Math.cos(a) * r; z = Math.sin(a) * r * 0.86;
      y = BASE_Y - 0.34 + rand(-0.035, 0.16) * (1.15 - rr * 0.22);
      c = pickColor(pal.base).clone().multiplyScalar(rand(0.66, 1.08));
      sz = rand(0.48, 1.20); k = 3; dh = 0.02 + clamp(1 - rr / 2.35, 0, 1) * 0.055;
    }
    const i3 = i * 3;
    pos[i3] = x; pos[i3 + 1] = y; pos[i3 + 2] = z;
    col[i3] = c.r; col[i3 + 1] = c.g; col[i3 + 2] = c.b;
    spiralInflowPoint(x, y, z, v);
    sca[i3] = v.x; sca[i3 + 1] = v.y; sca[i3 + 2] = v.z;

    /* 爱心粒子：3D 饱满心形体积内均匀采样（前后左右环绕包裹照片与礼盒） */
    sampleHeartVolume(hv);
    hea[i3] = hv.x; hea[i3 + 1] = hv.y; hea[i3 + 2] = hv.z;
    const hc = heartTone(hv.y, heartEdgeFactor(hv.x, hv.y)).clone().multiplyScalar(rand(0.82, 1.06));
    /* 星河：恢复 v13 星云散开形式 */
    scatterPoint(gv);
    gal[i3] = gv.x; gal[i3 + 1] = gv.y; gal[i3 + 2] = gv.z;
    _gOutC.set(pickColor(GAL13_TINT)).multiplyScalar(rand(0.85, 1.08));
    gcol[i3] = _gOutC.r; gcol[i3 + 1] = _gOutC.g; gcol[i3 + 2] = _gOutC.b;
    gsize[i] = sz;
    hcol[i3] = hc.r; hcol[i3 + 1] = hc.g; hcol[i3 + 2] = hc.b;

    size[i] = sz; kind[i] = k;
    phase[i] = Math.random();
    const azNorm = ((Math.atan2(z, x) / TAU) % 1 + 1) % 1;
    delay[i] = clamp(dh * 0.70 + azNorm * 0.22 + Math.random() * 0.06, 0, 1);
  }

  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('aScatter', new THREE.BufferAttribute(sca, 3));
  g.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
  g.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
  g.setAttribute('aPhase', new THREE.BufferAttribute(phase, 1));
  g.setAttribute('aDelay', new THREE.BufferAttribute(delay, 1));
  g.setAttribute('aKind', new THREE.BufferAttribute(kind, 1));
  g.setAttribute('aHeart', new THREE.BufferAttribute(hea, 3));
  g.setAttribute('aHeartColor', new THREE.BufferAttribute(hcol, 3));
  g.setAttribute('aGalaxy', new THREE.BufferAttribute(gal, 3));
  g.setAttribute('aGalaxyColor', new THREE.BufferAttribute(gcol, 3));
  g.setAttribute('aGalSize', new THREE.BufferAttribute(gsize, 1));
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 32);
  const pointScale = Math.min(1.18, Math.pow(72000 / count, 0.30));
  particleMat.uniforms.uPointScale.value = pointScale;
  particleMat.uniforms.uGalBoost.value = Math.min(3.2, Math.max(0.4, 300000 / count));
  particleMat.uniforms.uDensity.value = Math.min(1.4, (0.279 * 1.16) / ((count / 72000) * pointScale * pointScale));
  if (ribbonDustMat) ribbonDustMat.uniforms.uPointScale.value = pointScale;
  treePoints = new THREE.Points(g, particleMat);
  treePoints.renderOrder = 1;
  treeGroup.add(treePoints);
}

/* =========================================================================
 *  外观升级：装饰球 / 珠链 / 红缎带 / 星轨光环 / 生长光彗星
 * ========================================================================= */

/* ---------- 1. 金属与玻璃装饰球（实例化绘制，颗颗有立体高光） ---------- */
const ornGroup = new THREE.Group();
treeGroup.add(ornGroup);
const ornGeo = new THREE.SphereGeometry(1, 18, 14);
let ornBatches = [];
const _ornDummy = new THREE.Object3D();
function buildOrnaments() {
  while (ornGroup.children.length) { const c = ornGroup.children.pop(); if (c.material) c.material.dispose(); }
  ornBatches = [];
  const dp = DECOR[S.theme] || DECOR.rose;
  const defs = [
    { color: dp.red,       metalness: 0.66, roughness: 0.16, count: 30, rmin: 0.080, rmax: 0.140, em: 0x2a050d, ei: 0.45 },
    { color: dp.crimson,   metalness: 0.60, roughness: 0.24, count: 16, rmin: 0.072, rmax: 0.125, em: 0x20040a, ei: 0.38 },
    { color: dp.gold,      metalness: 0.96, roughness: 0.18, count: 28, rmin: 0.074, rmax: 0.132, em: 0x322004, ei: 0.42 },
    { color: dp.matteGold, metalness: 0.55, roughness: 0.46, count: 16, rmin: 0.068, rmax: 0.124, em: 0x241603, ei: 0.26 },
    { color: dp.pearl,     metalness: 0.44, roughness: 0.24, count: 12, rmin: 0.062, rmax: 0.112, em: 0x3a2620, ei: 0.30 },
    { color: dp.roseGold,  metalness: 0.92, roughness: 0.22, count: 14, rmin: 0.068, rmax: 0.118, em: 0x32160c, ei: 0.36 },
  ];
  defs.forEach((d, di) => {
    const mat = new THREE.MeshStandardMaterial({
      color: d.color, metalness: d.metalness, roughness: d.roughness,
      emissive: new THREE.Color(d.em), emissiveIntensity: d.ei, fog: false,
    });
    const mesh = new THREE.InstancedMesh(ornGeo, mat, d.count);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.frustumCulled = false;
    const items = [];
    const baseAng = di * 1.31;
    for (let k = 0; k < d.count; k++) {
      const h = 0.075 + 0.80 * ((k + 0.25 + Math.random() * 0.5) / d.count);
      const a = baseAng + k * 2.399963 + rand(-0.25, 0.25);
      const r = tierRadius(h) * rand(0.95, 1.035);
      const sc = (d.rmin + (d.rmax - d.rmin) * (1 - h)) * rand(0.86, 1.15);
      const x = Math.cos(a) * r, z = Math.sin(a) * r;
      const y = BASE_Y + h * TREE_H - (r / TREE_R) * 0.35 - sc * 0.08;
      items.push({ x, y, z, h, r: sc, ph: rand(0, TAU) });
      _ornDummy.position.set(x, y, z);
      _ornDummy.scale.setScalar(0.0001);
      _ornDummy.updateMatrix();
      mesh.setMatrixAt(k, _ornDummy.matrix);
    }
    ornGroup.add(mesh);
    ornBatches.push({ mesh, items });
  });
}

/* ---------- 2. 垂挂珍珠灯串（7 层小弧垂，暖白 / 香槟金 / 淡粉） ---------- */
const PEARL_LV = 7, PEARL_PER = 180, PEARL_N = PEARL_LV * PEARL_PER;
const pearlMat = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  uniforms: { uTime: { value: 0 }, uPR: { value: currentPR }, uMix: { value: 0 }, uFade: { value: 1 } },
  vertexShader: /* glsl */`
    attribute float aHeight; attribute float aSize; attribute float aPhase; attribute vec3 aColor;
    uniform float uTime, uPR, uMix, uFade;
    varying vec3 vColor; varying float vA;
    void main(){
      vec4 mv = modelViewMatrix * vec4(position, 1.0);
      gl_Position = projectionMatrix * mv;
      float uProg = 1.0 - uMix;
      float dly = clamp(aHeight * 0.70 + 0.10, 0.0, 1.0);
      float raw = clamp((uProg - dly * 0.54 - 0.10) / 0.36, 0.0, 1.0);
      float grown = raw * raw * raw * (raw * (raw * 6.0 - 15.0) + 10.0);
      float tw = 0.70 + 0.30 * sin(uTime * (1.8 + aPhase * 2.5) + aPhase * 40.0);
      vColor = aColor;
      vA = (0.62 + 0.38 * tw) * grown * uFade;
      gl_PointSize = aSize * uPR * (140.0 / max(1.0, -mv.z)) * (0.85 + 0.25 * grown) * (0.9 + 0.2 * tw);
    }`,
  fragmentShader: /* glsl */`
    varying vec3 vColor; varying float vA;
    void main(){
      vec2 c = gl_PointCoord - 0.5;
      float d = length(c);
      if (d > 0.5) discard;
      float a = 1.0 - smoothstep(0.0, 0.5, d);
      float core = 1.0 - smoothstep(0.0, 0.24, d);
      gl_FragColor = vec4((vColor * pow(a, 1.5) * 1.12 + vec3(1.0, 0.95, 0.86) * core * 0.5) * vA, 1.0);
    }`,
});
const pearls = (() => {
  const pal = [['#f7dfbd', 55], ['#ffc882', 25], ['#ff9fb4', 20]];
  const p = new Float32Array(PEARL_N * 3), c = new Float32Array(PEARL_N * 3), s = new Float32Array(PEARL_N), hh = new Float32Array(PEARL_N), ph = new Float32Array(PEARL_N);
  let idx = 0;
  for (let l = 0; l < PEARL_LV; l++) {
    const baseH = 0.075 + l * 0.112;
    const phase0 = l * 1.73;
    const scallops = 5 + (l % 3);
    for (let k = 0; k < PEARL_PER; k++) {
      const th = ((k + Math.random() * 0.8) / PEARL_PER) * TAU;
      const wave = Math.pow(Math.abs(Math.sin(th * scallops * 0.5 + phase0)), 0.82);
      const h = Math.max(0.025, baseH - wave * (0.055 + 0.012 * (1 - baseH)));
      const r = tierRadius(h) * 1.035 + 0.035 + rand(-0.015, 0.015);
      const i3 = idx * 3;
      p[i3] = Math.cos(th + phase0 * 0.15) * r;
      p[i3 + 1] = BASE_Y + h * TREE_H - (r / TREE_R) * 0.35 + rand(-0.012, 0.012);
      p[i3 + 2] = Math.sin(th + phase0 * 0.15) * r;
      const col = pickColor(pal);
      c[i3] = col.r; c[i3 + 1] = col.g; c[i3 + 2] = col.b;
      s[idx] = rand(0.19, 0.30);
      hh[idx] = clamp(h, 0, 1);
      ph[idx] = Math.random();
      idx++;
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  g.setAttribute('aColor', new THREE.BufferAttribute(c, 3));
  g.setAttribute('aSize', new THREE.BufferAttribute(s, 1));
  g.setAttribute('aHeight', new THREE.BufferAttribute(hh, 1));
  g.setAttribute('aPhase', new THREE.BufferAttribute(ph, 1));
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 32);
  const pts = new THREE.Points(g, pearlMat);
  pts.frustumCulled = false;
  treeGroup.add(pts);
  return pts;
})();

/* ---------- 3. 红丝绒缎带（贴着树身螺旋 3.6 圈，金边 + 流动高光 + 逐段画出） ---------- */
const RIBBON_TURNS = 3.62, RIBBON_H0 = 0.028, RIBBON_H1 = 0.95, RIBBON_START = -0.85;
function ribbonCenter(t, out) {
  const h = RIBBON_H0 + (RIBBON_H1 - RIBBON_H0) * t;
  const a = RIBBON_START + t * RIBBON_TURNS * TAU;
  /* 用光滑圆锥包络，避免 tierRadius 的分层锯齿让缎带出现硬折 */
  const rad = TREE_R * (1 - h) * 1.045 + 0.045;
  return out.set(Math.cos(a) * rad, BASE_Y + h * TREE_H - (rad / TREE_R) * 0.35 + 0.055, Math.sin(a) * rad);
}
function buildRibbonGeo(segs) {
  const pos = [], uvs = [], idx = [];
  const c = new THREE.Vector3(), cn = new THREE.Vector3(), cp = new THREE.Vector3();
  const n = new THREE.Vector3(), tg = new THREE.Vector3(), side = new THREE.Vector3();
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    ribbonCenter(t, c);
    ribbonCenter(Math.max(0, t - 0.004), cp);
    ribbonCenter(Math.min(1, t + 0.004), cn);
    tg.subVectors(cn, cp).normalize();
    n.set(c.x, 0, c.z).normalize();
    side.crossVectors(n, tg).normalize();
    const w = 0.335 - 0.135 * t;
    pos.push(c.x - side.x * w * 0.5 + n.x * 0.03, c.y - side.y * w * 0.5, c.z - side.z * w * 0.5 + n.z * 0.03);
    pos.push(c.x + side.x * w * 0.5 + n.x * 0.03, c.y + side.y * w * 0.5, c.z + side.z * w * 0.5 + n.z * 0.03);
    uvs.push(t, 0, t, 1);
    if (i < segs) { const b = i * 2; idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 8);
  return g;
}
const ribbonColors = RIBBONS[S.theme] || RIBBONS.rose;
const ribbonMat = new THREE.ShaderMaterial({
  side: THREE.DoubleSide, transparent: false, depthWrite: true, fog: false,
  uniforms: {
    uTime: { value: 0 }, uReveal: { value: 0 },
    uDeep: { value: new THREE.Color(...ribbonColors.deep) },
    uBright: { value: new THREE.Color(...ribbonColors.bright) },
    uEdge: { value: new THREE.Color(...ribbonColors.edge) },
  },
  vertexShader: /* glsl */`
    varying vec2 vUv;
    void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: /* glsl */`
    precision highp float;
    uniform float uTime, uReveal;
    uniform vec3 uDeep, uBright, uEdge;
    varying vec2 vUv;
    void main(){
      if (vUv.x > uReveal) discard;
      float w = abs(vUv.y - 0.5) * 2.0;
      float center = 1.0 - smoothstep(0.0, 0.95, w);
      float fold = 0.80 + 0.24 * sin((vUv.x * 44.0 + vUv.y * 2.2) * 6.28318 - uTime * 0.9);
      fold += 0.08 * sin((vUv.x * 120.0 - vUv.y) * 6.28318 + uTime * 0.5);
      vec3 col = mix(uDeep, uBright, 0.16 + 0.56 * center);
      col *= fold;
      float band = smoothstep(0.56, 0.78, vUv.y) * (1.0 - smoothstep(0.78, 0.94, vUv.y));
      col += uBright * band * 0.52 * (0.55 + 0.45 * sin(vUv.x * 30.0 * 6.28318 + uTime * 1.2));
      float edge = smoothstep(0.870, 0.985, w);
      col = mix(col, uEdge, edge * 0.92);
      float tip = smoothstep(uReveal - 0.055, uReveal, vUv.x);
      col += vec3(1.15, 0.66, 0.34) * tip * 1.5;
      gl_FragColor = vec4(col, 1.0);
    }`,
});
const ribbonMesh = new THREE.Mesh(buildRibbonGeo(280), ribbonMat);
ribbonMesh.frustumCulled = false;
ribbonMesh.renderOrder = 2;
ribbonMesh.visible = false; /* 哑光红丝绒布带已由香槟玫瑰流光粒子飘带替代；对象保留以兼容 applyTheme */

const ribbonComet = new THREE.Sprite(new THREE.SpriteMaterial({
  map: glowTexture('rgba(255,244,214,1)', 'rgba(255,150,110,0.42)'),
  color: 0xffd9a8, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.95,
}));
ribbonComet.scale.setScalar(0.95);
ribbonComet.visible = false;
treeGroup.add(ribbonComet);

function gaussRand() { return (Math.random() + Math.random() + Math.random() - 1.5) * 2; }
const ribbonDust = (() => {
  const N = 24000;
  const pos = new Float32Array(N * 3), sca = new Float32Array(N * 3), hea = new Float32Array(N * 3);
  const col = new Float32Array(N * 3), size = new Float32Array(N), phase = new Float32Array(N), aT = new Float32Array(N);
  const c = new THREE.Vector3(), cp = new THREE.Vector3(), cn = new THREE.Vector3(), tg = new THREE.Vector3(), n = new THREE.Vector3(), side = new THREE.Vector3(), v = new THREE.Vector3(), hv = new THREE.Vector3();
  const rPal = [['#ffe4b5', 32], ['#ffc89e', 24], ['#ffb8d0', 24], ['#fff6e8', 20]];
  for (let i = 0; i < N; i++) {
    const t = (i + Math.random()) / N;
    ribbonCenter(t, c);
    ribbonCenter(Math.max(0, t - 0.004), cp);
    ribbonCenter(Math.min(1, t + 0.004), cn);
    tg.subVectors(cn, cp).normalize();
    n.set(c.x, 0, c.z).normalize();
    side.crossVectors(n, tg).normalize();
    const u = Math.random();
    const taper = 1 - 0.42 * t;
    let du, dn, sz;
    if (u < 0.52) { du = gaussRand() * (0.095 * taper); dn = gaussRand() * 0.020; sz = rand(0.46, 0.86); }
    else if (u < 0.75) { du = (0.115 * taper) + gaussRand() * 0.024; dn = gaussRand() * 0.016; sz = rand(0.44, 0.80); }
    else if (u < 0.91) { du = -(0.115 * taper) + gaussRand() * 0.024; dn = gaussRand() * 0.016; sz = rand(0.44, 0.80); }
    else { du = rand(-0.26, 0.26) * taper; dn = gaussRand() * 0.045; sz = rand(0.36, 0.66); }
    du += Math.sin(t * TAU * 8.0) * 0.022;
    const i3 = i * 3;
    pos[i3] = c.x + side.x * du + n.x * dn;
    pos[i3 + 1] = c.y + side.y * du + n.y * dn + Math.sin(t * TAU * 3.0) * 0.012;
    pos[i3 + 2] = c.z + side.z * du + n.z * dn;
    spiralInflowPoint(pos[i3], pos[i3 + 1], pos[i3 + 2], v);
    sca[i3] = v.x; sca[i3 + 1] = v.y; sca[i3 + 2] = v.z;
    sampleHeartVolume(hv);
    hea[i3] = hv.x; hea[i3 + 1] = hv.y; hea[i3 + 2] = hv.z;
    const cc = pickColor(rPal);
    col[i3] = cc.r; col[i3 + 1] = cc.g; col[i3 + 2] = cc.b;
    size[i] = sz; phase[i] = Math.random(); aT[i] = t;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('aScatter', new THREE.BufferAttribute(sca, 3));
  g.setAttribute('aHeart', new THREE.BufferAttribute(hea, 3));
  g.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
  g.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
  g.setAttribute('aPhase', new THREE.BufferAttribute(phase, 1));
  g.setAttribute('aT', new THREE.BufferAttribute(aT, 1));
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 32);
  ribbonDustMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uMix: { value: 1 }, uHeart: { value: 0 }, uGalFade: { value: 1 }, uPR: { value: currentPR }, uSpread: { value: S.spread }, uPointScale: { value: 1 } },
    vertexShader: /* glsl */`
      attribute vec3 aScatter; attribute vec3 aHeart; attribute vec3 aColor;
      attribute float aSize; attribute float aPhase; attribute float aT;
      uniform float uTime, uMix, uHeart, uPR, uSpread, uPointScale, uGalFade;
      varying vec3 vColor; varying float vA;
      void main(){
        float uProg = 1.0 - uMix;
        float delayR = aT * 0.78;
        float raw = clamp((uProg - delayR * 0.54) / 0.46, 0.0, 1.0);
        float eG = raw * raw * raw * (raw * (raw * 6.0 - 15.0) + 10.0);
        float remain = 1.0 - eG;
        vec3 sc = aScatter * uSpread;
        float r0 = length(sc.xz) + 1e-4;
        float r1 = length(position.xz) + 1e-4;
        float phi1 = atan(position.z, position.x);
        float phi0 = atan(sc.z, sc.x);
        float dphi = atan(sin(phi0 - phi1), cos(phi0 - phi1));
        float phi = phi1 + dphi * pow(max(remain, 0.0), 1.4) - remain * remain * (0.8 + aPhase * 0.9);
        float rad = r1 + (r0 - r1) * pow(max(remain, 0.0), 1.6);
        float yy = mix(sc.y, position.y, eG);
        vec3 qTree = vec3(cos(phi) * rad, yy, sin(phi) * rad);
        qTree += normalize(vec3(qTree.x, 0.0, qTree.z) + 1e-4) * sin(uTime * 1.6 - aT * 26.0) * 0.014;

        vec3 hp = aHeart;
        float beat = 1.0 + uHeart * (0.04 * sin(uTime * 2.6) + 0.022 * sin(uTime * 5.2));
        hp = vec3(hp.x * beat, 0.12 + (hp.y - 0.12) * beat, hp.z * beat);
        vec3 q = mix(qTree, hp, uHeart);

        vec4 mv = modelViewMatrix * vec4(q, 1.0);
        gl_Position = projectionMatrix * mv;

        float flow = pow(0.5 + 0.5 * sin(aT * 43.9823 - uTime * 3.2), 4.0);
        float tw = 0.70 + 0.30 * sin(uTime * (2.0 + aPhase * 2.0) + aPhase * 40.0);
        float tFront = clamp(uProg / 0.90, 0.0, 1.0);
        float tip = exp(-pow((aT - tFront) / 0.032, 2.0)) * step(0.01, uMix) * step(uMix, 0.99);
        vColor = aColor + vec3(1.0, 0.88, 0.68) * flow * 0.16;
        float ends = smoothstep(0.0, 0.06, aT) * (1.0 - 0.82 * smoothstep(0.76, 1.0, aT));
        vA = ((0.24 + 0.44 * flow) * tw + tip * 1.1) * (0.20 + 0.80 * eG) * mix(1.0, 0.30, uHeart) * ends * uGalFade;
        gl_PointSize = aSize * uPR * uPointScale * (62.0 / max(1.0, -mv.z)) * (1.0 + tip * 0.6);
      }`,
    fragmentShader: /* glsl */`
      varying vec3 vColor; varying float vA;
      void main(){
        vec2 c = gl_PointCoord - 0.5;
        float d = length(c);
        if (d > 0.5) discard;
        float a = pow(1.0 - smoothstep(0.0, 0.5, d), 1.8);
        float core = 1.0 - smoothstep(0.0, 0.20, d);
        gl_FragColor = vec4((vColor * a * 1.12 + vec3(1.0, 0.94, 0.84) * core * 0.16) * vA, 1.0);
      }`,
  });
  const pts = new THREE.Points(g, ribbonDustMat);
  pts.frustumCulled = false;
  pts.renderOrder = 3;
  treeGroup.add(pts);
  return pts;
})();

/* 流光绸带光芯：纤细柔软的香槟玫瑰半透明丝带，带流光波纹、随生长波峰展开、爱心模式下淡出 */
const ribbonGlowMat = new THREE.ShaderMaterial({
  side: THREE.DoubleSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  uniforms: { uTime: { value: 0 }, uProg: { value: 1 }, uHeart: { value: 0 }, uGalFade: { value: 1 } },
  vertexShader: /* glsl */`
    varying vec2 vUv;
    void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: /* glsl */`
    uniform float uTime, uProg, uHeart, uGalFade;
    varying vec2 vUv;
    void main(){
      float u = vUv.x, v = vUv.y;
      float front = clamp(uProg / 0.86, 0.0, 1.0);
      float reveal = 1.0 - smoothstep(max(0.0, front - 0.06), front + 0.001, u);
      float edge = pow(max(sin(v * 3.14159265), 0.0), 2.4);
      float flow = pow(0.5 + 0.5 * sin(u * 68.0 - uTime * 3.4), 5.0);
      float glowWave = 0.55 + 0.45 * sin(u * 21.0 - uTime * 1.9);
      vec3 c1 = vec3(1.0, 0.78, 0.52);
      vec3 c2 = vec3(1.0, 0.56, 0.72);
      vec3 col = mix(c1, c2, 0.5 + 0.5 * sin(u * 19.0 - uTime * 0.8)) + vec3(1.0, 0.92, 0.78) * flow * 0.45;
      float tipGlow = exp(-pow((u - front) / 0.03, 2.0)) * step(0.01, uProg) * step(uProg, 0.98);
      float a = (0.075 + 0.095 * flow + 0.025 * glowWave) * edge * reveal + tipGlow * edge * 0.09;
      a *= (1.0 - uHeart) * step(0.004, uProg) * uGalFade;
      gl_FragColor = vec4(col * a, 1.0);
    }`,
});
const ribbonGlow = (() => {
  const segs = 480, pos = [], uvs = [], idx = [];
  const c = new THREE.Vector3(), cn = new THREE.Vector3(), cp = new THREE.Vector3(), tg = new THREE.Vector3(), n = new THREE.Vector3(), side = new THREE.Vector3();
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    ribbonCenter(t, c);
    ribbonCenter(Math.max(0, t - 0.004), cp);
    ribbonCenter(Math.min(1, t + 0.004), cn);
    tg.subVectors(cn, cp).normalize();
    n.set(c.x, 0, c.z).normalize();
    side.crossVectors(n, tg).normalize();
    const w = 0.135 - 0.055 * t, off = 0.048;
    pos.push(c.x - side.x * w * 0.5 + n.x * off, c.y - side.y * w * 0.5, c.z - side.z * w * 0.5 + n.z * off);
    pos.push(c.x + side.x * w * 0.5 + n.x * off, c.y + side.y * w * 0.5, c.z + side.z * w * 0.5 + n.z * off);
    uvs.push(t, 0, t, 1);
    if (i < segs) { const b = i * 2; idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, ribbonGlowMat);
  m.renderOrder = 4;
  treeGroup.add(m);
  return m;
})();

/* ---------- 树顶镂空金星（外圈星形金框 + 内嵌小星 + 中心星芒） ---------- */
const starGroup = new THREE.Group();
const STAR_Y = BASE_Y + TREE_H + 0.42;
/* 树顶星衔接光穗：从松针顶端收拢生长至星底，填补树尖与星之间的空隙（仅随树模式与星显隐出现） */
const topSpire = (() => {
  const N = 1600, pos = new Float32Array(N * 3), col = new Float32Array(N * 3), sz = new Float32Array(N), ph = new Float32Array(N);
  const c = new THREE.Color(), pal = [['#ffe8d4', 34], ['#ffd6a8', 24], ['#ffc4da', 26], ['#fff6ef', 16]];
  for (let i = 0; i < N; i++) {
    const t = Math.pow(Math.random(), 0.92);
    const y = 3.02 + t * 0.80;                      // 3.02（松针内部）→ 3.82（伸入星底内）
    const rMax = 0.40 * Math.pow(1 - t, 1.25) + 0.018;
    const a = Math.random() * Math.PI * 2 + t * 5.0;
    const r = rMax * (0.25 + 0.75 * Math.sqrt(Math.random()));
    pos[i * 3] = Math.cos(a) * r; pos[i * 3 + 1] = y; pos[i * 3 + 2] = Math.sin(a) * r * 0.75;
    c.set(pickColor(pal)).multiplyScalar(rand(0.85, 1.12));
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    sz[i] = rand(0.7, 1.35); ph[i] = Math.random();
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
  g.setAttribute('aSize', new THREE.BufferAttribute(sz, 1));
  g.setAttribute('aPh', new THREE.BufferAttribute(ph, 1));
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uPR: { value: currentPR }, uAlpha: { value: 0 } },
    vertexShader: `
      attribute vec3 aColor; attribute float aSize; attribute float aPh;
      uniform float uTime, uPR;
      varying vec3 vC; varying float vA;
      void main(){
        vec3 p = position;
        p.x += sin(uTime * 1.3 + aPh * 20.0) * 0.012;
        p.z += cos(uTime * 1.1 + aPh * 18.0) * 0.012;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        float tw = 0.68 + 0.32 * sin(uTime * (2.0 + aPh * 3.0) + aPh * 30.0);
        vC = aColor; vA = tw * 0.62;
        gl_PointSize = aSize * uPR * (26.0 / max(1.0, -mv.z)) * (0.9 + 0.2 * tw);
      }`,
    fragmentShader: `
      uniform float uAlpha;
      varying vec3 vC; varying float vA;
      void main(){
        float d = length(gl_PointCoord - 0.5);
        if (d > 0.5) discard;
        float s = 1.0 - smoothstep(0.0, 0.5, d);
        gl_FragColor = vec4(vC * pow(s, 1.8) * vA * uAlpha, 1.0);
      }`,
  });
  const pts = new THREE.Points(g, mat);
  pts.renderOrder = 1;
  pts.frustumCulled = false;
  pts.visible = false;
  treeGroup.add(pts);
  return pts;
})();
starGroup.position.y = STAR_Y;
treeGroup.add(starGroup);
{
  const starPath = (rOut, rIn, dir = 1, cx = 0, cy = 0) => {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU * dir + Math.PI / 2;
      const rr = i % 2 ? rIn : rOut;
      pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
    }
    return pts;
  };
  /* 外框：大星挖去同形小星，得到镂空星环 */
  const outer = new THREE.Shape();
  starPath(0.72, 0.31).forEach(([x, y], i) => (i ? outer.lineTo(x, y) : outer.moveTo(x, y)));
  outer.closePath();
  const hole = new THREE.Path();
  starPath(0.60, 0.258, -1).forEach(([x, y], i) => (i ? hole.lineTo(x, y) : hole.moveTo(x, y)));
  hole.closePath();
  outer.holes.push(hole);
  const frameGeo = new THREE.ExtrudeGeometry(outer, { depth: 0.085, bevelEnabled: true, bevelThickness: 0.022, bevelSize: 0.018, bevelSegments: 2, curveSegments: 1 });
  frameGeo.center();
  const coreMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.05, 0.78, 0.36), fog: false });
  const frameMesh = new THREE.Mesh(frameGeo, coreMat);
  starGroup.add(frameMesh);

  /* 内层小星（实心微缩版） */
  const inner = new THREE.Shape();
  starPath(0.30, 0.128).forEach(([x, y], i) => (i ? inner.lineTo(x, y) : inner.moveTo(x, y)));
  inner.closePath();
  const innerGeo = new THREE.ExtrudeGeometry(inner, { depth: 0.06, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.016, bevelSegments: 2, curveSegments: 1 });
  innerGeo.center();
  const innerMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.22, 0.88, 0.43), fog: false });
  const innerMesh = new THREE.Mesh(innerGeo, innerMat);
  innerMesh.position.z = 0.01;
  starGroup.add(innerMesh);

  /* 星芒棱线：中心到五个星尖 + 五个内凹角，像切面金线 */
  const linePts = [];
  for (let i = 0; i < 10; i++) {
    const rr = i % 2 ? 0.27 : 0.66;
    const a = (i / 10) * TAU + Math.PI / 2;
    linePts.push(0, 0, 0.055, Math.cos(a) * rr, Math.sin(a) * rr, 0.055);
  }
  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePts, 3));
  const lineMat = new THREE.LineBasicMaterial({ color: new THREE.Color(1.65, 1.32, 0.72), transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
  const spokes = new THREE.LineSegments(lineGeo, lineMat);
  starGroup.add(spokes);

  /* 中心小菱星 */
  const coreGeo = new THREE.OctahedronGeometry(0.085, 0);
  const coreMesh = new THREE.Mesh(coreGeo, innerMat);
  coreMesh.position.z = 0.07;
  starGroup.add(coreMesh);

  /* 柔光与十字星芒 */
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture('rgba(255,236,190,1)', 'rgba(255,180,110,0.35)'), color: 0xffd27a, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.12 }));
  glow.scale.setScalar(1.9); starGroup.add(glow);
  const flare = new THREE.Sprite(new THREE.SpriteMaterial({ map: flareTexture(), color: 0xffe4b8, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.18 }));
  flare.scale.setScalar(2.2); starGroup.add(flare);
  starGroup.userData = { flare, glow, coreMat, innerMat };
}

/* ---------- 树下 3D 丝带礼盒 ---------- */
const giftBoxes = [];
const giftSharedGeos = [];
/* 爱心形态下，三个礼盒围在心形底部（不再隐藏，仍可点击抽奖） */
const HEART_GIFT_POS = [new THREE.Vector3(-1.48, -1.02, 0.12), new THREE.Vector3(0.0, -0.88, 0.22), new THREE.Vector3(1.48, -1.02, 0.12)];
const HEART_GIFT_ROT = [-0.12, 0.04, 0.14];
let _satinBump = null;
function satinBumpTexture() {
  if (_satinBump) return _satinBump;
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#808080'; g.fillRect(0, 0, 128, 128);
  for (let i = -128; i < 256; i += 4) {
    g.strokeStyle = i % 8 === 0 ? 'rgba(255,255,255,0.28)' : 'rgba(0,0,0,0.22)';
    g.lineWidth = 1.2; g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 128, 128); g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2);
  _satinBump = t; return t;
}
/* ---------- 星河专属：照片与礼盒的 3D 包裹星尘（前排星尘落上表面，后排被实体遮挡） ---------- */
function makeWrapMat() {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uPR: { value: currentPR }, uAlpha: { value: 0 }, uScale: { value: 34 } },
    vertexShader: `
      attribute vec3 aColor; attribute float aSize; attribute float aPh;
      uniform float uTime, uPR, uScale;
      varying vec3 vC; varying float vA; varying float vFront;
      void main(){
        vec3 p = position;
        p += vec3(sin(uTime * 1.1 + aPh * 12.0), cos(uTime * 0.9 + aPh * 15.0), sin(uTime * 0.8 + aPh * 9.0)) * 0.028;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        float tw = 0.68 + 0.32 * sin(uTime * (2.0 + aPh * 3.0) + aPh * 40.0);
        vFront = step(0.0, p.z);
        vC = aColor;
        /* 前排柔光雾点透明度低一些避免遮住照片细节；后排与轮廓星点亮晶晶 */
        vA = tw * mix(0.78, 0.24, vFront);
        gl_PointSize = aSize * uPR * (uScale / max(1.0, -mv.z)) * (0.9 + 0.2 * tw);
      }`,
    fragmentShader: `
      uniform float uAlpha;
      varying vec3 vC; varying float vA; varying float vFront;
      void main(){
        vec2 c = gl_PointCoord - 0.5;
        float d = length(c);
        if (d > 0.5) discard;
        float soft = 1.0 - smoothstep(0.0, 0.5, d);
        float powE = mix(1.65, 1.8, vFront);
        float a = pow(soft, powE);
        gl_FragColor = vec4(vC * a * vA * uAlpha, 1.0);
      }`,
  });
}
function makeHaloGeo(n, rx, ry, dz, rimShare) {
  const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), sz = new Float32Array(n), ph = new Float32Array(n);
  const pinkC = new THREE.Color(IS_ICEBLUE ? '#5bbcff' : '#ff6ea8'), lightP = new THREE.Color(IS_ICEBLUE ? '#c8ecff' : '#ffc2da'), blueC = new THREE.Color(IS_ICEBLUE ? '#7fd0ff' : '#7fd0ff'), whiteC = new THREE.Color(IS_ICEBLUE ? '#f2faff' : '#fff2f7');
  for (let i = 0; i < n; i++) {
    let x, y;
    if (Math.random() < rimShare) {
      const a = Math.random() * TAU, rr = 0.85 + Math.random() * 0.7;
      x = Math.cos(a) * rx * rr; y = Math.sin(a) * ry * rr;
    } else {
      x = (Math.random() * 2 - 1) * rx * 0.95; y = (Math.random() * 2 - 1) * ry * 0.95;
    }
    /* z 对称分布：约一半在实体后方被遮挡，一半在前方飘在表面 */
    const z = (Math.random() * 2 - 1) * dz;
    pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;
    const r = Math.random();
    const cc = r < 0.55 ? pinkC : r < 0.78 ? lightP : r < 0.96 ? blueC : whiteC;
    col[i * 3] = cc.r * 1.15; col[i * 3 + 1] = cc.g * 1.15; col[i * 3 + 2] = cc.b * 1.15;
    const front = z > 0;
    sz[i] = front ? (0.5 + Math.random() * 0.6) : (0.5 + Math.random() * 0.55);
    ph[i] = Math.random();
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
  g.setAttribute('aSize', new THREE.BufferAttribute(sz, 1));
  g.setAttribute('aPh', new THREE.BufferAttribute(ph, 1));
  return g;
}
const cardHaloMat = makeWrapMat();
const cardHaloGeo = makeHaloGeo(1000, 0.56, 0.68, 0.26, 0.52);
const giftHaloMat = makeWrapMat();
giftHaloMat.uniforms.uScale.value = 34;
const giftHaloGeo = makeHaloGeo(880, 1.0, 0.86, 0.68, 0.5);


function buildGifts() {
  giftBoxes.forEach((g) => {
    treeGroup.remove(g);
    g.traverse((o) => { if (o.material) o.material.dispose(); if (o.geometry) o.geometry.dispose(); });
  });
  giftBoxes.length = 0;
  const pal = THEMES[S.theme] || THEMES.rose;
  const bump = satinBumpTexture();
  const boutique = S.theme === 'rose' ? [
    { body: '#f0b6c8', rib: '#e5b86a' },   /* 粉金：粉盒 + 金丝带 */
    { body: '#fff0f5', rib: '#e77ea4' },   /* 粉白：粉白盒 + 粉丝带 */
    { body: '#f4d7a4', rib: '#f7e6d2' },   /* 香槟金：香槟金盒 + 奶白丝带 */
  ] : null;
  const specs = [
    [0.78, 0.62, 0.74, 0.62, 2.30],
    [0.66, 0.76, 0.66, 2.52, 2.46],
    [0.84, 0.54, 0.70, 4.38, 2.30],
  ];
  specs.forEach(([w, h, d, ang, rad], idx) => {
    const grp = new THREE.Group();
    const baseH = h * 0.68, lidH = h - baseH, y0 = -h / 2;
    const bCol = new THREE.Color(boutique ? boutique[idx].body : pal.gifts[idx % pal.gifts.length]);
    const rCol = new THREE.Color(boutique ? boutique[idx].rib : pal.gold);
    const boxMat = new THREE.MeshPhysicalMaterial({
      color: bCol.clone().multiplyScalar(0.58), roughness: 0.46, metalness: 0.08, clearcoat: 0.18, clearcoatRoughness: 0.38,
      sheen: 0.45, sheenRoughness: 0.5, sheenColor: bCol.clone().lerp(new THREE.Color('#ffffff'), 0.3),
      bumpMap: bump, bumpScale: 0.004, emissive: bCol.clone().multiplyScalar(0.025), fog: false,
    });
    const ribMat = new THREE.MeshStandardMaterial({
      color: rCol.clone().multiplyScalar(0.50), roughness: 0.44, metalness: 0.42,
      bumpMap: bump, bumpScale: 0.0018, emissive: rCol.clone().multiplyScalar(0.025), fog: false,
    });
    const bowMat = new THREE.MeshStandardMaterial({
      color: rCol.clone().multiplyScalar(0.52), roughness: 0.42, metalness: 0.42,
      emissive: rCol.clone().multiplyScalar(0.03), fog: false,
    });

    const rw = w * 0.132;
    const baseMesh = new THREE.Mesh(new RoundedBoxGeometry(w, baseH, d, 3, 0.034), boxMat);
    baseMesh.position.y = y0 + baseH / 2;
    const br1 = new THREE.Mesh(new RoundedBoxGeometry(w * 1.015, baseH * 1.002, rw, 2, 0.005), ribMat);
    br1.position.y = y0 + baseH / 2;
    const br2 = new THREE.Mesh(new RoundedBoxGeometry(rw, baseH * 1.002, d * 1.015, 2, 0.005), ribMat);
    br2.position.y = y0 + baseH / 2;
    grp.add(baseMesh, br1, br2);

    const lid = new THREE.Group();
    lid.position.set(0, y0 + baseH, -d * 0.48);
    const lidMesh = new THREE.Mesh(new RoundedBoxGeometry(w * 1.06, lidH, d * 1.06, 3, 0.028), boxMat);
    lidMesh.position.set(0, lidH / 2, d * 0.48);
    const lr1 = new THREE.Mesh(new RoundedBoxGeometry(w * 1.076, lidH * 1.02, rw, 2, 0.004), ribMat);
    lr1.position.set(0, lidH / 2, d * 0.48);
    const lr2 = new THREE.Mesh(new RoundedBoxGeometry(rw, lidH * 1.02, d * 1.076, 2, 0.004), ribMat);
    lr2.position.set(0, lidH / 2, d * 0.48);
    lid.add(lidMesh, lr1, lr2);

    const bowG = new THREE.Group();
    bowG.position.set(0, lidH, d * 0.48);
    const loopGeo = new THREE.TorusGeometry(0.088, 0.024, 12, 28);
    const lpL = new THREE.Mesh(loopGeo, bowMat);
    lpL.scale.set(1.22, 1.0, 0.85);
    lpL.position.set(-0.098, 0.070, 0.01);
    lpL.rotation.set(0.24, 0.62, 0.34);
    const lpR = new THREE.Mesh(loopGeo, bowMat);
    lpR.scale.set(1.22, 1.0, 0.85);
    lpR.position.set(0.098, 0.070, 0.01);
    lpR.rotation.set(0.24, -0.62, -0.34);
    const tailGeo = new RoundedBoxGeometry(0.042, 0.008, 0.21, 2, 0.003);
    const tailL = new THREE.Mesh(tailGeo, bowMat);
    tailL.position.set(-0.118, 0.010, 0.095); tailL.rotation.set(0.04, 0.46, 0);
    const tailR = new THREE.Mesh(tailGeo, bowMat);
    tailR.position.set(0.118, 0.010, 0.095); tailR.rotation.set(0.04, -0.46, 0);
    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.040, 16, 12), bowMat);
    knot.scale.set(1.2, 0.88, 1.1); knot.position.set(0, 0.052, 0.01);
    bowG.add(lpL, lpR, tailL, tailR, knot);
    lid.add(bowG);
    grp.add(lid);

    const glowInside = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowTexture('rgba(255,236,206,1)', 'rgba(255,170,198,0.36)'),
      color: 0xffe4cc, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0,
    }));
    glowInside.position.set(0, y0 + baseH + 0.04, 0.02);
    glowInside.scale.setScalar(0.75);
    grp.add(glowInside);

    const hit = new THREE.Mesh(new THREE.SphereGeometry(0.64, 8, 6), new THREE.MeshBasicMaterial({ visible: false }));
    hit.position.y = 0.02;
    grp.add(hit);

    const tp = new THREE.Vector3(Math.cos(ang) * rad, BASE_Y - 0.38 + h * 0.5, Math.sin(ang) * rad);
    const sp = new THREE.Vector3(Math.cos(ang + 0.8) * (4.4 + (idx % 2) * 1.1), -2.0 + idx * 0.8, Math.sin(ang + 0.8) * (4.4 + (idx % 2) * 1.1));
    grp.position.copy(tp);
    grp.rotation.y = -ang + rand(-0.4, 0.4);
    const _xwOpened = (window.XW && window.XW._state && window.XW._state.opened) || [];
    const _opened = INTERACTIVE_GIFT && _xwOpened.indexOf(idx) >= 0;
    grp.userData = {
      treePos: tp, scatterPos: sp, heartPos: HEART_GIFT_POS[idx].clone(), heartRotY: HEART_GIFT_ROT[idx],
      baseRotY: grp.rotation.y, phase: idx * 1.1, boxId: idx, lucky: true, opened: _opened,
      hover: 0, hop: 0, openT: 0, opening: false,
      lid, lidBaseY: y0 + baseH, lidBaseZ: -d * 0.48, glowInside,
      appearSmooth: null, burstFired: false,
    };
    grp.visible = S.gifts && !_opened;
    treeGroup.add(grp);
    const gh = new THREE.Points(giftHaloGeo, giftHaloMat); gh.renderOrder = 10; gh.frustumCulled = false; grp.add(gh);
    giftBoxes.push(grp);
  });
}

/* =========================================================================
 *  3D 星火礼花 & 许愿流星
 * ========================================================================= */
const FW_COUNT = 1400;
const fwPos = new Float32Array(FW_COUNT * 3);
const fwVel = new Float32Array(FW_COUNT * 3);
const fwCol = new Float32Array(FW_COUNT * 3);
const fwLife = new Float32Array(FW_COUNT);
const fwMax = new Float32Array(FW_COUNT);
let fwCursor = 0;

const fwGeo = new THREE.BufferGeometry();
fwGeo.setAttribute('position', new THREE.BufferAttribute(fwPos, 3));
fwGeo.setAttribute('aColor', new THREE.BufferAttribute(fwCol, 3));
fwGeo.setAttribute('aLife', new THREE.BufferAttribute(fwLife, 1));
fwGeo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 60);

const fwMat = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  uniforms: { uPR: { value: currentPR } },
  vertexShader: /* glsl */`
    attribute vec3 aColor; attribute float aLife; uniform float uPR;
    varying vec3 vC; varying float vL;
    void main(){
      vC = aColor; vL = clamp(aLife, 0.0, 1.0);
      vec4 mv = modelViewMatrix * vec4(position, 1.0);
      gl_Position = projectionMatrix * mv;
      gl_PointSize = (1.6 + vL * 2.8) * uPR * (48.0 / max(1.0, -mv.z)) * step(0.001, vL);
    }`,
  fragmentShader: /* glsl */`
    varying vec3 vC; varying float vL;
    void main(){
      if (vL <= 0.001) discard;
      float d = length(gl_PointCoord - 0.5);
      if (d > 0.5) discard;
      float glow = pow(1.0 - d * 2.0, 1.6);
      gl_FragColor = vec4(vC * glow * vL * 1.4, 1.0);
    }`,
});
const fwPoints = new THREE.Points(fwGeo, fwMat);
scene.add(fwPoints);

function spawnFirework(cx = rand(-2.8, 2.8), cy = rand(1.8, 4.8), cz = rand(-2.2, 1.8), count = 135) {
  const pal = (THEMES[S.theme] || THEMES.classic).firework;
  const baseC = new THREE.Color(pal[Math.floor(Math.random() * pal.length)]);
  const altC = new THREE.Color(pal[Math.floor(Math.random() * pal.length)]);
  for (let i = 0; i < count; i++) {
    const idx = fwCursor;
    fwCursor = (fwCursor + 1) % FW_COUNT;
    const i3 = idx * 3;
    const u = Math.random() * 2 - 1, th = Math.random() * Math.PI * 2;
    const s = Math.sqrt(1 - u * u), spd = rand(1.6, 5.2);
    fwPos[i3] = cx; fwPos[i3 + 1] = cy; fwPos[i3 + 2] = cz;
    fwVel[i3] = Math.cos(th) * s * spd;
    fwVel[i3 + 1] = u * spd + 0.9;
    fwVel[i3 + 2] = Math.sin(th) * s * spd;
    const c = i % 3 === 0 ? altC : baseC;
    fwCol[i3] = c.r; fwCol[i3 + 1] = c.g; fwCol[i3 + 2] = c.b;
    fwMax[idx] = rand(1.1, 1.85);
    fwLife[idx] = 1.0;
  }
}

function celebrateFireworks() {
  spawnFirework(0, STAR_Y + 0.3, 0, 160);
  setTimeout(() => spawnFirework(rand(-3.2, -1.5), rand(2.0, 4.2), rand(-1.5, 1.2), 130), 240);
  setTimeout(() => spawnFirework(rand(1.5, 3.2), rand(2.2, 4.5), rand(-1.5, 1.2), 130), 480);
}
/* 礼盒专属珠宝星尘喷泉（世界空间、跟随礼盒飞行位置持续上涌、细十字星芒） */
const SP_COUNT = 360;
const spPos = new Float32Array(SP_COUNT * 3), spCol = new Float32Array(SP_COUNT * 3), spLife = new Float32Array(SP_COUNT), spMax = new Float32Array(SP_COUNT), spSize = new Float32Array(SP_COUNT), spSeed = new Float32Array(SP_COUNT);
const spVel = new Float32Array(SP_COUNT * 3);
let spCursor = 0;
const spGeo = new THREE.BufferGeometry();
spGeo.setAttribute('position', new THREE.BufferAttribute(spPos, 3));
spGeo.setAttribute('aColor', new THREE.BufferAttribute(spCol, 3));
spGeo.setAttribute('aLife', new THREE.BufferAttribute(spLife, 1));
spGeo.setAttribute('aSize', new THREE.BufferAttribute(spSize, 1));
spGeo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 60);
const spMat = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  uniforms: { uPR: { value: currentPR }, uTime: { value: 0 } },
  vertexShader: /* glsl */`
    attribute vec3 aColor; attribute float aLife; attribute float aSize;
    uniform float uPR; varying vec3 vC; varying float vL;
    void main(){
      vC = aColor; vL = clamp(aLife, 0.0, 1.0);
      vec4 mv = modelViewMatrix * vec4(position, 1.0);
      gl_Position = projectionMatrix * mv;
      gl_PointSize = aSize * uPR * (72.0 / max(1.0, -mv.z)) * step(0.002, vL);
    }`,
  fragmentShader: /* glsl */`
    uniform float uTime; varying vec3 vC; varying float vL;
    void main(){
      vec2 c = (gl_PointCoord - 0.5) * 2.0;
      float d = length(c);
      if (d > 1.0) discard;
      float core = exp(-d * d * 9.0);
      float rays = (exp(-abs(c.x) * 11.0) * exp(-abs(c.y) * 2.8) + exp(-abs(c.y) * 11.0) * exp(-abs(c.x) * 2.8)) * 0.65;
      float fade = smoothstep(0.0, 0.22, vL) * min(1.0, (1.0 - vL) * 5.0 + 0.35);
      gl_FragColor = vec4((vC * 1.1 * (core + rays) + vec3(1.0, 0.94, 0.82) * core * 0.4) * fade * 1.15, 1.0);
    }`,
});
const spPoints = new THREE.Points(spGeo, spMat);
spPoints.frustumCulled = false;
spPoints.renderOrder = 6;
scene.add(spPoints);
const _spTmpCol = new THREE.Color();
function spawnGiftSparkles(g, count = 1) {
  const w = new THREE.Vector3();
  g.getWorldPosition(w);
  w.y += 0.10 * g.scale.y;
  const cols = ['#ffe4a8', '#ffc2d8', '#fff6e0', '#f6c980', '#ff9ec0'];
  for (let k = 0; k < count; k++) {
    const i = spCursor; spCursor = (spCursor + 1) % SP_COUNT;
    const i3 = i * 3;
    const sc = g.scale.x || 1;
    spPos[i3] = w.x + rand(-0.16, 0.16) * sc; spPos[i3 + 1] = w.y; spPos[i3 + 2] = w.z + rand(-0.16, 0.16) * sc;
    const a = Math.random() * TAU, sp = rand(0.08, 0.55) * sc;
    spVel[i3] = Math.cos(a) * sp; spVel[i3 + 1] = rand(0.95, 2.35) * Math.sqrt(sc); spVel[i3 + 2] = Math.sin(a) * sp;
    _spTmpCol.set(cols[Math.floor(Math.random() * cols.length)]);
    spCol[i3] = _spTmpCol.r; spCol[i3 + 1] = _spTmpCol.g; spCol[i3 + 2] = _spTmpCol.b;
    spLife[i] = 1; spMax[i] = rand(1.3, 2.3); spSize[i] = rand(0.75, 1.55); spSeed[i] = Math.random();
  }
}
function updateGiftSparkles(dt, time) {
  spMat.uniforms.uTime.value = time;
  let dirty = false;
  for (let i = 0; i < SP_COUNT; i++) {
    if (spLife[i] <= 0) continue;
    dirty = true;
    const i3 = i * 3, drag = Math.exp(-dt * 1.1);
    spVel[i3] = spVel[i3] * drag + Math.sin(time * 3.0 + spSeed[i] * 30) * 0.35 * dt;
    spVel[i3 + 1] = spVel[i3 + 1] * drag + 0.25 * dt;
    spVel[i3 + 2] *= drag;
    spPos[i3] += spVel[i3] * dt; spPos[i3 + 1] += spVel[i3 + 1] * dt; spPos[i3 + 2] += spVel[i3 + 2] * dt;
    spLife[i] = Math.max(0, spLife[i] - dt / spMax[i]);
  }
  if (dirty) { spGeo.attributes.position.needsUpdate = true; spGeo.attributes.aLife.needsUpdate = true; spGeo.attributes.aColor.needsUpdate = true; spGeo.attributes.aSize.needsUpdate = true; }
}

function updateFireworks(dt) {
  let dirty = false;
  for (let i = 0; i < FW_COUNT; i++) {
    if (fwLife[i] <= 0) continue;
    dirty = true;
    const i3 = i * 3;
    const drag = Math.exp(-dt * 1.65);
    fwVel[i3] *= drag;
    fwVel[i3 + 1] = fwVel[i3 + 1] * drag - 2.4 * dt;
    fwVel[i3 + 2] *= drag;
    fwPos[i3] += fwVel[i3] * dt;
    fwPos[i3 + 1] += fwVel[i3 + 1] * dt;
    fwPos[i3 + 2] += fwVel[i3 + 2] * dt;
    fwLife[i] = Math.max(0, fwLife[i] - dt / fwMax[i]);
  }
  if (dirty) {
    fwGeo.attributes.position.needsUpdate = true;
    fwGeo.attributes.aLife.needsUpdate = true;
    fwGeo.attributes.aColor.needsUpdate = true;
  }
}

/* ---------- 许愿流星 ---------- */
const METEOR_SEGS = 22;
const meteorPos = new Float32Array(METEOR_SEGS * 3);
const meteorAlpha = new Float32Array(METEOR_SEGS);
for (let i = 0; i < METEOR_SEGS; i++) meteorAlpha[i] = 1 - i / METEOR_SEGS;
const meteorGeo = new THREE.BufferGeometry();
meteorGeo.setAttribute('position', new THREE.BufferAttribute(meteorPos, 3));
meteorGeo.setAttribute('aAlpha', new THREE.BufferAttribute(meteorAlpha, 1));
meteorGeo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 120);
const meteorMat = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
  uniforms: { uPR: { value: currentPR }, uOpacity: { value: 0 } },
  vertexShader: `attribute float aAlpha; uniform float uPR, uOpacity; varying float vA;
    void main(){ vA = aAlpha * uOpacity; vec4 mv = modelViewMatrix * vec4(position, 1.0);
      gl_Position = projectionMatrix * mv; gl_PointSize = (1.0 + aAlpha * 3.2) * uPR; }`,
  fragmentShader: `varying float vA; void main(){ if(vA<=0.01) discard; float d=length(gl_PointCoord-0.5); if(d>0.5) discard;
    gl_FragColor = vec4(vec3(1.0, 0.95, 0.82) * pow(1.0 - d*2.0, 1.5) * vA, 1.0); }`,
});
const meteorPoints = new THREE.Points(meteorGeo, meteorMat);
scene.add(meteorPoints);
const meteor = { active: false, nextAt: 3.5, t: 0, dur: 1.3, p0: new THREE.Vector3(), vel: new THREE.Vector3() };

function updateMeteor(time, dt) {
  if (!S.meteors) { meteorMat.uniforms.uOpacity.value = 0; return; }
  if (!meteor.active && time >= meteor.nextAt) {
    meteor.active = true; meteor.t = 0; meteor.dur = rand(1.1, 1.6);
    const side = Math.random() < 0.5 ? -1 : 1;
    meteor.p0.set(side * rand(14, 24), rand(10, 17), rand(-28, -16));
    meteor.vel.set(-side * rand(18, 26), -rand(7, 11), rand(-3, 4));
  }
  if (!meteor.active) return;
  meteor.t += dt;
  const k = meteor.t / meteor.dur;
  if (k >= 1) {
    meteor.active = false;
    meteor.nextAt = time + rand(5.5, 11.0);
    meteorMat.uniforms.uOpacity.value = 0;
    return;
  }
  meteorMat.uniforms.uOpacity.value = Math.sin(k * Math.PI);
  for (let i = 0; i < METEOR_SEGS; i++) {
    const lag = Math.max(0, meteor.t - i * 0.016);
    const i3 = i * 3;
    meteorPos[i3] = meteor.p0.x + meteor.vel.x * lag;
    meteorPos[i3 + 1] = meteor.p0.y + meteor.vel.y * lag;
    meteorPos[i3 + 2] = meteor.p0.z + meteor.vel.z * lag;
  }
  meteorGeo.attributes.position.needsUpdate = true;
}

/* ---------- 漫天飘雪 & 背景星穹 ---------- */
const SNOW_MAX = isMobile ? 2200 : 3200;
const snowMat = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  uniforms: { uTime: { value: 0 }, uPR: { value: currentPR } },
  vertexShader: /* glsl */`
    attribute float aSpeed; attribute float aPhase; uniform float uTime, uPR; varying float vA;
    void main(){
      vec3 p = position;
      p.y = mod(p.y - uTime * aSpeed + 14.0, 28.0) - 14.0;
      p.x += sin(uTime * 0.4 + aPhase * 6.28) * 0.8;
      p.z += cos(uTime * 0.3 + aPhase * 6.28) * 0.5;
      vec4 mv = modelViewMatrix * vec4(p, 1.0);
      gl_Position = projectionMatrix * mv;
      gl_PointSize = (0.6 + aPhase) * uPR * (40.0 / -mv.z);
      vA = 0.34 + 0.38 * aPhase;
    }`,
  fragmentShader: /* glsl */`
    varying float vA;
    void main(){ float d = length(gl_PointCoord - 0.5); if (d > 0.5) discard;
      gl_FragColor = vec4(vec3(0.86, 0.91, 1.0) * pow(1.0 - d * 2.0, 1.5) * vA, 1.0); }`,
});
const snow = (() => {
  const p = new Float32Array(SNOW_MAX * 3), sp = new Float32Array(SNOW_MAX), ph = new Float32Array(SNOW_MAX);
  for (let i = 0; i < SNOW_MAX; i++) {
    p[i * 3] = rand(-22, 22); p[i * 3 + 1] = rand(-14, 14); p[i * 3 + 2] = rand(-22, 14);
    sp[i] = rand(0.35, 1.08); ph[i] = Math.random();
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  g.setAttribute('aSpeed', new THREE.BufferAttribute(sp, 1));
  g.setAttribute('aPhase', new THREE.BufferAttribute(ph, 1));
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 50);
  const pts = new THREE.Points(g, snowMat); scene.add(pts); return pts;
})();

const sky = (() => {
  const N = 5200, p = new Float32Array(N * 3), c = new Float32Array(N * 3), s = new Float32Array(N), ph = new Float32Array(N);
  const col = new THREE.Color();
  for (let i = 0; i < N; i++) {
    const u = Math.random() * 2 - 1, th = Math.random() * Math.PI * 2, r = rand(70, 125), q = Math.sqrt(1 - u * u);
    p[i * 3] = Math.cos(th) * q * r; p[i * 3 + 1] = u * r; p[i * 3 + 2] = Math.sin(th) * q * r;
    const tint = Math.random();
    if (tint < 0.44) col.setHSL(rand(0.91, 0.985), rand(0.22, 0.48), rand(0.80, 0.94));
    else if (tint < 0.74) col.setHSL(rand(0.06, 0.13), rand(0.24, 0.5), rand(0.74, 0.9));
    else col.setHSL(rand(0.0, 0.99), rand(0.05, 0.18), rand(0.82, 0.95));
    c[i * 3] = col.r; c[i * 3 + 1] = col.g; c[i * 3 + 2] = col.b;
    s[i] = Math.pow(Math.random(), 2.2) * 2.3 + 0.45; ph[i] = Math.random();
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  g.setAttribute('aColor', new THREE.BufferAttribute(c, 3));
  g.setAttribute('aSize', new THREE.BufferAttribute(s, 1));
  g.setAttribute('aPhase', new THREE.BufferAttribute(ph, 1));
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
    uniforms: { uTime: { value: 0 }, uPR: { value: currentPR } },
    vertexShader: `attribute vec3 aColor; attribute float aSize; attribute float aPhase; uniform float uTime,uPR; varying vec3 vC;
      void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); gl_Position = projectionMatrix*mv;
        float tw = 0.5+0.5*sin(uTime*(0.5+aPhase*2.)+aPhase*40.); vC = aColor*(0.24+0.58*tw);
        gl_PointSize = aSize*uPR*(1.15+tw*0.55); }`,
    fragmentShader: `varying vec3 vC; void main(){ float d=length(gl_PointCoord-.5); if(d>.5) discard; gl_FragColor=vec4(vC*(1.-d*2.),1.); }`,
  });
  const pts = new THREE.Points(g, m); scene.add(pts); return pts;
})();

/* =========================================================================
 *  主题应用函数
 * ========================================================================= */
function applyTheme(themeKey, silent = false) {
  if (!THEMES[themeKey]) themeKey = 'classic';
  S.theme = themeKey;
  const pal = THEMES[themeKey];
  const root = document.documentElement.style;
  root.setProperty('--gold', pal.gold);
  root.setProperty('--gold-2', pal.gold2);
  root.setProperty('--btn', pal.btn);
  $$('#themeBar .t-pill').forEach((b) => b.classList.toggle('active', b.dataset.theme === themeKey));

  applySkyTheme(themeKey);
  const rc = RIBBONS[themeKey] || RIBBONS.rose;
  ribbonMat.uniforms.uDeep.value.setRGB(...rc.deep);
  ribbonMat.uniforms.uBright.value.setRGB(...rc.bright);
  ribbonMat.uniforms.uEdge.value.setRGB(...rc.edge);

  starGroup.userData.coreMat.color.setRGB(...pal.starCore);
  starGroup.userData.innerMat.color.setRGB(pal.starCore[0] * 1.15, pal.starCore[1] * 1.1, pal.starCore[2] * 1.08);
  starGroup.userData.glow.material.color.setHex(pal.star);
  starGroup.userData.flare.material.color.setHex(new THREE.Color(pal.gold2).getHex());
  buildTree(S.count);
  buildOrnaments();
  buildGifts();
  if (isAdmin) save('xmasTree.settings', S);
  if (!silent) toast(`已切换主题：${pal.name}`);
}

applyTheme(S.theme, true);
$$('#themeBar .t-pill').forEach((b) => { b.onclick = () => { if (isAdmin) applyTheme(b.dataset.theme); }; });
$('#btnFirework').onclick = () => { celebrateFireworks(); toast('✨ 许个愿吧'); };

/* =========================================================================
 *  照片拍立得挂件系统
 * ========================================================================= */
let photos = [];
let cards = [];
let hoveredCard = null;
let hoveredGift = null;

const cardGeo = new THREE.PlaneGeometry(0.78, 0.95);

function loadImage(src) {
  return new Promise((res, rej) => {
    const im = new Image();
    if (!src.startsWith('data:')) im.crossOrigin = 'anonymous';
    im.onload = () => res(im); im.onerror = rej; im.src = src;
  });
}

function renderPolaroidCanvas(img, caption, withSticker) {
  const W = 512, H = 624, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  g.fillStyle = '#f6f0e2'; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(195,165,105,0.45)'; g.lineWidth = 4; g.strokeRect(8, 8, W - 16, H - 16);
  // 顶部金色小挂孔
  g.fillStyle = '#d4aa50'; g.beginPath(); g.arc(W / 2, 16, 6, 0, Math.PI * 2); g.fill();
  const pad = 28, topPad = 32, S2 = W - pad * 2;
  const r = Math.max(S2 / img.width, S2 / img.height), w = img.width * r, h = img.height * r;
  g.save(); g.beginPath(); g.rect(pad, topPad, S2, S2); g.clip();
  g.drawImage(img, pad + (S2 - w) / 2, topPad + (S2 - h) / 2, w, h); g.restore();
  g.fillStyle = '#554020'; g.font = '33px "Kaiti SC","KaiTi","STKaiti","Noto Serif SC",serif';
  g.textBaseline = 'middle';
  {
    const capText = (caption || '').slice(0, 15);
    const capY = topPad + S2 + (H - topPad - S2) / 2;
    if (withSticker && capStickerImg && capStickerImg.complete && capStickerImg.naturalWidth > 0) {
      const stH = 36, stW = stH * (capStickerImg.naturalWidth / capStickerImg.naturalHeight);
      const tw = g.measureText(capText).width, total = tw + 10 + stW;
      g.textAlign = 'left';
      g.fillText(capText, (W - total) / 2, capY);
      g.drawImage(capStickerImg, (W - total) / 2 + tw + 10, capY - stH / 2, stW, stH);
    } else {
      g.textAlign = 'center';
      g.fillText(capText, W / 2, capY);
    }
  }
  return c;
}

const PHOTO_STICKER_URL = 'data:image/png;base64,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';
const capStickerImg = new Image();
capStickerImg.src = PHOTO_STICKER_URL;
capStickerImg.onload = () => { if (cards.length) rebuildCards(); };
function polaroidTexture(img, caption, withSticker) {
  const t = new THREE.CanvasTexture(renderPolaroidCanvas(img, caption, withSticker));
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  return t;
}

function makeDefaultPhotos() {
  const items = [
    ['🎄', '一起点亮的树', ['#0f3d2a', '#1d6b45']], ['❄️', '初雪的约定', ['#16263f', '#3e6a9e']],
    ['🎁', '拆礼物之前', ['#4a1020', '#a3283f']], ['⭐', '今年的愿望', ['#2b2208', '#8a6a1c']],
    ['🦌', '驯鹿来过', ['#2a1a10', '#7a4a2a']], ['🔔', '叮叮当', ['#1b2b14', '#5c7a26']],
    ['☃️', '堆个雪人吧', ['#1a2433', '#5a7894']], ['🕯️', '温暖的冬夜', ['#2b1406', '#9a4d14']],
  ];
  return items.map(([emo, cap, [a, b]]) => {
    const c = document.createElement('canvas'); c.width = c.height = 480;
    const g = c.getContext('2d');
    const grd = g.createLinearGradient(0, 0, 480, 480); grd.addColorStop(0, a); grd.addColorStop(1, b);
    g.fillStyle = grd; g.fillRect(0, 0, 480, 480);
    for (let i = 0; i < 65; i++) {
      g.fillStyle = `rgba(255,240,200,${Math.random() * 0.7})`;
      g.beginPath(); g.arc(Math.random() * 480, Math.random() * 480, Math.random() * 2.4, 0, 7); g.fill();
    }
    g.font = '192px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(emo, 240, 226);
    g.fillStyle = 'rgba(255,235,190,.86)'; g.font = 'italic 28px Georgia,serif'; g.fillText('Merry Christmas', 240, 412);
    return { src: c.toDataURL('image/jpeg', 0.88), caption: cap, gen: true };
  });
}

function computeHeartCardLayout(n) {
  const margin = 0.54, minY = -1.95;
  const giftPts = HEART_GIFT_POS.map((p) => [p.x, p.y + 0.18]);
  const clearOfGifts = (x, y) => giftPts.every((gp) => Math.hypot(x - gp[0], y - gp[1]) >= 1.06);
  const allowed = (x, y, m) => y > minY && pointInPoly(x, y) && distToHeartEdge(x, y) >= m && clearOfGifts(x, y);
  const targetD = Math.min(1.22, Math.sqrt(14.8 / Math.max(1, n)) * 0.96);
  const pts = [];
  let minX = 1e9, maxX = -1e9, maxY = -1e9;
  for (const [px, py] of HEART_POLY) { minX = Math.min(minX, px); maxX = Math.max(maxX, px); maxY = Math.max(maxY, py); }
  for (let i = 0; i < n; i++) {
    let best = null, bestScore = -1;
    for (let c = 0; c < 220; c++) {
      const x = rand(minX + margin, maxX - margin), y = rand(minY + 0.02, maxY - margin);
      if (!allowed(x, y, margin)) continue;
      let dmin = 1e9;
      for (const p of pts) dmin = Math.min(dmin, Math.hypot(x - p[0], y - p[1]));
      const score = pts.length ? dmin : 10 - Math.abs(y - 0.9);
      if (score > bestScore) { bestScore = score; best = [x, y]; }
    }
    if (!best) {
      for (let c = 0; c < 500; c++) {
        const x = rand(minX, maxX), y = rand(minY - 0.2, maxY);
        if (!pointInPoly(x, y) || distToHeartEdge(x, y) < 0.30 || !clearOfGifts(x, y)) continue;
        let dmin = 1e9; for (const p of pts) dmin = Math.min(dmin, Math.hypot(x - p[0], y - p[1]));
        for (const gp of giftPts) dmin = Math.min(dmin, Math.hypot(x - gp[0], y - gp[1]) * 0.75);
        if (dmin > bestScore) { bestScore = dmin; best = [x, y]; }
      }
    }
    pts.push(best || [0, 0.8]);
  }
  for (let it = 0; it < 90; it++) {
    for (let a = 0; a < pts.length; a++) {
      for (let b = a + 1; b < pts.length; b++) {
        const dx = pts[b][0] - pts[a][0], dy = pts[b][1] - pts[a][1];
        const d = Math.hypot(dx, dy) || 1e-4;
        if (d < targetD) {
          const push = (targetD - d) * 0.5, ux = dx / d, uy = dy / d;
          const ax = pts[a][0] - ux * push, ay = pts[a][1] - uy * push;
          const bx = pts[b][0] + ux * push, by = pts[b][1] + uy * push;
          if (allowed(ax, ay, margin * 0.86)) pts[a] = [ax, ay];
          if (allowed(bx, by, margin * 0.86)) pts[b] = [bx, by];
        }
      }
    }
  }
  return pts.map(([x, y], i) => new THREE.Vector3(x, y, 0.14 + ((i * 3) % 5) * 0.05 + rand(0, 0.025)));
}

async function rebuildCards() {
  cards.forEach((m) => { treeGroup.remove(m); m.material.map?.dispose(); m.material.dispose(); });
  cards = []; hoveredCard = null;
  const list = photos.length ? photos : [];
  const n = list.length;
  const tmp = new THREE.Object3D();
  const galPlaced = [];
  await Promise.all(list.map(async (p, i) => {
    let img; try { img = await loadImage(p.src); } catch { return; }
    const mat = new THREE.MeshBasicMaterial({ map: polaroidTexture(img, p.caption, p.faceSticker), side: THREE.DoubleSide, transparent: true, depthWrite: true, toneMapped: false, opacity: 1, color: 0xffffff });
    const m = new THREE.Mesh(cardGeo, mat);
    m.renderOrder = 9;
    const h = 0.11 + 0.67 * ((i + 0.5) / n);
    const a = i * 2.39996 + 0.6;
    const r = tierRadius(h) * 0.92 + 0.34;
    const tp = new THREE.Vector3(Math.cos(a) * r, BASE_Y + h * TREE_H - 0.15, Math.sin(a) * r);
    tmp.position.copy(tp); tmp.lookAt(tp.x * 3, tp.y + 0.3, tp.z * 3); tmp.rotateZ(rand(-0.13, 0.13));
    /* 星河：恢复旧版——照片随机散落在星云里（不再沿旋臂排布） */
    const sa = (i / n) * Math.PI * 2, sr = 4.3 + (i % 2) * 0.95;
    const sp = new THREE.Vector3(Math.cos(sa) * sr, -1.0 + ((i * 0.618) % 1) * 3.8, Math.sin(sa) * sr);
    galPlaced[i] = [sp.x, sp.y];
    m.position.copy(tp);
    m.userData = {
      idx: i, treePos: tp, treeQuat: tmp.quaternion.clone(), scatterPos: sp,
      heartPos: new THREE.Vector3(), heartTilt: rand(-0.2, 0.2), sizeMul: rand(0.85, 1.1), delay: h * 0.6 + Math.random() * 0.3,
      galScreen: [sp.x, sp.y],
      hNorm: clamp((tp.y - (BASE_Y - 0.2)) / (TREE_H + 0.4), 0, 1), seed: Math.random(), rvSmooth: -1,
      outDir: new THREE.Vector3(tp.x, 0.38, tp.z).normalize(),
    };
    m.scale.setScalar(0.01);
    treeGroup.add(m); cards[i] = m;
    const ch = new THREE.Points(cardHaloGeo, cardHaloMat); ch.renderOrder = 10; ch.frustumCulled = false; m.add(ch);
  }));
  cards = cards.filter(Boolean);
  const heartSlots = computeHeartCardLayout(cards.length);
  cards.forEach((m, i) => { m.userData.heartPos.copy(heartSlots[i]); });
  updateCount();
}

function storeUserPhotos() {
  const user = photos.filter((p) => !p.gen && !p.cfg);
  if (!save('xmasTree.photos', user)) toast('照片较多，建议点击「分享送礼」打包成独立文件永久保存');
}
function updateCount() {
  const user = photos.filter((p) => !p.gen).length;
  $('#count').textContent = user ? `已挂上 ${user} 张回忆照片 · 点击树上卡片可放大或改字` : '当前是节日示例卡，点上方按钮放入你的照片吧';
}

async function fileToDataURL(file, max = 960, quality = 0.84) {
  const url = URL.createObjectURL(file);
  try {
    const img = await loadImage(url);
    const r = Math.min(1, max / Math.max(img.width, img.height));
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(img.width * r));
    c.height = Math.max(1, Math.round(img.height * r));
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', quality);
  } finally { URL.revokeObjectURL(url); }
}

async function addFiles(files) {
  if (!isAdmin) return;
  const arr = [...files].filter((f) => f.type.startsWith('image/'));
  if (!arr.length) return;
  toast(`正在把 ${arr.length} 张回忆挂上树…`);
  photos = photos.filter((p) => !p.gen);
  for (const f of arr) {
    try { photos.push({ src: await fileToDataURL(f), caption: f.name.replace(/\.[^.]+$/, '').slice(0, 14) }); } catch {}
  }
  storeUserPhotos();
  await rebuildCards();
  if (!$('#galleryModal').classList.contains('hidden')) renderGallery();
  spawnFirework(0, 2.2, 0, 90);
  toast('照片已挂上圣诞树 ✨');
}
$('#btnUpload').onclick = () => { if (isAdmin) $('#file').click(); };
$('#file').onchange = (e) => { addFiles(e.target.files); e.target.value = ''; };
addEventListener('dragover', (e) => { if (isAdmin) e.preventDefault(); });
addEventListener('drop', (e) => { if (!isAdmin) return; e.preventDefault(); if (e.dataTransfer?.files?.length) addFiles(e.dataTransfer.files); });

/* =========================================================================
 *  模式切换 & 交互射线拾取
 * ========================================================================= */
let mode = 'tree', mix = 0, targetMix = 0;
let openingClean = false;
/* 星河星云柔光组：连续螺旋星云光带网格（绝无圆饼光斑）+ 一颗柔和银核，与粒子同倾角同转速 */
const galaxyCoreGlow = (() => {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowTexture('rgba(255,236,244,1)', 'rgba(255,120,175,0.38)'),
    color: 0xffc8dc, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, transparent: true, opacity: 0
  }));
  sp.position.set(0, 0.05, 0);
  sp.renderOrder = -1;
  sp.visible = false;
  scene.add(sp);
  return sp;
})();

const galaxyNebula = (() => {
  const outer = new THREE.Group();
  const inner = new THREE.Group();
  outer.add(inner);
  treeGroup.add(outer);
  const m = new THREE.Matrix4().makeRotationZ(GAL_ROLL_RAD).multiply(new THREE.Matrix4().makeRotationX(GAL_TILT_RAD));
  outer.quaternion.setFromRotationMatrix(m);

  const armMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uFade: { value: 0 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `
      uniform float uTime, uFade; varying vec2 vUv;
      void main(){
        float u = vUv.x, v = vUv.y;
        float crossA = exp(-pow(max((v - 0.5) * 4.4, 0.0), 2.0));
        float ends = smoothstep(0.0, 0.14, u) * (1.0 - smoothstep(0.62, 1.0, u));
        float flow = 0.72 + 0.28 * sin(u * 36.0 - uTime * 1.5);
        vec3 cIn = vec3(1.0, 0.80, 0.50), cMid = vec3(1.0, 0.46, 0.68), cOut = vec3(0.84, 0.44, 0.78);
        vec3 col = u < 0.42 ? mix(cIn, cMid, smoothstep(0.05, 0.42, u)) : mix(cMid, cOut, smoothstep(0.42, 0.95, u));
        gl_FragColor = vec4(col * crossA * ends * flow * uFade * 0.045, 1.0);
      }`,
  });

  const segs = 160;
  const mainBranches = [0, 2];
  for (let mi = 0; mi < 2; mi++) {
    const branch = mainBranches[mi];
    const pos = new Float32Array((segs + 1) * 2 * 3), uv = new Float32Array((segs + 1) * 2 * 2), idx = [];
    for (let i = 0; i <= segs; i++) {
      const u = i / segs;
      const rDisk = 0.30 + u * 5.10, r = rDisk * GAL_UNIT;
      const a = galaxyArmAngle(rDisk, branch);
      const cx = Math.cos(a) * r, cy = Math.sin(a) * r;
      const rDisk2 = rDisk + 0.02, r2 = rDisk2 * GAL_UNIT, a2 = galaxyArmAngle(rDisk2, branch);
      let tx = Math.cos(a2) * r2 - cx, ty = Math.sin(a2) * r2 - cy;
      const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
      const nx = -ty, ny = tx;
      const hw = (0.36 + 0.045 * rDisk) * GAL_UNIT * 1.9;
      const vi = i * 6;
      pos[vi] = cx + nx * hw; pos[vi + 1] = cy + ny * hw; pos[vi + 2] = 0;
      pos[vi + 3] = cx - nx * hw; pos[vi + 4] = cy - ny * hw; pos[vi + 5] = 0;
      uv[i * 4] = u; uv[i * 4 + 1] = 0; uv[i * 4 + 2] = u; uv[i * 4 + 3] = 1;
      if (i < segs) {
        const b = i * 2;
        idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    g.setIndex(idx);
    const mesh = new THREE.Mesh(g, armMat);
    mesh.frustumCulled = false;
    inner.add(mesh);
  }
  const coreGlow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowTexture('rgba(255,228,178,0.9)', 'rgba(255,150,190,0)'), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0,
  }));
  coreGlow.scale.setScalar(3.4);
  outer.add(coreGlow);
  outer.visible = false;
  return { outer, inner, armMat, coreGlow };
})();

/* ---------- 爱心专属：两条倾斜星轨光环 + 环绕星尘（仿参考图） ---------- */
/* ---------- 星河 B 专用：两条柔和暗尘埃河（贴合银河带的局部坐标，随星河淡入） ---------- */
const galaxyDust = (() => {
  const u = 27 * Math.PI / 180, du = new THREE.Vector3(Math.cos(u), Math.sin(u), 0), dv = new THREE.Vector3(-Math.sin(u), Math.cos(u), 0);
  const m = new THREE.Matrix4().makeBasis(du, dv, new THREE.Vector3(0, 0, 1));
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: false, blending: THREE.NormalBlending,
    uniforms: { uAlpha: { value: 0 } },
    vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec2 vP; uniform float uAlpha;
      void main(){
        float uu = vP.x, vv = vP.y;
        float l1 = 0.36 + 0.42 * sin(uu * 0.42) + 0.15 * sin(uu * 0.9 + 1.2);
        float l2 = -0.68 + 0.34 * cos(uu * 0.36) + 0.12 * sin(uu * 0.8 + 0.5);
        float a1 = exp(-pow((vv - l1) / 0.34, 2.0));
        float a2 = exp(-pow((vv - l2) / 0.25, 2.0)) * 0.72;
        float len = smoothstep(12.5, 7.5, abs(uu)) * smoothstep(6.5, 3.0, abs(uu) * 0.4);
        float a = max(a1, a2) * uAlpha * 0.92 * (0.85 + 0.15 * sin(uu * 1.7));
        gl_FragColor = vec4(0.055, 0.022, 0.075, a);
      }`,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(28, 18), mat);
  mesh.quaternion.setFromRotationMatrix(m);
  mesh.position.set(0, 0.35, 0.9);
  mesh.renderOrder = 5;
  mesh.frustumCulled = false;
  mesh.visible = false;
  scene.add(mesh);
  return mesh;
})();

const heartOrbit = (() => {
  const grp = new THREE.Group();
  grp.position.set(0, 0.40, 0);
  treeGroup.add(grp);
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uOpacity: { value: 0 }, uPR: { value: currentPR } },
    vertexShader: /* glsl */`
      attribute vec3 aColor; attribute float aSize; attribute float aPhase;
      uniform float uTime, uPR;
      varying vec3 vColor; varying float vA;
      void main(){
        vColor = aColor;
        float tw = 0.62 + 0.38 * sin(uTime * (1.5 + aPhase * 3.2) + aPhase * 60.0);
        vA = 0.55 + 0.45 * tw;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = aSize * uPR * (118.0 / max(1.0, -mv.z)) * (0.82 + 0.30 * tw);
      }`,
    fragmentShader: /* glsl */`
      uniform float uOpacity;
      varying vec3 vColor; varying float vA;
      void main(){
        vec2 c = gl_PointCoord - 0.5;
        float d = length(c);
        if (d > 0.5) discard;
        float soft = 1.0 - smoothstep(0.0, 0.5, d);
        float a = pow(soft, 1.9);
        float hot = 1.0 - smoothstep(0.0, 0.20, d);
        vec3 col = vColor * (a * 1.12) + vec3(1.0, 0.95, 0.98) * hot * 0.30;
        gl_FragColor = vec4(col * vA * uOpacity, 1.0);
      }`,
  });
  const defs = [
    { rx: 4.55, ry: 1.30, n: 4200, tiltX: 1.22, tiltZ: -0.14, yaw: 0.18, spin: 0.19, s: 0.42,
      cols: [[1.0, 0.84, 0.93], [1.0, 0.68, 0.83], [0.84, 0.92, 1.0]] },
    { rx: 3.95, ry: 1.02, n: 3600, tiltX: 1.04, tiltZ: 0.42, yaw: -0.30, spin: -0.26, s: 0.40,
      cols: [[1.0, 0.88, 0.95], [0.90, 0.94, 1.0], [1.0, 0.72, 0.86]] },
  ];
  const rings = [];
  defs.forEach((d) => {
    const pos = new Float32Array(d.n * 3), col = new Float32Array(d.n * 3);
    const siz = new Float32Array(d.n), pha = new Float32Array(d.n);
    for (let i = 0; i < d.n; i++) {
      let a;
      if (Math.random() < 0.62) a = Math.random() * TAU;      // 全程细线星点
      else {                                                  // 几段更亮的星弧
        const cl = [0.35, 2.05, 3.55, 5.15][Math.floor(Math.random() * 4)];
        a = cl + (Math.random() + Math.random() + Math.random() - 1.5) * 0.30;
      }
      const wob = 1 + (Math.random() - 0.5) * 0.04;
      pos[i * 3] = Math.cos(a) * d.rx * wob;
      pos[i * 3 + 1] = 0;
      pos[i * 3 + 2] = Math.sin(a) * d.ry * wob;
      const c = d.cols[Math.floor(Math.random() * d.cols.length)];
      const br = 0.58 + Math.random() * 0.55;
      col[i * 3] = c[0] * br; col[i * 3 + 1] = c[1] * br; col[i * 3 + 2] = c[2] * br;
      siz[i] = rand(0.34, 0.95) * d.s * (Math.random() < 0.04 ? 2.2 : 1.0);
      pha[i] = Math.random();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
    g.setAttribute('aSize', new THREE.BufferAttribute(siz, 1));
    g.setAttribute('aPhase', new THREE.BufferAttribute(pha, 1));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 8);
    const pts = new THREE.Points(g, mat);
    pts.frustumCulled = false;
    pts.renderOrder = 2;
    const holder = new THREE.Group();
    holder.rotation.order = 'ZXY';
    holder.rotation.x = d.tiltX;
    holder.rotation.z = d.tiltZ;
    holder.rotation.y = d.yaw;
    holder.add(pts);
    grp.add(holder);
    rings.push({ holder, spin: d.spin });
  });
  /* 环绕漂浮的小星尘（散布在爱心周围，不随环转动） */
  {
    const n = 460;
    const pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
    const siz = new Float32Array(n), pha = new Float32Array(n);
    const dustCols = [[1.0, 0.82, 0.92], [0.92, 0.95, 1.0], [1.0, 0.92, 0.90]];
    for (let i = 0; i < n; i++) {
      const u = Math.random() * 2 - 1, th = Math.random() * TAU;
      const s = Math.sqrt(1 - u * u), r = 3.1 + Math.pow(Math.random(), 0.75) * 3.6;
      pos[i * 3] = Math.cos(th) * s * r;
      pos[i * 3 + 1] = u * r * 0.66;
      pos[i * 3 + 2] = Math.sin(th) * s * r * 0.72;
      const c = dustCols[Math.floor(Math.random() * dustCols.length)];
      const br = 0.45 + Math.random() * 0.55;
      col[i * 3] = c[0] * br; col[i * 3 + 1] = c[1] * br; col[i * 3 + 2] = c[2] * br;
      siz[i] = rand(0.26, 0.74) * (Math.random() < 0.04 ? 1.8 : 1.0);
      pha[i] = Math.random();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
    g.setAttribute('aSize', new THREE.BufferAttribute(siz, 1));
    g.setAttribute('aPhase', new THREE.BufferAttribute(pha, 1));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 8);
    const pts = new THREE.Points(g, mat);
    pts.frustumCulled = false;
    pts.renderOrder = 2;
    grp.add(pts);
  }
  grp.visible = false;
  return { grp, mat, rings };
})();

const _eHeart = new THREE.Euler(), _qCurve = new THREE.Quaternion();
let galaxyMix = 0;
let heartMix = 0, targetHeart = 0;
let heartAlign = null;
let heartLoose = 0;
let growAnim = null;
function startGrow(from, to, dur) {
  if (Math.abs(from - to) < 0.02) { mix = to; growAnim = null; return; }
  growAnim = { from, to, dur, t0: time };
}
/* 星河形态照片与礼盒的安全落位：按当前视角屏幕比例排开，不重叠不出画，深度落在星尘层内被包裹 */
function screenToGalaxyLocal(fx, fy, dzOff = 0) {
  treeGroup.updateMatrixWorld(true);
  const n = camera.position.clone().sub(new THREE.Vector3(0, 0.35, 0)).normalize();
  const ray = new THREE.Vector3(fx * 2 - 1, -(fy * 2 - 1), 0.5).unproject(camera).sub(camera.position).normalize();
  const t = -(camera.position.dot(n)) / ray.dot(n);
  const wp = camera.position.clone().addScaledVector(ray, t);
  // 在局部 z 方向做微小深度错落，让前后都有星尘粒子
  wp.addScaledVector(n, dzOff);
  return treeGroup.worldToLocal(wp);
}
const GAL_CARD_SCREEN = [[0.16, 0.31], [0.44, 0.27], [0.80, 0.30], [0.24, 0.46], [0.70, 0.44], [0.15, 0.60], [0.45, 0.57], [0.84, 0.57]];
const GAL_GIFT_SCREEN = [[0.23, 0.68], [0.50, 0.71], [0.77, 0.68]];
function updateGalaxyScatterPositions() {
  for (let i = 0; i < cards.length; i++) {
    const p = GAL_CARD_SCREEN[i % GAL_CARD_SCREEN.length];
    cards[i].userData.scatterPos = screenToGalaxyLocal(p[0], p[1], ((i % 3) - 1) * 0.22);
  }
  for (let i = 0; i < giftBoxes.length; i++) {
    const p = GAL_GIFT_SCREEN[i % GAL_GIFT_SCREEN.length];
    giftBoxes[i].userData.scatterPos = screenToGalaxyLocal(p[0], p[1], ((i % 2) ? -0.12 : 0.16));
  }
}
function setMode(m, silent) {
  if (m !== 'tree' && m !== 'galaxy' && m !== 'heart') return;
  const prev = mode;
  mode = m;
  targetMix = m === 'galaxy' ? 1 : 0;
  targetHeart = m === 'heart' ? 1 : 0;
  if (m === 'heart' && prev !== 'heart') {
    /* 初次切入爱心：以 1.1 秒温柔转到正面；之后不再锁定，可自由拖拽视角旋转 */
    const camAz = Math.atan2(camera.position.x, camera.position.z);
    const from = treeGroup.rotation.y;
    heartAlign = { from, to: Math.round((from - camAz) / TAU) * TAU + camAz, t0: time };
  } else if (m !== 'heart') {
    heartAlign = null;
  }
  $$('.nav button').forEach((b) => b.classList.toggle('active', b.dataset.tab === m));
  $('#slogan').textContent = m === 'galaxy' ? '回忆散落，化作漫天星河' : m === 'heart' ? '把心动的瞬间，都给你' : '让星树，陪伴聚散';
  if (m === 'tree') {
    /* 从星河 / 开场星云 → 圣诞树：自下而上螺旋生长 */
    if (prev !== 'tree' && prev !== 'heart' && mix > 0.08) startGrow(mix, 0, 6.8);
  } else {
    growAnim = null;
  }
  if (!silent) toast(CFG.lang === 'fr' ? (m === 'galaxy' ? '✦ Les étoiles se répandent en galaxie' : m === 'heart' ? '❤ Les étoiles forment un cœur' : '🎄 Le sapin de Noël s’illumine') : (m === 'galaxy' ? '✦ 星光散作星河' : m === 'heart' ? '❤ 星光凝成一颗心' : '🎄 星光长成圣诞树'), 1400);
}
$$('.nav button').forEach((b) => {
  b.onclick = () => {
    const t = b.dataset.tab;
    if (t === 'tree' || t === 'galaxy' || t === 'heart') setMode(t);
    else if (t === 'gallery') openGallery();
    else if (t === 'share') openShare();
  };
});
canvas.addEventListener('dblclick', () => setMode(mode === 'tree' ? 'galaxy' : 'tree'));

const raycaster = new THREE.Raycaster(), pointer = new THREE.Vector2();
let downPos = null, downGift = null;
function pickCard(e) {
  pointer.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  raycaster.setFromCamera(pointer, camera);
  const vis = cards.filter((c) => c.visible);
  const hit = raycaster.intersectObjects(vis, false)[0];
  return hit ? hit.object : null;
}
canvas.addEventListener('pointerdown', (e) => { downPos = [e.clientX, e.clientY]; downGift = pickLuckyGift(e); });
const _giftW = new THREE.Vector3(), _gTreeW = new THREE.Vector3(), _gCamOff = new THREE.Vector3(), _gRel = new THREE.Vector3();
function pickLuckyGift(e) {
  pointer.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  raycaster.setFromCamera(pointer, camera);
  const vis = giftBoxes.filter((g) => g.visible && !g.userData.opened);
  if (!vis.length) return null;
  const hits = raycaster.intersectObjects(vis, true);
  for (const h of hits) {
    let o = h.object;
    while (o && !giftBoxes.includes(o)) o = o.parent;
    if (o && o.userData && o.userData.boxId !== undefined) return o;
  }
  /* 兜底命中：树一直在慢慢转、手机手指也容易点偏；按“当前屏幕位置”找最近的正向礼盒 */
  const touch = e.pointerType === 'touch' || e.pointerType === 'pen';
  const R = clamp(innerWidth * 0.125, 48, 76) + (touch ? 10 : 0);
  treeGroup.getWorldPosition(_gTreeW);
  _gCamOff.copy(camera.position).sub(_gTreeW);
  let best = null, bestD = R;
  for (const g of vis) {
    g.getWorldPosition(_giftW);
    _gRel.copy(_giftW).sub(_gTreeW);
    if (mode === 'tree' && _gRel.dot(_gCamOff) < 0) continue;   // 仅树模式下跳过被树挡住的背面礼盒；星河/爱心里的礼盒都可见
    _giftW.project(camera);
    const sx = (_giftW.x * 0.5 + 0.5) * innerWidth;
    const sy = (-_giftW.y * 0.5 + 0.5) * innerHeight;
    const d = Math.hypot(sx - e.clientX, sy - e.clientY);
    if (d < bestD) { bestD = d; best = g; }
  }
  return best;
}
canvas.addEventListener('pointerup', (e) => {
  const d0 = downPos; downPos = null;
  if (!d0) return;
  /* 手机手指轻点会有 1~2mm 抖动：触摸放宽到 16px，鼠标保持 7px */
  const tol = e.pointerType === 'touch' || e.pointerType === 'pen' ? 16 : 7;
  if (Math.hypot(e.clientX - d0[0], e.clientY - d0[1]) > tol) return;
  /* interactive: true 时点击礼盒触发抽奖转盘；false/未传时为纯展示模式（礼盒不响应），照片始终可点开大图 */
  if (pickLetterEnvelope(e)) return;
  if (INTERACTIVE_GIFT) {
    const hg = downGift || pickLuckyGift(e);
    downGift = null;
    if (hg) { if (window.XW && window.XW.clickBox) window.XW.clickBox(hg.userData.boxId); return; }
  } else {
    downGift = null;
  }
  const c = pickCard(e); if (c) openLightbox(c.userData.idx);
});
canvas.addEventListener('pointercancel', () => { downPos = null; downGift = null; });
window.addEventListener('blur', () => { downPos = null; downGift = null; });
canvas.addEventListener('pointermove', (e) => {
  if (e.buttons) return;
  hoveredGift = null;
  hoveredCard = pickCard(e);
  if (isLetterInteractive()) {
    pointer.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
    if (raycaster.intersectObject(letterMesh, false).length) { canvas.style.cursor = 'pointer'; return; }
  }
  canvas.style.cursor = hoveredCard ? 'pointer' : 'grab';
});

/* ---------- 礼物版：礼盒与转盘联动 / 调试接口 ---------- */
function giftById(boxId) { return giftBoxes.find((b) => b.userData.boxId === boxId); }
window.__starlightOnBoxHop = (boxId) => {
  const g = giftById(boxId);
  if (g) g.userData.hop = 1;
};
/* 点开礼盒：礼盒飞近镜头、放大、旋转并掀开盒盖（由 XW 在合适时机淡入转盘） */
window.__starlightOpenGift = (boxId) => {
  const g = giftById(boxId);
  if (!g) return;
  g.userData.opening = true;
  g.userData.openT = 0;
  g.userData.hop = 0.25;
  g.userData.burstFired = false;
};
/* 未抽奖就关闭转盘层：礼盒合盖并慢速归位 */
window.__starlightCancelGift = (boxId) => {
  const g = giftById(boxId);
  if (g) g.userData.opening = false;
};
window.__starlightOnBoxOpened = (boxId) => {
  const g = giftById(boxId);
  if (g) { g.userData.opened = true; g.userData.opening = false; g.visible = false; }
  try { celebrateFireworks(); } catch (err) {}
};
window.__starlightResetGifts = () => {
  giftBoxes.forEach((g) => {
    const u = g.userData;
    u.opened = false; u.opening = false; u.openT = 0; u.appearSmooth = 1; u.landed = true; u.hop = 0;
  });
};
window.__starlightApplyOpened = () => {
  const opened = (window.XW && window.XW._state && window.XW._state.opened) || [];
  giftBoxes.forEach((g) => {
    if (opened.indexOf(g.userData.boxId) >= 0) { g.userData.opened = true; g.userData.opening = false; g.visible = false; }
  });
};
window.__starlightGiftScreen = () => giftBoxes.map((g) => {
  const w = new THREE.Vector3();
  g.getWorldPosition(w);
  const v = w.project(camera);
  return { id: g.userData.boxId, x: (v.x * 0.5 + 0.5) * innerWidth, y: (-v.y * 0.5 + 0.5) * innerHeight, visible: g.visible && !g.userData.opened, ot: +g.userData.openT.toFixed(2), opening: g.userData.opening };
});

/* =========================================================================
 *  相册 / 拍立得大图弹窗
 * ========================================================================= */
function openModal(id) { $(id).classList.remove('hidden'); }
function closeModal(id) {
  $(id).classList.add('hidden');
  if (id === '#letterModal') { clearTimeout(letterTypeTimer); clearInterval(letterTypeTimer); }
}
$$('.modal').forEach((m) => m.addEventListener('click', (e) => {
  if (e.target === m || e.target.hasAttribute('data-close')) {
    m.classList.add('hidden');
    if (m.id === 'lightbox') saveCaption();
    if (m.id === 'letterModal') { clearTimeout(letterTypeTimer); clearInterval(letterTypeTimer); }
  }
}));

function renderGallery() {
  const grid = $('#grid'); grid.innerHTML = '';
  const descEl = $('#galleryDesc');
  if (descEl) {
    descEl.textContent = CFG.lang === 'fr'
      ? 'Touchez une photo pour l’agrandir ou l’enregistrer.'
      : (isAdmin
        ? '这些照片会化作拍立得挂在圣诞树上。点击可查看、改字或保存拍立得卡片；右上角 × 删除。'
        : '点击卡片可放大查看回忆或保存拍立得纪念卡。');
  }
  photos.forEach((p, i) => {
    const d = document.createElement('div'); d.className = 'thumb'; d.style.setProperty('--r', `${rand(-3.5, 3.5)}deg`);
    const canDel = isAdmin && !p.gen;
    d.innerHTML = `<img src="${p.src}" alt="" /><p></p>${canDel ? '<button class="del" title="删除">×</button>' : ''}`;
    d.querySelector('p').textContent = p.caption || '';
    if (p.faceSticker) { const si = document.createElement('img'); si.src = PHOTO_STICKER_URL; si.alt = ''; si.className = 'cap-sticker'; d.querySelector('p').appendChild(document.createTextNode(' ')); d.querySelector('p').appendChild(si); }
    d.onclick = (e) => {
      if (isAdmin && e.target.classList.contains('del')) {
        e.stopPropagation(); photos.splice(i, 1);
        if (!photos.length) photos = makeDefaultPhotos();
        storeUserPhotos(); rebuildCards(); renderGallery(); return;
      }
      openLightbox(i);
    };
    grid.appendChild(d);
  });
  if (isAdmin) {
    const add = document.createElement('div'); add.className = 'thumb add'; add.textContent = '＋ 添加照片';
    add.onclick = () => $('#file').click(); grid.appendChild(add);
  }
}
function openGallery() { renderGallery(); openModal('#galleryModal'); }

let lbIndex = -1;
function openLightbox(i) {
  if (!photos.length) return;
  lbIndex = (i + photos.length) % photos.length;
  const p = photos[lbIndex];
  $('#lbImg').src = p.src;
  const capInput = $('#lbCap');
  capInput.value = p.caption || '';
  capInput.style.display = p.caption ? '' : 'none';
  capInput.readOnly = !isAdmin;
  capInput.placeholder = isAdmin ? '写一句回忆注脚…' : '';
  const pol = $('#lightbox .polaroid'); pol.style.animation = 'none'; void pol.offsetWidth; pol.style.animation = '';
  openModal('#lightbox');
}
function saveCaption() {
  if (!isAdmin || lbIndex < 0 || !photos[lbIndex]) return;
  const v = $('#lbCap').value.trim();
  if (v !== (photos[lbIndex].caption || '')) {
    photos[lbIndex].caption = v; storeUserPhotos(); rebuildCards();
    if (!$('#galleryModal').classList.contains('hidden')) renderGallery();
  }
}
$('#lbPrev').onclick = (e) => { e.stopPropagation(); saveCaption(); openLightbox(lbIndex - 1); };
$('#lbNext').onclick = (e) => { e.stopPropagation(); saveCaption(); openLightbox(lbIndex + 1); };
$('#lbCap').addEventListener('keydown', (e) => { if (e.key === 'Enter') { saveCaption(); e.target.blur(); } e.stopPropagation(); });
$('#lbSave').onclick = async (e) => {
  e.stopPropagation(); saveCaption();
  const p = photos[lbIndex]; if (!p) return;
  try {
    const img = await loadImage(p.src);
    const c = renderPolaroidCanvas(img, p.caption);
    c.toBlob((b) => downloadBlob(b, `星光回忆-${p.caption || lbIndex + 1}.png`), 'image/png');
  } catch { toast('保存失败'); }
};

/* =========================================================================
 *  参数面板
 * ========================================================================= */
const fmt = {
  size: (v) => v.toFixed(2), count: (v) => v, speed: (v) => v.toFixed(2),
  bloom: (v) => v.toFixed(2), spread: (v) => v.toFixed(2), snowAmt: (v) => `${Math.round(v * 100)}%`,
};
const sliderIds = { size: 'size', count: 'countR', speed: 'speed', bloom: 'bloom', spread: 'spread', snowAmt: 'snowAmt' };
const checkKeys = CHECK_KEYS;
let rebuildTimer;

function syncVisitorUI() {
  const tabGal = $('#tabGallery');
  if (tabGal) tabGal.classList.toggle('hidden', !isAdmin && !S.photos);
}

function applySettings(rebuild) {
  particleMat.uniforms.uSize.value = S.size;
  particleMat.uniforms.uTwinkle.value = S.lights ? 1 : 0;
  particleMat.uniforms.uGarland.value = S.garland ? 1 : 0;
  particleMat.uniforms.uSpread.value = S.spread;
  bloomPass.strength = S.bloom;
  snow.visible = S.snow && S.snowAmt > 0;
  snow.geometry.setDrawRange(0, Math.floor(SNOW_MAX * S.snowAmt));
  sky.visible = S.stars;
  giftBoxes.forEach((g) => { g.visible = S.gifts; });
  if (gesture.on) $('#cam').classList.toggle('hidden', !S.camView);
  if (rebuild) { clearTimeout(rebuildTimer); rebuildTimer = setTimeout(() => buildTree(S.count), 220); }
  syncVisitorUI();
  if (isAdmin) save('xmasTree.settings', S);
}
function syncPanel() {
  for (const [k, id] of Object.entries(sliderIds)) { $('#' + id).value = S[k]; $('#v-' + k).textContent = fmt[k](S[k]); }
  for (const k of checkKeys) $('#' + k).checked = !!S[k];
}
for (const [k, id] of Object.entries(sliderIds)) {
  $('#' + id).addEventListener('input', (e) => {
    if (!isAdmin) return;
    S[k] = +e.target.value; $('#v-' + k).textContent = fmt[k](S[k]);
    applySettings(k === 'count');
  });
}
for (const k of checkKeys) {
  $('#' + k).addEventListener('change', (e) => { if (!isAdmin) return; S[k] = e.target.checked; applySettings(); });
}
$('#btnReset').onclick = () => {
  if (!isAdmin) return;
  const prevTheme = S.theme;
  Object.assign(S, DEFAULTS, { v: SETTINGS_VER });
  syncPanel();
  applyTheme(S.theme, prevTheme === S.theme);
  applySettings(false);
  toast('已恢复默认参数');
};
function toggleClean() {
  document.body.classList.toggle('clean');
  if (document.body.classList.contains('clean')) toast('纯净模式：按 H 键或点击屏幕右上角恢复', 2500);
}
$('#btnClean').onclick = toggleClean;
let panelOpen = !isMobile;
function setPanel(open) {
  panelOpen = open;
  $('#panel').classList.toggle('collapsed', !open);
  $('#btnPanel').textContent = open ? '隐藏面板' : '参数面板';
}
$('#btnPanel').onclick = () => setPanel(!panelOpen);
setPanel(panelOpen);
syncPanel();

addEventListener('keydown', (e) => {
  /* 礼物版：管理快捷键已移除 */
  if (e.target.matches('input,textarea')) return;
  if (e.key === 'h' || e.key === 'H') toggleClean();
  if (e.key === ' ') { e.preventDefault(); setMode(mode === 'tree' ? 'galaxy' : 'tree'); }
  if (e.key === 'f' || e.key === 'F') celebrateFireworks();
  if (e.key === 'Escape') $$('.modal').forEach((m) => m.classList.add('hidden'));
  if (!$('#lightbox').classList.contains('hidden')) {
    if (e.key === 'ArrowLeft') { saveCaption(); openLightbox(lbIndex - 1); }
    if (e.key === 'ArrowRight') { saveCaption(); openLightbox(lbIndex + 1); }
  }
});
/* ---------- 管理员进入、退出与口令修改逻辑 ---------- */
let adminModalMode = 'unlock';
function setAdminMode(flag, notify = false) {
  isAdmin = !!flag;
  document.body.classList.toggle('is-admin', isAdmin);
  sSet('xmasTree.adminSession', isAdmin ? '1' : null);
  const lockBtn = $('#btnAdminLock');
  if (lockBtn) {
    lockBtn.textContent = isAdmin ? '🔓' : '🔒';
    lockBtn.title = isAdmin ? '退出管理员（预览访客页）' : '管理员设置';
  }
  if (isAdmin) {
    setPanel(!isMobile);
    syncPanel();
    if (!STANDALONE && photos.length && photos.every((p) => p.gen)) {
      const savedPhotos = load('xmasTree.photos', []);
      if (savedPhotos.length) { photos = savedPhotos; rebuildCards(); }
    }
  } else {
    closeModal('#shareModal');
  }
  syncVisitorUI();
  if (!$('#galleryModal').classList.contains('hidden')) renderGallery();
  if (notify) {
    toast(isAdmin ? '🔓 已进入管理员模式，可调整参数、照片与分享设置' : '👁 已切换为访客只读视角（分享后对方看到的效果）', 2800);
  }
}

function openAdminPrompt(modeType = 'unlock') {
  adminModalMode = modeType;
  const isChange = modeType === 'change';
  $('#adminModalTitle').textContent = isChange ? '🔑 修改管理员口令' : '🔒 管理员验证';
  $('#adminModalDesc').textContent = isChange
    ? '设置新的管理员口令（至少 4 位）。修改后本机与新导出的独立文件将使用新口令。'
    : '输入管理员口令以解锁星光参数设置、主题切换、照片管理与分享配置。';
  $('#adminPwdLabel').textContent = isChange ? '新管理员口令' : '管理员口令';
  $('#btnAdminConfirm').textContent = isChange ? '保存新口令' : '解锁管理后台';
  const inp = $('#adminPwdInput');
  inp.value = '';
  inp.placeholder = isChange ? '输入至少 4 位新口令' : '请输入管理员口令';
  openModal('#adminModal');
  setTimeout(() => inp.focus(), 60);
}

function submitAdminModal() {
  const val = ($('#adminPwdInput').value || '').trim();
  if (adminModalMode === 'change') {
    if (val.length < 4) { toast('新口令请至少输入 4 个字符'); return; }
    save('xmasTree.adminHash', hashPasscode(val));
    closeModal('#adminModal');
    toast('✅ 管理员口令已更新！');
    return;
  }
  if (!val) { toast('请输入管理员口令'); return; }
  if (hashPasscode(val) === getActiveAdminHash()) {
    closeModal('#adminModal');
    setAdminMode(true, true);
  } else {
    toast('口令不正确，仅管理员可修改设置');
    $('#adminPwdInput').select();
  }
}

$('#btnAdminConfirm').onclick = submitAdminModal;
$('#adminPwdInput').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') { e.preventDefault(); submitAdminModal(); }
  e.stopPropagation();
});
const _alBtn = $('#btnAdminLock'); /* 礼物版：管理入口按钮已移除 */
if (_alBtn) _alBtn.onclick = () => { if (isAdmin) setAdminMode(false, true); else openAdminPrompt('unlock'); };
$('#btnExitAdmin').onclick = () => setAdminMode(false, true);
$('#btnChangePwd').onclick = () => { if (isAdmin) openAdminPrompt('change'); };

// 支持在手机/电脑上连续点击 3 次副标题唤起管理员验证（不干扰普通访客）
function bindTripleTap(el) {
  if (!el) return;
  let taps = 0, timer = null;
  el.addEventListener('click', () => {
    taps++;
    clearTimeout(timer);
    if (taps >= 3) {
      taps = 0;
      if (isAdmin) setAdminMode(false, true);
      else openAdminPrompt('unlock');
    } else {
      timer = setTimeout(() => { taps = 0; }, 800);
    }
  });
}
/* 礼物版：管理入口已移除，不绑定三连击 */

// 启动时：分享链接/导出礼物文件强制以纯净访客视角打开；仅在管理参数或非分享编辑态恢复会话
if (!isSharedView && (CFG.defaultAdminOpen || sGet('xmasTree.adminSession') === '1')) {
  setAdminMode(true, false);
} else if (params.has('admin')) {
  if (sGet('xmasTree.adminSession') === '1') setAdminMode(true, false);
  else setTimeout(() => openAdminPrompt('unlock'), 400);
} else {
  setAdminMode(false, false);
}

/* =========================================================================
 *  AI 手势识别（MediaPipe Hands · 国内 CDN + 本地双源自动降级）
 * ========================================================================= */
const gesture = {
  on: false, hands: null, stream: null, busy: false, lastT: -1,
  current: 'none', pending: 'none', streak: 0, handX: 0, spin: 0,
  lastAction: 0, seen: false,
};
const video = $('#video'), hc = $('#handCanvas'), hctx = hc.getContext('2d');
const HAND_LINKS = [
  [0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12], [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [17, 18], [18, 19], [19, 20], [0, 17],
];

function loadScript(src, timeoutMs = 12000) {
  return new Promise((res, rej) => {
    const s = document.createElement('script');
    const timer = setTimeout(() => { s.remove(); rej(new Error('timeout')); }, timeoutMs);
    s.src = src; s.crossOrigin = 'anonymous';
    s.onload = () => { clearTimeout(timer); res(); };
    s.onerror = (err) => { clearTimeout(timer); s.remove(); rej(err); };
    document.head.appendChild(s);
  });
}

async function initHandsEngine() {
  const isLocal = /^(localhost|127\.|192\.168\.|10\.)/.test(location.hostname);
  const candidates = [];
  if (!STANDALONE && location.protocol !== 'file:' && isLocal) candidates.push('./vendor/hands');
  candidates.push(...HANDS_CDNS);
  if (!STANDALONE && location.protocol !== 'file:' && !isLocal) candidates.push('./vendor/hands');
  let lastErr;
  for (const base of candidates) {
    try {
      if (!window.Hands) await loadScript(`${base}/hands.js`);
      const h = new window.Hands({ locateFile: (file) => `${base}/${file}` });
      h.setOptions({ maxNumHands: 1, modelComplexity: 0, minDetectionConfidence: 0.6, minTrackingConfidence: 0.55 });
      h.onResults(onHandResults);
      await h.initialize();
      return h;
    } catch (e) { lastErr = e; }
  }
  throw lastErr || new Error('无法加载手势识别模型');
}

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, (a.z - b.z) * 0.45);
function classifyHand(lm) {
  const palm = dist(lm[0], lm[9]) || 1e-3;
  const dIdx = dist(lm[8], lm[0]) / palm;
  const dMid = dist(lm[12], lm[0]) / palm;
  const dRng = dist(lm[16], lm[0]) / palm;
  const dPnk = dist(lm[20], lm[0]) / palm;
  const avg = (dIdx + dMid + dRng + dPnk) / 4;
  const pinch = dist(lm[4], lm[8]) / palm;

  if (pinch < 0.33 && (dMid + dRng + dPnk) / 3 > 1.42) return 'pinch';
  if (dIdx > 1.55 && dMid > 1.55 && dRng < 1.28 && dPnk < 1.25) return 'victory';
  if (avg < 1.26) return 'fist';
  if (avg > 1.66) return 'open';
  return 'none';
}
const FR_GESTURE_TEXT = {
  fist: '✊ Rassembler en arbre', open: '🖐 Disperser en galaxie', pinch: '👌 Voir les souvenirs', victory: '✌️ Feux d’artifice', none: '✋ Main détectée, faites un geste'
};
const GESTURE_TEXT = {
  fist: '✊ 握拳 · 星光汇聚成树',
  open: '🖐 张开 · 散作漫天星河',
  pinch: '👌 捏合 · 翻看回忆照片',
  victory: '✌️ 比耶 · 绽放许愿星火',
  none: '✋ 已捕捉手部，请做手势',
};

function onHandResults(res) {
  if (!gesture.on) return;
  if (hc.width !== video.videoWidth && video.videoWidth > 0) {
    hc.width = video.videoWidth; hc.height = video.videoHeight;
  }
  hctx.clearRect(0, 0, hc.width, hc.height);
  const lm = res?.multiHandLandmarks?.[0];
  if (!lm) {
    gesture.seen = false; gesture.handX = 0;
    $('#camStatus').textContent = CFG.lang === 'fr' ? 'Placez votre main devant la caméra ✋' : '把手放到镜头前 ✋';
    return;
  }
  gesture.seen = true;
  hctx.lineWidth = 2.8; hctx.strokeStyle = 'rgba(246,230,162,.86)';
  for (const [a, b] of HAND_LINKS) {
    hctx.beginPath(); hctx.moveTo(lm[a].x * hc.width, lm[a].y * hc.height);
    hctx.lineTo(lm[b].x * hc.width, lm[b].y * hc.height); hctx.stroke();
  }
  hctx.fillStyle = '#86e3a0';
  for (const p of lm) { hctx.beginPath(); hctx.arc(p.x * hc.width, p.y * hc.height, 3.8, 0, 7); hctx.fill(); }

  const g = classifyHand(lm);
  if (g === gesture.pending) gesture.streak++; else { gesture.pending = g; gesture.streak = 0; }
  const now = performance.now();
  if (gesture.streak >= 3 && g !== gesture.current) {
    gesture.current = g;
    if (g === 'fist' && mode !== 'tree') setMode('tree');
    if (g === 'open' && mode !== 'galaxy') setMode('galaxy');
    if (g === 'pinch' && now - gesture.lastAction > 1350) {
      gesture.lastAction = now;
      if ($('#lightbox').classList.contains('hidden')) openLightbox(frontCardIndex());
      else { saveCaption(); openLightbox(lbIndex + 1); }
    }
    if (g === 'victory' && now - gesture.lastAction > 1500) {
      gesture.lastAction = now;
      celebrateFireworks();
      toast('✌️ 许愿星火绽放 ✨');
    }
  }
  if ((g === 'fist' || g === 'open') && !$('#lightbox').classList.contains('hidden')) closeModal('#lightbox');
  const x = 0.5 - lm[9].x;
  gesture.handX = Math.abs(x) < 0.08 ? 0 : x;
  $('#camStatus').textContent = (CFG.lang === 'fr' ? FR_GESTURE_TEXT : GESTURE_TEXT)[g];
}

async function startGesture() {
  if (!navigator.mediaDevices?.getUserMedia) {
    toast('浏览器限制：本地 file:// 下无法开摄像头，请通过公网 https 链接或双击 启动.bat 使用手势', 4200);
    return;
  }
  const btn = $('#btnGesture'); btn.textContent = CFG.lang === 'fr' ? 'Activation…' : '启动中…';
  $('#cam').classList.toggle('hidden', !S.camView);
  $('#camStatus').textContent = CFG.lang === 'fr' ? 'Autorisation de la caméra…' : '正在请求摄像头权限…';
  try {
    gesture.stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } }, audio: false,
    });
    video.srcObject = gesture.stream; await video.play();
    $('#camStatus').textContent = CFG.lang === 'fr' ? 'Chargement du moteur de gestes…' : '正在加载手势引擎（首次约 5MB）…';
    gesture.hands = gesture.hands || await initHandsEngine();
    gesture.on = true; btn.textContent = CFG.lang === 'fr' ? '✋ Gestes' : '✋ 关闭手势'; btn.classList.add('on');
    $('#camStatus').textContent = '把手放到镜头前 ✋';
    toast('手势已开启：✊ 聚合  🖐 散开  👌 看照片  ✌️ 放烟花', 3200);
  } catch (e) {
    console.error(e); stopGesture();
    toast(e?.name === 'NotAllowedError' ? '未获得摄像头权限，请在浏览器地址栏允许访问' : '手势启动失败：请检查网络或摄像头', 3800);
  }
}
function stopGesture() {
  gesture.on = false; gesture.busy = false;
  gesture.stream?.getTracks().forEach((t) => t.stop()); gesture.stream = null;
  $('#cam').classList.add('hidden');
  const btn = $('#btnGesture'); btn.textContent = CFG.lang === 'fr' ? '✋ Gestes' : '✋ 开启手势'; btn.classList.remove('on');
  hctx.clearRect(0, 0, hc.width, hc.height);
}
$('#btnGesture').onclick = () => (gesture.on ? stopGesture() : startGesture());
$('#camClose').onclick = stopGesture;

function pumpHands() {
  if (!gesture.on || !gesture.hands || gesture.busy || video.readyState < 2 || video.currentTime === gesture.lastT) return;
  gesture.lastT = video.currentTime;
  gesture.busy = true;
  gesture.hands.send({ image: video }).catch(() => {}).finally(() => { gesture.busy = false; });
}

function frontCardIndex() {
  let best = 0, bestScore = -Infinity; const v = new THREE.Vector3();
  cards.forEach((c) => {
    c.getWorldPosition(v); v.project(camera);
    const score = -v.z - Math.abs(v.x) * 1.2;
    if (score > bestScore) { bestScore = score; best = c.userData.idx; }
  });
  return best;
}

/* =========================================================================
 *  多曲目双声部八音盒（WebAudio 合成，零外部音频文件）
 * ========================================================================= */
const NOTE = {
  G3: 196.00, A3: 220.00, B3: 246.94, C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00, A4: 440.00, B4: 493.88,
  C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, F5s: 739.99, G5: 783.99, A5: 880.00, B5: 987.77, C6: 1046.50,
};
const FR_TRACK_NAMES = ['Jingle Bells', 'Joyeux Noël', 'Douce Nuit'];
const TRACKS = [
  {
    title: '铃儿响叮当', beat: 0.30,
    notes: [
      ['E5', 1, 'C4'], ['E5', 1], ['E5', 2, 'G4'], ['E5', 1, 'C4'], ['E5', 1], ['E5', 2, 'G4'],
      ['E5', 1, 'C4'], ['G5', 1, 'E4'], ['C5', 1.5, 'G4'], ['D5', 0.5], ['E5', 4, 'C4'],
      ['F5', 1, 'F4'], ['F5', 1], ['F5', 1.5, 'A4'], ['F5', 0.5], ['F5', 1, 'C4'], ['E5', 1, 'G4'], ['E5', 1], ['E5', 0.5], ['E5', 0.5],
      ['E5', 1, 'D4'], ['D5', 1, 'A4'], ['D5', 1], ['E5', 1], ['D5', 2, 'G4'], ['G5', 2, 'B4'],
      ['E5', 1, 'C4'], ['E5', 1], ['E5', 2, 'G4'], ['E5', 1, 'C4'], ['E5', 1], ['E5', 2, 'G4'],
      ['E5', 1, 'C4'], ['G5', 1, 'E4'], ['C5', 1.5, 'G4'], ['D5', 0.5], ['E5', 4, 'C4'],
      ['F5', 1, 'F4'], ['F5', 1], ['F5', 1, 'A4'], ['F5', 1], ['F5', 1, 'C4'], ['E5', 1, 'G4'], ['E5', 1], ['E5', 0.5], ['E5', 0.5],
      ['G5', 1, 'G4'], ['G5', 1, 'B4'], ['F5', 1, 'D4'], ['D5', 1, 'G4'], ['C5', 4, 'C4'], [null, 2],
    ],
  },
  {
    title: '祝你圣诞快乐', beat: 0.34,
    notes: [
      ['D5', 1, 'G4'], ['G5', 1, 'B4'], ['G5', 0.5], ['A5', 0.5], ['G5', 0.5], ['F5s', 0.5], ['E5', 1, 'C4'], ['E5', 1, 'G4'], ['E5', 1],
      ['A5', 1, 'F4'], ['A5', 0.5], ['B5', 0.5], ['A5', 0.5], ['G5', 0.5], ['F5s', 1, 'D4'], ['D5', 1, 'A4'], ['D5', 1],
      ['B5', 1, 'G4'], ['B5', 0.5], ['C6', 0.5], ['B5', 0.5], ['A5', 0.5], ['G5', 1, 'E4'], ['E5', 1, 'B4'], ['D5', 0.5], ['D5', 0.5],
      ['E5', 1, 'C4'], ['A5', 1, 'D4'], ['F5s', 1, 'A4'], ['G5', 3, 'G4'], [null, 1.5],
    ],
  },
  {
    title: '平安夜', beat: 0.44,
    notes: [
      ['G5', 1.5, 'C4'], ['A5', 0.5], ['G5', 1, 'E4'], ['E5', 3, 'G4'],
      ['G5', 1.5, 'C4'], ['A5', 0.5], ['G5', 1, 'E4'], ['E5', 3, 'G4'],
      ['D5', 2, 'G4'], ['D5', 1, 'B4'], ['B4', 3, 'G3'],
      ['C5', 2, 'C4'], ['C5', 1, 'G4'], ['G4', 3, 'E4'],
      ['A4', 2, 'F4'], ['A4', 1, 'C4'], ['C5', 1.5, 'A4'], ['B4', 0.5], ['A4', 1],
      ['G5', 1.5, 'C4'], ['A5', 0.5], ['G5', 1, 'G4'], ['E5', 3, 'C4'], [null, 2],
    ],
  },
];

const music = { ctx: null, master: null, on: false, timer: null, next: 0, i: 0, track: 0 };
function chime(freq, t, dur, gainMul = 1) {
  if (!freq) return;
  const c = music.ctx, out = c.createGain(); out.connect(music.master);
  out.gain.setValueAtTime(0.0001, t);
  out.gain.linearRampToValueAtTime(0.2 * gainMul, t + 0.012);
  out.gain.exponentialRampToValueAtTime(0.0008, t + dur + 1.35);
  for (const [mul, amp] of [[1, 1], [2, 0.3], [4.02, 0.08]]) {
    const o = c.createOscillator(), g = c.createGain();
    o.type = 'sine'; o.frequency.value = freq * mul; g.gain.value = amp;
    o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 1.45);
  }
}
function scheduleMusic() {
  const tr = TRACKS[music.track];
  while (music.next < music.ctx.currentTime + 0.45) {
    const [mel, beats, bass] = tr.notes[music.i];
    const dur = beats * tr.beat;
    if (mel) chime(NOTE[mel], music.next, dur, 1);
    if (bass) chime(NOTE[bass], music.next, dur * 1.4, 0.48);
    music.next += dur;
    music.i = (music.i + 1) % tr.notes.length;
  }
}
function setMusicPlaying(play) {
  if (!music.ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    music.ctx = new AC();
    music.master = music.ctx.createGain();
    music.master.gain.value = 0.52;
    music.master.connect(music.ctx.destination);
  }
  music.on = play;
  $('#btnMusic').classList.toggle('on', music.on);
  clearInterval(music.timer);
  if (music.on) {
    music.ctx.resume();
    music.next = music.ctx.currentTime + 0.08;
    music.timer = setInterval(scheduleMusic, 100);
  } else {
    music.ctx.suspend();
  }
}
$('#btnMusic').onclick = () => setMusicPlaying(!music.on);
$('#btnSong').onclick = () => {
  music.track = (music.track + 1) % TRACKS.length;
  music.i = 0;
  const _mt = CFG.lang === 'fr' ? (FR_TRACK_NAMES[music.track] || TRACKS[music.track].title) : TRACKS[music.track].title;
  $('#btnSong').textContent = `♫ ${_mt}`;
  if (!music.on) setMusicPlaying(true);
  else music.next = music.ctx.currentTime + 0.08;
  toast(CFG.lang === 'fr' ? `♫ ${_mt}` : `切换八音盒：《${_mt}》`, 1600);
};

/* =========================================================================
 *  8 秒星光短视频录制
 * ========================================================================= */
const rec = { active: false, canvas: null, ctx: null, recorder: null, chunks: [], endAt: 0 };
function startVideoRecord() {
  if (rec.active) return;
  if (typeof MediaRecorder === 'undefined' || !canvas.captureStream) {
    toast('当前浏览器不支持录制视频，建议使用保存祝福海报功能');
    return;
  }
  closeModal('#shareModal');
  const W = Math.min(1280, Math.round(canvas.width / 2) * 2);
  const H = Math.min(1280, Math.round(canvas.height / 2) * 2);
  rec.canvas = document.createElement('canvas'); rec.canvas.width = W; rec.canvas.height = H;
  rec.ctx = rec.canvas.getContext('2d');
  const mime = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm', 'video/mp4'].find((m) => MediaRecorder.isTypeSupported(m)) || '';
  const stream = rec.canvas.captureStream(30);
  rec.chunks = [];
  rec.recorder = new MediaRecorder(stream, mime ? { mimeType: mime, videoBitsPerSecond: 4500000 } : undefined);
  rec.recorder.ondataavailable = (e) => { if (e.data?.size) rec.chunks.push(e.data); };
  rec.recorder.onstop = () => {
    rec.active = false;
    const btn = $('#btnRecord'); btn.textContent = '🎥 录制视频'; btn.classList.remove('rec');
    const ext = (rec.recorder.mimeType || '').includes('mp4') ? 'mp4' : 'webm';
    const blob = new Blob(rec.chunks, { type: rec.recorder.mimeType || 'video/webm' });
    downloadBlob(blob, `圣诞星光树${greet.to ? '-' + greet.to : ''}.${ext}`);
    toast('🎬 8 秒星光视频已保存！', 3200);
  };
  rec.active = true;
  rec.endAt = performance.now() + 8000;
  rec.recorder.start(200);
  const btn = $('#btnRecord'); btn.classList.add('rec');
  setTimeout(() => celebrateFireworks(), 1200);
  toast('🎥 正在录制 8 秒星光视频…', 2500);
}
function captureVideoFrame(now) {
  if (!rec.active) return;
  const left = Math.ceil((rec.endAt - now) / 1000);
  if (left <= 0) { rec.recorder.stop(); return; }
  $('#btnRecord').textContent = `⏺ 录制中 ${left}s`;
  const g = rec.ctx, W = rec.canvas.width, H = rec.canvas.height;
  g.drawImage(renderer.domElement, 0, 0, W, H);
  const serif = '"Noto Serif SC","Songti SC","STSong",serif';
  g.fillStyle = 'rgba(243,210,122,0.92)'; g.font = `${Math.round(H * 0.024)}px ${serif}`;
  g.fillText(greet.to ? `致 ${greet.to}` : 'CHRISTMAS · MEMORY TREE', W * 0.045, H * 0.075);
  g.fillStyle = 'rgba(255,255,255,0.95)'; g.font = `${Math.round(H * 0.042)}px ${serif}`;
  g.fillText('把回忆，藏进一树星光。', W * 0.045, H * 0.13);
  if (greet.msg) {
    g.fillStyle = 'rgba(255,233,168,0.9)'; g.font = `${Math.round(H * 0.023)}px ${serif}`;
    g.fillText(greet.msg.slice(0, 34), W * 0.045, H * 0.93);
  }
}
/* 礼物版：录制视频入口已移除 */

/* =========================================================================
 *  祝福贺卡 / 收礼拆信封仪式 / 分享与独立文件导出
 * ========================================================================= */
const greet = {
  to: params.get('to') ?? CFG.to ?? '',
  msg: params.get('msg') ?? CFG.message ?? '',
  from: params.get('from') ?? CFG.from ?? '',
};

const IS_FR = CFG.lang === 'fr';
if (IS_ICEBLUE) {
  const _stops = document.querySelectorAll('#envFlapGrad stop');
  if (_stops[0]) _stops[0].setAttribute('stop-color', '#f0f8ff');
  if (_stops[1]) _stops[1].setAttribute('stop-color', '#cde8ff');
  const _lp = document.querySelector('#envLiner path');
  if (_lp) _lp.setAttribute('stroke', 'rgba(80,160,230,.14)');
  const _fp = document.querySelectorAll('.env-flap > path');
  if (_fp[2]) _fp[2].setAttribute('stroke', 'rgba(70,145,220,.42)');
}
const TO_PRE = IS_FR ? (CFG.toPrefix || 'À ') : '致 ';
const FROM_DASH = IS_FR ? '— ' : '—— ';
if (IS_FR) { document.documentElement.lang = 'fr'; document.body.classList.add('lang-fr'); }
function renderGreeting() {
  $('#to').classList.toggle('hidden', !greet.to);
  $('#to').textContent = greet.to ? `${TO_PRE}${greet.to}` : '';
  const _he0 = $('#heroEyebrow'); if (_he0) _he0.textContent = IS_FR ? 'JOYEUX NOËL' : 'MERRY CHRISTMAS';
  const _he = $('#heroEyebrow'); if (_he) _he.classList.toggle('hidden', !greet.to);
  const m = $('#msg');
  m.classList.toggle('hidden', !greet.msg && !greet.from);
  m.textContent = greet.msg || '';
  if (greet.from) {
    const s = document.createElement('span'); s.className = 'from';
    s.textContent = `${FROM_DASH}${greet.from}`; m.appendChild(s);
  }
  document.title = greet.to ? (IS_FR ? TO_PRE + greet.to + ' · Joyeux Noël' : '致 ' + greet.to + ' · 圣诞快乐') : (IS_FR ? 'Joyeux Noël' : '圣诞快乐 · 一树星光');
  if (IS_FR) applyFrenchUI();
  fitHeroTo();
}
function applyFrenchUI() {
  const setTxt = (sel, txt) => { const el = document.querySelector(sel); if (el) el.textContent = txt; };
  setTxt('#loader p', 'Les étoiles s’allument…');
  setTxt('.env-badge', 'NOËL · UN CADEAU ÉTOILÉ');
  setTxt('#btnOpenEnv', '✦ Ouvrir · Allumer le sapin');
  setTxt('#btnFirework', '✨ Étoiles');
  setTxt('#btnGesture', '✋ Gestes');
  setTxt('.hero .hint', 'Touchez une photo pour l’agrandir');
  setTxt('#btnSong', '♫ ' + (FR_TRACK_NAMES[music.track] || 'Jingle Bells'));
  setTxt('#btnMusic', '♪');
  const bm = $('#btnMusic'); if (bm) bm.title = 'Lecture / pause';
  const bs = $('#btnSong'); if (bs) bs.title = 'Changer de mélodie';
  setTxt('#bottomTrigger', 'Joyeux Noël');
  const navMap = { tree: ['🎄', 'Sapin'], galaxy: ['✦', 'Galaxie'], heart: ['❤', 'Cœur'], gallery: ['▣', 'Souvenirs'] };
  for (const [k, [ic, label]] of Object.entries(navMap)) {
    const b = document.querySelector('.nav button[data-tab="' + k + '"]');
    if (b) b.innerHTML = '<span class="ic">' + ic + '</span>' + label;
  }
  const gh2 = document.querySelector('#galleryModal h2'); if (gh2) gh2.textContent = 'Album de souvenirs';
  setTxt('#galleryDesc', 'Touchez une photo pour l’agrandir.');
  setTxt('#lbSave', '⬇ Enregistrer la photo');
  const lbCap = $('#lbCap'); if (lbCap) lbCap.placeholder = '';
  setTxt('#slogan', 'Que la lumière des étoiles nous réunisse');
  const camTitle = $('#camClose'); if (camTitle) camTitle.title = 'Fermer';
}
renderGreeting();

// 长称呼自适应：顶部称呼与信封称呼在窄屏自动缩字号，保持单行不溢出、不挤换行
function fitHeroTo() {
  const el = document.getElementById('to');
  if (!el) return;
  el.style.whiteSpace = 'nowrap';
  el.style.removeProperty('font-size');
  el.style.removeProperty('letter-spacing');
  el.style.removeProperty('text-indent');
  el.classList.remove('long-to');
  if (el.scrollWidth <= Math.min(innerWidth - 24, 600)) return;
  let size = 29, ls = IS_FR ? 0.04 : 0.2;
  for (let k = 0; k < 40; k++) {
    el.style.setProperty('font-size', size.toFixed(1) + 'px', 'important');
    el.style.setProperty('letter-spacing', ls.toFixed(3) + 'em', 'important');
    el.style.setProperty('text-indent', ls.toFixed(3) + 'em', 'important');
    if (el.scrollWidth <= Math.min(innerWidth - 24, 600) || size <= 14) break;
    if (size > 20) { ls = Math.max(0.08, ls - 0.01); }
    if (size <= 22) el.classList.add('long-to');
    size -= 0.6;
  }
}
function fitEnvTo() {
  const el = document.getElementById('envTo');
  if (!el) return;
  el.style.whiteSpace = 'nowrap';
  let size = 26, ls = 0.2;
  for (let k = 0; k < 40; k++) {
    el.style.setProperty('font-size', size.toFixed(1) + 'px', 'important');
    el.style.setProperty('letter-spacing', ls.toFixed(3) + 'em', 'important');
    el.style.setProperty('text-indent', ls.toFixed(3) + 'em', 'important');
    if (el.scrollWidth <= el.clientWidth + 1 || size <= 14) break;
    ls = Math.max(0.08, ls - 0.012);
    size -= 0.6;
  }
}
window.addEventListener('resize', () => { fitHeroTo(); fitEnvTo(); });

window.__fitEnvSub = fitEnvSub;
function fitEnvSub() {
  const el = $('#envSub');
  if (!el) return;
  el.style.lineHeight = '1.78';
  let size = 18;
  for (let k = 0; k < 24; k++) {
    el.style.fontSize = size.toFixed(1) + 'px';
    const lh = parseFloat(getComputedStyle(el).lineHeight) || size * 1.65;
    if (el.getBoundingClientRect().height <= lh * 2 + 5 || size <= 9.5) break;
    size -= 0.6;
  }
}

function showEnvelopeCeremony() {
  const env = $('#envelope');
  $('#envTo').textContent = greet.to ? `${TO_PRE}${greet.to}` : (IS_FR ? 'À toi' : '致 特别的你');
  fitEnvTo();
  let _em = greet.msg || (IS_FR ? 'Quelqu’un a glissé les étoiles d’hiver\ndans ce sapin rien que pour toi.' : '有人把冬夜的星光与回忆，\n藏进了这一棵圣诞树里。');
  if (_em.indexOf('\n') < 0 && _em.length > 12) { const _bang = IS_FR ? '!' : '！'; const _bi = _em.indexOf(_bang); if (_bi > 1 && _bi < _em.length - 4) _em = _em.slice(0, _bi + 1) + '\n' + _em.slice(_bi + 1); }
  $('#envSub').textContent = _em;
  fitEnvSub();
  $('#envFrom').textContent = greet.from ? `${FROM_DASH}${greet.from}` : '';
  // 让背景先处于漫天星河状态，点开瞬间汇聚成树
  mix = 1; targetMix = 1; mode = 'galaxy';
  env.classList.remove('hidden', 'opening');
  requestAnimationFrame(() => fitEnvTo());
}
$('#btnOpenEnv').onclick = () => {
  const env = $('#envelope');
  env.classList.add('opening');
  openingClean = true;
  setTimeout(() => { openingClean = false; }, 8600);
  if (!music.on) setMusicPlaying(true);
  setMode('tree', true);
  setTimeout(() => celebrateFireworks(), 5200);
  setTimeout(() => celebrateFireworks(), 6500);
  setTimeout(() => env.classList.add('hidden'), 850);
  scheduleLetterHint();
};
if (greet.to || greet.msg || CFG.ceremony) {
  showEnvelopeCeremony();
}

/* ---------- 分享链接 & 二维码 ---------- */
let savedBaseUrl = isLocalOrigin() ? (CFG.publicUrl || load('xmasTree.baseUrl', '')) : '';
function isLocalOrigin() {
  return location.protocol === 'file:' || /^(localhost|127\.|0\.0\.0\.0|192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(location.hostname);
}
document.addEventListener('click', (e) => {
  if (document.body.classList.contains('clean') && e.clientX > innerWidth - 120 && e.clientY < 80) toggleClean();
});
function buildShareURL() {
  const customBase = ($('#fBaseUrl')?.value || '').trim();
  if (customBase) save('xmasTree.baseUrl', customBase);
  let base = customBase;
  if (!base) {
    if (location.protocol === 'file:') return '';
    const u = new URL(location.href); u.search = ''; u.hash = '';
    base = u.href;
  }
  try {
    const u = new URL(base);
    u.search = ''; u.hash = '';
    const q = new URLSearchParams();
    q.set('s', '1');
    if (greet.to) q.set('to', greet.to);
    if (greet.msg) q.set('msg', greet.msg);
    if (greet.from) q.set('from', greet.from);
    if (S.theme !== 'classic') q.set('theme', S.theme);
    q.set('cfg', encodeCfg(S));
    const qs = q.toString();
    return u.href + (qs ? (u.href.includes('?') ? '&' : '?') + qs : '');
  } catch { return ''; }
}

function drawQR(text) {
  const box = $('#qr'); box.innerHTML = '';
  if (!text) {
    box.innerHTML = '<p style="color:#666;font-size:11.5px;padding:14px 6px;text-align:center;line-height:1.6">当前为本地文件<br>推荐上方<b>生成独立文件</b><br>或填入公网网址生成二维码</p>';
    return;
  }
  try {
    const qr = qrcode(0, 'M');
    qr.addData(unescape(encodeURIComponent(text)));
    qr.make();
    box.innerHTML = qr.createImgTag(4, 0);
  } catch { box.textContent = '二维码生成失败'; }
}

let qrTimer;
function refreshShare() {
  greet.to = $('#fTo').value.trim();
  greet.msg = $('#fMsg').value.trim();
  greet.from = $('#fFrom').value.trim();
  renderGreeting();
  const url = buildShareURL();
  $('#shareUrl').value = url || '（本地文件无在线地址，请用上方按钮打包独立文件，或在下方填入公网网址）';
  clearTimeout(qrTimer); qrTimer = setTimeout(() => drawQR(url), 120);
}

function openShare() {
  if (!isAdmin) { openAdminPrompt('unlock'); return; }
  $('#fTo').value = greet.to; $('#fMsg').value = greet.msg; $('#fFrom').value = greet.from;
  if ($('#fBaseUrl') && !$('#fBaseUrl').value && savedBaseUrl) $('#fBaseUrl').value = savedBaseUrl;
  const w = $('#localWarn');
  const userPhotos = photos.filter((p) => !p.gen && !p.cfg).length;
  const tips = [];
  if (isLocalOrigin() && !($('#fBaseUrl')?.value || '').trim()) {
    tips.push('💡 当前在本地打开：想直接发微信/QQ 给朋友，强烈推荐点上方金色按钮「生成专属独立 HTML 文件」，无需任何服务器，连同照片和祝福一起发过去就能点开！');
  }
  if (userPhotos) {
    tips.push(`📷 你上传的 ${userPhotos} 张照片使用「生成专属独立 HTML 文件」会自动打包带走；若只发普通网址链接，网址本身无法携带本地大照片。`);
  }
  w.innerHTML = tips.join('<br>');
  w.classList.toggle('hidden', !tips.length);
  $('#btnNativeShare').classList.toggle('hidden', !navigator.share);
  refreshShare();
  openModal('#shareModal');
}
['#fTo', '#fMsg', '#fFrom', '#fBaseUrl'].forEach((s) => {
  $(s)?.addEventListener('input', refreshShare);
  $(s)?.addEventListener('keydown', (e) => e.stopPropagation());
});

async function copyText(t) {
  try { await navigator.clipboard.writeText(t); return true; }
  catch {
    const ta = document.createElement('textarea'); ta.value = t;
    document.body.appendChild(ta); ta.select();
    const ok = document.execCommand('copy'); ta.remove(); return ok;
  }
}
$('#btnCopy').onclick = async () => {
  const u = buildShareURL();
  if (!u) return toast('请先点击上方「生成专属独立 HTML 文件」，或填入公网网址');
  toast((await copyText(u)) ? '专属祝福链接已复制 🎄' : '复制失败，请手动复制');
};
$('#btnNativeShare').onclick = async () => {
  const url = buildShareURL();
  try {
    await navigator.share({
      title: greet.to ? `致 ${greet.to} · 一树星光` : '把回忆，藏进一树星光。',
      text: greet.msg || '送你一棵会发光的 3D 圣诞树 🎄',
      ...(url ? { url } : {}),
    });
  } catch {}
};
$('#btnPreviewEnv').onclick = () => {
  refreshShare();
  closeModal('#shareModal');
  showEnvelopeCeremony();
};

function downloadBlob(blob, name) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

/* ---------- 高清祝福海报 ---------- */
$('#btnPoster').onclick = async () => {
  toast('正在绘制高清祝福海报…');
  const W = 1080, H = 1440, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  composer.render();
  const src = renderer.domElement, r = Math.max(W / src.width, H / src.height);
  g.fillStyle = '#020305'; g.fillRect(0, 0, W, H);
  g.drawImage(src, (W - src.width * r) / 2, (H - src.height * r) / 2 - 50, src.width * r, src.height * r);
  const grd = g.createLinearGradient(0, H * 0.6, 0, H);
  grd.addColorStop(0, 'rgba(0,0,0,0)'); grd.addColorStop(1, 'rgba(0,0,0,.92)');
  g.fillStyle = grd; g.fillRect(0, 0, W, H);
  const top = g.createLinearGradient(0, 0, 0, 300);
  top.addColorStop(0, 'rgba(0,0,0,.82)'); top.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = top; g.fillRect(0, 0, W, 300);

  const pal = THEMES[S.theme] || THEMES.classic;
  const serif = '"Noto Serif SC","Songti SC","STSong","SimSun",serif';
  g.fillStyle = pal.gold; g.font = `34px ${serif}`;
  g.fillText(greet.to ? `致 ${greet.to}：` : 'MERRY CHRISTMAS', 70, 110);
  g.fillStyle = '#fff'; g.font = `60px ${serif}`;
  g.fillText('把回忆，藏进一树星光。', 70, 195);

  const msg = greet.msg || '握紧拳头，星光汇聚成树；张开手掌，回忆散落成星河。';
  g.fillStyle = pal.gold2; g.font = `34px ${serif}`;
  const url = buildShareURL();
  const maxW = W - 140 - (url ? 235 : 0);
  let line = ''; const lines = [];
  for (const ch of msg) {
    if (ch === '\n' || g.measureText(line + ch).width > maxW) {
      lines.push(line); line = ch === '\n' ? '' : ch;
    } else line += ch;
  }
  lines.push(line);
  const y = H - 245;
  lines.slice(0, 4).forEach((l, i) => g.fillText(l, 70, y + i * 52 - (Math.min(lines.length, 4) - 1) * 26));
  if (greet.from) { g.fillStyle = '#a9a48f'; g.font = `28px ${serif}`; g.fillText(`—— ${greet.from}`, 70, H - 70); }

  if (url && !isLocalOrigin()) {
    try {
      const qr = qrcode(0, 'M'); qr.addData(unescape(encodeURIComponent(url))); qr.make();
      const img = await loadImage(qr.createDataURL(6, 2));
      g.fillStyle = '#fff'; g.fillRect(W - 270, H - 330, 200, 200);
      g.drawImage(img, W - 266, H - 326, 192, 192);
      g.fillStyle = '#b9b49f'; g.font = '22px sans-serif'; g.textAlign = 'center';
      g.fillText('扫码点亮圣诞树', W - 170, H - 95);
    } catch {}
  }
  c.toBlob((b) => downloadBlob(b, `圣诞星光树海报${greet.to ? '-' + greet.to : ''}.png`), 'image/png');
};

/* ---------- 100% 离线自包含独立单文件导出（零 fetch，支持 file:// 无限次二次打包） ---------- */
async function compressPhotoForBundle(src) {
  const img = await loadImage(src);
  const r = Math.min(1, 860 / Math.max(img.width, img.height));
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(img.width * r));
  c.height = Math.max(1, Math.round(img.height * r));
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', 0.82);
}

$('#btnExport').onclick = async () => {
  try {
    refreshShare();
    toast('正在打包专属独立 HTML 文件…');
    const bundleEl = document.getElementById('tree-bundle');
    if (!bundleEl) throw new Error('未找到内联引擎脚本');
    const real = photos.filter((p) => !p.gen);
    const embeddedPhotos = await Promise.all(real.map(async (p) => ({
      src: await compressPhotoForBundle(p.src),
      caption: p.caption || '',
    })));
    const preset = {
      shared: true,
      ceremony: true,
      adminHash: getActiveAdminHash(),
      to: greet.to,
      message: greet.msg,
      from: greet.from,
      theme: S.theme,
      publicUrl: ($('#fBaseUrl')?.value || '').trim() || undefined,
      settings: { ...S },
      photos: embeddedPhotos,
    };
    const safePreset = JSON.stringify(preset).replace(/</g, '\\u003c');
    const closeTag = '<' + '/script>';
    const configBlock = `<script id="tree-preset">window.__STANDALONE__=true;window.TREE_CONFIG=${safePreset};${closeTag}`;
    const bundleBlock = `<script id="tree-bundle">${bundleEl.textContent}${closeTag}`;
    const out = __HTML_SHELL__
      .replace('<!--CONFIG_SLOT-->', () => configBlock)
      .replace('<!--BUNDLE_SLOT-->', () => bundleBlock);

    const fileName = greet.to ? `致${greet.to}-圣诞星光树.html` : '圣诞星光树-独立珍藏版.html';
    downloadBlob(new Blob([out], { type: 'text/html;charset=utf-8' }), fileName);
    toast(`🎁 已生成「${fileName}」！直接发给对方点开就能玩`, 4000);
  } catch (e) {
    console.error(e);
    toast('打包失败：' + (e?.message || e), 3500);
  }
};

/* =========================================================================
 *  初始化照片数据
 * ========================================================================= */
(async () => {
  const cfgPhotos = (CFG.photos || []).filter((p) => p && p.src).map((p) => ({
    src: p.src, caption: p.caption || '', faceSticker: !!p.faceSticker, cfg: !STANDALONE,
  }));
  const user = (STANDALONE && (cfgPhotos.length || CFG.shared)) || isSharedView ? [] : load('xmasTree.photos', []);
  photos = [...cfgPhotos, ...user];
  if (!photos.length) photos = makeDefaultPhotos();
  /* 未传入 photos 时，使用 makeDefaultPhotos() 程序实时绘制的 8 张圣诞示例卡片（零隐私数据、零外部图片依赖） */
  await rebuildCards();
})();

/* =========================================================================
 *  主渲染循环（零 GC 分配 + 自适应帧率保护 + 后台省电）
 * ========================================================================= */

/* ===== LETTER_ENVELOPE_MODULE 树上小信封 + 第二封信（CFG.letter 非空时启用） ===== */
const LETTER_TEXT = (typeof CFG.letter === 'string' && CFG.letter.trim()) ? CFG.letter.trim() : '';
let letterGroup = null, letterMesh = null, letterGlow = null;
let letterAz = null, letterOpenedOnce = false, letterTypeTimer = null, letterTypingFull = false, letterHintShown = false;
const _lPos = new THREE.Vector3(), _lProj = new THREE.Vector3(), _lWorld = new THREE.Vector3();
function letterFacingDot() {
  if (!letterGroup) return -1;
  letterGroup.getWorldPosition(_lWorld);
  const angWorld = (letterGroup.userData.baseAngle || 0) + treeGroup.rotation.y;
  const nx = Math.sin(angWorld), nz = Math.cos(angWorld);
  const vx = camera.position.x - _lWorld.x, vz = camera.position.z - _lWorld.z;
  return (nx * vx + nz * vz) / Math.max(1e-4, Math.hypot(vx, vz));
}
function isLetterInteractive() { return !!(letterMesh && letterGroup && letterGroup.visible && letterFacingDot() > 0.25); }

function drawLetterEnvelopeTexture() {
  const c = document.createElement('canvas'); c.width = 640; c.height = 480;
  const g = c.getContext('2d');
  g.clearRect(0, 0, 640, 480);
  // 顶部金色挂环与红细绳
  g.strokeStyle = '#d8a45c'; g.lineWidth = 9;
  g.beginPath(); g.arc(320, 38, 17, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = '#a51f42'; g.lineWidth = 6;
  g.beginPath(); g.moveTo(320, 55); g.lineTo(320, 86); g.stroke();
  // 信封主体圆角矩形 + 柔和投影
  const x = 46, y = 84, w = 548, h = 362, r = 34;
  const rr = (px, py, pw, ph, rad) => { g.beginPath(); g.moveTo(px + rad, py); g.arcTo(px + pw, py, px + pw, py + ph, rad); g.arcTo(px + pw, py + ph, px, py + ph, rad); g.arcTo(px, py + ph, px, py, rad); g.arcTo(px, py, px + pw, py, rad); g.closePath(); };
  g.save();
  g.shadowColor = 'rgba(160,30,80,0.38)'; g.shadowBlur = 26; g.shadowOffsetY = 10;
  const bg = g.createLinearGradient(0, y, 0, y + h); bg.addColorStop(0, '#fff6fa'); bg.addColorStop(1, '#ffd6e8');
  rr(x, y, w, h, r); g.fillStyle = bg; g.fill();
  g.restore();
  g.save(); rr(x, y, w, h, r); g.clip();
  // 下折三角内衬
  g.fillStyle = '#ffe0ee';
  g.beginPath(); g.moveTo(x, y + h); g.lineTo(320, y + 170); g.lineTo(x + w, y + h); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(205,95,140,.35)'; g.lineWidth = 4;
  g.beginPath(); g.moveTo(x, y + h); g.lineTo(320, y + 170); g.lineTo(x + w, y + h); g.stroke();
  // 上翻盖
  const flap = g.createLinearGradient(0, y, 0, y + 205);
  flap.addColorStop(0, '#ffe2ef'); flap.addColorStop(1, '#ffa8cd');
  g.beginPath(); g.moveTo(x - 4, y - 4); g.lineTo(x + w + 4, y - 4); g.lineTo(320, y + 205); g.closePath();
  g.fillStyle = flap; g.fill();
  g.strokeStyle = '#b83263'; g.lineWidth = 6; g.stroke();
  // 金色内框细线
  rr(x, y, w, h, r); g.strokeStyle = '#d95c8d'; g.lineWidth = 7; g.stroke();
  g.strokeStyle = 'rgba(190,60,105,.5)'; g.lineWidth = 5;
  g.beginPath(); g.moveTo(x + 8, y + h - 6); g.lineTo(320, y + 178); g.lineTo(x + w - 8, y + h - 6); g.stroke();
  // 酒红火漆印
  const cx = 320, cy = y + 202;
  g.save();
  g.shadowColor = 'rgba(120,10,45,.4)'; g.shadowBlur = 14; g.shadowOffsetY = 4;
  g.fillStyle = '#a51c40';
  g.beginPath();
  for (let i = 0; i <= 48; i++) { const a = (i / 48) * Math.PI * 2; const rad = 66 + Math.sin(a * 7) * 3; const px = cx + Math.cos(a) * rad, py = cy + Math.sin(a) * rad; i ? g.lineTo(px, py) : g.moveTo(px, py); }
  g.closePath(); g.fill();
  g.restore();
  const wax = g.createRadialGradient(cx - 14, cy - 16, 6, cx, cy, 46);
  wax.addColorStop(0, '#d8466e'); wax.addColorStop(1, '#8c1233');
  g.fillStyle = wax; g.beginPath(); g.arc(cx, cy, 51, 0, Math.PI * 2); g.fill();
  g.strokeStyle = 'rgba(255,200,215,.5)'; g.lineWidth = 3.5; g.beginPath(); g.arc(cx, cy, 42, 0, Math.PI * 2); g.stroke();
  // 心形
  g.fillStyle = '#ffeaf2';
  g.beginPath();
  g.moveTo(cx, cy + 16);
  g.bezierCurveTo(cx - 28, cy - 2, cx - 22, cy - 24, cx, cy - 10);
  g.bezierCurveTo(cx + 22, cy - 24, cx + 28, cy - 2, cx, cy + 16);
  g.fill();
  g.restore();
  // 小蝴蝶结（右下）
  const bx = x + w - 86, by = y + h - 56;
  g.fillStyle = '#b32048';
  g.beginPath(); g.moveTo(bx, by); g.quadraticCurveTo(bx - 42, by - 34, bx - 44, by + 4); g.quadraticCurveTo(bx - 36, by + 26, bx, by); g.fill();
  g.beginPath(); g.moveTo(bx, by); g.quadraticCurveTo(bx + 42, by - 34, bx + 44, by + 4); g.quadraticCurveTo(bx + 36, by + 26, bx, by); g.fill();
  g.beginPath(); g.moveTo(bx - 6, by + 4); g.lineTo(bx - 22, by + 40); g.lineTo(bx - 10, by + 40); g.lineTo(bx, by + 8); g.fill();
  g.beginPath(); g.moveTo(bx + 6, by + 4); g.lineTo(bx + 22, by + 40); g.lineTo(bx + 10, by + 40); g.lineTo(bx, by + 8); g.fill();
  g.fillStyle = '#d13a62'; g.beginPath(); g.arc(bx, by, 10, 0, Math.PI * 2); g.fill();
  return c;
}

function initLetterEnvelope() {
  if (!LETTER_TEXT || letterGroup) return;
  letterGroup = new THREE.Group();
  const tex = new THREE.CanvasTexture(drawLetterEnvelopeTexture());
  tex.colorSpace = THREE.SRGBColorSpace;
  const geo = new THREE.PlaneGeometry(1.12, 0.84);
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false, toneMapped: false });
  letterMesh = new THREE.Mesh(geo, mat);
  letterMesh.renderOrder = 900;
  letterGroup.add(letterMesh);

  // 顶部细金挂绳，连向上方树枝
  const cordMat = new THREE.MeshBasicMaterial({ color: 0xa82044, depthTest: false, depthWrite: false });
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.2, 6), cordMat);
  cord.position.set(0, 0.42 + 0.09, -0.01); cord.renderOrder = 899;
  letterGroup.add(cord);
  // 挂绳顶端小圆结
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), cordMat);
  knot.position.set(0, 0.42 + 0.19, -0.01); knot.renderOrder = 899;
  letterGroup.add(knot);

  // 柔光光晕
  const gc = document.createElement('canvas'); gc.width = gc.height = 256;
  const gg = gc.getContext('2d');
  const gr = gg.createRadialGradient(128, 128, 8, 128, 128, 128);
  gr.addColorStop(0, 'rgba(255,205,228,0.42)'); gr.addColorStop(0.45, 'rgba(255,150,200,0.16)'); gr.addColorStop(1, 'rgba(255,150,200,0)');
  gg.fillStyle = gr; gg.fillRect(0, 0, 256, 256);
  const gtex = new THREE.CanvasTexture(gc); gtex.colorSpace = THREE.SRGBColorSpace;
  letterGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: gtex, transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.85 }));
  letterGlow.scale.set(2.1, 1.85, 1);
  letterGlow.position.z = -0.06;
  letterGlow.renderOrder = 890;
  letterGroup.add(letterGlow);

  // 挂在树局部坐标上：随树一起自转（挂点在树中部偏下枝叶外沿）
  letterGroup.userData.baseAngle = 0;
  letterGroup.userData.anglePicked = false;
  letterGroup.userData.baseHFrac = 0.52;
  letterGroup.visible = false;
  treeGroup.add(letterGroup);
}

function letterScreenPos() {
  if (!letterMesh || !letterGroup.visible) return null;
  letterGroup.getWorldPosition(_lProj); _lProj.project(camera);
  const f = letterFacingDot();
  return { x: (_lProj.x * 0.5 + 0.5) * innerWidth, y: (-_lProj.y * 0.5 + 0.5) * innerHeight, visible: f > 0.25, facing: +f.toFixed(3) };
}
window.__starlightLetterScreen = () => letterScreenPos() || { x: 0, y: 0, visible: false };

function pickLetterEnvelope(e) {
  if (!LETTER_TEXT || !isLetterInteractive()) return false;

  pointer.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  raycaster.setFromCamera(pointer, camera);
  if (raycaster.intersectObject(letterMesh, false).length) { openLetterModal(); return true; }
  // 未直接命中信封时：若手指点在照片上则优先打开照片；仅在信封近旁（34px）做小范围兜底
  if (pickCard(e)) return false;
  const sp = letterScreenPos();
  if (sp && sp.visible) {
    const R = 34;
    if (Math.hypot(sp.x - e.clientX, sp.y - e.clientY) < R) { openLetterModal(); return true; }
  }
  return false;
}

function renderLetterParagraphs(text, showCaret) {
  const paras = text.split(/。/).map(s => s.trim()).filter(Boolean).map((s, i, arr) => (i < arr.length - 1 || s.endsWith('。')) ? s + (s.endsWith('。') ? '' : '。') : s);
  // 保留原文标点：按句号切分后把句号补回非末尾段（原文末段无句号则不加）
  const rawParas = [];
  let rest = text;
  while (rest.length) {
    const idx = rest.indexOf('。');
    if (idx < 0) { rawParas.push(rest); break; }
    rawParas.push(rest.slice(0, idx + 1)); rest = rest.slice(idx + 1);
  }
  return rawParas;
}

function openLetterModal() {
  if (!LETTER_TEXT) return;
  letterOpenedOnce = true;
  clearTimeout(letterHintAutoHideTimer);
  const hint = document.getElementById('envHint'); if (hint) hint.classList.add('hidden');
  const toEl = document.getElementById('letterTo');
  if (toEl) toEl.textContent = '致 ' + (CFG.to || greet.to || '你');
  const fromEl = document.getElementById('letterFrom');
  if (fromEl) { fromEl.textContent = '—— ' + (CFG.from || greet.from || ''); fromEl.classList.remove('show'); }
  const body = document.getElementById('letterBody');
  const paras = renderLetterParagraphs(LETTER_TEXT, true);
  body.innerHTML = '';
  const pEls = paras.map(() => { const p = document.createElement('p'); body.appendChild(p); return p; });
  const caret = document.createElement('span'); caret.className = 'letter-caret';
  clearInterval(letterTypeTimer);
  letterTypingFull = false;
  let pi = 0, ci = 0;
  const finishAll = () => {
    clearTimeout(letterTypeTimer); letterTypeTimer = null; letterTypingFull = true;
    pEls.forEach((p, i) => { p.textContent = paras[i]; });
    if (fromEl) fromEl.classList.add('show');
  };
  body.parentElement.onclick = (e) => { if (!letterTypingFull && !e.target.hasAttribute('data-close')) finishAll(); };
  clearTimeout(letterTypeTimer);
  const step = () => {
    if (letterTypingFull) return;
    if (pi >= paras.length) { finishAll(); return; }
    ci++;
    pEls[pi].textContent = paras[pi].slice(0, ci);
    if (ci >= paras[pi].length) {
      pi++; ci = 0;
      if (pi < paras.length) { pEls[pi].appendChild(caret); letterTypeTimer = setTimeout(step, 220); }
      else finishAll();
    } else {
      pEls[pi].appendChild(caret);
      letterTypeTimer = setTimeout(step, 26);
    }
  };
  pEls[0].appendChild(caret);
  letterTypeTimer = setTimeout(step, 260);
  openModal('#letterModal');
}

let letterHintAutoHideTimer = null;
function scheduleLetterHint() {
  if (!LETTER_TEXT || letterHintShown) return;
  letterHintShown = true;
  const hint = document.getElementById('envHint');
  if (!hint) return;
  hint.onclick = () => { openLetterModal(); };
  // 等开场信封收起且进入树模式后再等 3 秒弹出；若用户先切去星河/爱心，回到树模式后依然会补弹
  const t0 = performance.now();
  let readyAt = null;
  const poll = setInterval(() => {
    if (letterOpenedOnce || performance.now() - t0 > 120000) { clearInterval(poll); return; }
    const envEl = document.getElementById('envelope');
    const envHidden = envEl && envEl.classList.contains('hidden');
    const inTree = mode === 'tree' && envHidden && mix < 0.15;
    if (!inTree) { readyAt = null; return; }
    if (readyAt === null) readyAt = performance.now();
    if (performance.now() - readyAt >= 3000) {
      clearInterval(poll);
      if (letterOpenedOnce) return;
      hint.classList.remove('hidden');
      clearTimeout(letterHintAutoHideTimer);
      letterHintAutoHideTimer = setTimeout(() => hint.classList.add('hidden'), 6000);
    }
  }, 400);
}

function updateLetterEnvelope(dt, time) {
  if (!LETTER_TEXT) return;
  initLetterEnvelope();
  if (!letterGroup) return;
  const envEl = document.getElementById('envelope');
  const envHidden = envEl && envEl.classList.contains('hidden');
  const wantShow = mode === 'tree' && envHidden && mix < 0.15;
  if (mode !== 'tree') {
    const h = document.getElementById('envHint');
    if (h && !h.classList.contains('hidden')) { h.classList.add('hidden'); clearTimeout(letterHintAutoHideTimer); }
  }
  const envModalOpen = !document.getElementById('letterModal').classList.contains('hidden');
  if (!wantShow || envModalOpen) { letterGroup.visible = false; return; }

  const hFrac = letterGroup.userData.baseHFrac;
  const rad = TREE_R * (1 - hFrac) * 0.96 + 0.16;
  if (!letterGroup.userData.anglePicked) {
    // 首次显示时在镜头正前方 ±0.7 弧度枝头范围内挑一个离照片最远的挂点，保证刚进去在正面且不与照片重叠
    const frontLocal = Math.atan2(camera.position.x, camera.position.z) - treeGroup.rotation.y;
    let bestAng = frontLocal, bestD = -1;
    for (let da = -0.7; da <= 0.7; da += 0.04) {
      const a = frontLocal + da;
      const px = Math.sin(a) * rad, py = BASE_Y + hFrac * TREE_H, pz = Math.cos(a) * rad;
      let minD = 999;
      for (const c of cards) {
        const dx = c.position.x - px, dy = (c.position.y - py) * 1.6, dz = c.position.z - pz;
        const d = Math.sqrt(dx * dx + dy * dy + dz * dz);
        if (d < minD) minD = d;
      }
      if (minD > bestD) { bestD = minD; bestAng = a; }
    }
    letterGroup.userData.baseAngle = bestAng;
    letterGroup.userData.anglePicked = true;
  }
  const ang = letterGroup.userData.baseAngle;
  const swing = Math.sin(time * 1.8) * 0.06;
  const lx = Math.sin(ang) * rad;
  const ly = BASE_Y + hFrac * TREE_H;
  letterGroup.position.set(lx, ly, Math.cos(ang) * rad);
  // 固定在枝头朝外悬挂，随树自转；转到背面自然背对镜头，不做强制朝向
  letterGroup.rotation.set(0, ang, swing);
  letterGroup.visible = true;
  if (letterGlow) { const pulse = 1 + Math.sin(time * 2.4) * 0.14; letterGlow.scale.set(2.1 * pulse, 1.85 * pulse, 1); }
}

const clock = new THREE.Clock();
let time = 0, firstFrame = true;
const qInv = new THREE.Quaternion(), qBill = new THREE.Quaternion();
const _qBase = new THREE.Quaternion(), _qHeart = new THREE.Quaternion(), _qTilt = new THREE.Quaternion();
const _cardPos = new THREE.Vector3(), _cometPos = new THREE.Vector3(), _zAxis = new THREE.Vector3(0, 0, 1);
const _camLocal = new THREE.Vector3(), _camDir = new THREE.Vector3();
let fpsFrames = 0, fpsElapsed = 0, prAdapted = false;

function setAllPixelRatio(pr) {
  currentPR = pr;
  renderer.setPixelRatio(pr);
  renderer.setSize(innerWidth, innerHeight);
  composer.setPixelRatio(pr);
  composer.setSize(innerWidth, innerHeight);
  particleMat.uniforms.uPR.value = pr;
  heartOrbit.mat.uniforms.uPR.value = pr;
  pearlMat.uniforms.uPR.value = pr;
  snowMat.uniforms.uPR.value = pr;
  sky.material.uniforms.uPR.value = pr;
  fwMat.uniforms.uPR.value = pr;
  meteorMat.uniforms.uPR.value = pr;
}

function tick(now) {
  requestAnimationFrame(tick);
  if (window.__starlightPaused) { clock.getDelta(); return; }
  if (document.hidden && !rec.active) return;

  const rawDt = clock.getDelta();
  const dt = Math.min(rawDt, 0.05);
  time += dt;

  /* 手机清晰度优先：已关闭自动降低渲染分辨率（避免掉到 1x 变模糊） */

  // 形态过渡：自下而上生长（growAnim 驱动）或默认指数趋近；heartMix 控制变爱心
  if (growAnim) {
    const p = clamp((time - growAnim.t0) / growAnim.dur, 0, 1);
    const e = growAnim.to === 0 ? p : p * p * (3 - 2 * p);
    mix = growAnim.from + (growAnim.to - growAnim.from) * e;
    if (p >= 1) { mix = growAnim.to; const cb = growAnim.done; growAnim = null; if (cb) cb(); }
  } else {
    mix += (targetMix - mix) * (1 - Math.exp(-dt * 1.55));
    if (Math.abs(targetMix - mix) < 0.0005) mix = targetMix;
  }
  heartMix += (targetHeart - heartMix) * (1 - Math.exp(-dt * 2.1));
  if (Math.abs(targetHeart - heartMix) < 0.0005) heartMix = targetHeart;
  const _gTarget = mode === 'galaxy' ? 1 : 0;
  galaxyMix += (_gTarget - galaxyMix) * (1 - Math.exp(-dt * (_gTarget ? 2.0 : 1.15)));
  if (Math.abs(_gTarget - galaxyMix) < 0.001) galaxyMix = _gTarget;
  const heartFade = 1 - smooth(clamp(heartMix * 1.5));
  /* 实体装饰（缎带 / 装饰球 / 珠链）的显隐：
     mode=tree 时按 mix 生长 + heartFade 淡入；mode=galaxy 时随 mix 散开淡出；mode=heart 时藏起 */
  const galaxyFade = 1 - smooth(clamp((mix - 0.10) / 0.45));
  const solidBase = heartFade * (mode === 'galaxy' ? galaxyFade : 1);
  const ribbonReveal = clamp((1 - mix) * 1.04, 0, 1) * (1 - smooth(clamp(heartMix / 0.55, 0, 1)));

  particleMat.uniforms.uTime.value = time;
  particleMat.uniforms.uMix.value = mix;
  particleMat.uniforms.uHeart.value = heartMix;
  {
    const looseTarget = (Math.abs(targetHeart - heartMix) > 0.015 && (mode === 'heart' || heartMix > 0.02)) ? 0.62 : 0;
    heartLoose += (looseTarget - heartLoose) * (1 - Math.exp(-dt * 5.5));
    if (heartLoose < 0.001) heartLoose = 0;
    particleMat.uniforms.uLoose.value = heartLoose;
  }
  particleMat.uniforms.uGalaxy.value = smooth(clamp(galaxyMix, 0, 1));
  particleMat.uniforms.uGalScale.value = galaxyScaleForViewport();
  {
    const wA = 0;
    cardHaloMat.uniforms.uTime.value = time; cardHaloMat.uniforms.uAlpha.value = wA; cardHaloMat.uniforms.uPR.value = currentPR;
    giftHaloMat.uniforms.uTime.value = time; giftHaloMat.uniforms.uAlpha.value = wA; giftHaloMat.uniforms.uPR.value = currentPR;
  }
  /* 爱心星轨光环：只在爱心形态显现，随爱心淡入放大；环上星点沿椭圆缓缓流动 */
  {
    const hOn = smooth(clamp(heartMix * 1.25, 0, 1));
    heartOrbit.mat.uniforms.uTime.value = time;
    heartOrbit.mat.uniforms.uOpacity.value = hOn;
    heartOrbit.grp.visible = hOn > 0.004;
    heartOrbit.grp.scale.setScalar(0.58 + 0.42 * smooth(clamp(heartMix * 1.15, 0, 1)));
    if (heartOrbit.grp.visible) {
      for (let ri = 0; ri < heartOrbit.rings.length; ri++) {
        heartOrbit.rings[ri].holder.rotateY(heartOrbit.rings[ri].spin * heartMix * dt);
      }
    }
  }
  {
    galaxyNebula.outer.visible = false;   /* 不再叠加旧旋涡光带 */
    galaxyCoreGlow.visible = false;
    galaxyCoreGlow.material.opacity = 0;
    galaxyHaze.grp.visible = false;
    galaxyHaze.mat.opacity = 0;
    galaxyHaze.grp.scale.setScalar(galaxyScaleForViewport());
    galaxyDust.visible = false;
  }
  snowMat.uniforms.uTime.value = time;
  sky.material.uniforms.uTime.value = time;
  skyDomeMat.uniforms.uTime.value = time;
  pearlMat.uniforms.uTime.value = time;
  pearlMat.uniforms.uMix.value = mix;
  pearlMat.uniforms.uFade.value = solidBase;
  ribbonMat.uniforms.uTime.value = time;
  ribbonMat.uniforms.uReveal.value = ribbonReveal;
  ribbonDustMat.uniforms.uTime.value = time;
  ribbonDustMat.uniforms.uMix.value = mix;
  ribbonDustMat.uniforms.uHeart.value = heartMix;
  const _ribbonGalFade = 1 - smooth(clamp(galaxyMix * 1.8, 0, 1));
  ribbonDustMat.uniforms.uGalFade.value = _ribbonGalFade;
  ribbonGlowMat.uniforms.uGalFade.value = _ribbonGalFade;
  ribbonGlowMat.uniforms.uTime.value = time;
  ribbonGlowMat.uniforms.uProg.value = 1 - mix;
  ribbonGlowMat.uniforms.uHeart.value = heartMix;

  // 手势帧推进（非阻塞）
  pumpHands();
  const handTarget = gesture.on && gesture.seen ? gesture.handX * 5.2 : 0;
  gesture.spin += (handTarget - gesture.spin) * (1 - Math.exp(-dt * 4.2));
  if (heartAlign && mode === 'heart') {
    /* 切入爱心时用 1.1 秒温柔转到正面；之后不再锁定，爱心静止，用户可自由拖拽视角旋转查看 */
    const p = clamp((time - heartAlign.t0) / 1.1, 0, 1);
    const e = p * p * (3 - 2 * p);
    treeGroup.rotation.y = heartAlign.from + (heartAlign.to - heartAlign.from) * e;
    if (p >= 1) heartAlign = null;
  } else if (heartMix <= 0.02) {
    treeGroup.rotation.y += (S.speed * 0.6 + Math.sin(mix * Math.PI) * 0.22 + gesture.spin) * dt;
  }
  sky.rotation.y += dt * 0.004;

  // 树顶镂空金星：随最后一簇星光凝聚在树梢，带柔和点亮光晕
  const st = smooth(clamp((mix - 0.28) / 0.62));
  const starAssemble = 1 - smooth(clamp((mix - 0.045) / 0.20, 0, 1));
  const starScale = heartFade * smoother(starAssemble);
  starGroup.position.y = STAR_Y + (1 - starAssemble) * 0.95 + Math.sin(time * 1.5) * 0.045;
  starGroup.rotation.y = -treeGroup.rotation.y + Math.sin(time * 0.65) * 0.30;
  updateLetterEnvelope(dt, time);
  const ignite = mode === 'tree' ? Math.exp(-Math.pow((mix - 0.055) / 0.030, 2.0)) : 0;
  const pulse = 1 + Math.sin(time * 2.2) * 0.06;
  starGroup.userData.glow.scale.setScalar((1.55 + ignite * 1.2) * pulse);
  starGroup.userData.glow.material.opacity = 0.09 + ignite * 0.14;
  starGroup.userData.flare.material.rotation = time * 0.15;
  starGroup.userData.flare.scale.setScalar((1.85 + ignite * 1.0) * (1 + Math.sin(time * 3.1) * 0.05));
  starGroup.userData.flare.material.opacity = 0.12 + ignite * 0.14;
  starGroup.scale.setScalar(Math.max(0.001, starScale));
  topSpire.visible = starScale > 0.02 && galaxyMix < 0.05;
  topSpire.material.uniforms.uAlpha.value = starScale * (1 - smooth(clamp(galaxyMix * 4, 0, 1)));
  topSpire.material.uniforms.uTime.value = time;
  topSpire.material.uniforms.uPR.value = currentPR;
  starGroup.visible = starScale > 0.015;

  // 金属 / 玻璃装饰球：随生长自下而上逐个“弹”出来
  for (let b = 0; b < ornBatches.length; b++) {
    const batch = ornBatches[b];
    batch.mesh.visible = solidBase > 0.004;
    if (!batch.mesh.visible) continue;
    const items = batch.items;
    for (let k = 0; k < items.length; k++) {
      const it = items[k];
      const dly = clamp(it.h * 0.70 + 0.10 + ((it.ph * 0.159) % 1) * 0.10, 0, 1);
      const raw = clamp((1 - mix - dly * 0.54 - 0.12) / 0.34, 0, 1);
      const asm = smoother(raw);
      const s = it.r * asm * solidBase * (1 + 0.03 * Math.sin(time * 2.2 + it.ph));
      _ornDummy.position.set(it.x, it.y, it.z);
      _ornDummy.rotation.set(it.ph * 0.35, time * 0.22 + it.ph, 0);
      _ornDummy.scale.setScalar(Math.max(0.0001, s));
      _ornDummy.updateMatrix();
      batch.mesh.setMatrixAt(k, _ornDummy.matrix);
    }
    batch.mesh.instanceMatrix.needsUpdate = true;
  }

  // 流光飘带引导星：沿粒子飘带当前生长笔尖温柔引路
  const ribbonFront = clamp((1 - mix) / 0.90, 0, 1);
  ribbonComet.visible = mix > 0.015 && mix < 0.992 && heartMix < 0.25 && mode === 'tree';
  if (ribbonComet.visible) {
    ribbonCenter(ribbonFront, _cometPos);
    ribbonComet.position.copy(_cometPos);
    ribbonComet.scale.setScalar(0.30 + 0.05 * Math.sin(time * 9.0));
    const fadeEnds = smooth(clamp((ribbonFront - 0.01) / 0.04, 0, 1)) * (1 - smooth(clamp((ribbonFront - 0.88) / 0.12, 0, 1)));
    ribbonComet.material.opacity = 0.52 * fadeEnds;
  }

  // 树下礼盒（外观与开盒动效升级；开关状态与回调逻辑保持不变）
  qInv.copy(treeGroup.quaternion).invert();
  _camLocal.copy(camera.position).applyQuaternion(qInv);
  {
    /* 相机在爱心局部空间的方位：0=正对爱心，1=完全从侧面看 → 侧面时适度压暗 */
    const sideF = 1 - Math.abs(_camLocal.z) / Math.max(1, _camLocal.length());
    particleMat.uniforms.uHeartDim.value = Math.max(0.2, 1 - sideF * 0.85);
  }
  const _giftVisibleBase = S.gifts;
  const _focusPos = _camLocal.clone().multiplyScalar(0.47);
  _focusPos.y -= 0.55;
  const treeProg = 1 - mix;
  for (let i = 0; i < giftBoxes.length; i++) {
    const g = giftBoxes[i], u = g.userData;
    const targetA = (mode === 'galaxy' || heartMix > 0.20) ? 1 : smoother(clamp((treeProg - 0.76 - u.boxId * 0.025) / 0.22, 0, 1));
    if (u.appearSmooth == null) u.appearSmooth = targetA;
    u.appearSmooth += (targetA - u.appearSmooth) * (1 - Math.exp(-dt * 4.5));
    g.visible = _giftVisibleBase && mode !== 'heart' && heartMix < 0.05 && (!INTERACTIVE_GIFT || !u.opened) && u.appearSmooth > 0.01;
    if (!g.visible) continue;

    u.openT = clamp(u.openT + (u.opening ? 1 : -1) * dt / (u.opening ? 0.95 : 0.42), 0, 1);
    const eo = smoother(u.openT);
    const openingNow = u.openT > 0.002;

    if (u.opening && u.openT > 0.10 && !u.burstFired) { u.burstFired = true; spawnGiftSparkles(g, 55); }
    if (u.opening && u.openT > 0.12 && u.openT < 0.96) { u.sparkAcc = (u.sparkAcc || 0) + dt * 90; const nEmit = Math.floor(u.sparkAcc); if (nEmit > 0) { u.sparkAcc -= nEmit; spawnGiftSparkles(g, nEmit); } }
    if (!u.opening && u.openT <= 0.01) { u.burstFired = false; u.sparkAcc = 0; }

    u.hop *= Math.pow(0.015, dt);
    if (!u.landed && u.appearSmooth > 0.97 && treeProg > 0.5) { u.landed = true; u.hop = Math.max(u.hop, 0.9); }
    if (u.appearSmooth < 0.4 || heartMix > 0.3) u.landed = false;
    const targetHover = (g === hoveredGift && st < 0.25 && !openingNow) ? 1 : 0;
    u.hover += (targetHover - u.hover) * (1 - Math.exp(-dt * 10));
    g.position.lerpVectors(u.treePos, u.scatterPos, galaxyMix);
    if (heartMix > 0.001) g.position.lerp(u.heartPos, heartMix);
    g.position.y -= (1 - u.appearSmooth) * (1 - u.appearSmooth) * 2.2;
    g.position.y += Math.sin(time * 1.4 + u.phase) * (0.022 + galaxyMix * 0.12 + heartMix * 0.035) * (1 - eo) + Math.sin(Math.min(1, u.hop) * Math.PI) * 0.35 * (1 - eo);
    g.rotation.y = (1 - heartMix) * (u.baseRotY + time * 0.4 * galaxyMix) + heartMix * (u.heartRotY + Math.sin(time * 0.9 + u.phase) * 0.08);
    g.rotation.x = Math.sin(time * 0.9 + u.phase) * 0.22 * galaxyMix;

    if (eo > 0.0001) {
      /* 朝镜头方向飞近一小段 + 适度放大，不再瞬移到屏幕正中央盖住整棵树 */
      _camDir.copy(_camLocal).sub(g.position).normalize();
      g.position.addScaledVector(_camDir, eo * 1.35);
      g.position.y += eo * 0.72 + Math.sin(time * 2.3) * 0.03 * eo;
      g.rotation.y += eo * 1.05 + Math.sin(time * 1.4) * 0.05 * eo;
      g.rotation.x *= (1 - eo);
    }
    const baseScale = (1 - heartMix * 0.13 + Math.sin(time * 2.3 + u.phase) * (0.035 + heartMix * 0.015) + u.hover * 0.16 + Math.sin(Math.min(1, u.hop) * Math.PI) * 0.08) * (1 + eo * 0.42) * (0.25 + 0.75 * u.appearSmooth);
    g.scale.setScalar(baseScale);

    const lp = smoother(clamp((u.openT - 0.12) / 0.80, 0, 1));
    u.lid.position.y = u.lidBaseY + lp * 0.44;
    u.lid.position.z = u.lidBaseZ + lp * 0.06;
    u.lid.rotation.x = -lp * 0.42;
    u.lid.rotation.y = lp * 0.62;
    u.glowInside.material.opacity = lp * (0.78 + 0.12 * Math.sin(time * 8.0));
    u.glowInside.scale.setScalar(0.72 + lp * 0.95);
    u.glowInside.visible = lp > 0.01;
  }

  // 拍立得照片挂件：局部枝条成形后再逐张从枝间浮现
  qBill.copy(qInv).multiply(camera.quaternion);
  const gGalaxy = smooth(galaxyMix);
  for (let i = 0; i < cards.length; i++) {
    const c = cards[i];
    const u = c.userData;
    const dlyLocal = clamp(u.hNorm * 0.70 + 0.10, 0, 1);
    const branchLocal = clamp((treeProg - dlyLocal * 0.54) / 0.46, 0, 1);
    const appearAt = 0.54 + (i / Math.max(1, cards.length - 1)) * 0.30;
    const rvTree = smooth(clamp((treeProg - appearAt) / 0.22, 0, 1));
    const rvHeart = smooth(clamp((heartMix - 0.04) / 0.40, 0, 1));
    const rvGal = smooth(clamp(galaxyMix * 1.5, 0, 1));
    const rvTarget = Math.max(rvTree, rvHeart, rvGal);
    if (u.rvSmooth < 0) u.rvSmooth = rvTarget;
    else u.rvSmooth += (rvTarget - u.rvSmooth) * (1 - Math.exp(-dt * 7.5));
    c.visible = S.photos && u.rvSmooth > 0.004;
    if (!c.visible) continue;
    const rv = u.rvSmooth;
    const eOut = easeOutCubic(rv);
    _cardPos.copy(u.treePos).addScaledVector(u.outDir, (1 - eOut) * 0.45);
    _cardPos.y -= (1 - eOut) * (1 - eOut) * 0.95;
    _cardPos.lerp(u.scatterPos, gGalaxy);
    _cardPos.lerp(u.heartPos, heartMix);
    c.position.copy(_cardPos);
    c.position.y += Math.sin(time * 0.85 + i) * 0.10 * gGalaxy + Math.sin(time * 1.2 + i * 1.3) * 0.04 * heartMix;
    const isHover = c === hoveredCard;
    _qTilt.setFromAxisAngle(_zAxis, u.heartTilt * heartMix * 0.7 + (1 - eOut) * 0.20);
    _qHeart.copy(qBill).multiply(_qTilt);
    if (heartMix > 0.001) {
      _eHeart.set(clamp((u.heartPos.y - 0.2) * 0.075, -0.22, 0.22), clamp(-u.heartPos.x * 0.095, -0.30, 0.30), u.heartTilt * 0.75, 'XYZ');
      _qCurve.setFromEuler(_eHeart);
      _qHeart.slerp(_qCurve, heartMix * 0.85);
    }
    _qBase.slerpQuaternions(u.treeQuat, _qHeart, heartMix);
    c.quaternion.slerpQuaternions(_qBase, qBill, isHover ? Math.max(gGalaxy, 0.55) : gGalaxy);
    c.rotateZ(Math.sin(time * 1.3 + i * 1.7) * (0.030 + 0.04 * gGalaxy) * (1 - heartMix * 0.5));
    c.material.opacity = clamp(rv, 0, 1);
    const targetScale = (0.86 + gGalaxy * 0.48 - heartMix * 0.24) * (1 + (u.sizeMul - 1) * heartMix) * (0.35 + 0.65 * easeOutBackSoft(rv)) * (isHover ? 1.18 : 1.0);
    c.scale.setScalar(c.scale.x + (targetScale - c.scale.x) * (1 - Math.exp(-dt * 9)));
    c.material.color.setHex(0xffffff);
  }

  updateFireworks(dt);
  updateGiftSparkles(dt, time);  updateFireworks(dt);
  updateMeteor(time, dt);

  controls.update();
  composer.render();
  captureVideoFrame(now);

  if (firstFrame) {
    firstFrame = false;
    const l = $('#loader');
    if (l) { l.style.opacity = 0; setTimeout(() => l.remove(), 950); }
  }
}
requestAnimationFrame(tick);

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  composer.setPixelRatio(currentPR);
  composer.setSize(innerWidth, innerHeight);
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden && music.on) setMusicPlaying(false);
  else if (!document.hidden) clock.getDelta();
});
applySettings();
