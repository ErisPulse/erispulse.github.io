/**
 * 导航与路由：汉堡菜单、基于 hash 的视图切换、Service Worker 注册、在线/离线感知
 */

import { I18n } from "../i18n.js?v=958a0a2766";
import { state } from "../core/state.js?v=958a0a2766";
import { showMessage } from "../core/notify.js?v=958a0a2766";
import { loadContributors, loadStars } from "./about.js?v=958a0a2766";

let _hashProgrammatic = false;
let _swRegisterStarted = false;
let _docsModulePromise = null;
let _marketModulePromise = null;
let _docsSetupDone = false;
let _marketSetupDone = false;
let _lineFieldStarted = false;

function loadDocsModule() {
  if (!_docsModulePromise) _docsModulePromise = import("./docs.js?v=958a0a2766");
  return _docsModulePromise;
}

function ensureDocsReady() {
  return loadDocsModule().then((docs) => {
    if (!_docsSetupDone) {
      docs.setupDocumentation();
      _docsSetupDone = true;
    }
    return docs;
  });
}

function ensureMarketReady() {
  if (!_marketModulePromise) _marketModulePromise = import("./marketplace.js?v=958a0a2766");
  return _marketModulePromise.then((market) => {
    if (!_marketSetupDone) {
      market.setupModals();
      market.setupMarketplace();
      _marketSetupDone = true;
    }
    return market;
  });
}

function initHomeLineField() {
  if (_lineFieldStarted) return;
  _lineFieldStarted = true;
  import("./linefield.js?v=958a0a2766")
    .then((m) => m.initLineField())
    .catch((err) => {
      _lineFieldStarted = false;
      console.error("[nav] linefield 加载失败:", err);
    });
}

export function registerServiceWorker() {
  if (!("serviceWorker" in navigator) || _swRegisterStarted) return;
  _swRegisterStarted = true;
  navigator.serviceWorker
    .register("/sw.js")
    .then(function (registration) {
      console.log(
        "ServiceWorker registration successful with scope: ",
        registration.scope,
      );
    })
    .catch(function (err) {
      console.log("ServiceWorker registration failed: ", err);
    });
}

// ==================== 在线/离线感知 ====================
export function setupOnlineOffline() {
  window.addEventListener("online", function () {
    console.log("网络已恢复");
    showMessage(I18n.t("common.onlineRestored"), "success");
    loadDocsModule().then((docs) => docs.updateDocsCacheStatus()).catch(() => {});
    // 网络恢复后重新检查文档版本
    state.versionNotified = false;
    setTimeout(() => {
      loadDocsModule().then((docs) => docs.runBackgroundVersionCheck()).catch(() => {});
    }, 1500);
  });
  window.addEventListener("offline", function () {
    console.log("网络已断开，切换到离线缓存模式");
    showMessage(I18n.t("common.offlineMode"), "error");
    loadDocsModule().then((docs) => docs.updateDocsCacheStatus()).catch(() => {});
  });
}

// ==================== UI交互 ====================
export function setupHamburgerMenu() {
  const hamburger = document.getElementById("hamburger");
  const navContainer = document.getElementById("nav-container");
  if (!hamburger || !navContainer) return;

  hamburger.addEventListener("click", (e) => {
    e.stopPropagation();
    hamburger.classList.toggle("active");
    navContainer.classList.toggle("active");
  });

  document.addEventListener("click", (e) => {
    if (!navContainer.contains(e.target) && e.target !== hamburger) {
      hamburger.classList.remove("active");
      navContainer.classList.remove("active");
    }
  });

  document.querySelectorAll(".nav-link").forEach((link) => {
    link.addEventListener("click", () => {
      if (window.innerWidth <= 768) {
        hamburger.classList.remove("active");
        navContainer.classList.remove("active");
      }
    });
  });
}

export function setupViewSwitching() {
  const viewLinks = document.querySelectorAll("[data-view]");

  // 为所有 [data-view] 链接设置正确的 hash href，
  // 这样右键「在新标签页中打开」/ 中键点击也能跳转到对应视图
  viewLinks.forEach((link) => {
    const view = link.getAttribute("data-view");
    if (view === "home") {
      link.setAttribute("href", window.location.pathname);
    } else if (view) {
      link.setAttribute("href", "#" + view);
    }
  });

  window.addEventListener("hashchange", switchViewByHash);

  viewLinks.forEach((link) => {
    link.addEventListener("click", function (e) {
      // 允许中键 / Ctrl / Cmd / Shift 点击交给浏览器原生「在新标签页打开」
      if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      const view = this.getAttribute("data-view");
      updateView(view, true); // 用户点击，需要更新 hash
    });
  });

  // 优先使用预设的初始视图（从 window.__INITIAL_VIEW__ 读取）
  if (window.__INITIAL_VIEW__) {
    updateView(window.__INITIAL_VIEW__, false); // 初始视图，不更新 hash
  } else {
    switchViewByHash();
  }

  // 滚动进度条 + 返回顶部
  const progressBar = document.getElementById("scroll-progress");
  const backToTop = document.getElementById("back-to-top");
  if (progressBar || backToTop) {
    window.addEventListener(
      "scroll",
      () => {
        const docHeight =
          document.documentElement.scrollHeight - window.innerHeight;
        const scrolled = window.scrollY;
        if (progressBar) {
          const progress =
            docHeight > 0 ? (scrolled / docHeight) * 100 : 0;
          progressBar.style.width = progress + "%";
        }
        if (backToTop) {
          backToTop.classList.toggle("visible", scrolled > 400);
        }
      },
      { passive: true },
    );
  }
  if (backToTop) {
    backToTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }
}

