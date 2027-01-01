/**
 * GitHub 访问源设置：单选（镜像 / 直连 / 自定义）+ 自定义输入 + 测连接
 */
function setupGhProxySetting() {
    const group = document.getElementById('gh-proxy-group');
    if (!group) return;
    const customBox = document.getElementById('gh-proxy-custom');
    const customInput = document.getElementById('gh-proxy-custom-input');
    const current = String(state.userSettings.gh_proxy ?? 'https://cdn.gh-proxy.org/');
    const isCustom = current && current !== 'https://cdn.gh-proxy.org/';
    group.querySelectorAll('input[name="gh-proxy"]').forEach(r => {
        r.checked = isCustom ? r.value === 'custom' : r.value === current;
    });
    if (customInput) {
        customInput.value = isCustom ? current : '';
    }
    if (customBox) customBox.classList.toggle('is-hidden', !isCustom);

    const apply = (value) => {
        state.userSettings.gh_proxy = value;
        saveUserSettings();
    };

    group.addEventListener('change', () => {
        const picked = group.querySelector('input[name="gh-proxy"]:checked');
        if (!picked) return;
        const custom = picked.value === 'custom';
        if (customBox) customBox.classList.toggle('is-hidden', !custom);
        if (!custom) { apply(picked.value); return; }
        if (customInput) { customInput.focus(); apply(customInput.value.trim()); }
    });

    customInput && customInput.addEventListener('change', () => apply(customInput.value.trim()));

    const testBtn = document.getElementById('gh-proxy-test-btn');
    const result = document.getElementById('gh-proxy-test-result');
    if (testBtn && result) {
        testBtn.addEventListener('click', async () => {
            result.textContent = I18n.t('settings.proxyTesting');
            result.className = 'setting-status';
            const url = CONFIG.ghProxy() + 'https://raw.githubusercontent.com/ErisPulse/ErisPulse/Develop/v2/pyproject.toml';
            const t0 = performance.now();
            try {
                const ctrl = new AbortController();
                const timer = setTimeout(() => ctrl.abort(), 8000);
                const r = await fetch(url, { cache: 'no-store', signal: ctrl.signal });
                clearTimeout(timer);
                if (!r.ok) throw new Error('HTTP ' + r.status);
                const ms = Math.round(performance.now() - t0);
                result.textContent = I18n.t('settings.proxyOk', { ms });
                result.className = 'setting-status is-ok';
            } catch (e) {
                result.textContent = I18n.t('settings.proxyFail');
                result.className = 'setting-status is-fail';
            }
        });
    }
}

/**
 * 设置与主题：用户偏好持久化、主题切换、全局语言切换器、设置页表单
 *
 * 说明：语言切换的核心逻辑 handleLanguageSwitch 定义在 docs.js，
 * 本模块只负责 UI 绑定并委托调用。
 */

import { CONFIG } from '../config.js?v=85967cbb10';
import { I18n } from '../i18n.js?v=85967cbb10';
import { state, saveUserSettings } from '../core/state.js?v=85967cbb10';
import { showMessage } from '../core/notify.js?v=85967cbb10';
import { updateLangSwitcherUI } from '../core/lang-switcher.js?v=85967cbb10';
import * as home from './home.js?v=85967cbb10';

/** 主题切换过渡结束后，卡面由实心恢复为毛玻璃的过渡时长（ms） */
const THEME_SETTLE_MS = 220;

/** 按需加载文档模块并调用其中方法 */
function withDocs(fn) {
    import('./docs.js?v=85967cbb10').then(fn).catch((err) => console.error('[settings] 文档模块加载失败:', err));
}

// 仅设置模块使用的本地状态
let currentTheme = 'light';

export function applyUserSettings() {
    applyThemeSetting();

    if (!state.userSettings.animations) {
        document.body.classList.add('no-animations');
    } else {
        document.body.classList.remove('no-animations');
    }

    if (state.userSettings.compactLayout) {
        document.body.classList.add('compact-layout');
    } else {
        document.body.classList.remove('compact-layout');
    }

    if (state.userSettings.showLineNumbers) {
        document.body.classList.add('show-line-numbers');
        document.querySelectorAll('pre').forEach(function (pre) {
            pre.classList.add('line-numbers');
        });
    } else {
        document.body.classList.remove('show-line-numbers');
    }

    if (!state.userSettings.stickyNav) {
        document.body.classList.add('no-sticky-nav');
    } else {
        document.body.classList.remove('no-sticky-nav');
    }
}

