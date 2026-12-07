/**
 * 文档中心：三级导航、搜索浮层、面包屑、文档加载/渲染、
 * 离线本地化（下载/缓存管理）、版本更新检测、语言切换核心逻辑。
 *
 * 这里集中了所有文档视图相关的状态与函数；handleLanguageSwitch /
 * updateLangSwitcherUI 也定义于此。
 */

import { CONFIG } from '../config.js?v=4c1f7a2e6b';
import { I18n } from '../i18n.js?v=4c1f7a2e6b';
import { state, saveUserSettings } from '../core/state.js?v=4c1f7a2e6b';
import { showMessage, showActionToast, escapeHtml, timeAgo } from '../core/notify.js?v=4c1f7a2e6b';
import { showEmotePop } from '../core/emote-pop.js?v=4c1f7a2e6b';
import { enhanceGitHubMarkdown, preprocessErisTags } from '../core/gh-markdown.js?v=4c1f7a2e6b';
import { DocsIndexManager } from './docs-index.js?v=4c1f7a2e6b';
import { DocsContentCache } from './docs-cache.js?v=4c1f7a2e6b';
import { renderModules } from './marketplace.js?v=a6f92c31d4';
import { resetBanner } from './home.js?v=4c1f7a2e6b';
import { updateView } from './nav.js?v=4c1f7a2e6b';

// 导航状态管理（仅文档模块内部使用）
let currentNavState = 'categories'; // 'categories', 'documents', 'chapters'
let currentCategory = null;
let currentDocPath = null;
let currentChapterToc = [];

var _docsLibsLoaded = false;
var _docsIndexesLoaded = false;

// 章节深链定位后短暂抑制 scroll-spy 的 hash 回写（时间戳，ms）
let suppressSectionHashSyncUntil = 0;
// scroll-spy hash 回写节流定时器
let _sectionHashSyncTimer = null;

// ==================== 语言切换（核心逻辑） ====================

/**
 * 更新全局语言切换器按钮标签和选项激活状态
 */
export function updateLangSwitcherUI() {
    const switcher = document.getElementById('global-lang-switcher');
    if (!switcher) return;

    const lang = I18n.getLang();
    const label = switcher.querySelector('.lang-label');
    if (label) {
        label.textContent = I18n.getLanguageName(lang);
    }

    switcher.querySelectorAll('.lang-switcher-option').forEach(option => {
        if (option.getAttribute('data-lang') === lang) {
            option.classList.add('active');
        } else {
            option.classList.remove('active');
        }
    });
}

/**
 * 统一处理语言切换（全局切换器和文档侧边栏切换器共用）
 * 使用 View Transitions API 从点击位置发出圆形波纹揭示动画。
 */
export function handleLanguageSwitch(lang, originX, originY) {
    console.log('切换语言:', lang);

    var x = (typeof originX === 'number') ? originX : window.innerWidth / 2;
    var y = (typeof originY === 'number') ? originY : window.innerHeight / 2;

    var supportsVT = typeof document.startViewTransition === 'function';
    var animationsEnabled = !document.body.classList.contains('no-animations');
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (supportsVT && animationsEnabled && !reduceMotion) {
        var maxRadius = Math.hypot(
            Math.max(x, window.innerWidth - x),
            Math.max(y, window.innerHeight - y)
        );

        document.documentElement.classList.add('lang-transitioning');

        var transition = document.startViewTransition(function () {
            _doLanguageSwitch(lang);
        });

        transition.ready.then(function () {
            document.documentElement.animate(
                {
                    clipPath: [
                        'circle(0px at ' + x + 'px ' + y + 'px)',
                        'circle(' + maxRadius + 'px at ' + x + 'px ' + y + 'px)'
                    ]
                },
                {
                    duration: 450,
                    easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
                    pseudoElement: '::view-transition-new(root)'
                }
            );
        });

        transition.finished.then(function () {
            document.documentElement.classList.remove('lang-transitioning');
        });
    } else {
        _doLanguageSwitch(lang);
    }
}

/**
 * 语言切换的实际逻辑（同步 DOM 更新 + 异步索引/文档重载）
 */
function _doLanguageSwitch(lang) {
    const prevDocPath = currentDocPath;

    I18n.setLang(lang, true);
    updateLangSwitcherUI();

    DocsIndexManager.clearCache();
    DocsIndexManager.loadMapping().then(() => {
        DocsIndexManager.loadSearchIndex();
        if (prevDocPath) {
            navigateToDocument(prevDocPath);
        }
    }).catch(err => {
        console.error('切换语言失败:', err);
        showMessage(I18n.t('common.langSwitchFailed'), 'error');
    });

    if (prevDocPath) {
        const docsContent = document.getElementById('docs-content');
        if (docsContent) {
            docsContent.innerHTML = `
                <div style="text-align: center; padding: 3rem 0;">
                    <i class="fas fa-spinner fa-pulse fa-3x"></i>
                    <p>${I18n.t('docs.loading')}</p>
                </div>
            `;
        }
    } else {
        showCategoryLevel();
        updateBreadcrumb(null);
        history.pushState(null, null, '#docs');

        currentNavState = 'categories';
        currentCategory = null;
        currentDocPath = null;
        currentChapterToc = [];

        const docsContent = document.getElementById('docs-content');
        if (docsContent) {
            docsContent.innerHTML = `
                <div>
                    <h1>${I18n.t('docs.welcome')}</h1>
                    <p>${I18n.t('docs.welcome.desc')}</p>
                    <p>${I18n.t('docs.welcome.hint')}</p>
                    ${docsGuideCardsHtml()}
                </div>
            `;
            // 引导卡文案带 data-i18n 属性，注入后统一翻译
            I18n.applyTranslations();
        }
    }

    updateDocsActionButtons();
    updateDocsCacheStatus();

    if (document.getElementById('market-view').classList.contains('active')) {
        renderModules();
    }

    resetBanner();

    showMessage(I18n.t('common.langSwitched', { name: I18n.getLanguageName(lang) }), 'success');
}

/**
 * 文档欢迎页的「你想做什么」引导卡（紧凑版，与首页引导区共用 guide.* 文案）
 */
function docsGuideCardsHtml() {
    const cards = [
        { icon: 'fa-rocket', href: '#docs/quick-start.md', key: 'quickstart' },
        { icon: 'fa-robot', href: '#docs/getting-started/first-bot.md', key: 'firstbot' },
        { icon: 'fa-puzzle-piece', href: '#docs/developer-guide/modules/getting-started.md', key: 'module' },
        { icon: 'fa-plug', href: '#docs/platform-guide/README.md', key: 'platform' },
        { icon: 'fa-wand-magic-sparkles', href: '#docs/ai-support/README.md', key: 'ai' },
        { icon: 'fa-mobile-screen', href: '#docs/ecosystem/app.md', key: 'app' }
    ];
    return `<div class="docs-guide-grid">${cards.map(c => `
        <a href="${c.href}" class="guide-card">
            <div class="guide-card-icon"><i class="fas ${c.icon}"></i></div>
            <div class="guide-card-body">
                <h3 class="guide-card-title" data-i18n="guide.${c.key}.title">${I18n.t('guide.' + c.key + '.title')}</h3>
                <p class="guide-card-desc" data-i18n="guide.${c.key}.desc">${I18n.t('guide.' + c.key + '.desc')}</p>
            </div>
            <i class="fas fa-arrow-right guide-card-arrow"></i>
        </a>`).join('')}</div>`;
}

// ==================== 文档版本更新检测 ====================

export async function runBackgroundVersionCheck() {
    if (state.versionNotified || !navigator.onLine) return;

    var langs = I18n.getSupportedLanguages();
    var hasAnyLocalized = langs.some(function (l) {
        return DocsContentCache.isLocalized(l.code);
    });
    if (!hasAnyLocalized) return;

    try {
        var remoteVersion = await fetchSdkVersion();
        if (!remoteVersion) return;

        var outdated = langs.filter(function (l) {
            var v = DocsContentCache.getLocalizedVersion(l.code);
            return v && v !== 'unknown' && v !== remoteVersion;
        });

        if (outdated.length > 0) {
            state.versionNotified = true;
            var firstOld = DocsContentCache.getLocalizedVersion(outdated[0].code) || '?';
            showActionToast(
                I18n.t('settings.docsCacheUpdateToast', { old: firstOld, new: remoteVersion }),
                I18n.t('settings.docsCacheGoUpdate'),
                function () {
                    history.pushState(null, null, '#settings');
                    updateView('settings');
                    updateDocsCacheStatus();
                    checkDocsVersionUpdate();
                }
            );
        }
    } catch (e) {
        // 网络异常时静默
    }
}

// ==================== 文档模块初始化 ====================

export function loadDocsLibs() {
    if (_docsLibsLoaded) return;
    _docsLibsLoaded = true;
    var libs = [
        'https://cdnjs.cloudflare.com/ajax/libs/Chart.js/3.9.1/chart.min.js',
        'https://cdnjs.cloudflare.com/ajax/libs/mermaid/10.9.1/mermaid.min.js'
    ];
    libs.forEach(function (url) {
        var s = document.createElement('script');
        s.src = url;
        s.defer = true;
        if (url.includes('mermaid')) {
            s.onload = function () { if (typeof mermaid !== 'undefined') mermaid.initialize({ startOnLoad: false }); };
        }
        document.head.appendChild(s);
    });
}

export function loadDocsIndexes() {
    if (_docsIndexesLoaded) return;
    _docsIndexesLoaded = true;
    DocsIndexManager.loadMapping().catch(err => {
        console.error('映射索引加载失败:', err);
    });
    DocsIndexManager.loadSearchIndex().catch(err => {
        console.error('搜索索引加载失败:', err);
    });
}

export function setupDocumentation() {
    renderDocsNavigation();
    setupDocumentationSearch();
    setupBreadcrumbNavigation();
    setupDocumentActions();
    setupDocumentationResponsive();
    setupGlobalNavigationEvents();
    setupChapterBar();

    DocsIndexManager.onLoad(function (type, success, data, error) {
        if (type === 'mapping' || type === 'search') {
            renderDocsNavigation();
            if (DocsIndexManager.isLoaded()) {
                console.log('文档索引加载完成');

                const hash = window.location.hash.substring(1);
                if (hash === 'docs') {
                    showCategoryLevel();
                }

                setTimeout(runBackgroundVersionCheck, 2000);
            }
        }

        if (!success && error) {
            console.error(`加载${type === 'mapping' ? '映射' : '搜索'}索引失败:`, error);
            if (type === 'mapping') {
                const docsContent = document.getElementById('docs-content');
                if (docsContent && !DocsIndexManager.mapping) {
                    docsContent.innerHTML = `
                        <div class="error-message" style="text-align: center; padding: 3rem 0;">
                            <i class="fas fa-exclamation-triangle" style="font-size: 3rem; color: var(--danger); margin-bottom: 1rem;"></i>
                            <h3>${I18n.t('docs.loadIndexFailed')}</h3>
                            <p>${error.message}</p>
                            <button onclick="location.reload()" style="margin-top: 1rem; padding: 0.5rem 1.5rem; background: var(--primary); color: white; border: none; border-radius: var(--radius); cursor: pointer;">
                                <i class="fas fa-sync-alt"></i> ${I18n.t('market.reload')}
                            </button>
                        </div>
                    `;
                }
            }
        }
    });
}

// ==================== 三级导航系统 ====================

function renderDocsNavigation() {
    const navContainer = document.querySelector('.docs-nav-container');
    if (!navContainer) {
        console.warn('renderDocsNavigation: 导航容器未找到');
        return;
    }

    const mapping = DocsIndexManager.mapping;

    if (!mapping || !mapping.categories) {
        navContainer.innerHTML = `<p style="padding: 1rem; text-align: center; color: var(--text-secondary);">${I18n.t('common.loading')}</p>`;
        return;
    }

    // 索引晚于文档内容到达时（深链直达常见），重新同步到当前文档的
    // 章节侧栏与面包屑，而不是重置回分类列表冲掉已有状态
    if (currentDocPath && currentNavState !== 'categories') {
        showChapterToc(currentDocPath);
        updateBreadcrumb(currentDocPath);
        return;
    }

    showCategoryLevel();
}

export function showCategoryLevel() {
    currentNavState = 'categories';
    currentCategory = null;

    const navContainer = document.querySelector('.docs-nav-container');
    const mapping = DocsIndexManager.mapping;

    if (!mapping || !mapping.categories) return;

    let navHtml = '<div class="docs-nav-view">';
    navHtml += '<div class="category-list">';

    for (const [categoryId, category] of Object.entries(mapping.categories)) {
        const icon = getCategoryIcon(categoryId, category);
        const safeId = escapeHtml(categoryId);
        navHtml += `
            <div class="category-item" data-category="${safeId}">
                <i class="category-icon fas ${icon}"></i>
                <span class="category-name">${safeId}</span>
                <span class="doc-count">${category.count || 0}</span>
                <i class="chevron fas fa-chevron-right"></i>
            </div>
        `;
    }

    navHtml += '</div></div>';

    navContainer.innerHTML = navHtml;

    document.querySelectorAll('.category-item').forEach(item => {
        item.addEventListener('click', function () {
            const categoryId = this.getAttribute('data-category');
            showDocumentList(categoryId);
        });
    });

    syncChapterBar();
}

