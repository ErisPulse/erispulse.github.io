const CACHE_NAME = "erispulse-v2.36.0";
const EXTERNAL_LIBS = [
  "https://cdnjs.cloudflare.com/ajax/libs/mermaid/",
  "https://cdnjs.cloudflare.com/ajax/libs/Chart.js/",
];

const urlsToCache = [
  "/",
  "/index.html",
  "/market.html",
  "/docs.html",
  "/about.html",
  "/settings.html",
  "/404.html",
  "/assets/css/main.css",
  "/assets/css/doc-static.css",
  "/assets/css/home.css",
  "/assets/css/market.css",
  "/assets/css/markdown.css",
  "/assets/css/docs.css",
  "/assets/css/setting.css",
  "/assets/css/about.css",
  "/assets/js/i18n.js",
  "/assets/js/i18n/zh-CN.js",
  "/assets/js/i18n/en.js",
  "/assets/js/i18n/zh-TW.js",
  "/assets/js/i18n/ja.js",
  "/assets/js/i18n/ru.js",
  "/assets/js/app.js",
  "/assets/js/config.js",
  "/assets/js/core/state.js",
  "/assets/js/core/notify.js",
  "/assets/js/core/views.js",
  "/assets/js/core/vendor-libs.js",
  "/assets/js/core/lang-switcher.js",
  "/assets/js/core/gh-markdown.js",
  "/assets/js/core/nice-select.js",
  "/assets/js/core/emote-pop.js",
  "/assets/js/core/sdk-versions.js",
  "/assets/js/modules/about.js",
  "/assets/js/modules/docs.js",
  "/assets/js/modules/docs-cache.js",
  "/assets/js/modules/docs-index.js",
  "/assets/js/modules/home.js",
  "/assets/js/modules/linefield.js",
  "/assets/js/modules/marketplace.js",
  "/assets/js/modules/nav.js",
  "/assets/js/modules/reveal.js",
  "/assets/js/modules/settings.js",
  "/assets/vendor/fontawesome/css/all.min.css",
  "/assets/vendor/fontawesome/webfonts/fa-solid-900.woff2",
  "/assets/vendor/fontawesome/webfonts/fa-brands-400.woff2",
  "/assets/vendor/fontawesome/webfonts/fa-regular-400.woff2",
  "/assets/vendor/fontawesome/webfonts/fa-v4compatibility.woff2",
  "/assets/vendor/marked/marked.min.js",
  "/assets/vendor/dompurify/purify.min.js",
  "/assets/vendor/prism/prism-core.min.js",
  "/assets/vendor/prism/prism-autoloader.min.js",
  "/assets/vendor/prism/prism-line-numbers.min.js",
  "/assets/vendor/prism/prism-python.min.js",
  "/assets/vendor/prism/prism-tomorrow.min.css",
  "/assets/vendor/prism/prism-line-numbers.min.css",
  "/assets/vendor/prism/components/prism-bash.min.js",
  "/assets/vendor/prism/components/prism-clike.min.js",
  "/assets/vendor/prism/components/prism-css.min.js",
  "/assets/vendor/prism/components/prism-docker.min.js",
  "/assets/vendor/prism/components/prism-http.min.js",
  "/assets/vendor/prism/components/prism-ini.min.js",
  "/assets/vendor/prism/components/prism-javascript.min.js",
  "/assets/vendor/prism/components/prism-json.min.js",
  "/assets/vendor/prism/components/prism-markdown.min.js",
  "/assets/vendor/prism/components/prism-markup.min.js",
  "/assets/vendor/prism/components/prism-nginx.min.js",
  "/assets/vendor/prism/components/prism-powershell.min.js",
  "/assets/vendor/prism/components/prism-properties.min.js",
  "/assets/vendor/prism/components/prism-python.min.js",
  "/assets/vendor/prism/components/prism-sql.min.js",
  "/assets/vendor/prism/components/prism-toml.min.js",
  "/assets/vendor/prism/components/prism-yaml.min.js",
  "/views/home.html",
  "/views/market.html",
  "/views/docs.html",
  "/views/settings.html",
  "/views/about.html",
  "/views/modals.html",
  "/assets/img/logo.png",
  "/assets/img/logo-192.png",
  "/assets/img/logo-512.png",
  "/assets/img/apple-touch-icon.png",
  "/assets/img/og-cover.png",
  "/assets/img/eplogo.svg",
  "/assets/img/mascot-hero.webp",
  "/assets/img/codeberg.svg",
  "/assets/img/yunhu.png",
  "/assets/img/ep_chan.webp",
  // 站点点缀用的看板娘动图（静态首帧供「减少动态效果」使用）
  "/assets/emotes/wave.webp",
  "/assets/emotes/wave-static.webp",
  "/assets/emotes/blank.webp",
  "/assets/emotes/blank-static.webp",
  "/assets/emotes/pat.webp",
  "/assets/emotes/pat-static.webp",
  "/manifest.json",
];