function applyThemeSetting() {
    if (state.userSettings.theme === 'auto') {
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        document.documentElement.setAttribute('data-theme', prefersDark ? 'dark' : 'light');
    } else {
        document.documentElement.setAttribute('data-theme', state.userSettings.theme);
    }
    updateThemeToggleIcon();
}

function updateThemeToggleIcon() {
    const icon = document.getElementById('theme-toggle-icon');
    if (!icon) return;
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    icon.className = isDark ? 'fas fa-moon' : 'fas fa-sun';
}

export function setupThemeToggle() {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    currentTheme = localStorage.getItem(CONFIG.STORAGE_KEYS.THEME) || (prefersDark ? 'dark' : 'light');
    applyTheme();
}

function applyTheme() {
    applyThemeSetting();
}

function toggleTheme(event) {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const newTheme = isDark ? 'light' : 'dark';
    // 切到暗色时她戴上墨镜（彩蛋，1.6 秒后自动收起）
    if (newTheme === 'dark') {
        import('../core/emote-pop.js?v=85967cbb10').then(m => m.showEmotePop('shades', I18n.t('emote.nightMode'))).catch(() => {});
    }
    state.userSettings.theme = newTheme;
    localStorage.setItem(CONFIG.STORAGE_KEYS.THEME, newTheme);
    saveUserSettings();

    var x, y;
    var btn = document.getElementById('theme-toggle');
    if (event && typeof event.clientX === 'number' && event.clientX > 0) {
        x = event.clientX;
        y = event.clientY;
    } else if (btn) {
        var rect = btn.getBoundingClientRect();
        x = rect.left + rect.width / 2;
        y = rect.top + rect.height / 2;
    } else {
        x = window.innerWidth / 2;
        y = 0;
    }

    var supportsVT = typeof document.startViewTransition === 'function';
    var animationsEnabled = !document.body.classList.contains('no-animations');
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (supportsVT && animationsEnabled && !reduceMotion) {
        var maxRadius = Math.hypot(
            Math.max(x, window.innerWidth - x),
            Math.max(y, window.innerHeight - y)
        );

        // 两个方向统一为新画面圆形扩张：旧画面完整垫底，过渡结束时伪元素销毁
        // 露出的即真实画面；旧画面在上层收缩的方向会在销毁瞬间露出底层造成闪烁
        document.documentElement.classList.add('theme-transitioning');

        var transition = document.startViewTransition(function () {
            applyThemeSetting();
        });

        transition.ready.then(function () {
            // ease-in-out 使半径全程匀速变化；ease-out 类曲线前段过快，视觉上接近瞬切
            document.documentElement.animate(
                {
                    clipPath: [
                        'circle(0px at ' + x + 'px ' + y + 'px)',
                        'circle(' + maxRadius + 'px at ' + x + 'px ' + y + 'px)'
                    ]
                },
                {
                    duration: 450,
                    easing: 'cubic-bezier(0.42, 0, 0.58, 1)',
                    pseudoElement: '::view-transition-new(root)'
                }
            );
        });

        transition.finished.then(function () {
            // 换为恢复期类：卡面由实心回到毛玻璃，带过渡而非跳变
            document.documentElement.classList.remove('theme-transitioning');
            document.documentElement.classList.add('theme-settling');
            setTimeout(function () {
                document.documentElement.classList.remove('theme-settling');
            }, THEME_SETTLE_MS);
        }).catch(function () {
            document.documentElement.classList.remove('theme-transitioning', 'theme-settling');
        });
    } else {
        applyThemeSetting();
    }
}

// ==================== 全局语言切换 ====================