function renderDocItemHtml(doc) {
    const isActive = doc.path === currentDocPath ? 'active' : '';
    const icon = getDocIcon(doc);
    const safePath = escapeHtml(doc.path);
    const safeTitle = escapeHtml(doc.title);
    return `
        <a href="#docs/${safePath}" class="doc-item ${isActive}" data-doc="${safePath}" data-title="${safeTitle}">
            <i class="fas ${icon}"></i>
            <span>${safeTitle}</span>
        </a>
    `;
}

function showDocumentList(categoryId) {
    currentNavState = 'documents';
    currentCategory = categoryId;

    const navContainer = document.querySelector('.docs-nav-container');
    const mapping = DocsIndexManager.mapping;
    const category = mapping.categories[categoryId];

    if (!category) return;

    const rootDocs = category.documents || [];
    const subgroups = category.subgroups || {};
    const subGroupKeys = Object.keys(subgroups);

    let navHtml = '<div class="docs-nav-view">';

    navHtml += `
        <div class="docs-nav-breadcrumb">
            <a class="breadcrumb-back" data-action="back-to-categories">
                <i class="fas fa-arrow-left"></i>
                <span>${I18n.t('docs.backToCategories')}</span>
            </a>
            <span class="breadcrumb-title">${escapeHtml(categoryId)}</span>
        </div>
    `;

    if (subGroupKeys.length > 0) {
        if (rootDocs.length > 0) {
            navHtml += '<div class="doc-list">';
            rootDocs.forEach(doc => { navHtml += renderDocItemHtml(doc); });
            navHtml += '</div>';
        }

        subGroupKeys.forEach(subKey => {
            const sg = subgroups[subKey];
            const sgIcon = getSubgroupIcon(sg);
            const isAutoApi = sg.isAutoApi === true || subKey === '__auto_api__';
            const safeKey = escapeHtml(subKey);
            const safeSgName = escapeHtml(sg.name);
            navHtml += `
                <div class="doc-subgroup${isAutoApi ? ' auto-api-subgroup' : ''}" data-subgroup-key="${safeKey}">
                    <div class="doc-subgroup-header" data-subgroup="${safeKey}">
                        <i class="fas ${sgIcon}"></i>
                        <span>${safeSgName}</span>
                        <span class="subgroup-count">${sg.documents.length}</span>
                        <i class="fas fa-chevron-down subgroup-chevron"></i>
                    </div>
                    <div class="doc-list subgroup-docs">
            `;
            sg.documents.forEach(doc => { navHtml += renderDocItemHtml(doc); });
            // auto_api 嵌套二级子分组（CLI / Core / runtime 等）
            if (sg._auto_subgroups) {
                for (const [childKey, childSg] of Object.entries(sg._auto_subgroups)) {
                    const childIcon = getSubgroupIcon(childSg);
                    const safeChildKey = escapeHtml(subKey) + '/' + escapeHtml(childKey);
                    const safeChildName = escapeHtml(childSg.name);
                    navHtml += `
                        <div class="doc-subgroup doc-subgroup-nested">
                            <div class="doc-subgroup-header" data-subgroup="${safeChildKey}">
                                <i class="fas ${childIcon}"></i>
                                <span>${safeChildName}</span>
                                <span class="subgroup-count">${childSg.documents.length}</span>
                                <i class="fas fa-chevron-down subgroup-chevron"></i>
                            </div>
                            <div class="doc-list subgroup-docs">
                    `;
                    childSg.documents.forEach(doc => { navHtml += renderDocItemHtml(doc); });
                    navHtml += '</div></div>';
                }
            }
            navHtml += '</div></div>';
        });
    } else {
        navHtml += '<div class="doc-list">';
        rootDocs.forEach(doc => { navHtml += renderDocItemHtml(doc); });
        navHtml += '</div>';
    }

    // 如果是 API 参考分类且 auto_api 未合并，追加虚拟占位子分组
    const isApiReference = isApiReferenceCategory(category, categoryId);
    if (isApiReference && !DocsIndexManager.autoApiMerged) {
        // 在最后插入虚拟子分组（默认折叠）
        const autoApiName = getAutoApiSubgroupDisplayName();
        navHtml += `
            <div class="doc-subgroup auto-api-subgroup is-placeholder collapsed" data-auto-api="1">
                <div class="doc-subgroup-header" data-subgroup="__auto_api__">
                    <i class="fas fa-microchip"></i>
                    <span>${autoApiName}</span>
                    <span class="subgroup-count subgroup-count-loading">…</span>
                    <i class="fas fa-chevron-down subgroup-chevron"></i>
                </div>
                <div class="doc-list subgroup-docs">
                    <div class="auto-api-loading-hint">
                        <i class="fas fa-circle-notch fa-spin"></i>
                        <span>${I18n.t('docs.loading') || 'Loading...'}</span>
                    </div>
                </div>
            </div>
        `;
    }

    navHtml += '</div>';
    navContainer.innerHTML = navHtml;

    navContainer.querySelector('.breadcrumb-back')?.addEventListener('click', showCategoryLevel);

    navContainer.querySelectorAll('.doc-subgroup-header').forEach(header => {
        header.addEventListener('click', function (e) {
            e.stopPropagation();
            const subgroup = this.closest('.doc-subgroup');
            // 首次展开 auto_api 占位子分组 → 触发懒加载
            if (subgroup && subgroup.classList.contains('is-placeholder') && subgroup.classList.contains('collapsed')) {
                handleAutoApiLazyLoad(subgroup, categoryId);
            }
            subgroup.classList.toggle('collapsed');
        });
    });

    syncChapterBar();
}

function isApiReferenceCategory(category, categoryId) {
    if (!category) return false;
    const docs = category.documents || [];
    if (docs.length > 0 && docs[0].path && docs[0].path.startsWith('api-reference/')) {
        return true;
    }
    // 多语言键名兜底
    const apiNames = ['API 参考', 'API Reference', 'API 參考', 'API リファレンス', 'Справочник API'];
    return apiNames.includes(categoryId);
}

function getAutoApiSubgroupDisplayName() {
    const map = {
        'zh-CN': '自动生成 API',
        'en': 'Auto-generated API',
        'zh-TW': '自動生成 API',
        'ja': '自動生成 API',
        'ru': 'Авто-API',
    };
    return map[I18n.getLang()] || 'Auto-generated API';
}

async function handleAutoApiLazyLoad(subgroupEl, categoryId) {
    if (subgroupEl.dataset.autoApiLoading === '1') return;
    subgroupEl.dataset.autoApiLoading = '1';
    try {
        await DocsIndexManager.loadAutoApiMapping();
        // 合并完成后，重新渲染当前文档列表
        if (currentNavState === 'documents' && currentCategory === categoryId) {
            showDocumentList(categoryId);
        }
    } catch (e) {
        console.error('auto_api 加载失败:', e);
        subgroupEl.dataset.autoApiLoading = '';
    }
}

/* ==================== 文档导航壳（移动端吸顶条 + PC 收起/恢复） ====================
   ≤991px：侧栏（搜索 + 三态导航）常驻吸顶导航条面板。
   ≥992px：默认侧栏内联；点侧栏头部的收起按钮 → 侧栏搬进导航条（与移动端
   同一形态），导航条左侧出现「恢复侧边栏」按钮；点恢复 → 侧栏回布局原位。
   偏好持久化在 localStorage（erispulse-docs-sidebar）。 */
const SIDEBAR_STORE_KEY = 'erispulse-docs-sidebar';

const navShell = {
    row: null,
    bar: null,
    toggle: null,
    label: null,
    panel: null,
    restore: null,
    collapseBtn: null,
    sidebar: null,
    layout: null,
    main: null,
    open: false,
    collapsed: false,
    isMobile: false,
    ready: false,
};

export function setupChapterBar() {
    navShell.row = document.getElementById('docs-chapter-bar-row');
    navShell.bar = document.getElementById('docs-chapter-bar');
    if (!navShell.row || !navShell.bar) return;
    navShell.toggle = navShell.bar.querySelector('.docs-chapter-bar-toggle');
    navShell.label = navShell.bar.querySelector('.docs-chapter-bar-label');
    navShell.panel = navShell.bar.querySelector('.docs-chapter-bar-panel');
    navShell.restore = document.getElementById('docs-sidebar-restore');
    navShell.ready = true;

    navShell.toggle.setAttribute('aria-label', I18n.t('docs.chapterbar.toggleAria'));
    navShell.toggle.addEventListener('click', () => setChapterBarOpen(!navShell.open));
    document.addEventListener('click', (e) => {
        if (navShell.open && !navShell.row.contains(e.target)) setChapterBarOpen(false);
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && navShell.open) setChapterBarOpen(false);
    });
    if (navShell.restore) {
        navShell.restore.addEventListener('click', () => setSidebarCollapsed(false));
    }

    // PC 收起按钮（在侧栏头部，随侧栏一起被搬移，收起态下兼作恢复入口）
    const aside = document.querySelector('.docs-sidebar');
    const header = document.querySelector('.docs-sidebar-header');
    if (aside && header) {
        navShell.sidebar = aside;
        navShell.collapseBtn = document.createElement('button');
        navShell.collapseBtn.type = 'button';
        navShell.collapseBtn.className = 'docs-sidebar-collapse-btn';
        navShell.collapseBtn.setAttribute('aria-label', I18n.t('docs.sidebar.collapseAria'));
        navShell.collapseBtn.innerHTML = '<i class="fas fa-outdent"></i>';
        navShell.collapseBtn.addEventListener('click', () => {
            const next = !navShell.collapsed;
            setSidebarCollapsed(next);
            // 收起后自动展开面板（零延迟）
            if (next) setTimeout(() => setChapterBarOpen(true), 0);
        });
        header.appendChild(navShell.collapseBtn);
    }
    navShell.layout = document.querySelector('.docs-layout');
    navShell.main = document.querySelector('.docs-main');

    try { navShell.collapsed = localStorage.getItem(SIDEBAR_STORE_KEY) === 'collapsed'; } catch (e) { /* 忽略 */ }

    const mq = window.matchMedia('(max-width: 991px)');
    const apply = () => { navShell.isMobile = mq.matches; renderNavShell(); };
    if (mq.addEventListener) mq.addEventListener('change', apply);
    else if (mq.addListener) mq.addListener(apply);
    apply();
}

function setSidebarCollapsed(collapsed) {
    navShell.collapsed = collapsed;
    try { localStorage.setItem(SIDEBAR_STORE_KEY, collapsed ? 'collapsed' : 'open'); } catch (e) { /* 忽略 */ }
    renderNavShell();
}

/* 侧栏泊位：移动端或 PC 收起态 → 导航条面板；否则回布局原位 */
function renderNavShell() {
    if (!navShell.ready || !navShell.sidebar || !navShell.layout || !navShell.main) return;
    const dockInBar = navShell.isMobile || navShell.collapsed;
    if (dockInBar) {
        if (navShell.sidebar.parentElement !== navShell.panel) {
            navShell.panel.appendChild(navShell.sidebar);
        }
        navShell.layout.classList.add('nav-in-bar');
    } else {
        if (navShell.sidebar.parentElement !== navShell.layout) {
            navShell.layout.insertBefore(navShell.sidebar, navShell.main);
        }
        navShell.layout.classList.remove('nav-in-bar');
        setChapterBarOpen(false);
    }
    navShell.row.hidden = !dockInBar;
    if (navShell.restore) {
        navShell.restore.hidden = navShell.isMobile || !navShell.collapsed;
    }
    if (navShell.collapseBtn) {
        navShell.collapseBtn.querySelector('i').className =
            navShell.collapsed ? 'fas fa-table-columns' : 'fas fa-outdent';
    }
    updateChapterBarLabel();
}

function setChapterBarOpen(open) {
    if (!navShell.ready) return;
    navShell.open = open;
    navShell.bar.classList.toggle('open', open);
    navShell.panel.hidden = !open;
    navShell.toggle.setAttribute('aria-expanded', String(open));
    // 面板展开期间隐藏外侧恢复按钮（面板内已有同功能入口）
    if (navShell.restore) {
        navShell.restore.hidden = navShell.isMobile || !navShell.collapsed || open;
    }
    if (open) {
        // 展开即定位到当前阅读位置
        scrollActiveNavItemIntoView();
    }
}

/* 把面板内的当前项（章节/文档/分类）滚到可视区中部 */
function scrollActiveNavItemIntoView() {
    if (!navShell.panel) return;
    const active = navShell.panel.querySelector(
        '.chapter-item.active, .doc-item.active, .category-item.active'
    );
    if (!active) return;
    const itemRect = active.getBoundingClientRect();
    const panelRect = navShell.panel.getBoundingClientRect();
    const outOfView = itemRect.top < panelRect.top + 8
        || itemRect.bottom > panelRect.bottom - 8;
    if (outOfView) {
        active.scrollIntoView({ block: 'center' });
    }
}

