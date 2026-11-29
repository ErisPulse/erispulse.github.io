/**
 * ErisPulse 网站全局配置
 * 所有静态配置（站点信息、文档源、API、OAuth、默认设置）集中于此。
 */

/**
 * 当前生效的 GitHub 镜像前缀。设置存在 localStorage（键见 STORAGE_KEYS.SETTINGS），
 * 此处直接读取以免 config ↔ state 循环依赖；解析失败回退默认值。
 * @returns {string}
 */
function ghProxy() {
    try {
        const raw = localStorage.getItem("erispulse-settings");
        if (raw) {
            const s = JSON.parse(raw);
            if (s && typeof s.gh_proxy === "string") return normalizeGhProxy(s.gh_proxy);
        }
    } catch (e) {}
    return DEFAULT_GH_PROXY;
}

const DEFAULT_GH_PROXY = "https://cdn.gh-proxy.org/";

/** 镜像前缀规范化：去空白、补协议与结尾斜杠；空串/直连类值归一为空串 */
function normalizeGhProxy(v) {
    const s = String(v || "").trim();
    if (!s || /^(direct|none|off)$/i.test(s)) return "";
    const withProto = /^https?:\/\//i.test(s) ? s : "https://" + s;
    return withProto.endsWith("/") ? withProto : withProto + "/";
}