export function setupGlobalLangSwitcher() {
    const switcher = document.getElementById('global-lang-switcher');
    const btn = document.getElementById('lang-switcher-btn');
    if (!switcher || !btn) return;

    // 设置初始按钮标签和激活状态
    updateLangSwitcherUI();

    // 点击按钮 → 切换下拉
    btn.addEventListener('click', function (e) {
        e.stopPropagation();
        switcher.classList.toggle('open');
    });

    // 点击语言选项 → 切换语言
    switcher.querySelectorAll('.lang-switcher-option').forEach(option => {
        option.addEventListener('click', function (e) {
            e.stopPropagation();
            const newLang = this.getAttribute('data-lang');
            if (newLang && newLang !== I18n.getLang()) {
                withDocs((docs) => docs.handleLanguageSwitch(newLang, e.clientX, e.clientY));
            }
            switcher.classList.remove('open');

            // 移动端：切换后收起汉堡菜单
            if (window.innerWidth <= 768) {
                const hamburger = document.getElementById('hamburger');
                const navContainer = document.getElementById('nav-container');
                if (hamburger && navContainer) {
                    hamburger.classList.remove('active');
                    navContainer.classList.remove('active');
                }
            }
        });
    });

    // 点击页面其他区域关闭下拉
    document.addEventListener('click', function (e) {
        if (!switcher.contains(e.target)) {
            switcher.classList.remove('open');
        }
    });
}

// ==================== 设置页表单 ====================

/**
 * 设置页主题分段控件：跟随系统 / 亮色 / 暗色，写入用户设置并即时应用
 */
function setupThemeSeg() {
    const group = document.getElementById('st-theme-group');
    if (!group) return;
    const current = state.userSettings.theme || 'auto';
    group.querySelectorAll('input[name="st-theme"]').forEach(r => { r.checked = r.value === current; });
    group.addEventListener('change', () => {
        const picked = group.querySelector('input[name="st-theme"]:checked');
        if (!picked) return;
        state.userSettings.theme = picked.value;
        saveUserSettings();
        applyThemeSetting();
    });
}

/**
 * 设置页侧栏：点击滚动定位 + 分组进入视口时同步高亮
 */
function setupSideSpy() {
    const side = document.getElementById('st-side');
    if (!side) return;
    const navs = [...side.querySelectorAll('.st-nav[data-target]')];
    const setActive = (id) => navs.forEach(n => {
        const on = n.dataset.target === id;
        n.classList.toggle('active', on);
        if (on) n.setAttribute('aria-current', 'true');
        else n.removeAttribute('aria-current');
    });
    navs.forEach(n => n.addEventListener('click', () => {
        const g = document.getElementById(n.dataset.target);
        if (g) g.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setActive(n.dataset.target);
    }));
    const groups = navs.map(n => document.getElementById(n.dataset.target)).filter(Boolean);
    const io = new IntersectionObserver(entries => {
        const vis = entries.filter(e => e.isIntersecting)
            .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (vis.length) setActive(vis[0].target.id);
    }, { rootMargin: '-90px 0px -55% 0px' });
    groups.forEach(g => io.observe(g));
}

/** 设置页缓存统计行：遍历本地缓存条目计数并估算体积 */
function fillCacheStats() {
    const el = document.getElementById('st-cache-stats');
    if (!el) return;
    const cache = CONFIG.DOCS && CONFIG.DOCS.contentCache;
    const prefix = (cache && cache.keyPrefix) || 'erispulse-doc-content:';
    let count = 0;
    let bytes = 0;
    try {
        for (let i = 0; i < localStorage.length; i++) {
            const k = localStorage.key(i);
            if (k && k.startsWith(prefix)) {
                count++;
                bytes += ((localStorage.getItem(k) || '').length) * 2;
            }
        }
    } catch (e) {}
    el.textContent = count > 0
        ? I18n.t('settings.cacheStats', { n: count, size: (bytes / 1048576).toFixed(1) })
        : I18n.t('settings.cacheStatsEmpty');
}