/* 导航状态 → 导航条标题（分类态/文档态/章节态） */
function syncChapterBar() {
    if (!navShell.ready) return;
    updateChapterBarLabel();
}

function updateChapterBarLabel() {
    if (!navShell.ready || !navShell.label) return;
    if (currentNavState === 'chapters') {
        const active = document.querySelector('.chapter-item.active .chapter-text');
        navShell.label.textContent = active ? active.textContent
            : (DocsIndexManager.getDocumentTitle(currentDocPath) || I18n.t('docs.chapterbar.title'));
    } else if (currentNavState === 'documents') {
        navShell.label.textContent = currentCategory || I18n.t('docs.chapterbar.title');
    } else {
        navShell.label.textContent = I18n.t('docs.chapterbar.selectCategory');
    }
}

/* scrollspy 命中章节时：导航条标题同步（面板内高亮由侧栏 .chapter-item.active 原生承担） */
function updateChapterBarActive() {
    if (!navShell.ready || navShell.row.hidden || currentNavState !== 'chapters') return;
    const active = document.querySelector('.chapter-item.active .chapter-text');
    if (active && navShell.label) navShell.label.textContent = active.textContent;
}

function showChapterToc(docPath) {
    currentDocPath = docPath;

    const navContainer = document.querySelector('.docs-nav-container');
    const docTitle = DocsIndexManager.getDocumentTitle(docPath);

    if (!currentChapterToc || currentChapterToc.length === 0) {
        // 无章节大纲：导航回退到所属分类的文档列表，避免状态与面板错位
        const category = DocsIndexManager.getDocumentCategory(docPath);
        if (category && category.name) {
            showDocumentList(category.name);
        } else {
            showCategoryLevel();
        }
        return;
    }

    currentNavState = 'chapters';

    let navHtml = '<div class="docs-nav-view">';

    navHtml += `
        <div class="docs-nav-breadcrumb">
            <a class="breadcrumb-back" data-action="back-to-docs">
                <i class="fas fa-arrow-left"></i>
                <span>${I18n.t('docs.backToDocs')}</span>
            </a>
            <span class="breadcrumb-title">${docTitle || I18n.t('docs.toc')}</span>
        </div>
    `;

    navHtml += '<div class="chapter-toc">';

    // 扁平渲染：跳过 H1，从 H2 开始展示；前缀 H1/H2/H3 徽章，按层级缩进
    const tocItems = currentChapterToc.filter(item => item.level > 1);
    tocItems.forEach(item => {
        navHtml += `
            <div class="chapter-item level-${item.level}" data-target="${escapeHtml(item.id)}">
                <span class="chapter-badge">${item.level}</span>
                <span class="chapter-text">${escapeHtml(item.text)}</span>
            </div>
        `;
    });

    navHtml += '</div></div>';

    navContainer.innerHTML = navHtml;

    navContainer.querySelector('.breadcrumb-back')?.addEventListener('click', () => {
        if (currentCategory) {
            showDocumentList(currentCategory);
        } else {
            showCategoryLevel();
        }
    });

    updateActiveChapter();

    // 索引可能晚于内容到达，此处顺带刷新面包屑（补齐分类层级与文档标题）
    updateBreadcrumb(docPath);

    // 单列布局下侧栏（分类/文档树）保留在顶部，章节导航由浮动章节条承担
    syncChapterBar();
}

function updateActiveChapter() {
    const headers = document.querySelectorAll('.markdown-content h1, .markdown-content h2, .markdown-content h3, .markdown-content h4, .markdown-content h5, .markdown-content h6');
    const chapterItems = document.querySelectorAll('.chapter-item');

    if (headers.length === 0 || chapterItems.length === 0) return;

    // 首屏位于文档顶部时无标题进入视口，默认高亮首个章节
    if (window.scrollY < BACK_TO_TOP_THRESHOLD_PX / 2 && !document.querySelector('.chapter-item.active')) {
        const first = chapterItems[0];
        const firstId = first.getAttribute('data-target');
        if (firstId && [...headers].some(h => h.id === firstId)) first.classList.add('active');
    }

    let lastActiveId = null;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const id = entry.target.id;
                if (id === lastActiveId) return;
                lastActiveId = id;
                let activeItem = null;
                chapterItems.forEach(item => {
                    item.classList.remove('active');
                    if (item.getAttribute('data-target') === id) {
                        item.classList.add('active');
                        activeItem = item;
                    }
                });
                // 左侧 TOC 跟随滚动，让激活项可见
                if (activeItem) {
                    scrollChapterIntoView(activeItem);
                }
                // 移动端导航条标题同步当前章节
                updateChapterBarActive();
                // 滚动同步 URL 中的章节锚点
                syncSectionHash(id);
            }
        });
    }, {
        rootMargin: '-20% 0% -80% 0%'
    });

    headers.forEach(header => observer.observe(header));
}

/**
 * 让激活的章节项在左侧侧边栏中保持可见
 * 仅在激活项被遮挡时滚动，已在可见区域则不动，避免与主滚动条冲突。
 */
function scrollChapterIntoView(activeItem) {
    if (!activeItem) return;

    // 最近的可滚动祖先：展开态为 .docs-nav-container，收起态为章节面板
    let scroller = activeItem.parentElement;
    while (scroller && scroller !== document.body) {
        const oy = getComputedStyle(scroller).overflowY;
        if (oy === 'auto' || oy === 'scroll') break;
        scroller = scroller.parentElement;
    }
    if (!scroller || scroller === document.body) return;

    const sidebarRect = scroller.getBoundingClientRect();
    const itemRect = activeItem.getBoundingClientRect();

    // 顶部 / 底部各留 60px 余量
    const margin = 60;
    const itemTopRelativeToSidebar = itemRect.top - sidebarRect.top;
    const itemBottomRelativeToSidebar = itemRect.bottom - sidebarRect.top;

    if (itemTopRelativeToSidebar < margin) {
        // 激活项在可见区域上方，向上滚动
        const delta = itemTopRelativeToSidebar - margin;
        scroller.scrollTo({
            top: scroller.scrollTop + delta,
            behavior: 'smooth'
        });
    } else if (itemBottomRelativeToSidebar > sidebarRect.height - margin) {
        // 激活项在可见区域下方，向下滚动
        const delta = itemBottomRelativeToSidebar - (sidebarRect.height - margin);
        scroller.scrollTo({
            top: scroller.scrollTop + delta,
            behavior: 'smooth'
        });
    }
}

function syncNavigationState(docPath) {
    currentDocPath = docPath;
    updateDocsActionButtons();

    const category = DocsIndexManager.getDocumentCategory(docPath);
    currentCategory = category ? category.name : null;

    if (currentNavState === 'chapters' && currentChapterToc.length > 0) {
        document.querySelectorAll('.doc-item').forEach(item => {
            item.classList.remove('active');
            if (item.getAttribute('data-doc') === docPath) {
                item.classList.add('active');
            }
        });
    }

    // 路由/哈希变化（前进后退、外链跳转）不经过侧栏点击，标题需在此统一同步
    syncChapterBar();

    const hash = window.location.hash.substring(1);

    if (hash === 'docs') {
        showCategoryLevel();
        return;
    }
}

export function navigateToDocument(docPath, targetLine = null, keyword = null, section = null) {
    const sectionSuffix = section ? '#' + String(section).replace(/^#+/, '') : '';
    history.pushState(null, null, `#docs/${docPath}${sectionSuffix}`);

    syncNavigationState(docPath);

    loadDocument(docPath, targetLine, keyword, section);
    updateBreadcrumb(docPath);

    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
}

function getCategoryIcon(categoryId, category) {
    if (category && category.icon) return category.icon;
    return 'fa-folder';
}

function getDocIcon(doc) {
    if (doc && doc.icon) return doc.icon;
    const docPath = typeof doc === 'string' ? doc : (doc && doc.path) || '';
    if (docPath.endsWith('.md')) {
        return 'fa-file-alt';
    }
    const ext = docPath.split('.').pop();
    const iconMap = {
        'py': 'fa-file-code',
        'js': 'fa-file-code',
        'json': 'fa-file-code',
        'yaml': 'fa-file-code',
        'yml': 'fa-file-code',
        'txt': 'fa-file-alt'
    };
    return iconMap[ext] || 'fa-file-alt';
}

function getSubgroupIcon(subgroup) {
    if (subgroup && subgroup.icon) return subgroup.icon;
    return 'fa-folder-open';
}

function setupGlobalNavigationEvents() {
    const navContainer = document.querySelector('.docs-nav-container');
    if (!navContainer) return;

    const oldHandler = navContainer._navClickHandler;
    if (oldHandler) {
        navContainer.removeEventListener('click', oldHandler);
    }

    const clickHandler = function (e) {
        const categoryItem = e.target.closest('.category-item');
        if (categoryItem) {
            const categoryId = categoryItem.getAttribute('data-category');
            e.preventDefault();
            e.stopPropagation();
            showDocumentList(categoryId);
            return;
        }

        const docItem = e.target.closest('.doc-item');
        if (docItem) {
            const docPath = docItem.getAttribute('data-doc');
            if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey) return;
            e.preventDefault();
            e.stopPropagation();
            navigateToDocument(docPath);
            return;
        }

        const chapterItem = e.target.closest('.chapter-item');
        if (chapterItem) {
            const targetId = chapterItem.getAttribute('data-target');
            e.preventDefault();
            e.stopPropagation();
            if (scrollToSection(targetId)) {
                if (currentDocPath) {
                    history.replaceState(null, null, `#docs/${currentDocPath}#${targetId}`);
                }
                document.querySelectorAll('.chapter-item').forEach(i => i.classList.remove('active'));
                chapterItem.classList.add('active');
                // 手动点选章节后同步导航条标题（scrollspy 未必触发）
                updateChapterBarLabel();
                // 移动端：选定阅读位置后收起导航条面板
                setChapterBarOpen(false);
            }
            return;
        }

        const breadcrumbBack = e.target.closest('.breadcrumb-back');
        if (breadcrumbBack) {
            const action = breadcrumbBack.getAttribute('data-action');
            e.preventDefault();
            e.stopPropagation();
            if (action === 'back-to-categories') {
                showCategoryLevel();
            } else if (action === 'back-to-docs') {
                if (currentCategory) {
                    showDocumentList(currentCategory);
                } else {
                    showCategoryLevel();
                }
            }
            return;
        }
    };

    navContainer._navClickHandler = clickHandler;
    navContainer.addEventListener('click', clickHandler, false);
}

// ==================== 搜索浮层 ====================

function setupDocumentationSearch() {
    const searchTrigger = document.createElement('button');
    searchTrigger.type = 'button';
    searchTrigger.className = 'docs-search-trigger';
    searchTrigger.innerHTML = `<i class="fas fa-search"></i> ${I18n.t('docs.searchTrigger')}`;

    const sidebarHeader = document.querySelector('.docs-sidebar-header');
    if (sidebarHeader) {
        sidebarHeader.appendChild(searchTrigger);
    }

    createSearchOverlay();

    searchTrigger.addEventListener('click', function () {
        openSearchOverlay();
    });

    document.addEventListener('keydown', function (e) {
        if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
            e.preventDefault();
            openSearchOverlay();
        }

        // 单键快捷键：焦点在输入类元素时不触发
        const tag = (e.target.tagName || '').toLowerCase();
        const typing = tag === 'input' || tag === 'textarea' || tag === 'select' || e.target.isContentEditable || e.ctrlKey || e.metaKey || e.altKey;
        if (!typing && e.key === '/') {
            e.preventDefault();
            openSearchOverlay();
        }
        if (!typing && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
            const link = document.querySelector(e.key === 'ArrowLeft' ? '.doc-nav-prev' : '.doc-nav-next');
            if (link) { e.preventDefault(); link.click(); }
        }

        if (e.key === 'Escape') {
            closeSearchOverlay();
        }
    });
}

function createSearchOverlay() {
    if (document.querySelector('.docs-search-overlay')) {
        return;
    }

    const overlay = document.createElement('div');
    overlay.className = 'docs-search-overlay';
    overlay.innerHTML = `
        <button class="docs-search-close-btn" title="关闭 (ESC)">
            <i class="fas fa-times"></i>
        </button>
        <div class="docs-search-overlay-content">
            <div class="docs-search-overlay-wrapper">
                <i class="fas fa-search"></i>
                <input type="text" class="docs-search-overlay-input" placeholder="${I18n.t('docs.searchPlaceholder')}" autocomplete="off">
            </div>
            <div class="search-shortcut-hint">
                ${I18n.t('docs.searchHint')}
            </div>
            <div class="docs-search-results" id="overlay-search-results">
                <div class="search-no-results">
                    <i class="fas fa-search"></i>
                    <p>${I18n.t('docs.searchEmpty')}</p>
                </div>
            </div>
        </div>
    `;

    document.body.appendChild(overlay);

    const searchInput = overlay.querySelector('.docs-search-overlay-input');
    const closeBtn = overlay.querySelector('.docs-search-close-btn');

    let searchTimeout;
    searchInput.addEventListener('input', function () {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
            const query = this.value.trim();
            if (query.length > 0) {
                performOverlaySearch(query);
            } else {
                clearOverlaySearchResults();
            }
        }, 300);
    });

    closeBtn.addEventListener('click', function () {
        closeSearchOverlay();
    });

    overlay.addEventListener('click', function (e) {
        if (e.target === overlay) {
            closeSearchOverlay();
        }
    });

    overlay.addEventListener('keydown', function (e) {
        const results = overlay.querySelectorAll('.search-result-item');
        if (results.length === 0) return;

        const currentIndex = Array.from(results).findIndex(item => item.classList.contains('keyboard-focused'));

        if (e.key === 'ArrowDown') {
            e.preventDefault();
            const nextIndex = currentIndex === -1 ? 0 : Math.min(currentIndex + 1, results.length - 1);
            focusResultItem(results[nextIndex]);
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            const prevIndex = currentIndex === -1 ? results.length - 1 : Math.max(currentIndex - 1, 0);
            focusResultItem(results[prevIndex]);
        } else if (e.key === 'Enter' && currentIndex !== -1) {
            e.preventDefault();
            results[currentIndex].click();
        }
    });
}

