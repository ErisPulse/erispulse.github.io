/**
 * 第三方全局脚本按需加载（marked / DOMPurify）
 */

const VENDOR_SCRIPTS = {
  marked: "assets/vendor/marked/marked.min.js?v=4.3.0",
  DOMPurify: "assets/vendor/dompurify/purify.min.js?v=3.2.6",
};

const _pendingLoads = {};

/**
 * 确保全局变量可用；缺失时注入本地脚本并等待加载
 * @param {string} name 全局变量名
 * @param {number} timeoutMs 超时毫秒数
 * @returns {Promise<void>}
 */
export function ensureGlobalScript(name, timeoutMs = 12000) {
  if (typeof window[name] !== "undefined") return Promise.resolve();
  const src = VENDOR_SCRIPTS[name];
  if (!src) return Promise.reject(new Error("Unknown vendor script: " + name));
  if (_pendingLoads[name]) return _pendingLoads[name];

  _pendingLoads[name] = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    const timer = setTimeout(() => {
      script.remove();
      delete _pendingLoads[name];
      reject(new Error(name + " load timeout"));
    }, timeoutMs);
    script.src = new URL(src, document.baseURI).href;
    script.async = true;
    script.onload = () => {
      clearTimeout(timer);
      resolve();
    };
    script.onerror = () => {
      clearTimeout(timer);
      script.remove();
      delete _pendingLoads[name];
      reject(new Error(name + " load failed"));
    };
    document.head.appendChild(script);
  });
  return _pendingLoads[name];
}