/**
 * 解析 docs 深链 hash：#docs/<docPath>#<section> 或 #docs/<docPath>%23<section>
 * 返回 { docPath, section }；无子路径时返回 null。
 */
function parseDocsHash(hash) {
  const match = hash.match(/docs\/(.+)/);
  if (!match || !match[1]) return null;

  let rest = match[1];
  let section = null;

  // 章节锚点：第一个内嵌 # 或 %23 之后的部分
  const sepIndex = rest.search(/#|%23/i);
  if (sepIndex !== -1) {
    section = rest.slice(sepIndex).replace(/^#|%23/gi, "");
    rest = rest.slice(0, sepIndex);
  }

  return { docPath: rest, section: section || null };
}

function switchViewByHash() {
  if (_hashProgrammatic) return;

  // 预设初始视图优先（docs.html 等 SEO 入口页），hash 中的文档深链仍会解析
  const initialView = window.__INITIAL_VIEW__ || null;
  window.__INITIAL_VIEW__ = null;

  const hash = window.location.hash.substring(1);
  let view = "home";
  let docsTarget = null;

  if (hash.startsWith("docs")) {
    view = "docs";
    docsTarget = parseDocsHash(hash);
  } else if (hash.startsWith("market")) {
    view = "market";
    const categoryMatch = hash.match(/market\/(.+)/);
    if (categoryMatch && categoryMatch[1]) {
      setTimeout(() => {
        const categoryBtn = document.querySelector(
          `.category-btn[data-category="${categoryMatch[1]}"]`,
        );
        if (categoryBtn) {
          categoryBtn.click();
        }
      }, 500);
    }
  } else if (
    hash === "changelog" ||
    hash.startsWith("dev-") ||
    hash.startsWith("quick-start") ||
    hash.startsWith("adapter-standards") ||
    hash.startsWith("use-core") ||
    hash.startsWith("platform-features") ||
    hash.startsWith("ai-module")
  ) {
    view = "docs";
    const docPath = hash === "changelog" ? "changelog" : hash;
    docsTarget = parseDocsHash("docs/" + docPath);
  } else if (hash === "about") {
    view = "about";
  } else if (hash === "settings") {
    view = "settings";

  }

  if (initialView) {
    view = initialView;
  }

  if (docsTarget && docsTarget.docPath) {
    setTimeout(() => {
      ensureDocsReady()
        .then((docs) => docs.navigateToDocument(
          docsTarget.docPath,
          null,
          null,
          docsTarget.section,
        ))
        .catch((err) => console.error("[nav] 文档模块加载失败:", err));
    }, 500);
  }

  updateView(view);
}

export function updateView(view, updateHash = false) {
  // 视图身份同步到 body：CSS 据此切换页面底（首页纸面/文档米色/其余视差图）
  if (view) document.body.dataset.activeView = view;
  document
    .querySelectorAll("[data-view]")
    .forEach((link) => link.classList.remove("active"));
  if (document.querySelector(`[data-view="${view}"]`)) {
    document.querySelector(`[data-view="${view}"]`).classList.add("active");
  }

  var targetView = document.getElementById(`${view}-view`);

  // 优雅切换：先瞬移到顶部，旧视图原位冻结淡出，新视图上浮入场
  window.scrollTo(0, 0);

  document.querySelectorAll(".view-container.active").forEach((container) => {
    if (container === targetView) return;
    var rect = container.getBoundingClientRect();
    container.style.position = "fixed";
    container.style.top = rect.top + "px";
    container.style.left = rect.left + "px";
    container.style.width = rect.width + "px";
    container.style.zIndex = "5";
    container.style.pointerEvents = "none";
    container.classList.remove("active");
    container.classList.add("view-leaving");
    setTimeout(() => {
      container.classList.remove("view-leaving");
      container.style.position = "";
      container.style.top = "";
      container.style.left = "";
      container.style.width = "";
      container.style.zIndex = "";
      container.style.pointerEvents = "";
    }, 250);
  });

  document.querySelectorAll(".view-container").forEach((container) => {
    if (container !== targetView && !container.classList.contains("view-leaving")) {
      container.classList.remove("active");
    }
  });
  if (targetView && !targetView.classList.contains("active")) {
    targetView.classList.add("active");
  }

  // 只在用户点击导航时更新 hash
  if (updateHash) {
    _hashProgrammatic = true;
    var currentHash = window.location.hash.substring(1);
    if (view === "home") {
      if (currentHash !== "") {
        history.pushState(null, null, window.location.pathname);
      }
    } else if (view === "docs" && currentHash.startsWith("docs/")) {
      // keep docs sub-path hash intact
    } else if (currentHash !== view && !currentHash.startsWith(view + "/")) {
      window.location.hash = view;
    }
    setTimeout(function () {
      _hashProgrammatic = false;
    }, 50);
  }

  if (view === "home") {
    initHomeLineField();
  }

  if (view === "market") {
    ensureMarketReady()
      .then((market) => market.loadModuleData())
      .catch((err) => console.error("[nav] 市场模块加载失败:", err));
  }

  if (view === "docs") {
    ensureDocsReady()
      .then((docs) => docs.loadDocsIndexes())
      .catch((err) => console.error("[nav] 文档模块加载失败:", err));
  }

  if (view === "about") {
    loadContributors();
    loadStars();
  }

  if (view === "settings") {
    loadDocsModule()
      .then((docs) => {
        docs.updateDocsCacheStatus();
        docs.checkDocsVersionUpdate();
      })
      .catch((err) => console.error("[nav] 文档模块加载失败:", err));
  }
}