export function setupSettings() {
    setupGhProxySetting();
    setupThemeSeg();
    setupSideSpy();
    fillCacheStats();
    const themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', toggleTheme);
    }

    if (document.getElementById('reset-settings')) {
        document.getElementById('reset-settings').addEventListener('click', function () {
            if (confirm(I18n.t('settings.resetConfirm'))) {
                localStorage.removeItem(CONFIG.STORAGE_KEYS.SETTINGS);
                location.reload();
            }
        });
    }

    if (document.getElementById('animations-toggle')) {
        document.getElementById('animations-toggle').addEventListener('change', function () {
            state.userSettings.animations = this.checked;
            saveUserSettings();
            home.resetFeatureCards();
            if (this.checked) {
                document.body.classList.remove('no-animations');
            } else {
                document.body.classList.add('no-animations');
            }
            // 开关切换后必须重算特性区布局（内部按当前状态选择叙事/平铺），
            // 否则会停在"绝对定位 + 平铺样式"的中间态
            home.setupHomeAnimations();
        });
    }

    if (document.getElementById('compact-layout')) {
        document.getElementById('compact-layout').addEventListener('change', function () {
            state.userSettings.compactLayout = this.checked;
            saveUserSettings();
            if (this.checked) {
                document.body.classList.add('compact-layout');
            } else {
                document.body.classList.remove('compact-layout');
            }
        });
    }

    if (document.getElementById('show-line-numbers')) {
        document.getElementById('show-line-numbers').addEventListener('change', function () {
            state.userSettings.showLineNumbers = this.checked;
            saveUserSettings();

            if (this.checked) {
                document.body.classList.add('show-line-numbers');
                document.querySelectorAll('pre').forEach(pre => {
                    pre.classList.add('line-numbers');
                });
                Prism.highlightAll();
            } else {
                document.body.classList.remove('show-line-numbers');
                document.querySelectorAll('pre').forEach(pre => {
                    pre.classList.remove('line-numbers');
                });
            }
        });
    }

    if (document.getElementById('sticky-nav')) {
        document.getElementById('sticky-nav').addEventListener('change', function () {
            state.userSettings.stickyNav = this.checked;
            saveUserSettings();
            if (this.checked) {
                document.body.classList.remove('no-sticky-nav');
            } else {
                document.body.classList.add('no-sticky-nav');
            }
        });
    }

    // 离线优先模式
    if (document.getElementById('disable-online-refresh')) {
        document.getElementById('disable-online-refresh').addEventListener('change', function () {
            state.userSettings.disableOnlineCacheRefresh = this.checked;
            saveUserSettings();
            var msg = this.checked
                ? I18n.t('settings.offlineFirstOn')
                : I18n.t('settings.offlineFirstOff');
            showMessage(msg, 'success');
        });
    }

    // 管理文档缓存
    if (document.getElementById('manage-docs-cache-btn')) {
        document.getElementById('manage-docs-cache-btn').addEventListener('click', function () {
            withDocs((docs) => docs.openDocsCacheModal());
        });
    }

    // 清除全部语言文档缓存
    if (document.getElementById('clear-all-docs-cache-btn')) {
        document.getElementById('clear-all-docs-cache-btn').addEventListener('click', function () {
            withDocs((docs) => docs.clearAllDocsContentCache());
        });
    }

    if (document.getElementById('close-docs-cache-modal')) {
        document.getElementById('close-docs-cache-modal').addEventListener('click', function () {
            withDocs((docs) => docs.closeDocsCacheModal());
        });
    }

    if (document.getElementById('docs-cache-modal')) {
        document.getElementById('docs-cache-modal').addEventListener('click', function (e) {
            if (e.target === this) withDocs((docs) => docs.closeDocsCacheModal());
        });
    }

    setTimeout(initSettingsForm, 100);
}


function initSettingsForm() {
    if (document.getElementById('animations-toggle')) {
        document.getElementById('animations-toggle').checked = state.userSettings.animations;
    }
    if (document.getElementById('compact-layout')) {
        document.getElementById('compact-layout').checked = state.userSettings.compactLayout;
    }
    if (document.getElementById('show-line-numbers')) {
        document.getElementById('show-line-numbers').checked = state.userSettings.showLineNumbers;
    }
    if (document.getElementById('sticky-nav')) {
        document.getElementById('sticky-nav').checked = state.userSettings.stickyNav;
    }
    if (document.getElementById('disable-online-refresh')) {
        document.getElementById('disable-online-refresh').checked = state.userSettings.disableOnlineCacheRefresh !== false;
    }
}

