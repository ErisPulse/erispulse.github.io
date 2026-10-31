[English](README.md) | [简体中文](README.zh-CN.md) | [繁體中文](README.zh-TW.md) | [日本語](README.ja.md) | [Русский](README.ru.md)

<div align="center">

<img src="https://raw.githubusercontent.com/ErisPulse/ErisPulse/main/.github/assets/ErisPulseLogo.png" width="180" alt="erispulse.github.io" />

# erispulse.github.io

**ErisPulse 官方網站與文件**

<p>
  <a href="https://github.com/ErisPulse/ErisPulse/blob/main/LICENSE"><img src="https://img.shields.io/badge/License-MIT-blue?style=for-the-badge" alt="License"></a>
  <img src="https://raw.githubusercontent.com/ErisPulse/.github/main/assets/badges/official.svg" alt="ErisPulse">
</p>

</div>

---

## 線上訪問

| 頁面 | 鏈接 | 說明 |
|------|------|------|
| 官方網站 | [www.erisdev.com](https://www.erisdev.com) | 首頁 |
| 文件中心 | [docs.html](https://www.erisdev.com/docs.html) | 完整的開發文件 |
| 模組市場 | [market.html](https://www.erisdev.com/market.html) | 發現和分享模組 |
| AI Builder 模組構建器 | [builder.erisdev.com](https://builder.erisdev.com) | 自然語言生成可用模組（獨立站點） |
| 關於我們 | [about.html](https://www.erisdev.com/about.html) | 團隊和貢獻者 |

## 本地運行

```bash
git clone https://github.com/ErisPulse/erispulse.github.io.git
cd erispulse.github.io
python -m http.server 8000
# 浏览器访问 http://localhost:8000
```

## 部署

倉庫已配置 GitHub Pages，推送到 `main` 分支自動部署，幾分鐘後生效。

## 項目結構

```
erispulse.github.io/
├── assets/        # 静态资源（css / img / js）
├── docs/          # 文档内容（Markdown）
├── views/         # 视图片段（由 JS 动态加载）
├── index.html     # 首页
├── docs.html      # 文档中心
├── market.html    # 模块市场
├── about.html     # 关于我们
└── sw.js          # Service Worker（PWA）
```

`docs.html`、`market.html` 等獨立 HTML 是 SPA 的 SEO 入口，共享相同的 JS/CSS 與視圖片段，僅預設不同的初始視圖。

## 技術棧

原生 JavaScript (ES6+) · CSS3 · Marked.js · Prism.js · Font Awesome 6 · Chart.js · Mermaid

## 貢獻

發現問題或改進建議請到 [Issues](https://github.com/ErisPulse/erispulse.github.io/issues) 提交；代碼貢獻走標準 Fork → 分支 → PR 流程。

## 社區

| 平台 | 鏈接 |
|------|------|
| GitHub | [ErisPulse](https://github.com/ErisPulse) |
| Telegram | [t.me/ErisPulse](https://t.me/ErisPulse) |
| QQ 群 | [點擊加入](https://qm.qq.com/q/TOwnCmypcy) |
| 雲湖 | [加入群聊](https://yhfx.jwznb.com/share?key=mr0vMbXhKJGt&ts=1770192749) |

## 許可證

[MIT License](LICENSE)