#!/usr/bin/env node
/**
 * 静态资源缓存穿透：给 assets/js 下的相对 import、入口页的样式表与模块
 * 引用追加版本参数，并在入口页生成 modulepreload 提示。
 *
 * GitHub Pages 对静态资源返回 Cache-Control: max-age=14400，文件更新后浏览器
 * 在 4 小时内仍使用旧副本；各模块分别缓存时，新旧模块会以错误的导出名链接
 * 失败。版本参数取同类文件内容的聚合哈希（剥离已写入的参数后计算）：任一
 * 文件变化，该类全部引用的参数同步变化，整张模块图或样式表集合一次性重新拉取。
 * 脚本与样式表各自独立哈希，修改样式不会使模块缓存失效。
 *
 * 用法：node .github/scripts/stamp-modules.mjs
 */
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const JS_DIR = join(ROOT, "assets", "js");
const CSS_DIR = join(ROOT, "assets", "css");
const VIEWS_DIR = join(ROOT, "views");
const VIEWS_JS = join(JS_DIR, "core", "views.js");
const ENTRY_JS = join(JS_DIR, "app.js");
const ENTRY_HTML_FILES = ["index.html", "market.html", "docs.html", "about.html", "settings.html"];
/** 入口页首屏按需模块（与对应视图激活逻辑一致） */
const PAGE_VIEW_MODULES = {
  "market.html": [join(JS_DIR, "modules", "marketplace.js")],
  "docs.html": [join(JS_DIR, "modules", "docs.js")],
  "settings.html": [join(JS_DIR, "modules", "docs.js")],
};
/** 版本参数的十六进制长度 */
const VERSION_LENGTH = 10;

