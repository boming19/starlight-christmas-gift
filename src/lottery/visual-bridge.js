/* =========================================================================
 * 视觉交接 wheel.js（纯视觉过渡桥接层，可直接 <script> 引入在 xw-c.js 之后）
 * 只做两件事，绝不触碰抽奖逻辑：
 *   1. 在用户点击礼盒、__starlightOpenGift(boxId) 被调用时，把该礼盒的屏幕坐标写入 CSS 变量 --gx / --gy，
 *      并在礼盒飞到镜头、开盖发光的 0.88s 里，先铺一层暖香槟玫瑰色微光（z-index 150，低于转盘层 200）。
 *   2. 监听 #xwRoot 的 class（仅 class 属性观察），在转盘打开时让微光融入盘面背景、在关闭时柔淡散去。
 * 不修改 pendingBox / openTimer / state / localStorage，不调用任何抽奖函数，包装函数原样透传参数与返回值。
 * ========================================================================= */
(function () {
  'use strict';
  var docEl = document.documentElement;
  var aura = document.createElement('div');
  aura.className = 'xw-unbox-aura';
  aura.setAttribute('aria-hidden', 'true');
  aura.style.cssText = 'position:fixed;inset:0;z-index:150;pointer-events:none;opacity:0;transition:opacity .52s ease;';
  var halo = document.createElement('div');
  halo.style.cssText = 'position:absolute;width:46vmax;height:46vmax;left:0;top:0;transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(circle,rgba(255,234,206,.42) 0%,rgba(255,178,206,.22) 32%,rgba(255,178,206,0) 68%);filter:blur(10px);';
  aura.appendChild(halo);
  var ring = document.createElement('div');
  ring.style.cssText = 'position:absolute;width:180px;height:180px;left:0;top:0;transform:translate(-50%,-50%) scale(.3);border-radius:50%;border:1.5px solid rgba(255,228,196,.55);box-shadow:0 0 32px rgba(255,190,214,.35),inset 0 0 24px rgba(255,220,190,.22);opacity:0;transition:transform 1.05s cubic-bezier(.16,1,.3,1),opacity .9s ease;';
  aura.appendChild(ring);

  function mount() {
    if (!aura.parentNode) (document.body || docEl).appendChild(aura);
  }
  if (document.body) mount();
  else document.addEventListener('DOMContentLoaded', mount, { once: true });

  function setOrigin(boxId) {
    var px = window.innerWidth * 0.5, py = window.innerHeight * 0.68;
    try {
      if (window.__starlightGiftScreen) {
        var arr = window.__starlightGiftScreen() || [];
        for (var i = 0; i < arr.length; i++) {
          if (arr[i] && arr[i].id === boxId) { px = arr[i].x; py = arr[i].y; break; }
        }
      }
    } catch (e) {}
    var gx = (px / Math.max(1, window.innerWidth)) * 100 + '%';
    var gy = (py / Math.max(1, window.innerHeight)) * 100 + '%';
    docEl.style.setProperty('--gx', gx);
    docEl.style.setProperty('--gy', gy);
    var root = document.getElementById('xwRoot');
    if (root) { root.style.setProperty('--gx', gx); root.style.setProperty('--gy', gy); }
    halo.style.left = px + 'px'; halo.style.top = py + 'px';
    ring.style.left = px + 'px'; ring.style.top = py + 'px';
    return { px: px, py: py };
  }

  function triggerAura(boxId) {
    mount();
    setOrigin(boxId);
    aura.style.transition = 'opacity .42s ease';
    aura.style.opacity = '1';
    ring.style.transition = 'none';
    ring.style.transform = 'translate(-50%,-50%) scale(.25)';
    ring.style.opacity = '.85';
    void ring.offsetWidth;
    ring.style.transition = 'transform 1.05s cubic-bezier(.16,1,.3,1), opacity .95s ease';
    ring.style.transform = 'translate(-50%,-50%) scale(3.2)';
    ring.style.opacity = '0';
  }
  function fadeAura() {
    aura.style.transition = 'opacity .56s ease';
    aura.style.opacity = '0';
  }

  /* 包装 3D 开盒回调：只加视觉光晕，原函数原样调用 */
  function wrapHooks() {
    if (typeof window.__starlightOpenGift === 'function' && !window.__starlightOpenGift.__xwVisWrapped) {
      var origOpen = window.__starlightOpenGift;
      var wrappedOpen = function (boxId) {
        try { triggerAura(boxId); } catch (e) {}
        return origOpen.apply(this, arguments);
      };
      wrappedOpen.__xwVisWrapped = true;
      window.__starlightOpenGift = wrappedOpen;
    }
    if (typeof window.__starlightCancelGift === 'function' && !window.__starlightCancelGift.__xwVisWrapped) {
      var origCancel = window.__starlightCancelGift;
      var wrappedCancel = function (boxId) {
        try {
          var root0 = document.getElementById('xwRoot');
          if (root0 && root0.classList.contains('xw-hidden')) fadeAura();
        } catch (e) {}
        return origCancel.apply(this, arguments);
      };
      wrappedCancel.__xwVisWrapped = true;
      window.__starlightCancelGift = wrappedCancel;
    }
  }
  wrapHooks();
  var tries = 0;
  var timer = setInterval(function () {
    wrapHooks();
    if (++tries > 80 || (window.__starlightOpenGift && window.__starlightOpenGift.__xwVisWrapped)) clearInterval(timer);
  }, 50);

  /* 观察转盘层显隐 class：打开后微光融入贝母盘面，关闭时微光随淡出一起散去 */
  var rootEl = document.getElementById('xwRoot');
  if (rootEl && window.MutationObserver) {
    var wasHidden = rootEl.classList.contains('xw-hidden');
    new MutationObserver(function () {
      var hidden = rootEl.classList.contains('xw-hidden');
      if (hidden === wasHidden) return;
      wasHidden = hidden;
      if (!hidden) {
        /* 转盘层开始淡入：让前置暖光柔和退到盘面后面 */
        setTimeout(fadeAura, 160);
      } else {
        fadeAura();
      }
    }).observe(rootEl, { attributes: true, attributeFilter: ['class'] });
  }
})();
