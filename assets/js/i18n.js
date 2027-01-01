/**
 * ErisPulse i18n 国际化模块
 * 支持语言：zh-CN（简体中文）、en（English）、zh-TW（繁體中文）、ja（日本語）、ru（Русский）
 */

export const I18n = await (async function () {
  const STORAGE_KEY = "erispulse-lang";

  /**
   * 根据浏览器语言偏好检测默认语言
   * zh-CN → 简体中文，其它 zh 开头 → 繁體中文，其余按 ja / ru / en 匹配
   */
  function detectBrowserLang() {
    const lang = (
      navigator.language ||
      navigator.userLanguage ||
      "en"
    ).toLowerCase();
    if (lang === "zh-cn" || lang === "zh") return "zh-CN";
    if (lang.startsWith("zh")) return "zh-TW";
    if (lang.startsWith("ja")) return "ja";
    if (lang.startsWith("ru")) return "ru";
    return "en";
  }

  let currentLang = localStorage.getItem(STORAGE_KEY) || detectBrowserLang();

  // ==================== 翻译字典 ====================
  const messages = Object.create(null);
  const LANG_LOADERS = {
    "zh-CN": () => import("./i18n/zh-CN.js?v=85967cbb10"),
    en: () => import("./i18n/en.js?v=85967cbb10"),
    "zh-TW": () => import("./i18n/zh-TW.js?v=85967cbb10"),
    ja: () => import("./i18n/ja.js?v=85967cbb10"),
    ru: () => import("./i18n/ru.js?v=85967cbb10"),
  };
  const _langLoads = Object.create(null);

  /**
   * 加载指定语言字典；已加载或正在加载时复用同一 Promise
   * @param {string} lang
   * @returns {Promise<void>}
   */
  async function loadLanguage(lang) {
    if (messages[lang]) return;
    const loader = LANG_LOADERS[lang];
    if (!loader) throw new Error("Unsupported language: " + lang);
    if (_langLoads[lang]) return _langLoads[lang];
    _langLoads[lang] = loader()
      .then((mod) => { messages[lang] = mod.default; })
      .finally(() => { delete _langLoads[lang]; });
    return _langLoads[lang];
  }

  try {
    await loadLanguage(currentLang);
  } catch (e) {
    console.warn("[i18n] 语言包加载失败:", e);
    currentLang = "en";
    try { await loadLanguage("en"); } catch (e2) {}
  }
  // en 作为缺键回退语言，非英语环境也一并加载
  if (currentLang !== "en") {
    try {
      await loadLanguage("en");
    } catch (e) {
      console.warn("[i18n] 英语回退语言包加载失败:", e);
    }
  }

  // ==================== 核心方法 ====================

  /**
   * 获取翻译文本
   * @param {string} key - 翻译键
   * @param {Object} params - 替换参数，如 { name: 'xxx', n: 5 }
   * @returns {string}
   */
  function t(key, params) {
    const lang = currentLang;
    let text =
      (messages[lang] && messages[lang][key]) ||
      (messages.en && messages.en[key]) ||
      (messages["zh-CN"] && messages["zh-CN"][key]) ||
      key;

    if (params) {
      Object.keys(params).forEach((k) => {
        text = text.replace(new RegExp(`\\{${k}\\}`, "g"), params[k]);
      });
    }

    return text;
  }

  /**
   * 获取当前语言
   */
  function getLang() {
    return currentLang;
  }

  /**
   * 设置语言并更新所有 UI
   * @param {string} lang - 语言代码
   * @param {boolean} syncDocs - 是否同步文档语言
   */
  function setLang(lang, syncDocs = true) {
    if (!LANG_LOADERS[lang]) {
      console.warn(`不支持的语言: ${lang}`);
      return false;
    }
    if (!messages[lang]) {
      loadLanguage(lang)
        .then(() => setLang(lang, syncDocs))
        .catch((err) => console.warn("[i18n] 语言切换失败:", err));
      return false;
    }

    currentLang = lang;
    localStorage.setItem(STORAGE_KEY, lang);

    // 更新 HTML lang 属性
    const langMap = {
      "zh-CN": "zh-CN",
      en: "en",
      "zh-TW": "zh-TW",
      ja: "ja",
      ru: "ru",
    };
    document.documentElement.lang = langMap[lang] || lang;

    // 更新所有全局语言切换器的选中状态
    document.querySelectorAll(".global-lang-select").forEach((select) => {
      select.value = lang;
    });

    // 同步文档语言
    if (syncDocs) {
      localStorage.setItem("erispulse-docs-lang", lang);
    }

    // 更新所有带 data-i18n 属性的元素
    applyTranslations();

    // 通知动态渲染模块（社区列表、首页数据条等）按新语言重渲染
    document.dispatchEvent(new CustomEvent("erispulse-lang-changed"));

    return true;
  }

  /**
   * 应用翻译到所有带 data-i18n 属性的元素
   */
  function applyTranslations() {
    // 文本内容
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      el.textContent = t(key);

      // 代码块文本替换后需要重新高亮
      if (el.tagName === "CODE" && typeof Prism !== "undefined") {
        Prism.highlightElement(el);
      }
    });

    // placeholder 属性
    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const key = el.getAttribute("data-i18n-placeholder");
      el.placeholder = t(key);
    });

    // title 属性
    document.querySelectorAll("[data-i18n-title]").forEach((el) => {
      const key = el.getAttribute("data-i18n-title");
      el.title = t(key);
    });

    // aria-label 属性
    document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
      const key = el.getAttribute("data-i18n-aria");
      el.setAttribute("aria-label", t(key));
    });

    // innerHTML 属性（用于渲染 Markdown 等含 HTML 的翻译）
    document.querySelectorAll("[data-i18n-html]").forEach((el) => {
      const key = el.getAttribute("data-i18n-html");
      el.innerHTML = t(key);
    });
  }

  /**
   * 获取语言显示名称
   */
  function getLanguageName(lang) {
    const names = {
      "zh-CN": "简体中文",
      en: "English",
      "zh-TW": "繁體中文",
      ja: "日本語",
      ru: "Русский",
    };
    return names[lang] || lang;
  }

  /**
   * 获取支持的语言列表
   */
  function getSupportedLanguages() {
    return [
      { code: "zh-CN", name: "简体中文" },
      { code: "en", name: "English" },
      { code: "zh-TW", name: "繁體中文" },
      { code: "ja", name: "日本語" },
      { code: "ru", name: "Русский" },
    ];
  }

  /**
   * 初始化（在 DOMContentLoaded 时调用）
   */
  function init() {
    // 同步 localStorage
    localStorage.setItem("erispulse-docs-lang", currentLang);

    // 应用翻译
    applyTranslations();

    // 设置 HTML lang
    document.documentElement.lang = currentLang;
  }

  // 公共 API
  return {
    t,
    getLang,
    setLang,
    loadLanguage,
    applyTranslations,
    getLanguageName,
    getSupportedLanguages,
    init,
    STORAGE_KEY,
  };
})();