const PRECACHE_CONCURRENCY = 6;

async function precacheUrl(cache, url) {
  try {
    const response = await fetch(new Request(url, { cache: "reload", priority: "low" }));
    if (response && response.ok) await cache.put(url, response);
  } catch (err) {
    console.warn("SW precache skip:", url, err);
  }
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then(async (cache) => {
        let cursor = 0;
        const workers = Array.from({ length: PRECACHE_CONCURRENCY }, async () => {
          while (cursor < urlsToCache.length) {
            const url = urlsToCache[cursor++];
            await precacheUrl(cache, url);
          }
        });
        await Promise.all(workers);
      })
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log("Deleting old cache:", cacheName);
            return caches.delete(cacheName);
          }
        }),
      ).then(() => self.clients.claim());
    }),
  );
});

function offlineResponse() {
  return new Response("Offline", { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } });
}

function isCacheable(response) {
  return response && response.status === 200 && (response.type === "basic" || response.type === "cors");
}

async function matchCache(cache, request, ignoreSearch) {
  const exact = await cache.match(request);
  if (exact || !ignoreSearch) return exact;
  return cache.match(request, { ignoreSearch: true });
}

/**
 * 缓存优先并后台更新：命中缓存立即返回，同时发起网络请求刷新缓存；
 * 未命中则等待网络，网络失败时回退缓存。
 */
async function staleWhileRevalidate(event, request, ignoreSearch) {
  let cache;
  try {
    cache = await caches.open(CACHE_NAME);
  } catch (err) {
    return fetch(request).catch(() => offlineResponse());
  }

  const cached = await matchCache(cache, request, ignoreSearch);
  const network = fetch(request)
    .then((response) => {
      if (isCacheable(response)) {
        cache.put(request, response.clone()).catch(() => {});
      }
      return response;
    })
    .catch(() => null);

  if (cached) {
    event.waitUntil(network.then(() => undefined));
    return cached;
  }

  const fresh = await network;
  if (fresh) return fresh;
  const fallback = await caches.match(request, { ignoreSearch: ignoreSearch === true });
  return fallback || offlineResponse();
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const requestUrl = request.url;
  if (requestUrl.includes("/api/")) return;
  if (request.headers.has("range")) return;

  const url = new URL(requestUrl);
  const isSameOrigin = url.origin === self.location.origin;

  if (request.mode === "navigate" && isSameOrigin) {
    event.respondWith(staleWhileRevalidate(event, request, true));
    return;
  }

  if (isSameOrigin) {
    event.respondWith(staleWhileRevalidate(event, request, true));
    return;
  }

  if (EXTERNAL_LIBS.some((lib) => requestUrl.startsWith(lib))) {
    event.respondWith(staleWhileRevalidate(event, request, false));
    return;
  }

  // 其余跨域请求（文档正文、API、图片等）不拦截，交给浏览器直接处理
});
