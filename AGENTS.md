# erispulse.github.io 开发事项

你必须遵守以下规则：

## 协议与兼容
- 1. 官网 erisdev.com 静态站（GitHub Pages + CNAME）：市场/文档中心/构建器/关于/设置页；无构建步骤，ES Modules 须经 HTTP 服务预览
- 2. `workers/index.js` 为 Cloudflare Worker：packages.json 代理 + 商店提交入口；代理数据源是 ModuleRepo `2x` raw，不得更换数据源或降级；类型→容器映射（module/adapter/driver/cli → modules/adapters/drivers/clis）与 ModuleRepo 索引同步
- 3. Worker 提交校验（注入字符过滤、冷却期、每日上限、字段白名单）是安全边界，不得放宽；密钥经 env 绑定传入，不硬编码、不写入响应
- 4. 文档中心静态页由 build-docs 工作流从 SDK `docs/zh-CN` 生成（发版 repository_dispatch 触发），产物不手改；sw.js 缓存版本随资源变更递增，否则用户拿到旧资源

## 代码与测试
- 5. 前端文案集中在 assets/js/i18n.js，五语言（en/zh-CN/zh-TW/ja/ru）键表同步，缺语言回落 en；行为参数（冷却/上限/超时）集中定义
- 6. 注释只写客观事实，不写设计缘由与历史叙事；改动市场逻辑须与 ModuleRepo/Workbench/Dashboard 的四容器口径一致，不留两类型硬编码
- 7. 修 bug 先有复现；异常路径与正常路径同等对待；Worker 错误返回结构化 JSON，不泄漏内部栈与凭据

## 文档与发布
- 8. README 分语言（英 README.md + 中 README.zh-CN.md + 繁中/日/俄），简洁事实式；页面改动同步 sitemap.xml 与 manifest.json（如涉及入口）
- 9. 用户可感知变更记净差异，不记过程；main 为保护分支，变更走 PR

## 提交信息
- 10. 一行主题：Conventional Commits 类型前缀 + 中文概述；禁括号副标题、禁过程状态注记；CI 产物提交由工作流负责，不手工混入