/**
 * 表情彩蛋：右下角弹一张小动图 + 一句话，1.6 秒后自动收起。
 *
 * 用在「复制成功」「切换暗色」这类一次性反馈上——比 toast 轻，也比纯文字有性格。
 * 图在 assets/emotes/ 下，命名与服务端无关；系统「减少动态效果」时用静态首帧。
 */

const BASE = 'assets/emotes/';
let popEl = null;
let hideTimer = null;

function reduceMotion() {
    try {
        return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch (e) {
        return false;
    }
}

function ensurePop() {
    if (popEl) return popEl;
    popEl = document.createElement('div');
    popEl.className = 'emote-pop';
    popEl.setAttribute('aria-hidden', 'true');
    popEl.innerHTML = '<img class="emote-pop-img" alt="" /><span class="emote-pop-label"></span>';
    document.body.appendChild(popEl);
    return popEl;
}

/**
 * @param {string} name 表情名（assets/emotes/<name>.webp）
 * @param {string} [label] 右侧文字，可省略
 */
export function showEmotePop(name, label) {
    if (!name) return;
    const el = ensurePop();
    const img = el.querySelector('.emote-pop-img');
    const text = el.querySelector('.emote-pop-label');

    img.alt = '';
    img.src = BASE + name + (reduceMotion() ? '-static.webp' : '.webp');
    text.textContent = label || '';
    text.hidden = !label;

    el.classList.remove('show');
    // 强制回流，连续触发时能重新播放进入动画
    void el.offsetWidth;
    el.classList.add('show');

    if (hideTimer) clearTimeout(hideTimer);
    hideTimer = setTimeout(() => el.classList.remove('show'), 1600);
}