function openSearchOverlay() {
    const overlay = document.querySelector('.docs-search-overlay');
    if (!overlay) return;

    overlay.classList.add('active');
    const searchInput = overlay.querySelector('.docs-search-overlay-input');
    searchInput.value = '';
    searchInput.placeholder = I18n.t('docs.searchPlaceholder');
    searchInput.focus();
    clearOverlaySearchResults();
    document.body.style.overflow = 'hidden';
}

function closeSearchOverlay() {
    const overlay = document.querySelector('.docs-search-overlay');
    if (!overlay) return;

    overlay.classList.remove('active');
    document.body.style.overflow = '';
}

function focusResultItem(item) {
    document.querySelectorAll('.search-result-item').forEach(i => i.classList.remove('keyboard-focused'));
    item.classList.add('keyboard-focused');
    item.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

/** 搜索无结果上报：会话内同词去重，匿名聚合到工作台 */
function logSearchGap(query) {
    const q = String(query || '').trim().slice(0, 100);
    if (q.length < 2) return;
    try {
        const seen = JSON.parse(sessionStorage.getItem('docs-gap-seen') || '[]');
        if (seen.includes(q)) return;
        seen.push(q);
        sessionStorage.setItem('docs-gap-seen', JSON.stringify(seen));
    } catch (e) {}
    fetch('https://workbench.erisdev.com/api/public/search-gap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ q, lang: I18n.getLang() }),
    }).catch(() => {});
}

function performOverlaySearch(query) {
    if (!DocsIndexManager.searchIndex) {
        const resultsContainer = document.getElementById('overlay-search-results');
        if (resultsContainer) {
            resultsContainer.innerHTML = `
                <div class="search-no-results">
                    <i class="fas fa-spinner fa-spin"></i>
                    <p>${I18n.t('docs.searchIndexLoading')}</p>
                </div>
            `;
        }
        return;
    }

    const results = DocsIndexManager.searchDocuments(query);
    displayOverlaySearchResults(results, query);
}

function displayOverlaySearchResults(results, query) {
    const resultsContainer = document.getElementById('overlay-search-results');
    if (!resultsContainer) return;

    if (results.length === 0) {
        logSearchGap(query);
        resultsContainer.innerHTML = `
            <div class="search-no-results">
                <i class="fas fa-search"></i>
                <p>${I18n.t('docs.noResults')}</p>
            </div>
        `;
        return;
    }

    resultsContainer.innerHTML = `
        <div class="search-results-header">
            <h4>${I18n.t('docs.searchResults')} (${results.length})</h4>
        </div>
        <div class="search-results-list">
            ${results.map((result, index) => `
                <div class="search-result-item" data-doc="${escapeHtml(result.document)}" data-line="${result.line}" data-keyword="${escapeHtml(result.keyword)}" tabindex="${index}">
                    <div class="result-title">${escapeHtml(result.title)}</div>
                    <div class="result-meta">
                        <span class="result-doc">${escapeHtml(result.document)}</span>
                        <span class="result-level">H${result.level}</span>
                    </div>
                    <div class="result-snippet">...${escapeHtml(result.keyword)}...</div>
                </div>
            `).join('')}
        </div>
    `;

    resultsContainer.querySelectorAll('.search-result-item').forEach(item => {
        item.addEventListener('click', function () {
            const docPath = this.getAttribute('data-doc');
            const line = parseInt(this.getAttribute('data-line'));
            const keyword = this.getAttribute('data-keyword');
            navigateToDocument(docPath, line, keyword);
            closeSearchOverlay();
        });
    });
}

function clearOverlaySearchResults() {
    const resultsContainer = document.getElementById('overlay-search-results');
    if (!resultsContainer) return;

    resultsContainer.innerHTML = `
        <div class="search-no-results">
            <i class="fas fa-search"></i>
            <p>${I18n.t('docs.searchEmpty')}</p>
        </div>
    `;
}

// ==================== 面包屑 ====================

function setupBreadcrumbNavigation() {
    const breadcrumb = document.querySelector('.docs-breadcrumb');
    if (breadcrumb) {
        breadcrumb.addEventListener('click', function (e) {
            if (e.target.closest('.breadcrumb-link')?.getAttribute('href') === '#docs') {
                e.preventDefault();
                showCategoryLevel();
            }
        });
    }
}

export function updateBreadcrumb(docPath) {
    const breadcrumb = document.querySelector('.docs-breadcrumb');
    if (!breadcrumb) return;

    const category = DocsIndexManager.getDocumentCategory(docPath);
    const docTitle = DocsIndexManager.getDocumentTitle(docPath);

    if (!docPath || docPath === 'home') {
        breadcrumb.innerHTML = `<span class="current">${I18n.t('docs.title')}</span>`;
        return;
    }

    if (category) {
        breadcrumb.innerHTML = `
            <a href="#docs" class="breadcrumb-link">
                <i class="fas fa-home breadcrumb-icon"></i>
                <span>${I18n.t('docs.title')}</span>
            </a>
            <span class="separator">/</span>
            <span class="breadcrumb-category">${escapeHtml(category.name)}</span>
            <span class="separator">/</span>
            <span class="current">${escapeHtml(docTitle || docPath)}</span>
        `;
    } else {
        breadcrumb.innerHTML = `
            <a href="#docs" class="breadcrumb-link">
                <i class="fas fa-home breadcrumb-icon"></i>
                <span>${I18n.t('docs.title')}</span>
            </a>
            <span class="separator">/</span>
            <span class="current">${escapeHtml(docTitle || docPath)}</span>
        `;
    }
}

// ==================== 文档操作按钮 ====================

function setupDocumentActions() {
    const editBtn = document.querySelector('.docs-action-btn:nth-child(1)');
    if (editBtn) {
        editBtn.addEventListener('click', function (e) {
            e.preventDefault();
            const editUrl = getEditUrl(currentDocPath);
            if (editUrl) {
                window.open(editUrl, '_blank');
            }
        });
    }

    const shareBtn = document.querySelector('.docs-action-btn:nth-child(2)');
    if (shareBtn) {
        shareBtn.addEventListener('click', function (e) {
            e.preventDefault();
            shareDocument();
        });
    }

    updateDocsActionButtons();
}

export function updateDocsActionButtons() {
    const editBtn = document.querySelector('.docs-action-btn:nth-child(1)');
    if (editBtn) {
        const editUrl = getEditUrl(currentDocPath);
        if (editUrl) {
            editBtn.setAttribute('href', editUrl);
            editBtn.setAttribute('target', '_blank');
            editBtn.setAttribute('rel', 'noopener noreferrer');
        } else {
            editBtn.setAttribute('href', '#');
            editBtn.removeAttribute('target');
            editBtn.removeAttribute('rel');
        }
    }
}

function shareDocument() {
    const currentUrl = window.location.href;
    const currentDoc = currentDocPath;
    const docTitle = DocsIndexManager.getDocumentTitle(currentDoc) || currentDoc;

    if (navigator.share) {
        navigator.share({
            title: docTitle,
            text: `${I18n.t('docs.title')} - ErisPulse`,
            url: currentUrl
        });
    } else {
        copyToClipboard(currentUrl);
    }
}

function copyToClipboard(text) {
    const showCopied = () => showMessage(I18n.t('docs.linkCopied'), 'success');

    // 优先使用 Clipboard API（需安全上下文 HTTPS）；不可用时走 fallback
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(showCopied).catch(() => {
            fallbackCopy(text, showCopied);
        });
    } else {
        fallbackCopy(text, showCopied);
    }
}

function fallbackCopy(text, onDone) {
    try {
        const tempInput = document.createElement('textarea');
        tempInput.value = text;
        tempInput.style.position = 'fixed';
        tempInput.style.opacity = '0';
        document.body.appendChild(tempInput);
        tempInput.focus();
        tempInput.select();
        document.execCommand('copy');
        document.body.removeChild(tempInput);
        onDone();
    } catch (e) {
        console.error('复制失败:', e);
        showMessage(I18n.t('docs.linkCopyFailed'), 'error');
    }
}

function setupDocumentationResponsive() {
    function handleResize() {
        moveTocToSidebar();
        setupGlobalNavigationEvents();
    }

    window.addEventListener('resize', handleResize);
    handleResize();
}

function getEditUrl(docPath) {
    if (!docPath) return null;
    const lang = I18n.getLang();
    return CONFIG.DOCS.githubBaseUrl + lang + '/' + docPath;
}

// ==================== 文档离线本地化 ====================

async function fetchSdkVersion() {
    const urls = [CONFIG.DOCS.pyprojectUrl, CONFIG.DOCS.pyprojectRawUrl];
    for (const url of urls) {
        try {
            const resp = await fetch(url);
            if (!resp.ok) continue;
            const text = await resp.text();
            const match = text.match(/^version\s*=\s*["']([^"']+)["']/m);
            if (match && match[1]) {
                return match[1].trim();
            }
        } catch (e) {
            // 尝试下一个 URL
        }
    }
    return null;
}

async function ensureDocsIndexLoaded() {
    if (DocsIndexManager.isLoaded()) return true;

    try {
        await Promise.all([
            DocsIndexManager.loadMapping(),
            DocsIndexManager.loadSearchIndex()
        ]);
        return DocsIndexManager.isLoaded();
    } catch (e) {
        console.error('加载文档索引失败:', e);
        return false;
    }
}

export async function downloadAllDocs(targetLang, triggerBtn) {
    const lang = targetLang || I18n.getLang();

    if (!(await ensureDocsIndexLoaded())) {
        showMessage(I18n.t('settings.docsCacheNeedIndex'), 'error');
        return;
    }

    const mapping = DocsIndexManager.mapping;
    if (!mapping || !mapping.categories) {
        showMessage(I18n.t('settings.docsCacheNeedIndex'), 'error');
        return;
    }

    const allDocs = DocsIndexManager.getAllDocuments();
    if (allDocs.length === 0) {
        showMessage(I18n.t('settings.docsCacheNeedIndex'), 'error');
        return;
    }

    const btn = triggerBtn || document.querySelector('.docs-cache-download-lang[data-lang="' + lang + '"]');
    const progressWrap = document.getElementById('docs-download-progress');
    const progressBar = document.getElementById('docs-download-progress-bar');
    const progressText = document.getElementById('docs-download-progress-text');

    document.querySelectorAll('.docs-cache-download-lang').forEach(function (button) {
        button.disabled = true;
        button.classList.add('loading');
    });
    if (btn) { btn.disabled = true; btn.classList.add('loading'); }
    if (progressWrap) progressWrap.style.display = '';

    if (progressText) progressText.textContent = I18n.t('settings.docsCacheFetchingVersion');
    let sdkVersion = null;
    try {
        sdkVersion = await fetchSdkVersion();
    } catch (e) {
        console.warn('获取 SDK 版本失败:', e);
    }

    let success = 0;
    let failed = 0;

    for (let i = 0; i < allDocs.length; i++) {
        const doc = allDocs[i];
        const pct = Math.round(((i) / allDocs.length) * 100);
        if (progressBar) progressBar.style.width = pct + '%';
        if (progressText) progressText.textContent = I18n.t('settings.docsCacheProgress', { done: i, total: allDocs.length });

        try {
            const url = CONFIG.DOCS.baseUrl + lang + '/' + doc.path;
            const resp = await fetch(url);
            if (resp.ok) {
                const content = await resp.text();
                DocsContentCache.set(lang, doc.path, content, null);
                success++;
            } else {
                failed++;
            }
        } catch (e) {
            failed++;
        }
        await new Promise(r => setTimeout(r, 5));
    }

    if (progressBar) progressBar.style.width = '100%';
    if (progressText) progressText.textContent = I18n.t('settings.docsCacheProgress', { done: allDocs.length, total: allDocs.length });

    const localizedTag = sdkVersion || 'unknown';
    DocsContentCache.setLocalized(lang, localizedTag);
    state.userSettings.docsLocalized = state.userSettings.docsLocalized || {};
    state.userSettings.docsLocalized[lang] = localizedTag;
    saveUserSettings();

    document.querySelectorAll('.docs-cache-download-lang').forEach(function (button) {
        button.disabled = false;
        button.classList.remove('loading');
    });
    if (btn) { btn.disabled = false; btn.classList.remove('loading'); }
    setTimeout(function () {
        if (progressWrap) progressWrap.style.display = 'none';
        if (progressBar) progressBar.style.width = '0%';
    }, 1500);

    updateDocsCacheStatus();
    showMessage(I18n.t('settings.docsCacheDownloaded', { success: success, failed: failed }), failed > 0 ? 'error' : 'success');
}

