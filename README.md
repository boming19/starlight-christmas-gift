# 🎄 Starlight Christmas Gift · 星光圣诞树礼物生成器

> 🎄 **在线试玩（无需下载，点开即玩）**：**https://boming19.github.io/starlight-christmas-gift/**

> **不是一个只能看看的圣诞网页，而是一套「能拆礼物、会中奖、能藏信、一条命令换人复用」的 3D 互动送礼引擎。**
>
> 改几行 JSON，放入照片，一条命令生成一个 **双击即开、可直接发微信的单文件离线 HTML**。

[![License: MIT](https://img.shields.io/badge/License-MIT-f6c98f.svg)](LICENSE)
![Three.js](https://img.shields.io/badge/Three.js-0.160-f06aa8)
![Single File HTML](https://img.shields.io/badge/Output-Offline%20Single%20HTML-ff8fb8)
![Languages](https://img.shields.io/badge/UI-中文%20%2F%20Français-8cc2ff)

<p align="center">
  <img src="docs/screenshots/02-tree-rose.jpg" width="23%" alt="玫瑰粉星光圣诞树" />
  <img src="docs/screenshots/03-lottery-wheel.jpg" width="23%" alt="礼盒抽奖转盘" />
  <img src="docs/screenshots/04-letter-modal.jpg" width="23%" alt="树上小信封长信" />
  <img src="docs/screenshots/05-iceblue.jpg" width="23%" alt="冰蓝白银主题" />
</p>

> 📱 无需部署即可体验：直接下载本仓库 `dist/` 目录下的 HTML 文件，双击或发到手机微信里就能打开。
> - `dist/starlight-gift-demo.html` —— **招牌互动抽奖礼盒版**（点击树下礼盒 → 开盒 → 转盘抽奖）
> - `dist/demo-pure-letter.html` —— 纯展示 + 枝头小信封长信版
> - `dist/demo-iceblue.html` —— 冰蓝白银纯展示版
> - `dist/demo-fr.html` —— 法语版（À Camille · Joyeux Noël）

[English README](./README.en.md)

---

## ✨ 核心创新一：沉浸式「3D 礼盒开盒 + 剧本式抽奖转盘」（招牌设计）

市面上绝大多数圣诞树网页只是“摆件 + 音乐”。本项目最核心的玩法创新，是把**线下拆礼物的期待感**做成了完整的交互闭环：

### 1. 完整的开盒仪式感链路
```
点击树下藏着的 3D 礼盒
  → 礼盒飞近镜头、放大、旋转、掀开盒盖（3D 物理感动画，约 0.88s）
  → 暖光绽放 + 三音阶圣诞铃声响起（Web Audio 实时合成，无音频文件）
  → 粉白极光贝母质感转盘柔滑淡入
  → 点击中心「开始抽奖」→ 指针减速定格 → 结果卡弹出 + 开盒烟花
```

- **3 个真实藏在树里的 3D 礼盒**：跟随树一起旋转，礼盒抽走后消失、放烟花庆祝，不会重复误抽。
- **8 扇区「不对称随机美学」布局**：3 个神秘礼物（合计约 30% 扇区）+ 5 个圣诞快乐祝福，但每块扇区角度**不相等、三奖互不相邻**，视觉自然不机械；每次新布局自动校验，保证不重叠、颜色交错。
- **「字头朝外」径向排版**：与经典转盘一致，转到上半盘字头朝上、下半盘字头朝下，可读性与传统大转盘手感一致，内嵌定制卡通贴纸。

### 2. 「剧本式」中奖控制，而不是听天由命（最懂送礼痛点）
送给喜欢的人抽礼物，最尴尬的就是对方连抽三次都没中、或者第一次就抽空了兴致。
本项目用 `lottery.attempts` **指定每一次抽奖的结果序列**：

```json
"lottery": {
  "attempts": ["empty", "giftA", "giftB"]
}
```
- `empty` = 未中奖（「可惜这一格没有礼物～」鼓励再拆一个）
- `giftA` = 中第一份礼物（`gifts[0]`），`giftB` = 中第二份（`gifts[1]`），也支持 `giftC`… 最多对应你的 `gifts` 数组长度
- **次数不设死**：写 2 个就抽 2 次、写 4 个就抽 4 次，`attempts` 数组长度就是总抽奖次数。

### 3. 取件码双形态 & 礼物文案全自由
- **取件码文字模式**：大字号卡片展示兑换码 + 提示语（例如 `code: "XQ-2026-1225"`），下方带调皮文案 `tip`（如「猜猜是什么」）。
- **取件码图片模式**：在 `codeImage` 里填一张本地截图路径（生成器自动转 base64 内嵌），直接弹出驿站取件码截图。
- **纯文字信笺模式**：在 `textBody` 里写一段话替代取件码区域（适合“第二份礼物等见面亲手给你”的约定感）。

### 4. 进度记忆 + 一键重置，绝不“关掉就坏”
- 抽奖进度自动持久化到 `localStorage`：**她中途关掉微信、过一小时再打开，已拆的礼盒不会神秘复活，进度不丢**。
- 「再玩一次」按钮常驻最前（仅在三次抽完且非旋转中出现）：一键重置已抽礼盒与计数，方便对方重玩体验或补看取件码。
- 防御式状态机：连点同一个盒子忽略、点另一个盒子自动合上上一个，杜绝 `pendingBox` 卡死导致礼盒再也点不开的常见 bug。

### 5. 一个开关切换「抽奖版」与「纯展示版」
- `interactive: true`：启用上述完整抽奖系统。
- `interactive: false`（或省略）：**自动完全不注入转盘 DOM 与 JS**（不是简单隐藏，而是包体更干净、逻辑零残留），树下礼盒纯装饰，点击只放大照片——适合送给家人朋友纯欣赏。

---

## 💌 核心亮点二：双信封叙事系统（开场火漆印 + 枝头秘密长信）

1. **开场粉白火漆印大信封**
   - 打开网页先看到一封躺在星河里的信笺，写着 `致 XXX`、祝福与落款，点击「拆开祝福 · 点亮圣诞树」才汇聚生长出整棵粒子树并绽放烟花。
   - **长名字自适应排版**：英文、法语长名字通过 `fitHeroTo` / `fitEnvTo` 按屏幕宽度动态缩字号与字距，`white-space: nowrap` 保证绝不折行溢出。
2. **可选：挂在枝头随树旋转的「第二封信」**
   - 配置 `letter` 非空字符串即开启；不填则不生成小信封和提示气泡，互不干扰。
   - **真·挂在树上**：小信封是 3D `treeGroup` 的子节点，固定在某一枝头角度，**树转到背面它就跟着转到背面**，初始自动选在镜头前方 ±0.7 rad 内**离照片最远**的位置，避免遮挡合照。
   - **防误触细节拉满**：只有信封正面朝向镜头（法线点积 `> 0.25`）时才响应点击，转到背面看不见时绝不会“幽灵弹窗”；点信封优先于附近照片，点别处仍优先放大照片。
   - **限时提示气泡**：开场信封收起进入树模式 3 秒后弹出引导气泡，6 秒自动消失；若用户先切去了星河/爱心模式，回到树模式后会自动补弹；一旦开过信就永远不再打扰。
   - **打字机长信**：逐段逐字显现，支持 `\n` 分段，点信纸立即展开全文，关闭弹窗自动清理定时器。

---

## 🎨 核心亮点三：多形态 3D 场景与全套换肤（连加载动画都不放过）

- **四种浏览形态**：
  - 🎄 **圣诞树**：螺旋汇聚生长，顶端立体金星、彩灯、挂饰、随机环绕的拍立得照片与树下礼盒。
  - ✦ **星河**：粒子星系螺旋旋转，点击视角可自由拖拽观察。
  - ❤ **爱心**：3D 圆润爱心体积，照片与礼物**镶嵌在爱心内部**被粒子包裹（不是围在外面一圈），支持自由旋转。
  - ▣ **回忆相册**：瀑布流照片墙，点开看高清大图、保存图片，未传照片时自动用 Canvas 程序绘制 8 张圣诞主题插画卡片。
- **双王牌视觉皮肤（`theme`）**：
  - `rose` 微醺玫瑰粉（另有 `classic` 翡绿黑金 / `champagne` 流光香槟 / `aurora` 极光冰雪可选）
  - `iceblue` **冰蓝白银主题**：不仅换树粒子和光晕颜色，还单独注入了一整套 CSS 皮肤（按钮胶囊、信封、弹窗、加载呼吸灯边框、火漆印脉冲 `@keyframes` 全部换蓝白），做到**从第一帧加载动画起零粉色残留**。
- **手势与音乐**：支持开启 MediaPipe 摄像头手势控制（隔空张合手操控场景），内置 Web Audio 八音盒风格《Jingle Bells》旋律，一键开关。

---

## 🌍 核心亮点四：中法双语（`lang: "fr"`）

一个字段 `lang: "fr"`，全站切换法语：
- 称呼前缀默认 `À `（可用 `toPrefix` 自定义如 `Pour `），落款改为 `— 名字`。
- 眉题 `JOYEUX NOËL`、开信按钮 `✦ Ouvrir · Allumer le sapin`、底部导航 `Sapin / Galaxie / Cœur / Souvenirs`。
- 连**相册动态描述文字、toast 提示**都做了法语分支（不会出现静态按钮翻了、点一下相册又跳回中文的问题）。
- 弯撇号 `’` 字体专门指定 Georgia / Times New Roman，避免被中文字体回退拉宽间距。

---

## 🚀 三分钟上手：别人怎么直接借用？

### 方式 A：完全不懂代码，只想改字换照片
1. 把仓库里的 `tools/photo-prep.html` 下载到电脑，用浏览器双击打开。
2. 拖入 4~8 张照片，填上称呼、祝福语、署名，选主题（粉/蓝）和模式（纯展示/抽奖），填取件码。
3. 点击「下载 `gift.config.json`」——工具已经自动帮你把照片压缩成 1280px 并内嵌进配置。
4. 装个 [Node.js](https://nodejs.org/)（LTS 版一路下一步），在本项目文件夹执行两行命令：
   ```bash
   npm install
   npm run generate -- gift.config.json my-gift.html
   ```
5. 得到 `my-gift.html`（约 1~2 MB），**微信直接发给对方就能打开**，也可以扔到 GitHub Pages / Cloudflare Pages / Netlify 变成在线链接。

### 方式 B：直接改 JSON（推荐开发者）
仓库自带 5 份开箱配置：

| 配置文件 | 效果 |
|---|---|
| `gift.config.json` | 招牌互动抽奖版（默认 `npm run build` 使用） |
| `examples/config.lottery.json` | 自定义中奖顺序、自定义奖品文案与独立存档键 |
| `examples/config.pure-letter.json` | 纯展示 + 枝头小信封打字机长信 |
| `examples/config.iceblue.json` | 冰蓝白银主题纯展示 |
| `examples/config.fr.json` | 全界面法语版 |

生成任意配置：
```bash
node scripts/generate.mjs examples/config.iceblue.json dist/elsa.html
```
> 💡 `photos` 里的 `src` **可以直接写你电脑上的图片相对路径**（如 `"./photos/1.jpg"`），构建器会自动转成 base64 内嵌，不需要自己手动转码。为防止误删心血，默认拒绝覆盖同名输出文件，确认覆盖请加 `--force`。

### 本地开发预览（改源码）
```bash
npm install
npm run build -- --dev   # 生成读取外部 config.js 的 index.html
npm start                # 本地服务器 http://localhost:8080（支持 --tunnel 公网隧道分享）
```
核心渲染**完全离线可用**；只有主动开启「手势控制」时会按需从 CDN 加载 MediaPipe Hands 模型。

---

## ⚙️ 配置字段全字典

| 字段 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `to` | string | `""` | 对方昵称，显示在开场信封与顶部大字标题 |
| `message` | string | `""` | 祝福语（超长中文自动折行，超过 12 字遇感叹号自动分两行） |
| `from` | string | `""` | 署名，自动拼接破折号（中文 `——`、法语 `—`） |
| `theme` | string | `"rose"` | `rose` / `iceblue` / `classic` / `champagne` / `aurora` |
| `interactive` | boolean | `false` | `true` 开启礼盒开盒转盘抽奖；`false` 为纯展示 |
| `lang` | string | `"zh"`（默认中文） | 设为 `"fr"` 开启全界面法语 |
| `toPrefix` | string | `"致 "` / `"À "` | 自定义称呼前缀 |
| `letter` | string | 无 | 填非空文本则在树上挂第二封长信小信封，支持 `\n` 分段 |
| `photos` | Array | 8 张程序插画卡片 | 每项为 `{ "src": "路径或base64", "caption": "可选注脚", "faceSticker": false }`；建议 4~8 张 |
| `settings.count` | number | `300000` | 粒子规模参数（默认 30 万级渲染目标，内置自适应帧率保护，老手机可降到 80000~120000） |
| `settings.snowAmt` | number | `0.75` | 飘雪浓度 `0~1` |
| `settings.bloom` | number | `0.32` | 辉光强度 |
| `lottery.attempts` | string[] | `["empty","giftA","giftB"]` | 剧本式抽奖结果序列，数组长度即总抽奖次数 |
| `lottery.gifts` | object[] | 2 份默认神秘礼物 | 见下方子字段 |
| `lottery.storageKey` | string | `"xmas-starlight-wheel-v1"` | `localStorage` 存档键；同一域名发多个人时建议各设不同值 |
| `lottery.gifts[].kicker` | string | - | 结果卡顶部小英文眉题 |
| `lottery.gifts[].title` | string | - | 奖品名（显示为「恭喜抽中 · XXX」） |
| `lottery.gifts[].code` | string | - | 取件码文字（`textBody` 为空时显示） |
| `lottery.gifts[].codeImage` | string | `""` | 取件码截图路径或 dataURL（优先于 `code` 显示） |
| `lottery.gifts[].codeNote` | string | - | 取件码下方补充小字 |
| `lottery.gifts[].tip` | string | - | 底部调皮提示语 |
| `lottery.gifts[].textBody` | string | - | 若填写此字段，则结果卡中部显示这段文字而非取件码框 |

---

## 🏗️ 工程架构与二次开发

```mermaid
flowchart LR
  A["gift.config.json<br/>称呼/主题/抽奖剧本/照片"] --> G["scripts/build.mjs<br/>renderGiftHtml()"]
  P["本地照片文件"] -->|自动 base64 编码| G
  S["src/app.js + template.html"] -->|esbuild IIFE 打包| G
  CSS["src/styles/*.css<br/>皮肤与主题覆写"] --> G
  L["src/lottery/*<br/>抽奖引擎（interactive=true 时注入）"] --> G
  G --> OUT["单文件离线 HTML<br/>内联全部引擎/字体/照片/配置"]
```

### 目录结构
```text
├── src/
│   ├── app.js                 # 3D 场景、粒子系统、手势、音乐、双信封、相册主逻辑（未压缩源码）
│   ├── template.html          # DOM 与基础 CSS 模板
│   ├── styles/                # 纯展示视觉皮肤、花体字体内嵌子集、冰蓝换肤覆写
│   └── lottery/               # 礼盒抽奖模块：DOM / 转盘引擎 / 3D 开盒视觉桥接
├── scripts/
│   ├── build.mjs              # esbuild 打包 + 单文件组装核心（导出 renderGiftHtml）
│   └── generate.mjs           # 命令行一键生成器（防覆盖保护）
├── examples/                  # 4 套场景化配置示例
├── tools/photo-prep.html      # 纯前端照片压缩 + 配置生成小工具
├── dist/                      # 已编译好的 4 个演示成品（可直接下载体验）
├── tests/build.test.mjs       # Node 原生 test runner 单元测试（无额外测试框架）
└── .github/workflows/ci.yml   # GitHub Actions 自动跑测试与构建
```

### 在二次开发中解决的典型工程问题（踩坑记录也是开源价值）
- **防误触与幽灵弹窗**：3D 物体在屏幕上的 2D 投影，即使转到背面依然能被射线打到。本项目结合「物体朝向相机点积 > 0.25 + 仅在树模式且信封可见时响应 + 点信附近优先信、其余位置优先照片 + 34px 小半径兜底」，彻底解决了“信封转到背面看不见还弹出信纸”的怪 bug。
- **移动端轻点抖动容差**：手机手指轻点会有 1~2mm 位移，统一采用鼠标 7px、触摸/手写笔 16px 位移阈值，区分“拖拽转视角”和“点击物体”。
- **性能与省电**：主渲染循环复用预分配的 `Vector3` 临时变量做到接近零 GC 分配；页面切后台自动降载；高粒子数下带帧率自适应保护，保证微信内置 WebView 流畅运行。
- **长文本与国际化排版**：名字长度不再靠固定 `font-size` 赌运气，而是根据 `window.innerWidth - 24` 实测宽度动态计算缩放比，并监听 `resize` 重算。

### 运行测试
```bash
npm test
```
基于 Node 22 内置 `node:test`，覆盖标题生成、互动/纯展示模块隔离注入、自定义奖品配置透传、本地图片路径转 base64、法语与冰蓝主题预设及无私人数据残留检查。

---

## 📜 开源协议与致谢（License & Credits）

本项目以 **MIT License** 开源，欢迎自由使用、修改、二次分发和商用（请保留 LICENSE 中的版权说明）。

**Base / 致谢**：本项目的 Three.js 粒子圣诞树底层场景与 WebGL 渲染框架基于开源项目 [Starlight Memory Tree (v2.1.0)](https://github.com/huhu181006-eng/starlight-memory-tree)（MIT License, Copyright © 2026 huhu181006-eng）深度二次开发。

**本仓库在其基础上新增与重构的核心能力**（约占当前送礼功能的绝大部分代码与交互设计）：
- 原创 XW-C 礼盒开盒与剧本式抽奖转盘系统（8 扇区不对称随机布局、固定结果序列、取件码文字/截图、进度持久化与防卡死重置、再玩一次）
- 原创「纯展示 / 互动抽奖」双模式构建管线，同一套源码按 JSON 一键切换
- 原创枝头悬挂随转小信封与打字机第二封信模块（含朝向拾取防误触、限时提示气泡补弹、与照片避让）
- 粉白火漆印开场信封定制、冰蓝白银全局皮肤（含加载与火漆印零粉色残留修复）
- 全界面法语国际化（`lang: "fr"`）与长名字自适应缩放排版
- 爱心内部照片均匀镶嵌、星河视觉调优、礼盒在爱心模式下隐藏等交互细节优化
- 配置驱动的单文件构建链（本地照片自动 base64、防覆盖保护）、零基础照片压缩配置工具、单元测试与 GitHub Actions CI

> 注：仓库中所有示例称呼、取件码与信件文案均为通用演示占位内容，请替换成你自己的信息后再发给朋友。演示用的卡通贴纸仅用于非商业祝福场景，如需商业使用请自行替换素材。
