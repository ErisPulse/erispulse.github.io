/**
 * 全局语言切换器按钮标签与选中状态同步
 */

import { I18n } from "../i18n.js?v=85967cbb10";

export function updateLangSwitcherUI() {
  const switcher = document.getElementById("global-lang-switcher");
  if (!switcher) return;

  const lang = I18n.getLang();
  const label = switcher.querySelector(".lang-label");
  if (label) {
    label.textContent = I18n.getLanguageName(lang);
  }

  switcher.querySelectorAll(".lang-switcher-option").forEach((option) => {
    if (option.getAttribute("data-lang") === lang) {
      option.classList.add("active");
    } else {
      option.classList.remove("active");
    }
  });
}