export function clearDocsContentCache(lang) {
    const targetLang = lang || I18n.getLang();
    DocsContentCache.clearLang(targetLang);
    state.userSettings.docsLocalized = state.userSettings.docsLocalized || {};
    delete state.userSettings.docsLocalized[targetLang];
    saveUserSettings();
    updateDocsCacheStatus();
    showMessage(I18n.t('settings.docsCacheLangCleared', { lang: I18n.getLanguageName(targetLang) }), 'success');
}

export function clearAllDocsContentCache() {
    if (!confirm(I18n.t('settings.docsCacheClearAllConfirm'))) return;

    DocsContentCache.clearAll();
    state.userSettings.docsLocalized = {};
    saveUserSettings();
    updateDocsCacheStatus();
    checkDocsVersionUpdate();
    showMessage(I18n.t('settings.docsCacheAllCleared'), 'success');
}

export function openDocsCacheModal() {
    updateDocsCacheStatus();
    checkDocsVersionUpdate();

    if (!DocsIndexManager.isLoaded()) {
        DocsIndexManager.loadMapping().catch(function (e) {
            console.warn('预热文档映射索引失败:', e);
        });
        DocsIndexManager.loadSearchIndex().catch(function (e) {
            console.warn('预热搜索索引失败:', e);
        });
    }

    var modal = document.getElementById('docs-cache-modal');
    if (modal) modal.classList.add('active');
}

export function closeDocsCacheModal() {
    var modal = document.getElementById('docs-cache-modal');
    if (modal) modal.classList.remove('active');
}

export function updateDocsCacheStatus() {
    const tableEl = document.getElementById('docs-cache-lang-table');
    if (!tableEl) return;

    const currentLang = I18n.getLang();
    const rows = DocsContentCache.getAllLangStats().sort(function (a, b) {
        if (a.code === currentLang) return -1;
        if (b.code === currentLang) return 1;
        return 0;
    });
    const html = rows.map(function (stat) {
        const hasCache = stat.count > 0;
        const status = stat.localized ? 'localized' : (hasCache ? 'partial' : 'empty');
        const icon = stat.localized ? '<i class="fas fa-check-circle"></i>' : (hasCache ? '<i class="fas fa-folder-open"></i>' : '<i class="fas fa-cloud"></i>');
        const currentBadge = stat.code === currentLang
            ? `<span class="docs-cache-current-badge"><i class="fas fa-location-arrow"></i> ${I18n.t('settings.docsCacheCurrentLang')}</span>`
            : '';
        const statusText = stat.localized
            ? I18n.t('settings.docsCacheLocalized', { count: stat.count, version: stat.version ? I18n.t('settings.docsCacheVersion', { version: stat.version }) : I18n.t('settings.docsCacheNoVersion') })
            : (hasCache ? I18n.t('settings.docsCachePartial', { count: stat.count }) : I18n.t('settings.docsCacheEmpty'));
        const versionText = stat.version ? I18n.t('settings.docsCacheVersion', { version: stat.version }) : I18n.t('settings.docsCacheNoVersion');
        return `<div class="docs-cache-lang-row ${status}">
            <img class="docs-cache-lang-cover" src="assets/img/logo.png" alt="ErisPulse">
            <div class="docs-cache-lang-main">
                <strong>${escapeHtml(stat.name)} ${currentBadge}</strong>
                <span>${icon} ${escapeHtml(statusText)} · ${escapeHtml(versionText)}</span>
            </div>
            <div class="docs-cache-lang-actions">
                <button class="btn btn-outline docs-cache-download-lang" data-lang="${escapeHtml(stat.code)}" ${navigator.onLine ? '' : 'disabled'}>
                    <i class="fas fa-download"></i> ${I18n.t('settings.docsCacheDownloadLang')}
                </button>
                <button class="btn btn-outline docs-cache-clear-lang" data-lang="${escapeHtml(stat.code)}" ${hasCache ? '' : 'disabled'}>
                    <i class="fas fa-trash-alt"></i> ${I18n.t('settings.docsCacheClearLang')}
                </button>
            </div>
        </div>`;
    }).join('');

    tableEl.innerHTML = html;

    tableEl.querySelectorAll('.docs-cache-download-lang').forEach(function (btn) {
        btn.addEventListener('click', function () {
            const lang = btn.getAttribute('data-lang');
            if (!navigator.onLine) {
                showMessage(I18n.t('settings.docsCacheOfflineDownload'), 'error');
                return;
            }
            downloadAllDocs(lang, btn);
        });
    });

    tableEl.querySelectorAll('.docs-cache-clear-lang').forEach(function (btn) {
        btn.addEventListener('click', function () {
            clearDocsContentCache(btn.getAttribute('data-lang'));
        });
    });
}

export async function checkDocsVersionUpdate() {
    const hintEl = document.getElementById('docs-cache-version-hint');
    if (!hintEl) return;
    if (!navigator.onLine) { hintEl.style.display = 'none'; return; }

    const lang = I18n.getLang();
    if (!DocsContentCache.isLocalized(lang)) { hintEl.style.display = 'none'; return; }

    const cachedVersion = DocsContentCache.getLocalizedVersion(lang);
    if (!cachedVersion || cachedVersion === 'unknown') { hintEl.style.display = 'none'; return; }

    try {
        const remoteVersion = await fetchSdkVersion();
        if (remoteVersion && remoteVersion !== cachedVersion) {
            hintEl.style.display = '';
            hintEl.innerHTML = '<i class="fas fa-sync-alt"></i> ' +
                I18n.t('settings.docsCacheUpdateAvailable', { old: cachedVersion, new: remoteVersion });
        } else {
            hintEl.style.display = 'none';
        }
    } catch (e) {
        hintEl.style.display = 'none';
    }
}

// ==================== 文档内容加载与渲染 ====================

/**
 * 等待 marked 就绪：深链在页面加载后固定延时即开始渲染，
 * 而 marked 是 defer 的 CDN 脚本，慢网下可能尚未就绪，直接
 * marked.parse 会抛 ReferenceError 并把错误卡片当正文渲染。
 */
function ensureMarkedReady(timeoutMs = 12000) {
    return new Promise(function (resolve, reject) {
        if (typeof marked !== 'undefined') return resolve();

        var startedAt = Date.now();
        var timer = setInterval(function () {
            if (typeof marked !== 'undefined') {
                clearInterval(timer);
                resolve();
            } else if (Date.now() - startedAt > timeoutMs) {
                clearInterval(timer);
                reject(new Error('marked.js is not ready yet'));
            }
        }, 100);
    });
}

export async function loadDocument(docPath, targetLine = null, keyword = null, section = null) {
    const docsContent = document.getElementById('docs-content');
    docsContent.innerHTML = `
        <div style="text-align: center; padding: 3rem 0;">
            <i class="fas fa-spinner fa-pulse fa-3x"></i>
            <p>${I18n.t('docs.loading')}</p>
        </div>
    `;

    clearToc();

    const lang = I18n.getLang();
    const offline = !navigator.onLine;
    const refreshDisabled = state.userSettings.disableOnlineCacheRefresh;
    const cached = DocsContentCache.getRaw(lang, docPath);

    if (cached && (offline || refreshDisabled || DocsContentCache.isFresh(cached))) {
        try {
            await _renderDocContent(docPath, cached.content, cached.commitInfo, targetLine, keyword, section);
        } catch (renderError) {
            console.error('渲染缓存文档失败:', renderError);
            showDocumentError(docsContent, renderError);
        }
        return;
    }

    try {
        const docUrl = CONFIG.DOCS.baseUrl + lang + '/' + docPath;
        const docResponse = await fetch(docUrl);
        if (!docResponse.ok) {
            throw new Error(`HTTP ${docResponse.status}`);
        }

        const docContent = await docResponse.text();

        let commitInfo = null;
        try {
            // 最后提交信息走工作台缓存代理（commits atom 源），避开 GitHub API 匿名限流
            const metaResponse = await fetch('https://workbench.erisdev.com/api/public/docs-meta?path=' + encodeURIComponent(lang + '/' + docPath));
            if (metaResponse.ok) {
                const meta = await metaResponse.json();
                if (meta && meta.date) {
                    commitInfo = {
                        commit: { author: { name: meta.author_name || '', date: meta.date }, message: meta.message || '' },
                        author: meta.author_name ? { avatar_url: 'https://github.com/' + meta.author_name + '.png?size=80' } : null,
                    };
                }
            }
        } catch (commitError) {
            console.warn('获取提交信息失败:', commitError);
        }

        DocsContentCache.set(lang, docPath, docContent, commitInfo);

        await _renderDocContent(docPath, docContent, commitInfo, targetLine, keyword, section);

    } catch (error) {
        console.error('加载文档失败:', error);
        if (cached) {
            try {
                await _renderDocContent(docPath, cached.content, cached.commitInfo, targetLine, keyword, section);
            } catch (renderError) {
                console.error('渲染缓存文档失败:', renderError);
                showDocumentError(docsContent, renderError);
            }
        } else {
            showDocumentError(docsContent, error);
        }
    }
}

/**
 * 同步每篇文档的页面标题与描述（浏览器标签页 + SEO）。
 */
function updateDocMeta(docPath, docsContent) {
    const heading = docsContent.querySelector('h1, h2');
    const docTitle = heading ? heading.textContent.trim() : docPath;
    document.title = docTitle + ' - ErisPulse 文档中心';

    let desc = '';
    const paras = docsContent.querySelectorAll('p');
    for (let i = 0; i < paras.length; i++) {
        const text = (paras[i].textContent || '').replace(/\s+/g, ' ').trim();
        if (text.length > 30) {
            desc = text;
            break;
        }
    }
    if (desc.length > 160) desc = desc.slice(0, 157) + '...';
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && desc) metaDesc.setAttribute('content', desc);
}

async function _renderDocContent(docPath, markdownContent, commitInfo, targetLine, keyword, section = null) {
    const docsContent = document.getElementById('docs-content');

    // marked（defer CDN 脚本）可能尚未就绪，等待而不是直接失败
    await ensureMarkedReady();

    markdownContent = preprocessErisTags(markdownContent);
    let htmlContent = marked.parse(markdownContent, { breaks: true });

    // GitHub Alerts（> [!NOTE] 等）转提示框
    htmlContent = enhanceGitHubMarkdown(htmlContent);
    htmlContent = addTableOfContents(htmlContent);
    htmlContent = wrapTables(htmlContent);

    docsContent.innerHTML = htmlContent;

    // SEO：每篇文档同步页面标题与描述（爬虫 + 浏览器标签页共用）
    updateDocMeta(docPath, docsContent);
    addDocumentMetaInfo(docsContent, docPath, commitInfo);

    if (docPath === 'ai-support/README.md') {
        injectAiMaterialDownloads(docsContent);
    }

    addHeadingAnchors(docsContent, docPath);

    // 章节深链定位后短暂抑制 scroll-spy 的 hash 回写
    suppressSectionHashSyncUntil = Date.now() + 2500;

    setTimeout(() => {
        if (currentChapterToc.length > 0) {
            showChapterToc(docPath);
        }

        if (keyword) {
            setTimeout(() => scrollToKeyword(keyword), 300);
        }
        else if (targetLine) {
            setTimeout(() => scrollToLine(targetLine), 300);
        }
        else if (section) {
            scrollToSection(section);
        }

        document.querySelectorAll('#docs-content a[href^="#"]').forEach(link => {
            link.addEventListener('click', function (e) {
                e.preventDefault();
                e.stopPropagation();
                const targetId = this.getAttribute('href').substring(1);
                if (!targetId) return;
                if (scrollToSection(targetId) && currentDocPath) {
                    history.replaceState(null, null, `#docs/${currentDocPath}#${targetId}`);
                }
            });
        });

        document.querySelectorAll('#docs-content a[href]').forEach(link => {
            const href = link.getAttribute('href');
            if (href && !href.startsWith('http://') && !href.startsWith('https://') && !href.startsWith('#') && !href.startsWith('mailto:')) {
                link.addEventListener('click', function (e) {
                    e.preventDefault();
                    const target = getDocIdFromPath(href);
                    if (target && target.path) {
                        navigateToDocument(target.path, null, null, target.section);
                    } else {
                        showDocumentLinkWarning(href);
                    }
                });
            }
        });

        if (typeof mermaid !== 'undefined') {
            mermaid.init(undefined, document.querySelectorAll('.language-mermaid'));
        }

        renderCharts();

        document.querySelectorAll('#docs-content pre code:not(.language-mermaid)').forEach((block) => {
            if (!block.className || !block.className.startsWith('language-')) {
                block.classList.add('language-python');
            }

            if (state.userSettings.showLineNumbers) {
                block.classList.add('line-numbers');
            }

            Prism.highlightElement(block);
        });

        addCodeCopyButtons(docsContent);
        setupBackToTop();
        if (currentDocPath) renderDocFeedback(docsContent, currentDocPath);
        renderInPageToc(docsContent);
    }, 100);
}

