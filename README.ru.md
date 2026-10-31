[English](README.md) | [简体中文](README.zh-CN.md) | [繁體中文](README.zh-TW.md) | [日本語](README.ja.md) | [Русский](README.ru.md)

<div align="center">

<img src="https://raw.githubusercontent.com/ErisPulse/ErisPulse/main/.github/assets/ErisPulseLogo.png" width="180" alt="erispulse.github.io" />

# erispulse.github.io

**Официальный сайт и документация ErisPulse**

<p>
  <a href="https://github.com/ErisPulse/ErisPulse/blob/main/LICENSE"><img src="https://img.shields.io/badge/License-MIT-blue?style=for-the-badge" alt="License"></a>
  <img src="https://raw.githubusercontent.com/ErisPulse/.github/main/assets/badges/official.svg" alt="ErisPulse">
</p>

</div>

---

## Онлайн

| Страница | Ссылка | Описание |
|------|------|------|
| Официальный сайт | [www.erisdev.com](https://www.erisdev.com) | Главная |
| Центр документации | [docs.html](https://www.erisdev.com/docs.html) | Полная документация разработчика |
| Маркетплейс модулей | [market.html](https://www.erisdev.com/market.html) | Поиск и обмен модулями |
| Конструктор модулей AI Builder | [builder.erisdev.com](https://builder.erisdev.com) | Генерация готовых модулей из естественного языка (отдельный сайт) |
| О нас | [about.html](https://www.erisdev.com/about.html) | Команда и контрибьюторы |

## Локальный запуск

```bash
git clone https://github.com/ErisPulse/erispulse.github.io.git
cd erispulse.github.io
python -m http.server 8000
# откройте http://localhost:8000 в браузере
```

## Развёртывание

В репозитории настроен GitHub Pages: пуш в ветку `main` автоматически развёртывает сайт в течение нескольких минут.

## Структура проекта

```
erispulse.github.io/
├── assets/        # статические ресурсы (css / img / js)
├── docs/          # содержимое документации (Markdown)
├── views/         # фрагменты представлений (динамически загружаются JS)
├── index.html     # главная
├── docs.html      # центр документации
├── market.html    # маркетплейс модулей
├── about.html     # о нас
└── sw.js          # Service Worker (PWA)
```

Отдельные HTML-страницы вроде `docs.html` и `market.html` — это SEO-точки входа SPA: они используют общие JS/CSS и фрагменты представлений, лишь предустанавливая разные начальные виды.

## Стек технологий

Vanilla JavaScript (ES6+) · CSS3 · Marked.js · Prism.js · Font Awesome 6 · Chart.js · Mermaid

## Участие

Об ошибках и предложениях сообщайте в [Issues](https://github.com/ErisPulse/erispulse.github.io/issues); вклад кода — по стандартной схеме Fork → ветка → PR.

## Сообщество

| Платформа | Ссылка |
|------|------|
| GitHub | [ErisPulse](https://github.com/ErisPulse) |
| Telegram | [t.me/ErisPulse](https://t.me/ErisPulse) |
| QQ-группа | [Вступить](https://qm.qq.com/q/TOwnCmypcy) |
| Yunhu | [Вступить в групповой чат](https://yhfx.jwznb.com/share?key=mr0vMbXhKJGt&ts=1770192749) |

## Лицензия

[MIT License](LICENSE)