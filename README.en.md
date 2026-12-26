# 🎄 Starlight Christmas Gift

> 🎄 **Live Demo (no install needed)**: **https://boming19.github.io/starlight-christmas-gift/**

> A **config-driven 3D interactive Christmas gift engine**: gift-box lottery with a pink aurora spinning wheel, two envelopes (wax-seal intro + rotating tree-branch secret letter), French & Chinese UI, Rose / Ice-Blue themes — all compiled into a **single offline HTML file** you can send directly via WeChat or deploy anywhere.

[中文 README（完整文档）](./README.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-f6c98f.svg)](LICENSE)

<p align="center">
  <img src="docs/screenshots/02-tree-rose.jpg" width="23%" alt="Rose theme" />
  <img src="docs/screenshots/03-lottery-wheel.jpg" width="23%" alt="Lottery wheel" />
  <img src="docs/screenshots/04-letter-modal.jpg" width="23%" alt="Branch letter" />
  <img src="docs/screenshots/05-iceblue.jpg" width="23%" alt="Iceblue theme" />
</p>

## Why it's fun
1. **Interactive gift-box unboxing + scripted lottery wheel (`interactive: true`)**
   - Click a 3D gift box hidden under the tree → it flies up to the camera, scales and opens its lid → bell chime (Web Audio) → an aurora-pink 8-sector wheel appears.
   - **Scripted outcomes (`attempts`)**: set exact sequences like `["empty", "giftA", "giftB"]` so the recipient never misses the real gift on a bad luck streak. Array length = number of draws.
   - **8-sector asymmetric random aesthetics**: 3 mystery gift sectors (~30% area) + 5 "Merry Christmas" sectors, non-adjacent, unequal angles, auto-validated.
   - **Pickup-code delivery**: display a text code, an embedded pickup screenshot (`codeImage`), or a heartfelt note (`textBody`).
   - **Persistent progress + one-tap replay**: state survives closing the browser; a "Play again" button resets the 3D boxes and counters cleanly.
2. **Dual-envelope storytelling**
   - Wax-seal opening envelope over a starry galaxy; tap to assemble the particle tree.
   - Optional **3D mini-envelope hanging on a rotating branch** (`letter` config): rotates with the tree, clickable only when facing the camera (`dot > 0.25` anti-ghost-tap), auto-avoiding photos, with a self-dismissing hint bubble and a typewriter long letter.
3. **Four scenes + full-skin themes**: Tree, Galaxy, 3D volumetric Heart (photos embedded *inside* the heart), Photo Gallery; `rose` and `iceblue` skins cover even the loading pulse ring and wax-seal animation.
4. **French i18n (`lang: "fr"`)**: translates buttons, navigation, dynamic gallery hints and toasts; customizable `toPrefix`.
5. **One-command reuse**: local photo paths are auto-converted to base64 and inlined; bundle is **offline-ready** (~1–1.5 MB single HTML).

## Quick start
```bash
npm install
npm run build                          # builds dev index.html + dist/starlight-gift-demo.html
npm run generate -- my-config.json out.html   # generate from your own JSON config
npm test                               # run unit tests (Node 22 built-in test runner)
```

Pre-built demos live in [`dist/`](./dist) — download and double-click to try immediately.
Non-coders can open `tools/photo-prep.html` in a browser to drag-and-drop photos, compress them locally, and export a ready-to-build `gift.config.json`.

Minimal example:
```json
{
  "to": "Camille",
  "lang": "fr",
  "message": "Joyeux Noël !",
  "from": "Alex",
  "theme": "rose",
  "interactive": true,
  "lottery": { "attempts": ["empty", "giftA", "giftB"] },
  "photos": [{ "src": "./photos/1.jpg", "caption": "" }]
}
```
See the [config field dictionary in README.md](./README.md#-配置字段全字典) for all options.

## License & Credits
MIT License. The base Three.js particle-tree scene derives from [Starlight Memory Tree](https://github.com/huhu181006-eng/starlight-memory-tree) (MIT, © 2026 huhu181006-eng). The lottery engine, dual-mode build pipeline, branch letter module, ice-blue skin, French i18n, and config tooling were built as extensive custom extensions for this project.