/**
 * 为正文内每个代码块添加复制按钮；已添加的跳过
 * @param {HTMLElement} container 正文容器
 */
function addCodeCopyButtons(container) {
    container.querySelectorAll('pre').forEach(pre => {
        if (pre.querySelector('.docs-copy-btn')) return;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'docs-copy-btn';
        btn.setAttribute('aria-label', I18n.t('docs.copyCode'));
        btn.innerHTML = '<i class="fas fa-copy" aria-hidden="true"></i>';
        btn.addEventListener('click', async () => {
            const code = pre.querySelector('code');
            const text = (code || pre).innerText;
            try {
                await navigator.clipboard.writeText(text);
                btn.classList.add('is-copied');
                btn.innerHTML = '<i class="fas fa-check" aria-hidden="true"></i>';
                setTimeout(() => {
                    btn.classList.remove('is-copied');
                    btn.innerHTML = '<i class="fas fa-copy" aria-hidden="true"></i>';
                }, 1500);
            } catch (e) {
                showMessage(I18n.t('docs.copyFailed'), 'error');
            }
        });
        pre.appendChild(btn);
    });
}

/** 正文「回到顶部」按钮的显示阈值（px） */
const BACK_TO_TOP_THRESHOLD_PX = 600;
let backTopBound = false;

/** 正文「回到顶部」按钮：滚动超过阈值时显示 */
function setupBackToTop() {
    const view = document.getElementById('docs-view');
    if (!view) return;
    let btn = view.querySelector('.docs-back-top');
    if (!btn) {
        btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'docs-back-top';
        btn.setAttribute('aria-label', I18n.t('docs.backToTop'));
        btn.innerHTML = '<i class="fas fa-arrow-up" aria-hidden="true"></i>';
        btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
        view.appendChild(btn);
    }
    if (backTopBound) return;
    backTopBound = true;
    const update = () => btn.classList.toggle('is-visible', window.scrollY > BACK_TO_TOP_THRESHOLD_PX);
    window.addEventListener('scroll', update, { passive: true });
    update();
}

/** 页内小目录最少需要的标题数，不足则不渲染 */
const INPAGE_TOC_MIN = 4;

/**
 * 页内小目录：正文右侧吸顶浮层，列出 h2/h3，随滚动高亮当前节。
 * 标题少于 INPAGE_TOC_MIN 时隐藏（短文不需要）。
 * @param {HTMLElement} container 正文容器
 */
function renderInPageToc(container) {
    const old = document.getElementById('docs-inpage-toc');
    if (old) old.remove();
    const headers = [...container.querySelectorAll('h2, h3')].filter(h => h.id && !h.closest('.markdown-alert'));
    if (headers.length < INPAGE_TOC_MIN) return;

    const view = document.getElementById('docs-view');
    if (!view) return;
    const nav = document.createElement('nav');
    nav.className = 'docs-inpage-toc';
    nav.id = 'docs-inpage-toc';
    nav.setAttribute('aria-label', I18n.t('docs.onThisPage'));
    nav.innerHTML = '<div class="docs-inpage-toc-title">' + I18n.t('docs.onThisPage') + '</div>' +
        headers.map(h => '<a href="#' + encodeURIComponent(h.id) + '" class="docs-inpage-toc-item level-' + h.tagName.toLowerCase() + '" data-target="' + escapeHtml(h.id) + '">' +
            escapeHtml(h.textContent.replace(/\s+/g, ' ').trim().slice(0, 40)) + '</a>').join('');
    view.appendChild(nav);

    // 按正文卡片右缘定位；右侧空隙不足以容纳（宽 + 两侧间距）时隐藏
    const place = () => {
        const card = document.querySelector('.docs-main');
        if (!card) return;
        const gap = window.innerWidth - card.getBoundingClientRect().right;
        const width = nav.offsetWidth || 210;
        nav.classList.toggle('is-hidden', gap < width + 72);
        nav.style.right = Math.max(16, (gap - width) / 2) + 'px';
    };
    window.addEventListener('resize', place, { passive: true });
    place();

    // 点击：平滑滚动到节（不触发 hash 路由）
    nav.addEventListener('click', e => {
        const a = e.target.closest('a[data-target]');
        if (!a) return;
        e.preventDefault();
        const h = document.getElementById(a.dataset.target);
        if (h) h.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    // 随滚动高亮：取视口上部 35% 带内最后一个已滚过的标题
    const update = () => {
        let current = headers[0];
        const line = window.innerHeight * 0.35;
        for (const h of headers) {
            if (h.getBoundingClientRect().top <= line) current = h; else break;
        }
        nav.querySelectorAll('a').forEach(a => a.classList.toggle('active', a.dataset.target === current.id));
    };
    window.addEventListener('scroll', update, { passive: true });
    update();
}

/** 文档评价接口（工作台公开端点；匿名，每路径每客户端每日一票可改） */
const DOCS_FEEDBACK_API = 'https://workbench.erisdev.com/api/public/docs-feedback';

/**
 * 文末「这篇文档有帮助吗」评价组件：默认只有两个态度按钮；选了态度即提交并
 * 展开补充说明，提交成功或点 到组件外部后收起。服务端按路径聚合 helpful 数并回显
 * @param {HTMLElement} container 正文容器
 * @param {string} docPath 当前文档路径
 */
function renderDocFeedback(container, docPath) {
    const old = container.querySelector('.docs-feedback');
    if (old) old.remove();
    if (!docPath) return;
    const box = document.createElement('div');
    box.className = 'docs-feedback';
    box.innerHTML = `
        <div class="docs-feedback-row">
            <span class="docs-feedback-q">${I18n.t('docs.feedback.title')}</span>
            <div class="docs-feedback-btns">
                <button type="button" class="docs-feedback-btn" data-vote="up"><i class="fas fa-thumbs-up" aria-hidden="true"></i><span>${I18n.t('docs.feedback.up')}</span></button>
                <button type="button" class="docs-feedback-btn" data-vote="down"><i class="fas fa-thumbs-down" aria-hidden="true"></i><span>${I18n.t('docs.feedback.down')}</span></button>
            </div>
        </div>
        <div class="docs-feedback-stats" hidden></div>
        <form class="docs-feedback-form" hidden>
            <textarea class="docs-feedback-text" maxlength="1000" rows="2" placeholder="${I18n.t('docs.feedback.comment')}"></textarea>
            <button type="submit" class="docs-feedback-send">${I18n.t('docs.feedback.send')}</button>
        </form>
        <div class="docs-feedback-help">
            ${I18n.t('docs.needHelp')} <a href="https://github.com/ErisPulse/ErisPulse/discussions" target="_blank" rel="noopener noreferrer">${I18n.t('docs.askCommunity')}</a>
            <span class="docs-feedback-help-sep" aria-hidden="true">·</span>
            <a class="docs-feedback-issue" href="#" data-issue-link>${I18n.t('docs.reportIssue')}</a>
        </div>`;
    container.appendChild(box);

    // 勘误直达：预填文档路径的 GitHub Issue 表单
    const issueUrl = 'https://github.com/ErisPulse/ErisPulse/issues/new?title=' + encodeURIComponent('[文档] ' + docPath) +
        '&body=' + encodeURIComponent('页面: ' + location.href + '\n路径: docs/' + docPath + '\n\n问题描述:\n');
    box.querySelector('[data-issue-link]').href = issueUrl;

    const statsEl = box.querySelector('.docs-feedback-stats');
    const form = box.querySelector('.docs-feedback-form');
    const showStats = (up) => {
        if (up > 0) {
            statsEl.hidden = false;
            statsEl.innerHTML = `<i class="fas fa-check" aria-hidden="true"></i> ${I18n.t('docs.feedback.helpful', { n: up })}`;
        }
    };
    // 记住本机对该文档的选择：返回页面时按钮仍是选中态（服务端按「路径 + IP + 天」去重，
    // 重复提交只会更新那条记录，所以评价后仍可继续补充说明）
    const VOTE_KEY = 'docs.feedback.vote:' + docPath;
    let lastVote = '';
    try { lastVote = localStorage.getItem(VOTE_KEY) || ''; } catch (e) {}

    const markVote = (vote) => {
        box.querySelectorAll('.docs-feedback-btn').forEach(b => {
            const on = b.dataset.vote === vote;
            b.classList.toggle('is-active', on);
            b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
    };
    if (lastVote) markVote(lastVote);

    // 提交结果用行内状态表达，不替换按钮：评价完还能改票、继续写补充
    const thanksEl = document.createElement('div');
    thanksEl.className = 'docs-feedback-note';
    thanksEl.hidden = true;
    box.querySelector('.docs-feedback-stats').after(thanksEl);
    const note = (html, isError) => {
        thanksEl.hidden = false;
        thanksEl.classList.toggle('is-error', !!isError);
        thanksEl.innerHTML = html;
    };

    let sending = false;
    const submit = async (vote, comment) => {
        if (sending) return false;
        sending = true;
        const sendBtn = box.querySelector('.docs-feedback-send');
        const oldLabel = sendBtn.textContent;
        sendBtn.disabled = true;
        sendBtn.textContent = I18n.t('docs.feedback.sending') || oldLabel;
        try {
            const r = await fetch(DOCS_FEEDBACK_API, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ path: docPath, vote, comment: comment || '', lang: I18n.getLang() }),
            });
            const d = await r.json();
            if (!r.ok || !d.ok) throw new Error(d.message || 'feedback failed');
            try { localStorage.setItem(VOTE_KEY, vote); } catch (e) {}
            note(`<i class="fas fa-circle-check" aria-hidden="true"></i> ${I18n.t('docs.feedback.thanks')}`);
            showStats(d.up);
            return true;
        } catch (e) {
            note(`<i class="fas fa-circle-exclamation" aria-hidden="true"></i> ${I18n.t('docs.feedback.failed')}`, true);
            return false;
        } finally {
            sending = false;
            sendBtn.disabled = false;
            sendBtn.textContent = oldLabel;
        }
    };
    box.querySelectorAll('.docs-feedback-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            lastVote = btn.dataset.vote;
            markVote(lastVote);
            // 选了态度才展开补充说明；提交成功或点到组件外部后收起
            form.hidden = false;
            // 已有文字说明就一并带上，避免改票后把补充内容弄丢
            const text = box.querySelector('.docs-feedback-text').value.trim();
            // 即时动图反馈：帮助=点赞，没帮上=摸头道歉
            showEmotePop(lastVote === 'up' ? 'thumbsup' : 'pat',
                lastVote === 'up' ? '' : I18n.t('docs.feedback.sorry'));
            submit(lastVote, text);
        });
    });
    form.addEventListener('submit', e => {
        e.preventDefault();
        if (!lastVote) {
            // 没先选态度：把按钮亮一下，提示先点一个
            markVote('__none__');
            note(`<i class="fas fa-circle-info" aria-hidden="true"></i> ${I18n.t('docs.feedback.pick')}`, true);
            box.querySelectorAll('.docs-feedback-btn').forEach(b => b.classList.add('needs-vote'));
            setTimeout(() => box.querySelectorAll('.docs-feedback-btn').forEach(b => b.classList.remove('needs-vote')), 1200);
            return;
        }
        const input = box.querySelector('.docs-feedback-text');
        submit(lastVote, input.value.trim()).then(ok => {
            if (ok) {
                input.value = '';
                form.hidden = true;
                // 动图反馈：有帮助=点赞，没帮助=摸头（会继续改进）
                showEmotePop(lastVote === 'up' ? 'thumbsup' : 'pat',
                    lastVote === 'up' ? '' : I18n.t('docs.feedback.sorry'));
            }
        });
    });

    // 点到组件外部：收起输入框（没提交的文字保留在框里，下次点态度还在）
    document.addEventListener('click', function onOutside(e) {
        if (form.hidden || box.contains(e.target)) return;
        form.hidden = true;
    });

    // 历史统计静默拉取，超 0 才显示行
    fetch(DOCS_FEEDBACK_API + '/stats?path=' + encodeURIComponent(docPath))
        .then(r => r.json())
        .then(d => { if (d && d.up > 0) showStats(d.up); })
        .catch(() => {});
}

function scrollToKeyword(keyword) {
    if (!keyword) return;

    setTimeout(() => {
        const docsContent = document.getElementById('docs-content');
        if (!docsContent) return;

        const walker = document.createTreeWalker(
            docsContent,
            NodeFilter.SHOW_TEXT,
            null,
            false
        );

        const lowerKeyword = keyword.toLowerCase();
        let targetElement = null;
        let targetNode = null;

        while (walker.nextNode()) {
            const node = walker.currentNode;
            if (node.textContent && node.textContent.toLowerCase().includes(lowerKeyword)) {
                targetNode = node;
                targetElement = node.parentElement;
                break;
            }
        }

        if (targetElement) {
            targetElement.scrollIntoView({
                behavior: 'smooth',
                block: 'center'
            });

            if (targetNode.parentNode && targetNode.parentNode.parentNode) {
                const originalStyle = targetNode.parentNode.style.backgroundColor;
                targetNode.parentNode.style.transition = 'background-color 0.3s ease';
                targetNode.parentNode.style.backgroundColor = 'rgba(var(--primary-rgb), 0.3)';
                targetNode.parentNode.style.borderLeft = '4px solid var(--primary)';

                setTimeout(() => {
                    targetNode.parentNode.style.backgroundColor = originalStyle;
                    targetNode.parentNode.style.borderLeft = '';
                }, 2000);
            }

            showMessage(I18n.t('docs.keywordLocated', { keyword }), 'success');
        } else {
            showMessage(I18n.t('docs.keywordNotFound'), 'warning');
        }
    }, 500);
}

