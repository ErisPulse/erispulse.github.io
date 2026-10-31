[English](README.md) | [简体中文](README.zh-CN.md) | [繁體中文](README.zh-TW.md) | [日本語](README.ja.md) | [Русский](README.ru.md)

<div align="center">

<img src="https://raw.githubusercontent.com/ErisPulse/ErisPulse/main/.github/assets/ErisPulseLogo.png" width="180" alt="erispulse.github.io" />

# erispulse.github.io

**ErisPulse 公式サイトとドキュメント**

<p>
  <a href="https://github.com/ErisPulse/ErisPulse/blob/main/LICENSE"><img src="https://img.shields.io/badge/License-MIT-blue?style=for-the-badge" alt="License"></a>
  <img src="https://raw.githubusercontent.com/ErisPulse/.github/main/assets/badges/official.svg" alt="ErisPulse">
</p>

</div>

---

## オンラインアクセス

| ページ | リンク | 説明 |
|------|------|------|
| 公式サイト | [www.erisdev.com](https://www.erisdev.com) | ホーム |
| ドキュメントセンター | [docs.html](https://www.erisdev.com/docs.html) | 完全な開発ドキュメント |
| モジュールマーケット | [market.html](https://www.erisdev.com/market.html) | モジュールの発見と共有 |
| AI Builder モジュールビルダー | [builder.erisdev.com](https://builder.erisdev.com) | 自然言語から使えるモジュールを生成（独立サイト） |
| 私たちについて | [about.html](https://www.erisdev.com/about.html) | チームとコントリビューター |

## ローカル実行

```bash
git clone https://github.com/ErisPulse/erispulse.github.io.git
cd erispulse.github.io
python -m http.server 8000
# ブラウザで http://localhost:8000 を開く
```

## デプロイ

リポジトリには GitHub Pages が設定済みです。`main` ブランチへのプッシュで自動デプロイされ、数分で反映されます。

## プロジェクト構成

```
erispulse.github.io/
├── assets/        # 静的リソース（css / img / js）
├── docs/          # ドキュメント内容（Markdown）
├── views/         # ビューフラグメント（JS が動的にロード）
├── index.html     # ホーム
├── docs.html      # ドキュメントセンター
├── market.html    # モジュールマーケット
├── about.html     # 私たちについて
└── sw.js          # Service Worker（PWA）
```

`docs.html` や `market.html` などの独立 HTML は SPA の SEO 入口です。同じ JS/CSS とビューフラグメントを共有し、異なる初期ビューをプリセットするだけです。

## 技術スタック

Vanilla JavaScript (ES6+) · CSS3 · Marked.js · Prism.js · Font Awesome 6 · Chart.js · Mermaid

## コントリビュート

不具合や改善提案は [Issues](https://github.com/ErisPulse/erispulse.github.io/issues) へ。コードのコントリビュートは標準の Fork → ブランチ → PR の流れに従います。

## コミュニティ

| プラットフォーム | リンク |
|------|------|
| GitHub | [ErisPulse](https://github.com/ErisPulse) |
| Telegram | [t.me/ErisPulse](https://t.me/ErisPulse) |
| QQ グループ | [参加する](https://qm.qq.com/q/TOwnCmypcy) |
| Yunhu | [グループチャットに参加](https://yhfx.jwznb.com/share?key=mr0vMbXhKJGt&ts=1770192749) |

## ライセンス

[MIT License](LICENSE)