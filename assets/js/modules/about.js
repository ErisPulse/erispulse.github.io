/**
 * 关于页：贡献者列表 + 友情链接 + 依赖致谢渲染
 */

import { CONFIG } from '../config.js?v=e4495353d8';
import { I18n } from '../i18n.js?v=e4495353d8';

function escapeHtml(str) {
    return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

/**
 * 条目渲染：extraClass 为 dep-link 时输出依赖芯片，否则输出友链紧凑列表项
 * @param {object} item { name, url, icon, description, version? }
 * @param {string} extraClass 形态标记
 * @returns {string} HTML
 */
function buildLinkCard(item, extraClass = '') {
    if (extraClass === 'dep-link') {
        return `<a class="dep-chip" href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer" title="${escapeHtml(item.description || item.name)}">
            <b>${escapeHtml(item.name)}</b>${item.description ? `<span>${escapeHtml(item.description)}</span>` : ''}
        </a>`;
    }
    const icon = item.icon
        ? `<i class="${escapeHtml(item.icon)}" aria-hidden="true"></i>`
        : `<i class="fas fa-link" aria-hidden="true"></i>`;
    return `<a class="link-item" href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer">
        ${icon}<span>${escapeHtml(item.name)}</span>
    </a>`;
}

export function renderFriendLinks() {
    const container = document.getElementById('friend-links-container');
    if (!container) return;

    if (CONFIG.FRIEND_LINKS.length === 0) {
        container.innerHTML = `<p class="a1-empty">${I18n.t('common.noData')}</p>`;
        return;
    }

    container.innerHTML = CONFIG.FRIEND_LINKS.map(link => buildLinkCard(link)).join('');
}

export function renderDependencies() {
    const container = document.getElementById('dependencies-container');
    if (!container) return;

    if (CONFIG.DEPENDENCIES.length === 0) {
        container.innerHTML = `<p class="a1-empty">${I18n.t('common.noData')}</p>`;
        return;
    }

    container.innerHTML = CONFIG.DEPENDENCIES.map(dep => buildLinkCard(dep, 'dep-link')).join('');
}

export async function loadContributors() {
    try {
        // 贡献者经当前镜像拉取（直连 api.github.com 在大陆网络不可达）；上限 100 人
        const response = await fetch(CONFIG.ghProxy() + 'https://api.github.com/repos/ErisPulse/ErisPulse/contributors?per_page=100');
        if (!response.ok) throw new Error('贡献者API请求失败');
        // 只展示真人贡献者：bot 账号（erispulse[bot]/dependabot 等）与占位账号不计入
        const contributors = (await response.json())
            .filter(c => c && c.login && !/\[bot\]$/i.test(c.login) && c.login.toLowerCase() !== 'ghost');

        document.getElementById('contributors-count').textContent = contributors.length;

        const container = document.getElementById('contributors-container');
        container.innerHTML = '';

                // 头像墙：前 WALL_LIMIT 个真人贡献者，其余折叠为 +N
        const WALL_LIMIT = 15;
        contributors.slice(0, WALL_LIMIT).forEach(contributor => {
            const el = document.createElement('a');
            el.className = 'ava';
            el.href = contributor.html_url;
            el.target = '_blank';
            el.rel = 'noopener noreferrer';
            el.title = contributor.login;
            el.innerHTML = `<img src="${contributor.avatar_url}" alt="${escapeHtml(contributor.login)}" loading="lazy" referrerpolicy="no-referrer">`;
            const img = el.querySelector('img');
            img.addEventListener('error', () => {
                const fallback = document.createElement('span');
                fallback.className = 'ava-fallback';
                fallback.textContent = (contributor.login || '?').charAt(0).toUpperCase();
                img.replaceWith(fallback);
            }, { once: true });
            container.appendChild(el);
        });
        const moreEl = document.getElementById('contributors-more');
        const shown = Math.min(contributors.length, WALL_LIMIT);
        const restCount = contributors.length - shown;
        if (moreEl) {
            moreEl.hidden = restCount <= 0;
            moreEl.textContent = '+' + restCount;
        }
    } catch (error) {
        console.error('加载贡献者数据失败:', error);
    }
}

/**
 * 仓库 Star 数：经当前镜像拉取，会话内缓存 6 小时；失败时保持隐藏
 */
export async function loadStars() {
    const box = document.getElementById('about-stars');
    if (!box) return;
    const CACHE_KEY = 'about-stars';
    const TTL = 6 * 3600000;
    try {
        const cached = JSON.parse(sessionStorage.getItem(CACHE_KEY) || 'null');
        if (cached && Date.now() - cached.t < TTL) {
            box.querySelector('b').textContent = cached.v;
            box.classList.remove('is-hidden');
            return;
        }
        const r = await fetch(CONFIG.ghProxy() + 'https://api.github.com/repos/ErisPulse/ErisPulse',
            { headers: { 'Accept': 'application/vnd.github.v3+json' } });
        if (!r.ok) throw new Error('HTTP ' + r.status);
        const d = await r.json();
        const n = d.stargazers_count;
        if (typeof n !== 'number') throw new Error('no stars');
        const v = n >= 1000 ? (n / 1000).toFixed(1).replace(/.0$/, '') + 'k' : String(n);
        box.querySelector('b').textContent = v;
        box.classList.remove('is-hidden');
        sessionStorage.setItem(CACHE_KEY, JSON.stringify({ t: Date.now(), v }));
    } catch (e) {
        // 静默失败：Star 徽标不显示即可，不打扰用户
    }
}
