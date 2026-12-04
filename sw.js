const CACHE_NAME = "erispulse-v2.34.0";
const EXTERNAL_LIBS = [
  "https://cdnjs.cloudflare.com/ajax/libs/marked/4.3.0/",
  "https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/",
  "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/",
];

const urlsToCache = [
  "/",
  "/index.html",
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
  "/assets/js/app.js",
  "/assets/js/config.js",
  "/assets/js/core/state.js",
  "/assets/js/core/notify.js",
  "/assets/js/core/views.js",
  "/assets/js/core/gh-markdown.js",
  "/assets/js/modules/about.js",
  "/assets/js/modules/docs.js",
  "/assets/js/modules/docs-cache.js",
  "/assets/js/modules/docs-index.js",
  "/assets/js/modules/home.js",
  "/assets/js/modules/marketplace.js",
  "/assets/js/modules/nav.js",
  "/assets/js/modules/settings.js",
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
  "/assets/img/thanks.webp",
  "/assets/img/codeberg.svg",
  "/assets/img/yunhu.png",
  "/assets/img/ep_chan.png",
  "/assets/img/eris-pattern.webp",
  // 站点点缀用的看板娘动图（静态首帧供「减少动态效果」使用）
  "/assets/emotes/wave.webp",
  "/assets/emotes/wave-static.webp",
  "/assets/emotes/blank.webp",
  "/assets/emotes/blank-static.webp",
  "/assets/emotes/pat.webp",
  "/assets/emotes/pat-static.webp",
  "/assets/fonts/inter-latin-400-normal.woff2",
  "/assets/fonts/inter-latin-500-normal.woff2",
  "/assets/fonts/inter-latin-600-normal.woff2",
  "/assets/fonts/inter-latin-700-normal.woff2",
  "/assets/js/modules/reveal.js",
  "/manifest.json",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) =>
        Promise.allSettled(
          urlsToCache.map((url) =>
            cache.add(new Request(url, { cache: "reload" })).catch((err) => {
              console.warn("SW precache skip:", url, err);
            }),
          ),
        ),
      )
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

self.addEventListener("fetch", (event) => {
  const requestUrl = event.request.url;

  if (requestUrl.includes("/api/")) {
    return;
  }

  // 检查是否为外部库
  const isExternalLib = EXTERNAL_LIBS.some((lib) => requestUrl.startsWith(lib));

  // 检查是否为本地资源
  const isLocalResource =
    !requestUrl.startsWith("http") ||
    requestUrl.includes(self.location.hostname) ||
    (requestUrl.startsWith("/") && !requestUrl.startsWith("//"));

  if (isExternalLib) {
    // 对于外部库，使用缓存优先策略
    event.respondWith(
      caches.match(event.request).then((response) => {
        if (response) {
          return response;
        }
        return fetch(event.request).then((response) => {
          if (!response || response.status !== 200) {
            return response;
          }

          const responseToCache = response.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseToCache);
          });

          return response;
        }).catch(() => {
          // 外部库请求失败：返回 503 兜底，避免 undefined Response
          return caches.match(event.request).then((r) => r || new Response("Offline", { status: 503 }));
        });
      }),
    );
  } else if (isLocalResource) {
    // 对于本地资源，使用网络优先策略
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          if (
            response &&
            response.status === 200 &&
            response.type === "basic"
          ) {
            const responseToCache = response.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(event.request, responseToCache);
            });
          }
          return response;
        })
        .catch(() => {
          // 请求失败使用缓存；未预缓存资源返回 503，避免 undefined Response
          return caches.match(event.request).then(r => r || new Response("Offline", { status: 503 }));
        }),
    );
  }
  // 对于其他请求，使用网络优先，失败后使用缓存的常规策略
  else {
    event.respondWith(
      fetch(event.request).catch(() => {
        return caches.match(event.request).then(r => r || new Response("Offline", { status: 503 }));
      }),
    );
  }
});