function scrollToLine(lineNumber) {
    document.getElementById('docs-content').scrollIntoView({
        behavior: 'smooth',
        block: 'start'
    });

    showMessage(I18n.t('docs.docLoaded'), 'success');
}

/**
 * 解析文档内链接（相对/绝对路径，可带 #章节锚点 或 %23锚点），
 * 返回 { path, section } 或 null。
 * 例：'lifecycle.md#%E5%90%8E...' → { path: 'xxx/lifecycle.md', section: '%E5%90%8E...' }
 */
function getDocIdFromPath(filePath) {
    let raw = String(filePath || '').replace(/\\/g, '/');

    // 拆分章节锚点（# 或 %23 开头）与查询参数，避免污染路径匹配
    let section = null;
    const anchorIndex = raw.search(/#|%23/i);
    if (anchorIndex !== -1) {
        section = raw.slice(anchorIndex).replace(/^#|%23/gi, '');
        raw = raw.slice(0, anchorIndex);
    }
    raw = raw.split('?')[0].trim();
    if (!raw) {
        // 纯锚点链接不应走到这里（由站内锚点处理器负责），兜底返回当前文档
        return section ? { path: currentDocPath, section } : null;
    }

    let normalizedPath = raw.replace(/\.md$/i, '');

    if (normalizedPath.startsWith('../') || normalizedPath.startsWith('./') || !normalizedPath.includes('/')) {
        // 相对路径基准：优先用当前文档完整路径
        const currentDoc = currentDocPath
            || (window.location.hash.match(/docs\/([^#?]+)/) || [])[1]
            || '';
        if (currentDoc) {
            const resolvedPath = resolveRelativePath(currentDoc.replace(/\.md$/i, ''), normalizedPath);
            if (resolvedPath) {
                normalizedPath = resolvedPath;
            }
        }
    }

    if (normalizedPath.startsWith('docs/')) {
        normalizedPath = normalizedPath.substring(5);
    }

    const allDocs = DocsIndexManager.getAllDocuments();

    let doc = allDocs.find(d => {
        const docPath = d.path.replace(/\\/g, '/').replace(/\.md$/i, '').replace(/^docs\//, '');
        return docPath === normalizedPath;
    });

    if (!doc) {
        doc = fuzzyMatchDocument(normalizedPath, allDocs);
    }

    return doc ? { path: doc.path, section: section || null } : null;
}

function fuzzyMatchDocument(targetPath, allDocs) {
    const normalizedTarget = targetPath.toLowerCase().replace(/\.md$/, '');
    const targetFileName = normalizedTarget.split('/').pop();

    for (const doc of allDocs) {
        const docPath = doc.path.replace(/\\/g, '/');
        const normalizedDocPath = docPath.toLowerCase().replace(/\.md$/, '').replace(/^docs\//, '');
        const docFileName = normalizedDocPath.split('/').pop();

        if (docFileName === targetFileName) {
            return doc;
        }

        if (normalizedDocPath === normalizedTarget) {
            return doc;
        }

        if (normalizedDocPath.includes(normalizedTarget) || normalizedTarget.includes(normalizedDocPath)) {
            return doc;
        }

        if (docPath.endsWith(`${targetPath}.md`)) {
            return doc;
        }
    }

    return null;
}

function resolveRelativePath(basePath, relativePath) {
    const baseParts = basePath.split('/');

    if (relativePath.startsWith('./')) {
        relativePath = relativePath.substring(2);
    }

    const relativeParts = relativePath.split('/');

    const resultParts = [...baseParts];
    resultParts.pop();

    for (const part of relativeParts) {
        if (part === '..') {
            if (resultParts.length > 0) {
                resultParts.pop();
            }
        } else if (part === '.') {
            continue;
        } else if (part) {
            resultParts.push(part);
        }
    }

    return resultParts.join('/');
}

function clearToc() {
    const existingToc = document.querySelector('.table-of-contents');
    if (existingToc) {
        existingToc.remove();
    }
}

/**
 * 将 URL hash 回写为 #docs/<docPath>#<section>（节流 + 防抖，不触发导航）。
 * 深链定位后的短暂窗口内跳过，避免刚打开的章节链接被 scroll-spy 覆盖。
 */
function syncSectionHash(sectionId) {
    if (!currentDocPath) return;
    if (Date.now() < suppressSectionHashSyncUntil) return;
    if (!window.location.hash.startsWith(`#docs/${currentDocPath}`)) return;

    clearTimeout(_sectionHashSyncTimer);
    _sectionHashSyncTimer = setTimeout(() => {
        const target = sectionId
            ? `#docs/${currentDocPath}#${sectionId}`
            : `#docs/${currentDocPath}`;
        if (window.location.hash !== target) {
            history.replaceState(null, null, target);
        }
    }, 400);
}

/**
 * 章节定位：依次尝试 精确 id → slug → 归一化标题文本 匹配。
 * 命中后平滑滚动并高亮闪烁；未命中返回 false。
 * 兼容 GitHub 风格锚点（如 event-system.md#跨平台扩展通配符）与站内旧版 section-N- 锚点。
 */
function scrollToSection(section) {
    if (!section) return false;

    let target = String(section).replace(/^#+/, '');
    try { target = decodeURIComponent(target); } catch (e) { /* 保留原样 */ }
    if (!target) return false;

    const docsContent = document.getElementById('docs-content');
    if (!docsContent) return false;

    const headers = Array.from(
        docsContent.querySelectorAll('h1[id], h2[id], h3[id], h4[id], h5[id], h6[id]')
    );

    const slug = githubSlug(target);
    const compact = s => githubSlug(s).replace(/-/g, '');

    let el = document.getElementById(target);
    if (!el || !docsContent.contains(el)) {
        el = headers.find(h => h.id === target && target !== '')
            || headers.find(h => slug && h.id === slug)
            || headers.find(h => compact(h.textContent) === compact(target));
    }

    if (!el) return false;

    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    flashSection(el);
    return true;
}

/**
 * 章节高亮闪烁（定位反馈）
 */
function flashSection(el) {
    if (!el) return;
    suppressSectionHashSyncUntil = Math.max(suppressSectionHashSyncUntil, Date.now() + 2000);
    el.classList.remove('section-flash');
    // 强制 reflow，确保连续触发时动画重新播放
    void el.offsetWidth;
    el.classList.add('section-flash');
    setTimeout(() => el.classList.remove('section-flash'), 2000);
}

/**
 * 为文档标题挂载锚点按钮：悬停出现，点击复制 #docs/<path>#<slug> 深链并同步 hash。
 */
function addHeadingAnchors(docsContent, docPath) {
    docsContent.querySelectorAll('h1[id], h2[id], h3[id], h4[id], h5[id], h6[id]').forEach(h => {
        if (h.querySelector('.heading-anchor')) return;

        const anchor = document.createElement('a');
        anchor.className = 'heading-anchor';
        anchor.href = `#docs/${docPath}#${h.id}`;
        anchor.setAttribute('aria-label', 'Copy section link');
        anchor.innerHTML = '<i class="fas fa-link" aria-hidden="true"></i>';
        anchor.addEventListener('click', function (e) {
            // 阻止冒泡 + 阻止同元素上后绑定的通用锚点处理器重复处理
            e.preventDefault();
            e.stopImmediatePropagation();

            const fullUrl = location.origin + location.pathname + `#docs/${docPath}#${h.id}`;
            const onDone = () => showMessage(I18n.t('docs.linkCopied'), 'success');
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(fullUrl).then(onDone).catch(() => fallbackCopy(fullUrl, onDone));
            } else {
                fallbackCopy(fullUrl, onDone);
            }

            history.replaceState(null, null, `#docs/${docPath}#${h.id}`);
            flashSection(h);
        });
        h.appendChild(anchor);
    });
}

function addTableOfContents(htmlContent) {
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = htmlContent;

    const headers = tempDiv.querySelectorAll('h1, h2, h3, h4, h5, h6');
    const tocItems = [];
    const usedSlugs = new Set();

    headers.forEach((header, index) => {
        const headerText = header.textContent.trim();
        // GitHub 风格 slug：与 GitHub 仓库页锚点一致
        const baseSlug = githubSlug(headerText) || `section-${index}`;
        let id = baseSlug;
        let counter = 2;
        while (usedSlugs.has(id)) {
            id = `${baseSlug}-${counter++}`;
        }
        usedSlugs.add(id);
        header.id = id;

        tocItems.push({
            level: parseInt(header.tagName.charAt(1)),
            text: headerText,
            id: id
        });
    });

    currentChapterToc = tocItems;

    return tempDiv.innerHTML;
}

/**
 * GitHub 风格标题 slug：小写、去除字母/数字/空白/-/_ 以外的字符、空白转 -。
 * 中文等 Unicode 字母原样保留，与 GitHub 仓库 markdown 锚点规则一致。
 */
function githubSlug(text) {
    return String(text || '')
        .trim()
        .toLowerCase()
        .replace(/[^\p{L}\p{N}\p{M}\s_-]/gu, '')
        .replace(/\s+/g, '-');
}

function wrapTables(htmlContent) {
    return htmlContent.replace(/<table([^>]*)>/gi, '<div class="table-wrapper"><table$1>').replace(/<\/table>/gi, '</table></div>');
}

function moveTocToSidebar() {
    // 已弃用：TOC 现在集成到左侧导航栏的章节目录中
}

function renderCharts() {
    const chartContainers = document.querySelectorAll('.chart-container');

    chartContainers.forEach(container => {
        if (container.querySelector('canvas')) return;

        const chartType = container.dataset.chartType || 'line';
        const chartData = JSON.parse(container.dataset.chartData || '{}');

        const canvas = document.createElement('canvas');
        container.appendChild(canvas);

        new Chart(canvas, {
            type: chartType,
            data: chartData,
            options: {
                responsive: true,
                maintainAspectRatio: false
            }
        });
    });
}

function addDocumentMetaInfo(docsContent, docPath, commitInfo) {
    const metaContainer = document.createElement('div');
    metaContainer.style.marginTop = '2rem';
    metaContainer.style.paddingTop = '1.5rem';
    metaContainer.style.borderTop = '1px solid var(--border)';

    if (commitInfo) {
        const commitDate = new Date(commitInfo.commit.author.date);
        const formattedDate = commitDate.toLocaleString(I18n.getLang(), {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        });
        const relativeTime = timeAgo(commitDate);

        let commitMessage = commitInfo.commit.message;
        if (commitMessage.includes('\n')) {
            commitMessage = commitMessage.split('\n')[0];
        }

        const commitCard = document.createElement('div');
        commitCard.style.background = 'var(--card-bg)';
        commitCard.style.padding = '1rem';
        commitCard.style.borderRadius = 'var(--radius)';
        commitCard.style.boxShadow = 'var(--shadow-sm)';
        commitCard.style.marginBottom = '1rem';

        const avatar = commitInfo.author && commitInfo.author.avatar_url
            ? `<img src="${commitInfo.author.avatar_url}" alt="" style="width: 40px; height: 40px; border-radius: 50%;" referrerpolicy="no-referrer" onerror="this.remove()">`
            : '';
        commitCard.innerHTML = `
            <div style="display: flex; align-items: center; gap: 1rem;">
                ${avatar}
                <div style="flex: 1; min-width: 0;">
                    <div style="font-size: 0.9rem; margin-bottom: 0.25rem;">
                        <span style="font-weight: 500; color: var(--text);">${commitInfo.commit.author.name}</span>
                        <span style="color: var(--text-secondary); font-size: 0.8rem; margin-left: 0.5rem;">
                            ${I18n.t('docs.updatedAgo', { time: relativeTime })}
                        </span>
                    </div>
                    <div style="font-size: 0.85rem; color: var(--text-secondary);">
                        ${commitMessage}
                    </div>
                    <div style="font-size: 0.75rem; color: var(--text-secondary); margin-top: 0.25rem;">
                        ${formattedDate}
                    </div>
                </div>
            </div>
        `;

        metaContainer.appendChild(commitCard);
    }

    const navContainer = document.createElement('div');
    navContainer.style.display = 'flex';
    navContainer.style.justifyContent = 'space-between';
    navContainer.style.flexWrap = 'wrap';
    navContainer.style.gap = '1rem';
    navContainer.style.marginTop = '1rem';

    const navLinksContainer = document.createElement('div');
    navLinksContainer.style.display = 'flex';
    navLinksContainer.style.gap = '0.5rem';

    const allDocs = DocsIndexManager.getAllDocuments();
    const currentIndex = allDocs.findIndex(d => d.path === docPath);

    if (currentIndex > 0) {
        const prevDoc = allDocs[currentIndex - 1];
        const prevLink = document.createElement('a');
        prevLink.href = '#docs/' + prevDoc.path;
        prevLink.style.display = 'inline-flex';
        prevLink.style.alignItems = 'center';
        prevLink.style.gap = '0.5rem';
        prevLink.style.background = 'var(--card-bg)';
        prevLink.style.color = 'var(--text)';
        prevLink.style.padding = '0.5rem 1rem';
        prevLink.style.borderRadius = 'var(--radius)';
        prevLink.style.textDecoration = 'none';
        prevLink.style.transition = 'var(--transition)';
        prevLink.style.border = '1px solid var(--border)';
        prevLink.innerHTML = `<i class="fas fa-arrow-left"></i> ${prevDoc.title}`;
        prevLink.style.fontSize = '0.9rem';
        prevLink.classList.add('doc-nav-link', 'doc-nav-prev');

        prevLink.addEventListener('mouseenter', function () {
            this.style.borderColor = 'var(--primary)';
            this.style.transform = 'translateY(-2px)';
        });

        prevLink.addEventListener('mouseleave', function () {
            this.style.borderColor = 'var(--border)';
            this.style.transform = 'translateY(0)';
        });

        prevLink.addEventListener('click', function (e) {
            e.preventDefault();
            navigateToDocument(prevDoc.path);
        });

        navLinksContainer.appendChild(prevLink);
    }

    if (currentIndex < allDocs.length - 1) {
        const nextDoc = allDocs[currentIndex + 1];
        const nextLink = document.createElement('a');
        nextLink.href = '#docs/' + nextDoc.path;
        nextLink.style.display = 'inline-flex';
        nextLink.style.alignItems = 'center';
        nextLink.style.gap = '0.5rem';
        nextLink.style.background = 'var(--card-bg)';
        nextLink.style.color = 'var(--text)';
        nextLink.style.padding = '0.5rem 1rem';
        nextLink.style.borderRadius = 'var(--radius)';
        nextLink.style.textDecoration = 'none';
        nextLink.style.transition = 'var(--transition)';
        nextLink.style.border = '1px solid var(--border)';
        nextLink.innerHTML = ` ${nextDoc.title} <i class="fas fa-arrow-right"></i>`;
        nextLink.style.fontSize = '0.9rem';
        nextLink.classList.add('doc-nav-link', 'doc-nav-next');

        nextLink.addEventListener('mouseenter', function () {
            this.style.borderColor = 'var(--primary)';
            this.style.transform = 'translateY(-2px)';
        });

        nextLink.addEventListener('mouseleave', function () {
            this.style.borderColor = 'var(--border)';
            this.style.transform = 'translateY(0)';
        });

        nextLink.addEventListener('click', function (e) {
            e.preventDefault();
            navigateToDocument(nextDoc.path);
        });

        navLinksContainer.appendChild(nextLink);
    }

    navContainer.appendChild(navLinksContainer);
    metaContainer.appendChild(navContainer);
    docsContent.appendChild(metaContainer);
}

function showDocumentLinkWarning(linkUrl) {
    const message = I18n.t('docs.linkWarning', { link: linkUrl });
    showMessage(message, 'warning');
}

function showDocumentError(docsContent, error) {
    let errorMessage = error.message;
    let suggestion = I18n.t('docs.retryHint');
    let showRetryButton = false;

    if (errorMessage.includes('Failed to fetch') || errorMessage.includes('NetworkError')) {
        errorMessage = I18n.t('docs.networkError');
        suggestion = I18n.t('docs.networkHint');
        showRetryButton = true;
    } else if (errorMessage.includes('API rate limit exceeded')) {
        errorMessage = I18n.t('docs.rateLimit');
        suggestion = I18n.t('docs.rateLimitHint');
    } else if (errorMessage.includes('HTTP')) {
        const statusMatch = errorMessage.match(/HTTP (\d+)/);
        if (statusMatch) {
            const statusCode = statusMatch[1];
            errorMessage = `${I18n.t('docs.serverError')}: HTTP ${statusCode}`;

            if (statusCode === '404') {
                suggestion = I18n.t('docs.noDoc');
            } else if (statusCode === '403') {
                suggestion = I18n.t('docs.forbidden');
            } else if (statusCode === '500') {
                suggestion = I18n.t('docs.serverError');
            }
        }
    }

    // 404：缺页友好态（非错误语义），并给出勘误入口
    if (/_HTTP 404\b/.test(errorMessage)) {
        const issueUrl = 'https://github.com/ErisPulse/ErisPulse/issues/new?title=' +
            encodeURIComponent('[坏链接] ' + (currentDocPath || '')) +
            '&body=' + encodeURIComponent('页面: ' + location.href + '\n\n来源链接:\n');
        docsContent.innerHTML = `
            <div class="docs-missing">
                <i class="fas fa-file-circle-question" aria-hidden="true"></i>
                <h3>${I18n.t('docs.missingTitle')}</h3>
                <p>${I18n.t('docs.missingHint')}</p>
                <div class="docs-missing-actions">
                    <a href="#docs" class="docs-missing-btn">${I18n.t('docs.welcome')}</a>
                    <a href="${issueUrl}" target="_blank" rel="noopener noreferrer" class="docs-missing-btn secondary">${I18n.t('docs.reportIssue')}</a>
                </div>
            </div>
        `;
        return;
    }

    let errorHTML = `
        <div class="error-message" style="text-align: center; padding: 3rem 0;">
            <i class="fas fa-exclamation-triangle" style="font-size: 3rem; color: var(--danger); margin-bottom: 1rem;"></i>
            <h3>${I18n.t('docs.loadFailed')}</h3>
            <p>${errorMessage}</p>
            <p style="color: var(--secondary); margin-bottom: 1.5rem;">${suggestion}</p>
    `;

    if (showRetryButton) {
        errorHTML += `
            <button onclick="location.reload()" 
                style="background: var(--primary); color: white; border: none; 
                    padding: 0.75rem 1.5rem; border-radius: 50px; 
                    cursor: pointer; transition: var(--transition);">
                <i class="fas fa-sync-alt"></i> ${I18n.t('market.reload')}
            </button>
        `;
    }

    errorHTML += `</div>`;
    docsContent.innerHTML = errorHTML;
}

function injectAiMaterialDownloads(docsContent) {
    var lang = I18n.getLang();
    var baseUrl = CONFIG.ghProxy() + 'https://raw.githubusercontent.com/ErisPulse/ErisPulse/docs-generated/docs/' + lang + '/ai-support/';
    var materials = {
        ModuleDev: { icon: 'fa-puzzle-piece', file: 'prompts/ErisPulse-ModuleDev.md' },
        AdapterDev: { icon: 'fa-plug', file: 'prompts/ErisPulse-AdapterDev.md' },
        Full: { icon: 'fa-book-open', file: 'prompts/ErisPulse-Full.md' },
        DocsPack: { icon: 'fa-cubes', file: 'skills.zip' }
    };

    var labels = {
        'zh-CN': {
            title: 'AI 物料下载',
            subtitle: '下载对应语言的开发物料，投喂给 AI 即可快速生成代码',
            download: '下载',
            groups: {
                merged: '整合物料 · 单文件，直接整段注入',
                pack: '文档全集 · 原文打包，放进工作区按需检索'
            },
            items: {
                'ModuleDev': { title: '模块开发物料', desc: '适用于开发功能模块' },
                'AdapterDev': { title: '适配器开发物料', desc: '适用于开发平台适配器' },
                'Full': { title: '完整开发参考', desc: '适用于复杂开发场景' },
                'DocsPack': { title: '文档全集包', desc: '全部文档原文打包，附索引 README，AI 按需挑着读' }
            }
        },
        'en': {
            title: 'AI Material Downloads',
            subtitle: 'Download language-specific materials for AI-assisted development',
            download: 'Download',
            groups: {
                merged: 'Curated prompts · single file, inject as a whole',
                pack: 'Full docs pack · raw files, put in workspace for on-demand retrieval'
            },
            items: {
                'ModuleDev': { title: 'Module Dev Material', desc: 'For developing functional modules' },
                'AdapterDev': { title: 'Adapter Dev Material', desc: 'For developing platform adapters' },
                'Full': { title: 'Full Dev Reference', desc: 'For complex development scenarios' },
                'DocsPack': { title: 'Docs Pack', desc: 'All documents as raw files with a README index; let the AI pick what it needs' }
            }
        },
        'zh-TW': {
            title: 'AI 物料下載',
            subtitle: '下載對應語言的開發物料，投餵給 AI 即可快速生成程式碼',
            download: '下載',
            groups: {
                merged: '整合物料 · 單檔，直接整段注入',
                pack: '文檔全集 · 原文打包，放進工作區按需檢索'
            },
            items: {
                'ModuleDev': { title: '模組開發物料', desc: '適用於開發功能模組' },
                'AdapterDev': { title: '介面卡開發物料', desc: '適用於開發平台介面卡' },
                'Full': { title: '完整開發參考', desc: '適用於複雜開發場景' },
                'DocsPack': { title: '文檔全集包', desc: '全部文檔原文打包，附索引 README，AI 按需挑著讀' }
            }
        },
        'ja': {
            title: 'AI 素材ダウンロード',
            subtitle: '言語別の開発素材をダウンロードしてAIに読み込ませれば、すぐにコードを生成できます',
            download: 'ダウンロード',
            groups: {
                merged: '統合素材 · 単一ファイルをそのまま注入',
                pack: '全ドキュメントパック · 原文のまま、ワークスペースで必要な分だけ検索'
            },
            items: {
                'ModuleDev': { title: 'モジュール開発素材', desc: '機能モジュールの開発に' },
                'AdapterDev': { title: 'アダプター開発素材', desc: 'プラットフォームアダプターの開発に' },
                'Full': { title: '完全開発リファレンス', desc: '複雑な開発シナリオに' },
                'DocsPack': { title: 'ドキュメントパック', desc: '全ドキュメントの原文＋README 索引付き。AI に必要な文書だけ読ませる' }
            }
        },
        'ru': {
            title: 'Загрузка материалов для ИИ',
            subtitle: 'Скачайте материалы для вашего языка и передайте их ИИ для быстрой генерации кода',
            download: 'Скачать',
            groups: {
                merged: 'Готовые материалы · один файл, вставляется целиком',
                pack: 'Полный набор документации · исходные файлы для поиска в рабочей области'
            },
            items: {
                'ModuleDev': { title: 'Материалы для модулей', desc: 'Для разработки функциональных модулей' },
                'AdapterDev': { title: 'Материалы для адаптеров', desc: 'Для разработки платформенных адаптеров' },
                'Full': { title: 'Полный справочник', desc: 'Для сложных сценариев разработки' },
                'DocsPack': { title: 'Набор документации', desc: 'Вся документация в исходном виде с индексом README — ИИ читает нужное' }
            }
        }
    };

    var l = labels[lang] || labels['en'];
    // 俄语标签缺少分组文案时回退到英文，避免渲染出 undefined
    var groups = l.groups || labels['en'].groups;

    // 分组顺序与组内物料顺序固定，避免依赖对象键顺序
    var groupOrder = [
        { key: 'merged', items: ['ModuleDev', 'AdapterDev', 'Full'] },
        { key: 'pack', items: ['DocsPack'] }
    ];

    var cardsHtml = '<div class="ai-doc-download-section">';
    cardsHtml += '<h3>' + l.title + '</h3>';
    cardsHtml += '<p class="ai-doc-download-subtitle">' + l.subtitle + '</p>';

    groupOrder.forEach(function (group) {
        cardsHtml += '<div class="ai-doc-download-group">';
        cardsHtml += '<h4 class="ai-doc-download-group-title">' + groups[group.key] + '</h4>';
        cardsHtml += '<div class="ai-doc-download-cards">';

        group.items.forEach(function (key) {
            var mat = materials[key];
            var item = l.items[key] || labels['en'].items[key];
            if (!mat || !item) return;

            var url = baseUrl + mat.file;
            cardsHtml += '<div class="ai-doc-download-card">';
            cardsHtml += '<div class="ai-doc-download-icon"><i class="fas ' + mat.icon + '"></i></div>';
            cardsHtml += '<div class="ai-doc-download-info">';
            cardsHtml += '<h4>' + item.title + '</h4>';
            cardsHtml += '<p>' + item.desc + '</p>';
            cardsHtml += '</div>';
            cardsHtml += '<a class="ai-doc-download-btn" href="' + url + '" target="_blank" rel="noopener">';
            cardsHtml += '<i class="fas fa-download"></i> ' + l.download;
            cardsHtml += '</a>';
            cardsHtml += '</div>';
        });

        cardsHtml += '</div></div>';
    });

    cardsHtml += '</div>';

    var target = docsContent.querySelector('h2, h3');
    if (target) {
        target.insertAdjacentHTML('afterend', cardsHtml);
    } else {
        docsContent.insertAdjacentHTML('afterbegin', cardsHtml);
    }
}