/** 入口 script 标签：assets/js/app.js 及其版本参数 */
const ENTRY_RE = /(<script\s+type="module"\s+src="assets\/js\/app\.js)(?:\?v=[a-f0-9]+)?(")/;
/** 首屏内联脚本预加载语言包的模块版本参数 */
const I18N_PRELOAD_RE = /(assets\/js\/i18n\/"\s*\+\s*code\s*\+\s*"\.js)(?:\?v=[a-f0-9]+)?(")/g;
/** 静态/动态 import 的相对说明符，以 .js 结尾（用于写入版本参数） */
const SPECIFIER_RE = /((?:import|export)\s[^;]*?\sfrom\s*|import\s*\(\s*)(["'])(\.{1,2}\/[^"']+?\.js)(?:\?v=[a-f0-9]+)?\2/g;
/** 副作用导入：import "./x.js" */
const BARE_RE = /(import\s*)(["'])(\.{1,2}\/[^"']+?\.js)(?:\?v=[a-f0-9]+)?\2/g;
/** 仅静态 import/re-export（用于计算首屏 preload 图，排除按需动态导入） */
const STATIC_FROM_RE = /(?:import|export)\s[^;]*?\sfrom\s*(["'])(\.{1,2}\/[^"']+?\.js)(?:\?v=[a-f0-9]+)?\1/g;
const STATIC_BARE_RE = /import\s*(["'])(\.{1,2}\/[^"']+?\.js)(?:\?v=[a-f0-9]+)?\1/g;
/** 入口页引用的本地样式表：assets/css/<name>.css 及其版本参数 */
const STYLESHEET_RE = /(<link\s+rel="stylesheet"\s+href=")(assets\/css\/[^"?]+\.css)(?:\?v=[a-f0-9]+)?(")/g;
/** 404 页样式表（绝对路径） */
const ABS_STYLESHEET_RE = /(<link\s+rel="stylesheet"\s+href="\/)(assets\/css\/[^"?]+\.css)(?:\?v=[a-f0-9]+)?(")/g;
/** 入口页视图片段的预加载链接：views/<name>.html 及其版本参数 */
const VIEW_PRELOAD_RE = /(<link\s+rel="preload"\s+as="fetch"\s+href="views\/[^"?]+\.html)(?:\?v=[a-f0-9]+)?(")/g;
/** views.js 里的片段版本常量（计算聚合哈希前先剥离已写入的值） */
const VIEW_VERSION_RE = /(const VIEWS_VERSION = ")[^"]*(")/;
/** 入口页的 modulepreload 占位块 */
const PRELOAD_BLOCK_RE = /<!-- modulepreload:start -->[\s\S]*?<!-- modulepreload:end -->/;
/** 已写入的版本参数：计算聚合哈希前剥离，使哈希只取决于源码本身 */
const STAMPED_RE = /(\.(?:js|css))\?v=[a-f0-9]+?\b/g;

/** 递归列出目录下指定后缀的全部文件 */
function listFiles(dir, extension) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (name.endsWith(extension)) out.push(full);
    else if (!name.includes(".")) out.push(...listFiles(full, extension));
  }
  return out.sort();
}

/** 内容聚合哈希的前 VERSION_LENGTH 位 */
function aggregateVersion(files) {
  const hash = createHash("sha256");
  for (const file of files) {
    hash.update(
      readFileSync(file, "utf8")
        .replace(STAMPED_RE, "$1")
        .replace(VIEW_VERSION_RE, "$1$2"),
    );
  }
  return hash.digest("hex").slice(0, VERSION_LENGTH);
}

/** 从入口模块出发收集静态 import 可达的模块文件 */
function collectStaticModuleGraph(entries) {
  const visited = new Set(entries);
  const queue = [...entries];
  while (queue.length) {
    const file = queue.shift();
    const source = readFileSync(file, "utf8");
    const specifiers = new Set();
    for (const re of [STATIC_FROM_RE, STATIC_BARE_RE]) {
      for (const match of source.matchAll(re)) specifiers.add(match[2]);
    }
    for (const specifier of specifiers) {
      const target = resolve(dirname(file), specifier);
      if (target.startsWith(JS_DIR) && !visited.has(target)) {
        visited.add(target);
        queue.push(target);
      }
    }
  }
  return [...visited].sort();
}

// ── 视图片段 ──
const viewFiles = listFiles(VIEWS_DIR, ".html");
const viewVersion = aggregateVersion(viewFiles);

// ── 模块脚本 ──
const jsFiles = listFiles(JS_DIR, ".js");
const jsVersion = aggregateVersion(jsFiles);
const stamp = (specifier) => `${specifier}?v=${jsVersion}`;
let replaced = 0;

for (const file of jsFiles) {
  const source = readFileSync(file, "utf8");
  let next = source
    .replace(SPECIFIER_RE, (_m, head, quote, specifier) => `${head}${quote}${stamp(specifier)}${quote}`)
    .replace(BARE_RE, (_m, head, quote, specifier) => `${head}${quote}${stamp(specifier)}${quote}`);
  if (file === VIEWS_JS) {
    next = next.replace(VIEW_VERSION_RE, `$1${viewVersion}$2`);
  }
  if (next !== source) {
    writeFileSync(file, next);
    replaced += 1;
  }
}

// ── 样式表与入口引用 ──
const cssFiles = listFiles(CSS_DIR, ".css");
const cssVersion = aggregateVersion(cssFiles);

let stylesheetCount = 0;
let maxGraphCount = 0;
for (const name of ENTRY_HTML_FILES) {
  const file = join(ROOT, name);
  let html = readFileSync(file, "utf8");
  if (!ENTRY_RE.test(html)) {
    throw new Error(`${name} 中未找到入口 script：assets/js/app.js`);
  }
  if (!PRELOAD_BLOCK_RE.test(html)) {
    throw new Error(`${name} 中未找到 modulepreload 占位块`);
  }
  html = html.replace(ENTRY_RE, `$1?v=${jsVersion}$2`);
  html = html.replace(I18N_PRELOAD_RE, (_m, head, quote) => `${head}?v=${jsVersion}${quote}`);
  html = html.replaceAll("__JS_VERSION__", jsVersion);
  html = html.replace(VIEW_PRELOAD_RE, (_m, head, quote) => `${head}?v=${viewVersion}${quote}`);
  html = html.replace(STYLESHEET_RE, (_m, head, href, tail) => {
    stylesheetCount += 1;
    return `${head}${href}?v=${cssVersion}${tail}`;
  });
  const graphFiles = collectStaticModuleGraph([ENTRY_JS, ...(PAGE_VIEW_MODULES[name] || [])]);
  maxGraphCount = Math.max(maxGraphCount, graphFiles.length);
  const preloadHtml = graphFiles
    .map((file) => {
      const rel = relative(ROOT, file).replace(/\\/g, "/");
      return `        <link rel="modulepreload" href="${rel}?v=${jsVersion}">`;
    })
    .join("\n");
  html = html.replace(
    PRELOAD_BLOCK_RE,
    `<!-- modulepreload:start -->\n${preloadHtml}\n        <!-- modulepreload:end -->`
  );
  writeFileSync(file, html);
}

// 404 页无入口脚本与预加载块：仅同步样式表版本参数
const notFoundFile = join(ROOT, "404.html");
if (existsSync(notFoundFile)) {
  const html = readFileSync(notFoundFile, "utf8");
  const next = html.replace(ABS_STYLESHEET_RE, (_m, head, href, tail) => {
    stylesheetCount += 1;
    return `${head}${href}?v=${cssVersion}${tail}`;
  });
  if (next !== html) writeFileSync(notFoundFile, next);
}

console.log(
  `模块版本参数：v=${jsVersion}（${jsFiles.length} 个文件，最多 ${maxGraphCount} 个首屏模块，${replaced} 个含相对 import）；` +
    `样式表版本参数：v=${cssVersion}（${cssFiles.length} 个文件，入口引用 ${stylesheetCount} 处）；` +
    `视图片段版本参数：v=${viewVersion}（${viewFiles.length} 个文件）`
);