export const CONFIG = {
  // 网站基础配置
  SITE: {
    name: "ErisPulse",
    description: "高性能异步机器人开发框架",
    version: "2.0.0",
    url: "https://www.erisdev.com",
    github: "https://github.com/ErisPulse",
    author: "ErisPulse Team",
  },

  // 友链配置
  FRIEND_LINKS: [
    {
      name: "Python",
      url: "https://www.python.org",
      description: "Python 官方网站",
      icon: "fab fa-python",
    },
    {
      name: "OneBot",
      url: "https://12.onebot.dev",
      description: "OneBot12 协议规范",
      icon: "fas fa-robot",
    },
    {
      name: "GitHub",
      url: "https://github.com",
      description: "全球最大的代码托管平台",
      icon: "fab fa-github",
    },
    {
      name: "Codeberg",
      url: "https://codeberg.org",
      description: "自由、开源的代码托管社区",
      icon: "assets/img/codeberg.svg",
    },
  ],

  // 核心依赖（与 pyproject.toml 保持一致）
  DEPENDENCIES: [
    {
      name: "rich",
      version: ">=13.0.0",
      url: "https://github.com/Textualize/rich",
      description: "优雅的终端富文本与格式化输出",
      icon: "fas fa-terminal",
    },
    {
      name: "tomlclass",
      version: ">=0.4.0,<0.5",
      url: "https://pypi.org/project/tomlclass/",
      description: "TOML 无损解析与声明式配置类",
      icon: "fas fa-file-code",
    },
    {
      name: "aiosqlite",
      version: ">=0.20.0",
      url: "https://github.com/omnilib/aiosqlite",
      description: "SQLite 异步存储后端",
      icon: "fas fa-database",
    },
    {
      name: "aiomysql",
      version: ">=0.2.0",
      url: "https://github.com/aio-libs/aiomysql",
      description: "MySQL 存储后端驱动",
      icon: "fas fa-server",
    },
    {
      name: "psycopg",
      version: ">=3.0",
      url: "https://github.com/psycopg/psycopg",
      description: "PostgreSQL 存储后端驱动",
      icon: "fas fa-server",
    },
    {
      name: "websockets",
      version: ">=12.0",
      url: "https://github.com/python-websockets/websockets",
      description: "高性能异步 WebSocket 通信",
      icon: "fas fa-network-wired",
    },
    {
      name: "aiohttp",
      version: ">=3.9.0",
      url: "https://github.com/aio-libs/aiohttp",
      description: "异步 HTTP 客户端 / 服务端",
      icon: "fas fa-cloud",
    },
    {
      name: "fastapi",
      version: ">=0.116.1",
      url: "https://github.com/fastapi/fastapi",
      description: "高性能异步 Web 框架",
      icon: "fas fa-bolt",
    },
    {
      name: "uvicorn",
      version: ">=0.30.0",
      url: "https://github.com/encode/uvicorn",
      description: "轻量极速的 ASGI 服务器",
      icon: "fas fa-server",
    },
  ],

  // 文档配置
  /**
   * GitHub 镜像前缀：直连为空串；镜像为完整前缀（以 / 结尾）
   * 读取顺序：state.userSettings.gh_proxy → 默认值；config 不依赖 state 模块，经全局读取
   * @returns {string}
   */
  ghProxy,

  DOCS: {
    // 经 GitHub 镜像拉取的地址按当前代理源设置拼接（见 ghProxy()）
    get baseUrl() { return ghProxy() + 'https://raw.githubusercontent.com/ErisPulse/ErisPulse/Develop/v2/docs/'; },
    githubBaseUrl:
      "https://github.com/ErisPulse/ErisPulse/edit/Develop/v2/docs/",

    // pyproject.toml
    get pyprojectUrl() { return ghProxy() + 'https://raw.githubusercontent.com/ErisPulse/ErisPulse/Develop/v2/pyproject.toml'; },
    pyprojectRawUrl:
      "https://raw.githubusercontent.com/ErisPulse/ErisPulse/Develop/v2/pyproject.toml",

    // 索引文件配置
    index: {
      get cdnUrl() { return ghProxy() + 'https://raw.githubusercontent.com/ErisPulse/ErisPulse/Develop/v2/docs/_meta/'; },
      githubUrl:
        "https://raw.githubusercontent.com/ErisPulse/ErisPulse/Develop/v2/docs/_meta/",
      mappingFile: "docs-mapping.json",
      searchIndexFile: "docs-search-index.json",
      // auto_api 独立索引（懒加载）
      autoApiMappingFile: "docs-auto-api-mapping.json",
      autoApiSearchIndexFile: "docs-auto-api-search-index.json",
      cacheExpiry: 24 * 60 * 60 * 1000, // 24小时
      storageKeys: {
        mapping: "erispulse-docs-mapping",
        searchIndex: "erispulse-docs-search-index",
        autoApiMapping: "erispulse-docs-auto-api-mapping",
        autoApiSearchIndex: "erispulse-docs-auto-api-search-index",
        searchHistory: "erispulse-search-history",
      },
    },

    // 文档内容缓存配置
    contentCache: {
      expiry: 4 * 60 * 60 * 1000, // 4小时
      keyPrefix: "erispulse-doc-content:v2",
      indexKey: "erispulse-doc-content-index",
    },
  },

  // 应用设置
  SETTINGS_VERSION: "1.0",
  STORAGE_KEYS: {
    SETTINGS: "erispulse-settings",
    THEME: "theme",
  },
  DEFAULT_USER_SETTINGS: {
    version: "1.0",
    theme: "auto",
    animations: true,
    compactLayout: false,
    showLineNumbers: false,
    stickyNav: true,
    gh_proxy: "https://cdn.gh-proxy.org/",
    disableOnlineCacheRefresh: true,
    docsLocalized: {},
  },

  // 模块分类：后端（packages.json）只存编号，展示名按当前语言取
  // i18n 的 category.<key>（见 assets/js/i18n.js）。
  // 编号是前后端契约，增删分类需同时迁移索引文件中已有的取值，
  // 并同步 packages_lib.py 的 CATEGORY_TAXONOMY 与 Worker 的白名单。
  MODULE_CATEGORIES: [
    { id: 1, key: "tool" },
    { id: 2, key: "fun" },
    { id: 3, key: "admin" },
    { id: 4, key: "notify" },
    { id: 5, key: "ai" },
    { id: 6, key: "platform" },
    { id: 7, key: "analytics" },
  ],

  // SDK 包名：模块市场的版本筛选、提交表单的最低 SDK 版本选项
  // 都取自这个包在 PyPI 上的实时发布版本（不预设版本列表）
  SDK_PACKAGE: "ErisPulse",

  // API 端点
  API: {
    contributors:
      "https://api.github.com/repos/ErisPulse/ErisPulse/contributors",
    packages: "https://erisdev.com/packages.json",
    oauthToken: "https://erisdev.com/api/oauth-token",
    userInfo: "https://erisdev.com/api/userinfo",
    myModules: "https://erisdev.com/api/my-modules",
    manageModule: "https://erisdev.com/api/manage-module",
    submitModule: "https://erisdev.com/api/submit-module",
    checkPyPI: "https://erisdev.com/api/check-pypi",
    pypiVersions: "https://erisdev.com/api/pypi-versions",
    siteStats: "https://erisdev.com/api/stats",
  },

  OAUTH_PROVIDERS: {
    github: {
      clientId: "Ov23lioo2vSXXnRcDixA",
      authUrl: "https://github.com/login/oauth/authorize",
      redirectUri: null,
      // 这是 GitHub App（Ov23li 前缀），实际权限由 App 后台配置决定（Discussions
      // 读写需在 App 设置里开启 Discussions: Read and write），scope 参数仅作展示
      scope: "read:user,user:email,public_repo",
      parseUser: function (data) {
        return {
          uid: "github:" + data.id,
          login: data.login,
          avatar_url: data.avatar_url,
          name: data.name || data.login,
        };
      },
    },
    codeberg: {
      clientId: "182590e7-41fd-4242-835f-f407bd112f8c",
      authUrl: "https://codeberg.org/login/oauth/authorize",
      redirectUri: null,
      scope: "read:user",
      parseUser: function (data) {
        return {
          uid: "codeberg:" + data.id,
          login: data.login,
          avatar_url: data.avatar_url,
          name: data.full_name || data.login,
        };
      },
    },
    yunhu: {
      clientId: "DmqnwUGFrLVkmykgeAJXzYBJqd8hM_ga",
      authUrl: "https://oauth2.jwzhd.com/oauth/authorize",
      redirectUri: "https://www.erisdev.com/#market",
      scope: "profile",
      // 云湖授权服务端暂时返回 invalid_request，前端软屏蔽登录入口；
      // 恢复后改回 false 即可（代码与 Worker 端点全部保留）
      disabled: true,
      parseUser: function (data) {
        var a = data.avatar_url || "";
        return {
          uid: "yunhu:" + data.user_id,
          login: data.nickname || String(data.user_id),
          avatar_url: a.includes("jwznb.com")
            ? "https://erisdev.com/api/avatar?url=" + encodeURIComponent(a)
            : a,
          name: data.nickname || String(data.user_id),
        };
      },
    },
  },
};
