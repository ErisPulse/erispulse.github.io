/**
 * ErisPulse i18n 国际化模块
 * 支持语言：zh-CN（简体中文）、en（English）、zh-TW（繁體中文）
 */

export const I18n = (function () {
  const STORAGE_KEY = "erispulse-lang";

  /**
   * 根据浏览器语言偏好检测默认语言
   * zh-CN → 简体中文，其它zh开头 → 繁體中文，其余 → English
   */
  function detectBrowserLang() {
    const lang = (
      navigator.language ||
      navigator.userLanguage ||
      "en"
    ).toLowerCase();
    if (lang === "zh-cn" || lang === "zh") return "zh-CN";
    if (lang.startsWith("zh")) return "zh-TW";
    if (lang.startsWith("ja")) return "ja";
    if (lang.startsWith("ru")) return "ru";
    return "en";
  }

  let currentLang = localStorage.getItem(STORAGE_KEY) || detectBrowserLang();

  // ==================== 翻译字典 ====================
  const messages = {
    "zh-CN": {
      // 导航栏
      "nav.home": "首页",
      "nav.market": "模块市场",
      "nav.docs": "文档中心",
      "footer.builder": "构建器",
      "footer.workbench": "工作台",
      "footer.demo": "仪表盘演示",
      "submit.unifiedHint": "支持 GitHub / Codeberg OAuth 与邮箱验证码；登录后可在设置页绑定多种身份",
      "nav.settings": "设置",
      "nav.about": "我们",

      // 统一账户
      "account.login": "登录",
      "account.yunhuDisabled": "云湖授权暂时不可用。如你发布的模块绑定了云湖账号，请到 ErisPulse 仓库提交 issue 认领归属关系，暂不支持自助迁移。",
      "account.submitModule": "提交模块",

      // 社区（GitHub Discussions）

      // 首页 Hero 数据条
      "hero.stats.stars": "Stars",
      "hero.stats.contributors": "贡献者",
      "hero.stats.release": "最新版本",
      "hero.stats.discussions": "讨论",

      // 首页社区速览

      // 特性长卷合并面板
      "features.pipeline.title": "链式发送与事件管线",
      "features.pipeline.desc": "SendDSL 链式发送、同优先级并行处理与 done(claim, stop) 链路控制，构成可组合、可覆写的异步事件管线",
      "features.modulardev.title": "模块化与声明式开发",
      "features.modulardev.desc": "模块以独立 PyPI 包分发，支持懒加载、热更新与依赖拓扑排序；ConfigClass 声明式配置实时热读，get_meta 元信息接入 help 与仪表盘",
      "features.scopehooks.title": "统一作用域与生命周期",
      "features.scopehooks.desc": "从模块、身份、出站三个维度统一控制可用范围；在框架运行的每个关键阶段插入自定义逻辑，模块卸载时注册的资源自动归属回收",

      // 首页 Hero
      "hero.subtitle": "可扩展的多平台消息处理框架",
      "hero.headline": "可扩展的多平台消息处理框架",
      "hero.lead": "一套代码，让云湖、Telegram、QQ 的每一条消息，流进同一条异步事件管线。",
      "hero.cta.start": "快速开始",
      "linefield.aria": "ErisPulse 标志的量化线场可视化（装饰动效）",
      "docs.chapterbar.title": "文档导航",
      "docs.chapterbar.selectCategory": "选择分类",
      "docs.sidebar.collapseAria": "收起文档导航",
      "docs.sidebar.restoreAria": "恢复侧边栏",
      "docs.chapterbar.toggleAria": "展开或收起本页章节",
      "hero.start": "开始使用",
      "hero.docs": "文档中心",
      "hero.browse": "模块市场",
      "hero.demo": "在线演示",
      "demo.open": "打开在线演示",
      "demo.note": "演示环境 · 数据只读",
      "demo.badge.connected": "已连接",
      "demo.nav.overview": "总览",
      "demo.nav.modules": "模块",
      "demo.nav.adapters": "适配器",
      "demo.nav.logs": "日志",
      "demo.nav.settings": "设置",
      "demo.stat.adapters": "适配器在线",
      "demo.stat.modules": "模块已加载",
      "demo.stat.bots": "Bot 在线",
      "demo.events": "实时事件",
      "features.section.title": "核心特性",
      "features.section.sub": "从事件驱动架构到 AI 辅助开发，每一项能力都有真实代码与运行界面佐证",

      // 首页引导区（你想做什么）
      "guide.hint": "从这里开始",
      "guide.title": "你想做什么？",
      "guide.subtitle": "选择你的目标，直达对应的文档",
      "guide.quickstart.title": "快速上手",
      "guide.quickstart.desc": "5 分钟安装并跑起你的第一个机器人",
      "guide.firstbot.title": "创建第一个机器人",
      "guide.firstbot.desc": "从零搭建你的 Bot，理解事件与模块",
      "guide.module.title": "开发功能模块",
      "guide.module.desc": "把想法做成可分发、可热加载的模块",
      "guide.platform.title": "接入消息平台",
      "guide.platform.desc": "云湖 / Telegram / QQ 等平台的接入指南",
      "guide.ai.title": "AI 辅助开发",
      "guide.ai.desc": "把开发物料投喂给 AI，直接生成可用模块",
      "guide.app.title": "在手机上运行",
      "guide.workbench.title": "在线工作台",
      "guide.app.desc": "免 root、免电脑，一个 App 管理多个实例",


      // 首页特性区
      "features.title": "核心特性",
      "features.eventdriven.code":
        '@message.on_message()\nasync def handler(event):\n    text = event.get_text()\n    await event.reply(f"收到: {text}")',
      "features.eventdriven.title": "事件驱动架构",
      "features.eventdriven.desc":
        "所有交互通过事件传递，从平台接收到模块处理形成完整的异步事件流",
      "features.ob12.title": "OneBot12 标准兼容",
      "features.ob12.desc":
        "统一的事件格式标准，确保不同平台间的代码一致性与可移植性",
      "features.ob12.code":
        '@command("hello")\nasync def hello_handler(event):\n    platform = event.get_platform()\n    # 同一份代码，多平台运行\n    await event.reply("Hello!")',
      "features.aicoding.title": "AI 辅助开发",
      "features.aicoding.desc":
        "提供完整的开发文档与规范，让 AI 直接生成可用模块，支持 Vibe Coding 工作流",
      "features.aicoding.code":
        '# 将 ErisPulse 物料投喂给 AI\n# 即可直接生成可用模块\n\nclass AIModule(BaseModule):\n    async def on_load(self):\n        self.logger.info("AI 生成就绪")',
      "features.senddsl.title": "SendDSL 规则与批量发送",
      "features.senddsl.desc":
        "Send.To().Text() 链式发送，内置 Hook、Retry、Timeout、Priority 等规则，Build 模式批量构建统一执行",
      "features.modular.title": "模块化与懒加载",
      "features.modular.desc":
        "模块以独立 PyPI 包分发，支持懒加载、activate_on 事件驱动懒激活、热更新与依赖拓扑排序",
      "features.modular.code":
        '# pip install ErisPulse-MyModule\n# or: epsdk install MyModule\n\nclass Main(BaseModule):\n    @staticmethod\n    def get_load_strategy():\n        return ModuleLoadStrategy(\n            lazy_load=True,   # 首次访问时才初始化\n            priority=10,      # 数值越大越先加载\n            # 首个匹配命令/事件到达时自动激活\n            activate_on=[{"command": {"name": "hello"}}],\n        )\n\n    async def on_load(self, event):\n        self.logger.info("模块已就绪")',
      "features.middleware.title": "事件中间件",
      "features.middleware.desc":
        "可组合的中间件管道，在事件分发前进行过滤、转换、日志记录等处理",
      "features.interactive.title": "交互式对话",
      "features.interactive.desc":
        "内置确认、选择菜单、表单收集、多轮对话等交互原语，轻松构建复杂交互流程",
      "features.parallel.title": "并行事件处理",
      "features.parallel.desc":
        "同优先级处理器并行执行，不同优先级串行调度，Copy-On-Write 零开销，支持中断控制",
      "features.parallel.code":
        "@message.on_message(priority=10)\nasync def spam_filter(event):\n    if is_spam(event.get_text()):\n        event.done(claim=False)  # 仅阻断\n\n# 同优先级 → 并行执行，零拷贝\n@message.on_message(priority=0)\nasync def handler_a(event):\n    event['result_a'] = await process_a()\n\n@message.on_message(priority=0)\nasync def handler_b(event):\n    event['result_b'] = await process_b()",
      "features.dashboard.title": "仪表盘",
      "features.dashboard.desc":
        "实时监控适配器状态、模块加载进度与 Bot 在线情况，全局运行状态一目了然",
      "features.hooks.title": "生命周期钩子",
      "features.hooks.desc":
        "在框架运行的每个关键阶段插入自定义逻辑：模块加载、适配器启停、Bot 上下线，全程可监听可响应",
      "features.hooks.code":
        '@sdk.lifecycle.on("module.load")\nasync def on_loaded(data):\n    sdk.logger.info(f"模块加载: {data}")\n\n@sdk.lifecycle.on("adapter.bot.online")\nasync def on_bot_online(data):\n    await notify_admin(f"Bot 上线: {data[\'bot_id\']}")\n\n@sdk.lifecycle.on("adapter.stop")\nasync def on_stop(data):\n    sdk.logger.warning("适配器即将停止")',
      "features.multiplatform.title": "多平台适配",
      "features.multiplatform.desc":
        "一套代码同时对接云湖、Telegram、OneBot11/12、邮件等平台，适配器自动处理协议差异",
      "features.multiplatform.code":
        '@command("hello")\nasync def hello(event):\n    # 云湖 · Telegram · QQ · 邮件...\n    # 同一份代码，所有平台运行\n    platform = event.get_platform()\n    await event.reply(f"Hello from {platform}!")',
      "features.overrides.title": "链路控制与事件覆写",
      "features.overrides.desc":
        "done(claim, stop) 正交解耦认领与阻断，无需修改代码即可覆写任意模块的事件行为",
      "features.overrides.code":
        '# done()：认领(claim) × 阻断(stop) 正交控制\n@command("help")\nasync def help_cmd(event):\n    event.done()                # 认领 + 阻断\n\n@message.on_message(priority=50)\nasync def observer(event):\n    event.done(stop=False)      # 仅认领：观察者仍可见\n\n@message.on_message(priority=100)\nasync def firewall(event):\n    if denied(event):\n        event.done(claim=False) # 仅阻断：不破坏去重\n\n# 不改代码，覆写任意模块行为\noverrides.command.set("MyModule", "restart", master=True)\noverrides.message.set("ChatModule", pattern="闲聊*")',
      "features.declarative.title": "声明式配置与元信息",
      "features.declarative.desc":
        "ConfigClass 声明式配置实时热读，get_meta 元信息接入 help 与仪表盘，activate_on 事件驱动懒激活",
      "features.declarative.code":
        'class Main(BaseModule):\n    @staticmethod\n    def get_meta() -> ModuleMeta:\n        return ModuleMeta(\n            name="天气", description="查询城市天气",\n            version="1.0.0", group="工具",\n            tags=["天气", "查询"],\n        )\n\n    @staticmethod\n    def get_load_strategy():\n        return ModuleLoadStrategy(\n            lazy_load=True,\n            # 首个匹配命令/事件到达时自动激活\n            activate_on=[{"command": {"name": "weather"}}],\n        )',
      "features.ownership.title": "归属权自动清理",
      "features.ownership.desc":
        "在 on_load 内注册的资源自动记名归属，模块卸载时一键回收命令、处理器与后台任务，无需手动注销",
      "features.ownership.code":
        'class Main(BaseModule):\n    async def on_load(self, event):\n        # 后台任务自动归属，卸载时自动取消\n        self.task = self.spawn(self.polling())\n        # 在 on_load 内注册才能被正确归属\n        sdk.router.register_home_entry("我的模块", "/my")\n\n    async def on_unload(self, event):\n        ...  # 框架资源已被自动回收',
      "features.scope.title": "统一作用域系统",
      "features.scope.desc":
        "从模块、身份、出站三个维度统一控制可用范围：配置即生效，支持热更新与 glob / 正则匹配",
      "features.scope.code":
        '[ErisPulse.scope.platforms.onebot11]\nmodules = ["Chat", "Tool*"]   # 白名单：精确/glob/正则\nblocked = ["re:^Danger"]\n\n[ErisPulse.scope.identity.users.onebot11]\nallow = ["u_admin"]\ndeny = ["spam_*"]\n\n[ErisPulse.scope.actions.MyModule]\nsend = { deny = true }        # 全禁发送\napi  = { allow = ["get_*"] }   # 仅允许查询类 API',

      // 模块市场
      "market.title": "模块市场",
      "market.submit": "提交模块",
      "market.search": "搜索模块...",
      "market.total": "总模块数",
      "market.modules": "功能模块",
      "market.adapters": "平台适配器",
      "market.drivers": "驱动",
      "market.clis": "CLI 扩展",
      "market.all": "全部模块",
      "market.install": "安装",
      "market.docs": "文档",
      "market.empty": "未找到匹配的模块",
      "market.emptyCategory": "该分类暂无组件",
      "market.empty.hint": "尝试不同的搜索关键词或查看所有模块",
      "market.loadFailed": "加载模块失败，请稍后再试",
      "market.reload": "重新加载",
      "market.installCmd": "安装命令",
      "market.unverified": "未验证",
      "market.filter.quick": "快速筛选",
      "market.filter.featured": "推荐",
      "market.moduleSite": "模块网站",
      "market.filter.official": "官方",
      "market.filter.verified": "已验证",
      "market.filter.unverified": "未验证",
      "market.filter.category": "分类",
      "market.filter.tags": "标签",
      "market.filter.sdk": "我的 SDK 版本",
      "market.filter.sdk.any": "不限",
      "market.filter.sdk.hint": "选择你的 SDK 版本，只显示可在该版本上运行的组件",
      // 模块分类：后端只存编号，展示名按当前语言取（编号见 config.js MODULE_CATEGORIES）
      "category.tool": "工具",
      "category.fun": "娱乐",
      "category.admin": "管理",
      "category.notify": "通知",
      "category.ai": "AI",
      "category.platform": "平台对接",
      "category.analytics": "数据分析",
      "market.filter.language": "语言",
      "market.filter.language.any": "不限语言",
      "market.i18n": "界面语言",
      "submit.i18n": "界面语言",
      "submit.i18nPlaceholder": "语言代码，逗号分隔，如：zh, zh-TW, en",
      "submit.i18nHint": "模块界面或文档支持的语言代码（BCP-47），母语者可按语言筛选发现你的模块",
      // 卡片标签折叠：点开 +N 查看全部标签的悬浮面板
      "market.tags.all": "全部标签",
      "market.tags.more": "还有 {count} 个标签",
      "market.filter.sort": "排序",
      "market.sort.default": "默认排序",
      "market.sort.name": "按名称",
      "market.sort.newest": "最近提交",
      "market.filter.reset": "清除筛选",
      "market.filter.site": "有网站",
      "market.filter.toggle": "筛选",
      "market.filterByAuthor": "按作者筛选",
      "market.filter.tagsMore": "展开全部标签",
      "market.filter.tagsLess": "收起标签",
      "market.summary": "共 {count} 个组件",
      "market.summary.filtered": "筛选出 {count} 个组件",
      "market.empty.filtered": "没有符合筛选条件的组件",
      "market.minSdkVersion": "最低 SDK 版本",
      "market.submittedAt": "提交时间",

      // 提交模块
      "submit.title": "提交模块",
      "submit.loginTitle": "选择登录方式",
      "submit.loginDesc": "登录后即可提交您的模块到 ErisPulse 生态系统",
      "submit.loginYunhu": "云湖",
      "submit.loginBtn": "GitHub 登录",
      "submit.logout": "退出登录",
      "submit.type": "提交类型",
      "submit.typeModule": "模块 (Module)",
      "submit.typeAdapter": "适配器 (Adapter)",
      "submit.name": "模块名称",
      "submit.nameHint": "英文、数字、下划线、连字符",
      "submit.package": "PyPI 包名",
      "submit.packageHint": "包必须已发布到 PyPI",
      "submit.description": "描述",
      "submit.descriptionPlaceholder": "简要描述模块功能...",
      "submit.author": "作者",
      "submit.repository": "仓库地址",
      "submit.minSdkVersion": "最低 SDK 版本",
      "submit.minSdkVersionAny": "不限制",
      "submit.minSdkVersionHint": "列表来自 PyPI 上 ErisPulse 的实时版本，选择模块支持的最低 SDK 版本",
      "submit.category": "模块分类",
      "submit.categoryHint": "分类会显示在卡片上；标签仍可自由填写",
      "submit.tags": "标签",
      "submit.tagsHint": "标签自由填写，中英文均可，不影响提交",
      "submit.tagsCommon": "常用标签：",
      "submit.categoryPlaceholder": "请选择模块分类",
      "submit.tagsPlaceholder": "用逗号分隔，如：工具,AI,解析",
      "submit.submitBtn": "提交",
      "submit.validating": "验证中...",
      "submit.submitting": "提交中...",
      "submit.descTooShort": "描述太短，至少需要 10 个字符",
      "submit.pypiNotFound":
        "包 '{package}' 在 PyPI 上未找到，请先将您的包发布到 PyPI。",
      "submit.alreadyExists": "模块 '{name}' 已存在，请勿重复提交。",
      "submit.successTitle": "提交成功!",
      "submit.successDesc":
        "提交成功！模块已上架模块商店（需要时间刷新缓存以生效），后续管理员会进行验证。",
      "submit.submitAnother": "继续提交",
      "submit.errorTitle": "提交失败",
      "submit.retryBtn": "重试",
      "submit.loginFailed": "登录失败，请重试",
      "submit.loginSuccess": "登录成功",
      "submit.logoutSuccess": "已退出登录",
      "submit.loginFailedAll": "登录失败，请重试",
      "submit.oauthNotConfigured": "GitHub 登录暂未配置，请联系管理员",
      "submit.unknownError": "未知错误",

      // 提交模块 - 标签页
      "submit.tabSubmit": "提交模块",
      "submit.tabMyModules": "我的模块",

      // 模块管理
      "manage.loading": "加载中...",
      "manage.empty": "还没有提交过任何模块",
      "manage.cacheHint": "刚提交的模块可能需要几分钟才会显示",
      "manage.loadFailed": "加载失败，请重试",
      "manage.statusVerified": "已验证",
      "manage.statusPending": "待验证",
      "manage.delete": "删除",
      "manage.edit": "编辑",
      "manage.saveEdit": "保存修改",
      "manage.confirmDelete": "确定要删除模块 {name} 吗？此操作不可撤销！",
      "manage.successDelete": "模块已删除",
      "manage.failed": "操作失败，请重试",

      // 文档中心
      "docs.title": "文档中心",
      "docs.welcome": "欢迎使用 ErisPulse",
      "docs.welcomeShort": "欢迎使用",
      "docs.welcome.desc":
        "ErisPulse 是一个可扩展的多平台消息处理框架，通过适配器对接云湖、Telegram、QQ 等平台，并通过灵活的模块系统扩展功能。",
      "docs.welcome.hint":
        "从左侧导航选择分类开始探索，或查看「快速开始」5 分钟跑起你的第一个机器人。",
      "docs.edit": "编辑此页",
      "docs.share": "分享",
      "docs.loading": "正在加载文档...",
      "docs.loadFailed": "无法加载文档",
      "docs.loadIndexFailed": "无法加载文档索引",
      "docs.searchTrigger": "搜索文档...",
      "docs.searchPlaceholder": "搜索文档...",
      "docs.searchHint": "按 <kbd>ESC</kbd> 关闭 · <kbd>↑↓</kbd> 导航结果",
      "docs.searchEmpty": "输入关键词开始搜索",
      "docs.noResults": "未找到相关文档",
      "docs.searchResults": "搜索结果",
      "docs.searchIndexLoading": "搜索索引加载中...",
      "docs.backToCategories": "返回分类",
      "docs.backToDocs": "返回文档",
      "docs.toc": "目录",
      "docs.copyCode": "复制代码", "docs.copyFailed": "复制失败", "emote.nightMode": "夜间模式", "docs.feedback.sorry": "抱歉没能帮上忙", "docs.backToTop": "回到顶部", "docs.feedback.title": "这篇文档对你有帮助吗？", "docs.feedback.up": "有帮助", "docs.feedback.down": "没帮助", "docs.feedback.thanks": "感谢反馈！", "docs.feedback.sending": "提交中…", "docs.feedback.pick": "请先选择「有帮助」或「没帮助」", "docs.feedback.comment": "补充说明哪里没讲清楚（可选）", "docs.feedback.send": "发送", "docs.feedback.helpful": "{n} 人觉得有帮助", "docs.feedback.failed": "反馈提交失败，稍后再试", "docs.needHelp": "没解决你的问题？", "docs.askCommunity": "去社区提问", "docs.reportIssue": "报告勘误", "docs.onThisPage": "本页目录", "market.badgeNew": "新上架", "market.authorChipMulti": "{name} 等 {n} 人", "market.filter.authors": "作者", "settings.network": "GitHub アクセス元", "settings.proxyMirror": "ミラー（推奨）", "settings.proxyDirect": "直接接続", "settings.proxyCustom": "カスタム", "settings.proxyCustomPlaceholder": "https://your-mirror.example/", "settings.networkDesc": "ドキュメント・モジュール索引・README は GitHub から取得します。ミラーが利用できない場合は直接接続かカスタムミラーに切り替えてください。", "settings.proxyTest": "接続テスト", "settings.proxyTesting": "テスト中…", "settings.proxyOk": "接続OK · {ms} ms", "settings.proxyFail": "失敗 — 別のソースを試してください", "settings.network": "GitHub 存取來源", "settings.proxyMirror": "鏡像加速（推薦）", "settings.proxyDirect": "直連 GitHub", "settings.proxyCustom": "自訂", "settings.proxyCustomPlaceholder": "https://你的鏡像位址/", "settings.networkDesc": "文件、模組索引與 README 從 GitHub 拉取。鏡像不可用時可切換直連或自訂鏡像。", "settings.proxyTest": "測試連線", "settings.proxyTesting": "測試中…", "settings.proxyOk": "連線正常 · {ms} ms", "settings.proxyFail": "連線失敗，請換一個來源", "settings.network": "GitHub 访问源", "settings.proxyMirror": "镜像加速（推荐）", "settings.proxyDirect": "直连 GitHub", "settings.proxyCustom": "自定义", "settings.proxyCustomPlaceholder": "https://你的镜像地址/", "settings.networkDesc": "文档、模块索引与 README 从 GitHub 拉取。镜像不可用时可切换直连或自定义镜像。", "settings.proxyTest": "测试连接", "settings.proxyTesting": "测试中…", "settings.proxyOk": "连接正常 · {ms} ms", "settings.proxyFail": "连接失败，请换一个源", "market.filter.authors": "作者", "market.authorChipMulti": "{name} 等 {n} 人", "docs.missingTitle": "这篇文档不存在", "docs.missingHint": "链接可能已过期或路径有误，可以从左侧目录重新进入，或告诉我们这个坏链接。", "about.privacyNote": "本站匿名聚合文档评价与搜索关键词（不含任何个人信息），仅用于改进文档内容。", "settings.group.appearance": "外观", "settings.group.nav": "导航", "settings.group.network": "网络", "settings.group.cache": "缓存", "settings.theme": "主题", "settings.themeDesc": "跟随系统或手动指定亮暗", "settings.theme.auto": "跟随系统", "settings.theme.light": "亮色", "settings.theme.dark": "暗色", "settings.proxyTestDesc": "用当前访问源实际拉取一次配置", "settings.cacheStatsLabel": "本地缓存", "settings.cacheStats": "{n} 篇文档 · 约 {size} MB", "settings.cacheStatsEmpty": "暂无缓存", "about.discussions": "讨论区", "about.eco": "生态", "about.eco.workbenchDesc": "身份与提交", "about.eco.marketDesc": "安装即用", "about.eco.domains": "托管域名", "about.eco.img": "图床", "about.eco.demo": "在线演示", "about.sponsorAria": "赞助 ErisPulse", "about.privacyNoteTitle": "隐私说明",
      "docs.linkCopied": "链接已复制到剪贴板",
      "docs.linkCopyFailed": "复制失败，请手动复制链接",
      "docs.linkWarning":
        '文档链接提示：点击的链接 "{link}" 暂未适配站内跳转，请使用左侧导航栏手动查找相关文档内容。',
      "docs.docLoaded": "文档已加载",
      "docs.keywordLocated": '已定位到 "{keyword}"',
      "docs.keywordNotFound": "未找到指定内容",
      "docs.prev": "上一篇",
      "docs.next": "下一篇",
      "docs.updatedAgo": "{time} 更新了此文档",
      "docs.noDoc": "请求的文档不存在，可能是URL错误",
      "docs.forbidden": "访问被拒绝，可能是权限问题",
      "docs.serverError": "服务器内部错误，请稍后再试",
      "docs.networkError": "网络连接失败",
      "docs.networkHint": "请检查您的网络连接后重试",
      "docs.rateLimit": "GitHub API请求次数已达上限",
      "docs.rateLimitHint":
        "请等待1小时后重试，或使用GitHub个人访问令牌提高限制",
      "docs.retryHint": "请检查网络连接或稍后再试",
      "docs.loadingModuleDoc": "正在加载文档...",

      // 设置页
      "settings.title": "个性化设置",
      "settings.subtitle": "自定义您的 ErisPulse 体验",
      "settings.animations": "动画效果",
      "settings.animationsToggle": "启用动画效果",
      "settings.animationsDesc": "控制页面过渡动画和交互效果",
      "settings.content": "内容偏好",
      "settings.compact": "紧凑布局",
      "settings.compactDesc": "减少页面间距，显示更多内容",
      "settings.lineNumbers": "显示代码行号",
      "settings.lineNumbersDesc": "在代码块中显示行号",
      "settings.nav": "导航设置",
      "settings.stickyNav": "固定导航栏",
      "settings.stickyNavDesc": "滚动时保持导航栏可见",
      "settings.reset": "重置设置",
      "settings.resetBtn": "重置所有设置",
      "settings.resetDesc": "将所有设置恢复为默认值",
      "settings.resetConfirm":
        "确定要重置所有设置吗？这将恢复所有选项为默认值。",

      // 文档离线缓存
      "settings.docsCache": "文档离线缓存",
      "settings.manageDocsCache": "管理缓存",
      "settings.docsCacheManageTitle": "文档缓存管理",
      "settings.docsCacheManageDesc":
        "查看并清理各语言已缓存的文档内容；“下载当前语言全部文档”会把当前语言加入或更新到完整离线缓存。",
      "settings.offlineFirst": "离线优先模式",
      "settings.offlineFirstDesc":
        "开启后优先使用本地缓存的文档，仅在无缓存时联网获取；断网时自动使用缓存且不会清理",
      "settings.offlineFirstOn": "已启用：优先使用本地缓存，减少联网请求",
      "settings.offlineFirstOff": "已关闭：每次访问都会联网获取最新文档",
      "settings.downloadAll": "下载当前语言全部文档",
      "settings.clearDocsCache": "清除当前语言缓存",
      "settings.clearAllDocsCache": "清除全部缓存",
      "settings.docsCacheClearAllConfirm":
        "确定要清除所有语言的全部文档缓存吗？",
      "settings.docsCacheAllCleared": "全部文档缓存已清除",
      "settings.docsCacheLangCleared": "{lang} 文档缓存已清除",
      "settings.docsCacheClearLang": "清除",
      "settings.docsCacheDownloadLang": "下载/更新",
      "settings.docsCacheCurrentLang": "当前语言",
      "settings.docsCacheNoVersion": "未记录版本",
      "settings.docsCacheNeedIndex": "文档索引尚未加载，请稍后再试",
      "settings.docsCacheOfflineDownload": "当前处于离线状态，无法下载",
      "settings.docsCacheProgress": "下载中... {done}/{total}",
      "settings.docsCacheDownloaded":
        "已下载 {success} 篇文档，{failed} 篇失败",
      "settings.docsCacheCleared": "文档缓存已清除",
      "settings.docsCacheVersion": "（v{version}）",
      "settings.docsCacheLocalized":
        "当前语言已完整本地化{version}，共 {count} 篇",
      "settings.docsCachePartial": "已缓存 {count} 篇文档",
      "settings.docsCacheEmpty": "尚未缓存任何文档",
      "settings.docsCacheFetchingVersion": "正在获取版本信息...",
      "settings.docsCacheUpdateAvailable":
        "文档版本已更新：{old} → {new}，建议重新下载",
      "settings.docsCacheUpdateToast":
        "文档有更新（{old} → {new}），建议重新下载离线缓存",
      "settings.docsCacheGoUpdate": "去更新",

      // 关于页
      "about.contributors": "感谢我们的贡献者",
      "about.contributorsDesc": "感谢这些优秀的开发者为项目做出的贡献",
      "about.friendLinks": "友情链接",
      "about.friendLinksDesc": "推荐一些优秀的技术和开发资源",
      "about.deps": "依赖致谢",
      "about.depsDesc": "ErisPulse 站在这些优秀开源项目的肩膀上",
      "about.copyright": "版权声明",
      "about.copyrightText":
        "ErisPulse 使用 MIT 开源协议，允许自由分发和修改。",

      // 页脚
      "footer.home": "项目主页",
      "footer.docs": "使用文档",
      "footer.contribute": "贡献与开发",
      "footer.issue": "报告Issue",
      "footer.pr": "提交PR",
      "footer.discussions": "讨论区",
      "footer.social": "社交平台",
      "footer.copyright": "开源许可证：MIT",

      // 模态框
      "modal.moduleDetail": "模块详情",
      "modal.tags": "标签",
      "modal.repoInfo": "仓库信息",
      "modal.viewSource": "查看源代码",
      "modal.loadDocFailed": "无法加载文档",

      // 通用
      "common.loading": "加载中...",
      "common.noData": "暂无数据",
      "common.langSwitched": "已切换到{name}",
      "common.langSwitchFailed": "切换语言失败，请重试",
      "common.onlineRestored": "网络已恢复",
      "common.offlineMode": "已进入离线模式，将使用本地缓存",
      "common.copyFailed": "复制失败，请手动复制",

      // AI 物料横幅
      "banner.text": "知道吗？ErisPulse 支持完整的 Vibe Coding 工作流",
      "banner.link": "了解详情",
      "banner.slides": [
        {
          icon: "fa-wand-magic-sparkles",
          text: "知道吗？ErisPulse 支持完整的 Vibe Coding 工作流，让 AI 直接生成可用模块",
          link: "#docs/ai-support/README.md",
        },
        {
          icon: "fa-plug",
          text: "接入 MCP 服务器，让 Claude / Cursor 在写代码时直接查 ErisPulse 文档",
          link: "#docs/ai-support/README.md",
        },
        {
          icon: "fa-paper-plane",
          text: "SendDSL 发送规则升级：Hook、Retry、Timeout、Priority，支持 Build 模式批量发送",
          link: "#docs/developer-guide/adapters/send-dsl.md",
        },
        {
          icon: "fa-puzzle-piece",
          text: "模块开发更简单：ConfigClass 声明式配置、get_meta 元信息、activate_on 事件激活",
          link: "#docs/developer-guide/modules/getting-started.md",
        },
        {
          icon: "fa-comments",
          text: "事件处理更精细：统一事件覆写、认领与阻断控制、wait_reply 支持正则匹配",
          link: "#docs/getting-started/event-handling.md",
        },
        {
          icon: "fa-shield-halved",
          text: "统一作用域（Scope）系统：从模块、身份、出站三个维度精细控制可用范围",
          link: "#docs/advanced/scope.md",
        },
        {
          icon: "fa-globe",
          text: "基于 OneBot12 统一事件格式，一份代码在云湖、Telegram、QQ 等所有平台运行",
          link: "#docs/platform-guide/README.md",
        },
      ],

      // 时间格式
      "time.yearsAgo": "{n}年前",
      "time.monthsAgo": "{n}个月前",
      "time.daysAgo": "{n}天前",
      "time.hoursAgo": "{n}小时前",
      "time.minutesAgo": "{n}分钟前",
      "time.secondsAgo": "{n}秒前",

      // 安装
      "install.btn": "立即安装",
      "install.title": "一键安装",
      "install.desc": "自动检测环境，引导选择最适合的安装方式",
      "install.hint": "支持 Docker、Python、uv 等多种安装方式",
      "install.android.download": "下载 Android 启动器",
      "install.android.note": "ErisPulse App 启动器：免 root、免 Termux，自带完整运行时，手机上直接跑机器人",
      "install.copied": "已复制!",
      "install.winCmd":
        "irm https://get.erisdev.com/install.ps1 -OutFile install.ps1; powershell -ExecutionPolicy Bypass -File install.ps1",
      "install.unixCmd":
        "curl -fsSL https://get.erisdev.com/install.sh -o install.sh && chmod +x install.sh && ./install.sh",
    },

    en: {
      // 导航栏
      "nav.home": "Home",
      "nav.market": "Market",
      "nav.docs": "Docs",
      "footer.builder": "Builder",
      "footer.workbench": "Workbench",
      "footer.demo": "Dashboard Demo",
      "submit.unifiedHint": "GitHub / Codeberg OAuth and email codes supported; link multiple identities in Settings after login.",
      "nav.settings": "Settings",
      "nav.about": "About",

      // Unified account
      "account.login": "Sign in",
      "account.yunhuDisabled": "Yunhu sign-in is temporarily unavailable. If any of your published modules are bound to a Yunhu account, please file an issue in the ErisPulse repo to claim ownership — no self-service migration for now.",
      "account.submitModule": "Submit Module",


      // Homepage hero stats
      "hero.stats.stars": "Stars",
      "hero.stats.contributors": "Contributors",
      "hero.stats.release": "Latest",
      "hero.stats.discussions": "Discussions",


      // Merged feature panels
      "features.pipeline.title": "Chained Sending & Event Pipeline",
      "features.pipeline.desc": "SendDSL chained sending, same-priority parallel processing and done(claim, stop) flow control compose a composable, overridable async event pipeline",
      "features.modulardev.title": "Modular & Declarative Development",
      "features.modulardev.desc": "Modules ship as standalone PyPI packages with lazy loading, hot updates and dependency-ordered startup; ConfigClass declarative config hot-reloads and get_meta powers help & dashboard",
      "features.scopehooks.title": "Unified Scope & Lifecycle",
      "features.scopehooks.desc": "Control availability across modules, identities and outbound actions; hook into every key stage, with ownership-based auto cleanup on unload",

      // 首页 Hero
      "hero.subtitle": "Extensible multi-platform messaging framework",
      "hero.headline": "The extensible multi-platform messaging framework",
      "hero.lead": "One codebase — every message from Yunhu, Telegram and QQ flows into the same async event pipeline.",
      "hero.cta.start": "Get Started",
      "linefield.aria": "Quantized line-field rendering of the ErisPulse logo (decorative)",
      "docs.chapterbar.title": "Documentation",
      "docs.chapterbar.selectCategory": "Select a category",
      "docs.sidebar.collapseAria": "Collapse docs navigation",
      "docs.sidebar.restoreAria": "Restore sidebar",
      "docs.chapterbar.toggleAria": "Expand or collapse page sections",
      "hero.start": "Get Started",
      "hero.docs": "Docs",
      "hero.browse": "Market",
      "hero.demo": "Live Demo",
      "demo.open": "Open Live Demo",
      "demo.note": "Demo environment · read-only",
      "demo.badge.connected": "Connected",
      "demo.nav.overview": "Overview",
      "demo.nav.modules": "Modules",
      "demo.nav.adapters": "Adapters",
      "demo.nav.logs": "Logs",
      "demo.nav.settings": "Settings",
      "demo.stat.adapters": "Adapters online",
      "demo.stat.modules": "Modules loaded",
      "demo.stat.bots": "Bots online",
      "demo.events": "Live Events",
      "features.section.title": "Core Features",
      "features.section.sub": "From the event-driven core to AI-assisted development — every capability is backed by real code and a live interface.",

      // Getting-started guide (homepage)
      "guide.hint": "Start Here",
      "guide.title": "What do you want to do?",
      "guide.subtitle": "Pick your goal and jump straight to the right docs",
      "guide.quickstart.title": "Quick Start",
      "guide.quickstart.desc": "Install and get your first bot running in 5 minutes",
      "guide.firstbot.title": "Create Your First Bot",
      "guide.firstbot.desc": "Build your bot from scratch and learn events & modules",
      "guide.module.title": "Build a Module",
      "guide.module.desc": "Turn your idea into a distributable, hot-loadable module",
      "guide.platform.title": "Connect a Platform",
      "guide.platform.desc": "Guides for Yunhu, Telegram, QQ and more",
      "guide.ai.title": "AI-Assisted Development",
      "guide.ai.desc": "Feed ErisPulse docs to AI and get working modules",
      "guide.app.title": "Run on Your Phone",
      "guide.workbench.title": "Workbench",
      "guide.app.desc": "No root, no PC — manage multiple instances from one app",


      // 首页特性区
      "features.title": "Core Features",
      "features.eventdriven.code":
        '@message.on_message()\nasync def handler(event):\n    text = event.get_text()\n    await event.reply(f"Received: {text}")',
      "features.eventdriven.title": "Event-Driven Architecture",
      "features.eventdriven.desc":
        "All interactions flow through events, forming a complete async pipeline from platform to module",
      "features.ob12.title": "OneBot12 Compatible",
      "features.ob12.desc":
        "Unified event format standard ensuring code consistency and portability across platforms",
      "features.ob12.code":
        '@command("hello")\nasync def hello_handler(event):\n    platform = event.get_platform()\n    # Same code, runs on every platform\n    await event.reply("Hello!")',
      "features.aicoding.title": "AI-Assisted Development",
      "features.aicoding.desc":
        "Comprehensive docs and specs let AI generate ready-to-use modules, supporting Vibe Coding workflows",
      "features.aicoding.code":
        '# Feed ErisPulse docs to AI\n# It generates ready-to-use modules\n\nclass AIModule(BaseModule):\n    async def on_load(self):\n        self.logger.info("AI module ready")',
      "features.senddsl.title": "SendDSL Rules & Batch",
      "features.senddsl.desc":
        "Chainable Send.To().Text() with built-in Hook, Retry, Timeout and Priority rules, plus Build mode for batch dispatch",
      "features.modular.title": "Modular & Lazy Loading",
      "features.modular.desc":
        "Modules ship as independent PyPI packages with lazy loading, activate_on event-driven activation, hot updates, and dependency topological sort",
      "features.modular.code":
        '# pip install ErisPulse-MyModule\n# or: epsdk install MyModule\n\nclass Main(BaseModule):\n    @staticmethod\n    def get_load_strategy():\n        return ModuleLoadStrategy(\n            lazy_load=True,   # Init on first access\n            priority=10,      # Higher = loads first\n            # Auto-activate on first matching command/event\n            activate_on=[{"command": {"name": "hello"}}],\n        )\n\n    async def on_load(self, event):\n        self.logger.info("Module ready")',
      "features.middleware.title": "Event Middleware",
      "features.middleware.desc":
        "Composable middleware pipeline for filtering, transforming, and logging before event dispatch",
      "features.interactive.title": "Interactive Conversations",
      "features.interactive.desc":
        "Built-in primitives like confirm, choice menus, form collection, and multi-turn dialogues for complex workflows",
      "features.parallel.title": "Parallel Event Processing",
      "features.parallel.desc":
        "Same-priority handlers run in parallel, different priorities run serially, Copy-On-Write zero overhead, with interrupt support",
      "features.parallel.code":
        "@message.on_message(priority=10)\nasync def spam_filter(event):\n    if is_spam(event.get_text()):\n        event.done(claim=False)  # Stop only\n\n# Same priority → parallel, zero-copy\n@message.on_message(priority=0)\nasync def handler_a(event):\n    event['result_a'] = await process_a()\n\n@message.on_message(priority=0)\nasync def handler_b(event):\n    event['result_b'] = await process_b()",
      "features.dashboard.title": "Dashboard",
      "features.dashboard.desc":
        "Real-time monitoring of adapter status, module loading progress, and bot online state — global visibility at a glance",
      "features.hooks.title": "Lifecycle Hooks",
      "features.hooks.desc":
        "Inject custom logic at every key stage of framework execution: module loading, adapter start/stop, bot online/offline — fully observable and responsive",
      "features.hooks.code":
        '@sdk.lifecycle.on("module.load")\nasync def on_loaded(data):\n    sdk.logger.info(f"Module loaded: {data}")\n\n@sdk.lifecycle.on("adapter.bot.online")\nasync def on_bot_online(data):\n    await notify_admin(f"Bot online: {data[\'bot_id\']}")\n\n@sdk.lifecycle.on("adapter.stop")\nasync def on_stop(data):\n    sdk.logger.warning("Adapter stopping")',
      "features.multiplatform.title": "Multi-Platform",
      "features.multiplatform.desc":
        "One codebase for Yunhu, Telegram, OneBot11/12, Email and more — adapters handle protocol differences automatically",
      "features.multiplatform.code":
        '@command("hello")\nasync def hello(event):\n    # Yunhu · Telegram · QQ · Email...\n    # One codebase, all platforms\n    platform = event.get_platform()\n    await event.reply(f"Hello from {platform}!")',
      "features.overrides.title": "Flow Control & Overrides",
      "features.overrides.desc":
        "done(claim, stop) decouples claiming from blocking — override any module's event behavior via config without touching code",
      "features.overrides.code":
        '# done(): claim x stop, orthogonal control\n@command("help")\nasync def help_cmd(event):\n    event.done()                # claim + stop\n\n@message.on_message(priority=50)\nasync def observer(event):\n    event.done(stop=False)      # claim only: observers still see it\n\n@message.on_message(priority=100)\nasync def firewall(event):\n    if denied(event):\n        event.done(claim=False) # stop only: dedup untouched\n\n# Override any module without code changes\noverrides.command.set("MyModule", "restart", master=True)\noverrides.message.set("ChatModule", pattern="chat*")',
      "features.declarative.title": "Declarative Config & Meta",
      "features.declarative.desc":
        "ConfigClass declarative config with live reload, get_meta feeds help & dashboard, activate_on loads modules on first matching event",
      "features.declarative.code":
        'class Main(BaseModule):\n    @staticmethod\n    def get_meta() -> ModuleMeta:\n        return ModuleMeta(\n            name="Weather", description="City weather lookup",\n            version="1.0.0", group="Tools",\n            tags=["weather", "query"],\n        )\n\n    @staticmethod\n    def get_load_strategy():\n        return ModuleLoadStrategy(\n            lazy_load=True,\n            # Auto-activate on first matching command/event\n            activate_on=[{"command": {"name": "weather"}}],\n        )',
      "features.ownership.title": "Ownership Auto-Cleanup",
      "features.ownership.desc":
        "Resources registered inside on_load are auto-attributed; commands, handlers and background tasks are recycled on unload — no manual unregistration",
      "features.ownership.code":
        'class Main(BaseModule):\n    async def on_load(self, event):\n        # Background task auto-attributed, cancelled on unload\n        self.task = self.spawn(self.polling())\n        # Register inside on_load for correct attribution\n        sdk.router.register_home_entry("My Module", "/my")\n\n    async def on_unload(self, event):\n        ...  # framework resources already recycled',
      "features.scope.title": "Unified Scope System",
      "features.scope.desc":
        "Control availability across module, identity and outbound dimensions — config-driven, hot-reloadable, with glob & regex matching",
      "features.scope.code":
        '[ErisPulse.scope.platforms.onebot11]\nmodules = ["Chat", "Tool*"]   # allowlist: exact/glob/regex\nblocked = ["re:^Danger"]\n\n[ErisPulse.scope.identity.users.onebot11]\nallow = ["u_admin"]\ndeny = ["spam_*"]\n\n[ErisPulse.scope.actions.MyModule]\nsend = { deny = true }        # block all sends\napi  = { allow = ["get_*"] }   # query APIs only',

      // 模块市场
      "market.title": "Module Market",
      "market.submit": "Submit Module",
      "market.search": "Search modules...",
      "market.total": "Total Modules",
      "market.modules": "Modules",
      "market.adapters": "Adapters",
      "market.drivers": "Drivers",
      "market.clis": "CLI Extensions",
      "market.all": "All Modules",
      "market.install": "Install",
      "market.docs": "Docs",
      "market.empty": "No matching modules found",
      "market.emptyCategory": "No components in this category yet",
      "market.empty.hint": "Try different keywords or browse all modules",
      "market.loadFailed": "Failed to load modules, please try again later",
      "market.reload": "Reload",
      "market.installCmd": "Install Command",
      "market.unverified": "Unverified",
      "market.filter.quick": "Quick filters",
      "market.filter.featured": "Featured",
      "market.moduleSite": "Module site",
      "market.filter.official": "Official",
      "market.filter.verified": "Verified",
      "market.filter.unverified": "Unverified",
      "market.filter.category": "Category",
      "market.filter.tags": "Tags",
      "market.filter.sdk": "My SDK version",
      "market.filter.sdk.any": "Any",
      "market.filter.sdk.hint": "Pick your SDK version to see only components that run on it",
      "category.tool": "Tools",
      "category.fun": "Entertainment",
      "category.admin": "Management",
      "category.notify": "Notifications",
      "category.ai": "AI",
      "category.platform": "Platform Integration",
      "category.analytics": "Analytics",
      "market.filter.language": "Language",
      "market.filter.language.any": "Any language",
      "market.i18n": "UI Languages",
      "submit.i18n": "UI Languages",
      "submit.i18nPlaceholder": "Language codes, comma-separated, e.g.: en, de, fr",
      "submit.i18nHint": "Languages (BCP-47 codes) your module UI or docs support — native speakers can filter by language",
      "market.tags.all": "All tags",
      "market.tags.more": "{count} more tags",
      "market.filter.sort": "Sort",
      "market.sort.default": "Default",
      "market.sort.name": "By name",
      "market.sort.newest": "Newest",
      "market.filter.reset": "Clear filters",
      "market.filter.site": "Has site",
      "market.filter.toggle": "Filters",
      "market.filterByAuthor": "Filter by author",
      "market.filter.tagsMore": "Show all tags",
      "market.filter.tagsLess": "Show fewer tags",
      "market.summary": "{count} components",
      "market.summary.filtered": "{count} matching components",
      "market.empty.filtered": "No components match your filters",
      "market.minSdkVersion": "Minimum SDK version",
      "market.submittedAt": "Submitted",

      // 提交模块
      "submit.title": "Submit Module",
      "submit.loginTitle": "Choose a login method",
      "submit.loginDesc":
        "Sign in to submit your module to the ErisPulse ecosystem",
      "submit.loginYunhu": "Yunhu",
      "submit.loginBtn": "Sign in with GitHub",
      "submit.logout": "Sign Out",
      "submit.type": "Submission Type",
      "submit.typeModule": "Module",
      "submit.typeAdapter": "Adapter",
      "submit.name": "Module Name",
      "submit.nameHint": "Letters, numbers, underscores, hyphens",
      "submit.package": "PyPI Package Name",
      "submit.packageHint": "Package must be published on PyPI",
      "submit.description": "Description",
      "submit.descriptionPlaceholder": "Briefly describe the module...",
      "submit.author": "Author",
      "submit.repository": "Repository URL",
      "submit.minSdkVersion": "Min SDK Version",
      "submit.minSdkVersionAny": "No minimum",
      "submit.minSdkVersionHint": "Live version list from ErisPulse on PyPI — pick the minimum SDK your module supports",
      "submit.category": "Category",
      "submit.categoryHint": "Shown as a badge on the card; tags stay free-form",
      "submit.tags": "Tags",
      "submit.tagsHint": "Free-form: any language works and it never blocks submission",
      "submit.tagsCommon": "Frequent tags:",
      "submit.categoryPlaceholder": "Select a category",
      "submit.tagsPlaceholder": "Comma separated, e.g. tool,AI,parser",
      "submit.submitBtn": "Submit",
      "submit.validating": "Validating...",
      "submit.submitting": "Submitting...",
      "submit.descTooShort": "Description is too short (minimum 10 characters)",
      "submit.pypiNotFound":
        "Package '{package}' not found on PyPI. Please publish your package to PyPI first.",
      "submit.alreadyExists":
        "Module '{name}' already exists. Duplicate submissions are not allowed.",
      "submit.successTitle": "Submitted!",
      "submit.successDesc":
        "Submitted! Your module is now listed in the market (cache refresh may take a moment). An admin will verify it later.",
      "submit.submitAnother": "Submit Another",
      "submit.errorTitle": "Submission Failed",
      "submit.retryBtn": "Retry",
      "submit.loginFailed": "Login failed, please try again",
      "submit.loginSuccess": "Signed in",
      "submit.logoutSuccess": "Signed out",
      "submit.oauthNotConfigured":
        "GitHub login is not configured, please contact admin",
      "submit.unknownError": "Unknown error",

      "submit.tabSubmit": "Submit",
      "submit.tabMyModules": "My Modules",

      "manage.loading": "Loading...",
      "manage.empty": "No modules submitted yet",
      "manage.cacheHint":
        "Newly submitted modules may take a few minutes to appear",
      "manage.loadFailed": "Failed to load, please retry",
      "manage.statusVerified": "Verified",
      "manage.statusPending": "Pending",
      "manage.delete": "Delete",
      "manage.edit": "Edit",
      "manage.saveEdit": "Save Changes",
      "manage.confirmDelete":
        "Are you sure you want to delete module {name}? This cannot be undone!",
      "manage.successDelete": "Module deleted",
      "manage.failed": "Operation failed, please retry",

      // 文档中心
      "docs.title": "Documentation",
      "docs.welcome": "Welcome to ErisPulse",
      "docs.welcomeShort": "Welcome",
      "docs.welcome.desc":
        "ErisPulse is an extensible multi-platform messaging framework — connect to Yunhu, Telegram, QQ and more via adapters, and extend functionality through its flexible module system.",
      "docs.welcome.hint":
        "Pick a category from the sidebar to start, or check the Quick Start to run your first bot in 5 minutes.",
      "docs.edit": "Edit this page",
      "docs.share": "Share",
      "docs.loading": "Loading document...",
      "docs.loadFailed": "Unable to load document",
      "docs.loadIndexFailed": "Unable to load document index",
      "docs.searchTrigger": "Search docs...",
      "docs.searchPlaceholder": "Search docs...",
      "docs.searchHint":
        "Press <kbd>ESC</kbd> to close · <kbd>↑↓</kbd> to navigate",
      "docs.searchEmpty": "Enter keywords to start searching",
      "docs.noResults": "No related documents found",
      "docs.searchResults": "Search Results",
      "docs.searchIndexLoading": "Loading search index...",
      "docs.backToCategories": "Back to Categories",
      "docs.backToDocs": "Back to Docs",
      "docs.toc": "Table of Contents",
      "docs.copyCode": "Copy code", "docs.copyFailed": "Copy failed", "emote.nightMode": "Night mode", "docs.feedback.sorry": "Sorry we couldn't help", "docs.backToTop": "Back to top", "docs.feedback.title": "Was this page helpful?", "docs.feedback.up": "Helpful", "docs.feedback.down": "Not helpful", "docs.feedback.thanks": "Thanks for your feedback!", "docs.feedback.sending": "Sending…", "docs.feedback.pick": "Pick Helpful or Not helpful first", "docs.feedback.comment": "Tell us what's missing (optional)", "docs.feedback.send": "Send", "docs.feedback.helpful": "{n} people found this helpful", "docs.feedback.failed": "Failed to submit feedback, try again later", "docs.needHelp": "Still stuck?", "docs.askCommunity": "Ask the community", "docs.reportIssue": "Report an issue", "docs.onThisPage": "On this page", "market.badgeNew": "NEW", "market.authorChipMulti": "{name} +{n}", "market.filter.authors": "Авторы", "settings.network": "Доступ к GitHub", "settings.proxyMirror": "Зеркало (рекомендуется)", "settings.proxyDirect": "Напрямую", "settings.proxyCustom": "Свой", "settings.proxyCustomPlaceholder": "https://your-mirror.example/", "settings.networkDesc": "Документация, индекс модулей и README загружаются с GitHub. Если зеркало недоступно, выберите прямое подключение или своё зеркало.", "settings.proxyTest": "Проверить соединение", "settings.proxyTesting": "Проверка…", "settings.proxyOk": "Соединение OK · {ms} мс", "settings.proxyFail": "Ошибка — попробуйте другой источник", "market.filter.authors": "Authors", "settings.network": "GitHub access", "settings.proxyMirror": "Mirror (recommended)", "settings.proxyDirect": "Direct", "settings.proxyCustom": "Custom", "settings.proxyCustomPlaceholder": "https://your-mirror.example/", "settings.networkDesc": "Docs, module index and READMEs are fetched from GitHub. Switch to direct or a custom mirror if the default is unreachable.", "settings.proxyTest": "Test connection", "settings.proxyTesting": "Testing…", "settings.proxyOk": "Connected · {ms} ms", "settings.proxyFail": "Failed — try another source", "market.authorChipMulti": "{name} +{n}", "docs.missingTitle": "This page does not exist", "docs.missingHint": "The link may be outdated or mistyped. Re-enter from the sidebar, or let us know about the broken link.", "about.privacyNote": "This site anonymously aggregates doc ratings and search keywords (no personal data) to improve documentation.", "settings.group.appearance": "Appearance", "settings.group.nav": "Navigation", "settings.group.network": "Network", "settings.group.cache": "Cache", "settings.theme": "Theme", "settings.themeDesc": "Follow the system or pick light/dark", "settings.theme.auto": "System", "settings.theme.light": "Light", "settings.theme.dark": "Dark", "settings.proxyTestDesc": "Fetch a config file once via the current source", "settings.cacheStatsLabel": "Local cache", "settings.cacheStats": "{n} pages · ~{size} MB", "settings.cacheStatsEmpty": "No cache yet", "about.discussions": "Discussions", "about.eco": "Ecosystem", "about.eco.workbenchDesc": "identity & submits", "about.eco.marketDesc": "install & use", "about.eco.domains": "hosted domains", "about.eco.img": "image host", "about.eco.demo": "live demo", "about.sponsorAria": "Sponsor ErisPulse", "about.privacyNoteTitle": "Privacy",
      "docs.linkCopied": "Link copied to clipboard",
      "docs.linkCopyFailed": "Copy failed, please copy the link manually",
      "docs.linkWarning":
        'Link hint: The clicked link "{link}" is not yet adapted for in-site navigation. Please use the sidebar to find related content.',
      "docs.docLoaded": "Document loaded",
      "docs.keywordLocated": 'Located "{keyword}"',
      "docs.keywordNotFound": "Content not found",
      "docs.prev": "Previous",
      "docs.next": "Next",
      "docs.updatedAgo": "Updated {time}",
      "docs.noDoc": "The requested document does not exist",
      "docs.forbidden": "Access denied",
      "docs.serverError": "Internal server error, please try again later",
      "docs.networkError": "Network connection failed",
      "docs.networkHint": "Please check your network connection and try again",
      "docs.rateLimit": "GitHub API rate limit exceeded",
      "docs.rateLimitHint":
        "Please wait 1 hour or use a GitHub personal access token",
      "docs.retryHint":
        "Please check your network connection or try again later",
      "docs.loadingModuleDoc": "Loading documentation...",

      // 设置页
      "settings.title": "Personalization",
      "settings.subtitle": "Customize your ErisPulse experience",
      "settings.animations": "Animations",
      "settings.animationsToggle": "Enable Animations",
      "settings.animationsDesc":
        "Control page transition animations and interaction effects",
      "settings.content": "Content Preferences",
      "settings.compact": "Compact Layout",
      "settings.compactDesc": "Reduce spacing to show more content",
      "settings.lineNumbers": "Show Line Numbers",
      "settings.lineNumbersDesc": "Display line numbers in code blocks",
      "settings.nav": "Navigation",
      "settings.stickyNav": "Sticky Navigation",
      "settings.stickyNavDesc": "Keep navigation bar visible while scrolling",
      "settings.reset": "Reset Settings",
      "settings.resetBtn": "Reset All Settings",
      "settings.resetDesc": "Restore all settings to default values",
      "settings.resetConfirm":
        "Are you sure you want to reset all settings? This will restore all options to defaults.",

      // Docs offline cache
      "settings.docsCache": "Docs Offline Cache",
      "settings.manageDocsCache": "Manage cache",
      "settings.docsCacheManageTitle": "Docs cache management",
      "settings.docsCacheManageDesc":
        "View and clear cached docs for each language. “Download all docs for current language” adds or updates the current language as a complete offline cache.",
      "settings.offlineFirst": "Offline-first mode",
      "settings.offlineFirstDesc":
        "When enabled, cached docs are used first and the network is only used when there is no cache. When offline, the cache is used and never cleared.",
      "settings.offlineFirstOn":
        "Enabled: local cache is preferred, reducing network requests",
      "settings.offlineFirstOff":
        "Disabled: the latest docs are fetched from the network on every visit",
      "settings.downloadAll": "Download all docs for current language",
      "settings.clearDocsCache": "Clear current language cache",
      "settings.clearAllDocsCache": "Clear all cache",
      "settings.docsCacheClearAllConfirm":
        "Clear cached docs for all languages?",
      "settings.docsCacheAllCleared": "All docs cache cleared",
      "settings.docsCacheLangCleared": "{lang} docs cache cleared",
      "settings.docsCacheClearLang": "Clear",
      "settings.docsCacheDownloadLang": "Download/update",
      "settings.docsCacheCurrentLang": "Current language",
      "settings.docsCacheNoVersion": "No version recorded",
      "settings.docsCacheNeedIndex":
        "The docs index has not loaded yet, please try again later",
      "settings.docsCacheOfflineDownload": "You are offline, cannot download",
      "settings.docsCacheProgress": "Downloading... {done}/{total}",
      "settings.docsCacheDownloaded":
        "Downloaded {success} docs, {failed} failed",
      "settings.docsCacheCleared": "Docs cache cleared",
      "settings.docsCacheVersion": " (v{version})",
      "settings.docsCacheLocalized":
        "This language is fully localized{version}, {count} docs",
      "settings.docsCachePartial": "{count} docs cached",
      "settings.docsCacheEmpty": "No docs cached yet",
      "settings.docsCacheFetchingVersion": "Fetching version info...",
      "settings.docsCacheUpdateAvailable":
        "Docs updated: {old} → {new}. Re-download recommended.",
      "settings.docsCacheUpdateToast":
        "Docs updated ({old} → {new}). Re-download recommended.",
      "settings.docsCacheGoUpdate": "Update",

      // 关于页
      "about.contributors": "Thanks to Our Contributors",
      "about.contributorsDesc":
        "Thanks to these excellent developers for their contributions",
      "about.friendLinks": "Friend Links",
      "about.friendLinksDesc": "Recommended tech and development resources",
      "about.deps": "Powered by Dependencies",
      "about.depsDesc":
        "ErisPulse stands on the shoulders of these amazing open-source projects",
      "about.copyright": "Copyright",
      "about.copyrightText":
        "ErisPulse is licensed under MIT, allowing free distribution and modification.",

      // 页脚
      "footer.home": "Project Home",
      "footer.docs": "Documentation",
      "footer.contribute": "Contribute & Develop",
      "footer.issue": "Report Issue",
      "footer.pr": "Submit PR",
      "footer.discussions": "Discussions",
      "footer.social": "Social",
      "footer.copyright": "License: MIT",

      // 模态框
      "modal.moduleDetail": "Module Details",
      "modal.tags": "Tags",
      "modal.repoInfo": "Repository",
      "modal.viewSource": "View Source",
      "modal.loadDocFailed": "Unable to load documentation",

      // 通用
      "common.loading": "Loading...",
      "common.noData": "No data",
      "common.langSwitched": "Switched to {name}",
      "common.langSwitchFailed": "Failed to switch language, please retry",
      "common.onlineRestored": "Network restored",
      "common.offlineMode": "Offline mode: using local cache",
      "common.copyFailed": "Copy failed, please copy manually",

      // AI Material Banner
      "banner.text":
        "Did you know? ErisPulse supports a complete Vibe Coding workflow",
      "banner.link": "Learn More",
      "banner.slides": [
        {
          icon: "fa-wand-magic-sparkles",
          text: "ErisPulse supports a complete Vibe Coding workflow — let AI generate production-ready modules",
          link: "#docs/ai-support/README.md",
        },
        {
          icon: "fa-plug",
          text: "Connect the MCP server so Claude / Cursor can look up ErisPulse docs directly while coding",
          link: "#docs/ai-support/README.md",
        },
        {
          icon: "fa-paper-plane",
          text: "SendDSL upgraded: Hook, Retry, Timeout and Priority rules, plus Build mode for batch sending",
          link: "#docs/developer-guide/adapters/send-dsl.md",
        },
        {
          icon: "fa-puzzle-piece",
          text: "Simpler module development: ConfigClass declarative config, get_meta info, and activate_on triggers",
          link: "#docs/developer-guide/modules/getting-started.md",
        },
        {
          icon: "fa-comments",
          text: "Fine-grained event control: unified event overrides, claim & stop semantics, regex wait_reply",
          link: "#docs/getting-started/event-handling.md",
        },
        {
          icon: "fa-shield-halved",
          text: "Unified scope system: control availability per module, identity, and outbound actions",
          link: "#docs/advanced/scope.md",
        },
        {
          icon: "fa-globe",
          text: "Unified OneBot12 event format — one codebase runs on Yunhu, Telegram, QQ and more",
          link: "#docs/platform-guide/README.md",
        },
      ],

      // 时间格式
      "time.yearsAgo": "{n}y ago",
      "time.monthsAgo": "{n}mo ago",
      "time.daysAgo": "{n}d ago",
      "time.hoursAgo": "{n}h ago",
      "time.minutesAgo": "{n}m ago",
      "time.secondsAgo": "{n}s ago",

      // Install
      "install.btn": "Install Now",
      "install.title": "Quick Install",
      "install.desc":
        "Auto-detect your environment and guide you to the best install method",
      "install.hint": "Supports Docker, Python, uv and more",
      "install.android.download": "Get the Android Launcher",
      "install.android.note": "ErisPulse App launcher: no root, no Termux, complete runtime bundled — run your bot right on the phone",
      "install.copied": "Copied!",
      "install.winCmd":
        "irm https://get.erisdev.com/install.ps1 -OutFile install.ps1; powershell -ExecutionPolicy Bypass -File install.ps1",
      "install.unixCmd":
        "curl -fsSL https://get.erisdev.com/install.sh -o install.sh && chmod +x install.sh && ./install.sh",
    },

    "zh-TW": {
      // 导航栏
      "nav.home": "首頁",
      "nav.market": "模組市場",
      "nav.docs": "文檔中心",
      "nav.settings": "設定",
      "nav.about": "關於",
      "footer.builder": "構建器",
      "footer.workbench": "工作台",
      "footer.demo": "儀表盤演示",
      "submit.unifiedHint": "支援 GitHub / Codeberg OAuth 與郵箱驗證碼；登入後可在設定頁綁定多種身份",

      // 統一帳戶
      "account.login": "登入",
      "account.submitModule": "提交模組",

      // 社群（GitHub Discussions）

      // 首頁 Hero 數據條
      "hero.stats.stars": "Stars",
      "hero.stats.contributors": "貢獻者",
      "hero.stats.release": "最新版本",
      "hero.stats.discussions": "討論",

      // 首頁社群速覽

      // 特性長卷合併面板
      "features.pipeline.title": "鏈式發送與事件管線",
      "features.pipeline.desc": "SendDSL 鏈式發送、同優先級並行處理與 done(claim, stop) 鏈路控制，構成可組合、可覆寫的非同步事件管線",
      "features.modulardev.title": "模組化與宣告式開發",
      "features.modulardev.desc": "模組以獨立 PyPI 套件分發，支援懶載入、熱更新與依賴拓撲排序；ConfigClass 宣告式配置即時熱讀，get_meta 元資訊接入 help 與儀表板",
      "features.scopehooks.title": "統一作用域與生命週期",
      "features.scopehooks.desc": "從模組、身分、出站三個維度統一控制可用範圍；在框架執行的每個關鍵階段插入自訂邏輯，模組卸載時註冊的資源自動歸屬回收",

      // 首页 Hero
      "hero.subtitle": "可擴展的多平台訊息處理框架",
      "hero.headline": "可擴展的多平台訊息處理框架",
      "hero.lead": "一套程式碼，讓雲湖、Telegram、QQ 的每一則訊息，流進同一條非同步事件管線。",
      "hero.cta.start": "快速開始",
      "linefield.aria": "ErisPulse 標誌的量化線場視覺化（裝飾動效）",
      "docs.chapterbar.title": "文檔導航",
      "docs.chapterbar.selectCategory": "選擇分類",
      "docs.sidebar.collapseAria": "收起文檔導航",
      "docs.sidebar.restoreAria": "恢復側邊欄",
      "docs.chapterbar.toggleAria": "展開或收合本頁章節",
      "hero.start": "開始使用",
      "hero.docs": "文檔中心",
      "hero.browse": "模組市場",
      "hero.demo": "線上演示",
      "demo.open": "打開線上演示",
      "demo.note": "演示環境 · 資料唯讀",
      "demo.badge.connected": "已連線",
      "demo.nav.overview": "總覽",
      "demo.nav.modules": "模組",
      "demo.nav.adapters": "介面卡",
      "demo.nav.logs": "日誌",
      "demo.nav.settings": "設定",
      "demo.stat.adapters": "介面卡在線",
      "demo.stat.modules": "模組已載入",
      "demo.stat.bots": "Bot 在線",
      "demo.events": "即時事件",
      "features.section.title": "核心特性",
      "features.section.sub": "從事件驅動架構到 AI 輔助開發，每一項能力都有真實程式碼與運行介面佐證",

      // 首頁引導區（你想做什麼）
      "guide.hint": "從這裡開始",
      "guide.title": "你想做什麼？",
      "guide.subtitle": "選擇你的目標，直達對應的文件",
      "guide.quickstart.title": "快速上手",
      "guide.quickstart.desc": "5 分鐘安裝並跑起你的第一個機器人",
      "guide.firstbot.title": "建立第一個機器人",
      "guide.firstbot.desc": "從零搭建你的 Bot，理解事件與模組",
      "guide.module.title": "開發功能模組",
      "guide.module.desc": "把想法做成可分發、可熱載入的模組",
      "guide.platform.title": "接入訊息平台",
      "guide.platform.desc": "雲湖 / Telegram / QQ 等平台的接入指南",
      "guide.ai.title": "AI 輔助開發",
      "guide.ai.desc": "把開發物料餵給 AI，直接生成可用模組",
      "guide.app.title": "在手機上執行",
      "guide.workbench.title": "線上工作台",
      "guide.app.desc": "免 root、免電腦，一個 App 管理多個實例",


      // 首页特性区
      "features.title": "核心特性",
      "features.eventdriven.code":
        '@message.on_message()\nasync def handler(event):\n    text = event.get_text()\n    await event.reply(f"收到: {text}")',
      "features.eventdriven.title": "事件驅動架構",
      "features.eventdriven.desc":
        "所有互動透過事件傳遞，從平台接收到模組處理形成完整的非同步事件流",
      "features.ob12.title": "OneBot12 標準相容",
      "features.ob12.desc":
        "統一的事件格式標準，確保不同平台間的程式碼一致性和可移植性",
      "features.ob12.code":
        '@command("hello")\nasync def hello_handler(event):\n    platform = event.get_platform()\n    # 同一份程式碼，多平台執行\n    await event.reply("Hello!")',
      "features.aicoding.title": "AI 輔助開發",
      "features.aicoding.desc":
        "提供完整的開發文件與規範，讓 AI 直接生成可用模組，支援 Vibe Coding 工作流",
      "features.aicoding.code":
        '# 將 ErisPulse 物料投餵給 AI\n# 即可直接生成可用模組\n\nclass AIModule(BaseModule):\n    async def on_load(self):\n        self.logger.info("AI 生成就緒")',
      "features.senddsl.title": "SendDSL 規則與批次傳送",
      "features.senddsl.desc":
        "Send.To().Text() 鏈式發送，內建 Hook、Retry、Timeout、Priority 等規則，Build 模式批次建構統一執行",
      "features.modular.title": "模組化與懶載入",
      "features.modular.desc":
        "模組以獨立 PyPI 套件分發，支援懶載入、activate_on 事件驅動懶啟用、熱更新與依賴拓撲排序",
      "features.modular.code":
        '# pip install ErisPulse-MyModule\n# or: epsdk install MyModule\n\nclass Main(BaseModule):\n    @staticmethod\n    def get_load_strategy():\n        return ModuleLoadStrategy(\n            lazy_load=True,   # 首次存取時才初始化\n            priority=10,      # 數值越大越先載入\n            # 首個匹配命令/事件到達時自動啟用\n            activate_on=[{"command": {"name": "hello"}}],\n        )\n\n    async def on_load(self, event):\n        self.logger.info("模組已就緒")',
      "features.middleware.title": "事件中介層",
      "features.middleware.desc":
        "可組合的中介層管道，在事件分發前進行過濾、轉換、日誌記錄等處理",
      "features.interactive.title": "互動式對話",
      "features.interactive.desc":
        "內建確認、選擇選單、表單收集、多輪對話等互動原語，輕鬆建構複雜互動流程",
      "features.parallel.title": "並行事件處理",
      "features.parallel.desc":
        "同優先級處理器並行執行，不同優先級串行排程，Copy-On-Write 零開銷，支援中斷控制",
      "features.parallel.code":
        "@message.on_message(priority=10)\nasync def spam_filter(event):\n    if is_spam(event.get_text()):\n        event.done(claim=False)  # 僅阻斷\n\n# 同優先級 → 並行執行，零拷貝\n@message.on_message(priority=0)\nasync def handler_a(event):\n    event['result_a'] = await process_a()\n\n@message.on_message(priority=0)\nasync def handler_b(event):\n    event['result_b'] = await process_b()",
      "features.dashboard.title": "儀表盤",
      "features.dashboard.desc":
        "即時監控適配器狀態、模組載入進度與 Bot 上線情況，全域執行狀態一目瞭然",
      "features.hooks.title": "生命週期鉤子",
      "features.hooks.desc":
        "在框架執行的每個關鍵階段插入自訂邏輯：模組載入、適配器啟停、Bot 上下線，全程可監聽可回應",
      "features.hooks.code":
        '@sdk.lifecycle.on("module.load")\nasync def on_loaded(data):\n    sdk.logger.info(f"模組載入: {data}")\n\n@sdk.lifecycle.on("adapter.bot.online")\nasync def on_bot_online(data):\n    await notify_admin(f"Bot 上線: {data[\'bot_id\']}")\n\n@sdk.lifecycle.on("adapter.stop")\nasync def on_stop(data):\n    sdk.logger.warning("適配器即將停止")',
      "features.multiplatform.title": "多平台適配",
      "features.multiplatform.desc":
        "一套程式碼同時對接雲湖、Telegram、OneBot11/12、郵件等平台，適配器自動處理協議差異",
      "features.multiplatform.code":
        '@command("hello")\nasync def hello(event):\n    # 雲湖 · Telegram · QQ · 郵件...\n    # 同一份程式碼，所有平台執行\n    platform = event.get_platform()\n    await event.reply(f"Hello from {platform}!")',
      "features.overrides.title": "鏈路控制與事件覆寫",
      "features.overrides.desc":
        "done(claim, stop) 正交解耦認領與阻斷，無需修改程式碼即可覆寫任意模組的事件行為",
      "features.overrides.code":
        '# done()：認領(claim) × 阻斷(stop) 正交控制\n@command("help")\nasync def help_cmd(event):\n    event.done()                # 認領 + 阻斷\n\n@message.on_message(priority=50)\nasync def observer(event):\n    event.done(stop=False)      # 僅認領：觀察者仍可見\n\n@message.on_message(priority=100)\nasync def firewall(event):\n    if denied(event):\n        event.done(claim=False) # 僅阻斷：不破壞去重\n\n# 不改程式碼，覆寫任意模組行為\noverrides.command.set("MyModule", "restart", master=True)\noverrides.message.set("ChatModule", pattern="閒聊*")',
      "features.declarative.title": "宣告式設定與元資訊",
      "features.declarative.desc":
        "ConfigClass 宣告式設定即時熱讀，get_meta 元資訊接入 help 與儀表盤，activate_on 事件驅動懶啟用",
      "features.declarative.code":
        'class Main(BaseModule):\n    @staticmethod\n    def get_meta() -> ModuleMeta:\n        return ModuleMeta(\n            name="天氣", description="查詢城市天氣",\n            version="1.0.0", group="工具",\n            tags=["天氣", "查詢"],\n        )\n\n    @staticmethod\n    def get_load_strategy():\n        return ModuleLoadStrategy(\n            lazy_load=True,\n            # 首個匹配命令/事件到達時自動啟用\n            activate_on=[{"command": {"name": "weather"}}],\n        )',
      "features.ownership.title": "歸屬權自動清理",
      "features.ownership.desc":
        "在 on_load 內註冊的資源自動記名歸屬，模組卸載時一鍵回收命令、處理器與背景任務，無需手動註銷",
      "features.ownership.code":
        'class Main(BaseModule):\n    async def on_load(self, event):\n        # 背景任務自動歸屬，卸載時自動取消\n        self.task = self.spawn(self.polling())\n        # 在 on_load 內註冊才能被正確歸屬\n        sdk.router.register_home_entry("我的模組", "/my")\n\n    async def on_unload(self, event):\n        ...  # 框架資源已被自動回收',
      "features.scope.title": "統一作用域系統",
      "features.scope.desc":
        "從模組、身分、出站三個維度統一控制可用範圍：設定即生效，支援熱更新與 glob / 正規表示式匹配",
      "features.scope.code":
        '[ErisPulse.scope.platforms.onebot11]\nmodules = ["Chat", "Tool*"]   # 白名單：精確/glob/正規\nblocked = ["re:^Danger"]\n\n[ErisPulse.scope.identity.users.onebot11]\nallow = ["u_admin"]\ndeny = ["spam_*"]\n\n[ErisPulse.scope.actions.MyModule]\nsend = { deny = true }        # 全禁發送\napi  = { allow = ["get_*"] }   # 僅允許查詢類 API',

      // 模块市场
      "market.title": "模組市場",
      "market.submit": "提交模組",
      "market.search": "搜尋模組...",
      "market.total": "總模組數",
      "market.modules": "功能模組",
      "market.adapters": "平台適配器",
      "market.drivers": "驅動",
      "market.clis": "CLI 擴充",
      "market.all": "全部模組",
      "market.install": "安裝",
      "market.docs": "文檔",
      "market.empty": "未找到符合的模組",
      "market.emptyCategory": "該分類暫無組件",
      "market.empty.hint": "嘗試不同的搜尋關鍵字或檢視所有模組",
      "market.loadFailed": "載入模組失敗，請稍後再試",
      "market.reload": "重新載入",
      "market.installCmd": "安裝命令",
      "market.unverified": "未驗證",
      "market.filter.quick": "快速篩選",
      "market.filter.featured": "推薦",
      "market.moduleSite": "模組網站",
      "market.filter.official": "官方",
      "market.filter.verified": "已驗證",
      "market.filter.unverified": "未驗證",
      "market.filter.category": "分類",
      "market.filter.tags": "標籤",
      "market.filter.sdk": "我的 SDK 版本",
      "market.filter.sdk.any": "不限",
      "market.filter.sdk.hint": "選擇你的 SDK 版本，只顯示可在該版本上執行的組件",
      "category.tool": "工具",
      "category.fun": "娛樂",
      "category.admin": "管理",
      "category.notify": "通知",
      "category.ai": "AI",
      "category.platform": "平台對接",
      "category.analytics": "資料分析",
      "market.filter.language": "語言",
      "market.filter.language.any": "不限語言",
      "market.i18n": "介面語言",
      "market.tags.all": "全部標籤",
      "market.tags.more": "還有 {count} 個標籤",
      "market.filter.sort": "排序",
      "market.sort.default": "預設排序",
      "market.sort.name": "依名稱",
      "market.sort.newest": "最近提交",
      "market.filter.reset": "清除篩選",
      "market.filter.site": "有網站",
      "market.filter.toggle": "篩選",
      "market.filterByAuthor": "按作者篩選",
      "market.filter.tagsMore": "展開全部標籤",
      "market.filter.tagsLess": "收起標籤",
      "market.summary": "共 {count} 個組件",
      "market.summary.filtered": "篩選出 {count} 個組件",
      "market.empty.filtered": "沒有符合篩選條件的組件",
      "market.minSdkVersion": "最低 SDK 版本",
      "market.submittedAt": "提交時間",

      // 提交模組
      "submit.title": "提交模組",
      "submit.loginTitle": "選擇登入方式",
      "submit.loginDesc": "登入後即可提交您的模組到 ErisPulse 生態系統",
      "submit.loginYunhu": "雲湖",
      "submit.loginBtn": "GitHub 登入",
      "submit.logout": "登出",
      "submit.type": "提交類型",
      "submit.typeModule": "模組 (Module)",
      "submit.typeAdapter": "適配器 (Adapter)",
      "submit.name": "模組名稱",
      "submit.nameHint": "英文、數字、底線、連字號",
      "submit.package": "PyPI 套件名稱",
      "submit.packageHint": "套件必須已發佈到 PyPI",
      "submit.description": "描述",
      "submit.descriptionPlaceholder": "簡要描述模組功能...",
      "submit.author": "作者",
      "submit.repository": "倉庫位址",
      "submit.minSdkVersion": "最低 SDK 版本",
      "submit.minSdkVersionAny": "不限",
      "submit.minSdkVersionHint": "清單取自 PyPI 上 ErisPulse 的即時版本，選擇模組支援的最低 SDK 版本",
      "submit.category": "模組分類",
      "submit.categoryHint": "分類會顯示在卡片上；標籤仍可自由填寫",
      "submit.tags": "標籤",
      "submit.tagsHint": "標籤自由填寫，中英文皆可，不影響提交",
      "submit.tagsCommon": "常用標籤：",
      "submit.categoryPlaceholder": "請選擇模組分類",
      "submit.tagsPlaceholder": "用逗號分隔，如：工具,AI,解析",
      "submit.submitBtn": "提交",
      "submit.validating": "驗證中...",
      "submit.submitting": "提交中...",
      "submit.descTooShort": "描述太短，至少需要 10 個字元",
      "submit.pypiNotFound":
        "套件 '{package}' 在 PyPI 上未找到，請先將您的套件發佈到 PyPI。",
      "submit.alreadyExists": "模組 '{name}' 已存在，請勿重複提交。",
      "submit.successTitle": "提交成功!",
      "submit.successDesc":
        "提交成功！模組已上架模組商店（需要時間重新整理快取以生效），後續管理員會進行驗證。",
      "submit.submitAnother": "繼續提交",
      "submit.errorTitle": "提交失敗",
      "submit.retryBtn": "重試",
      "submit.loginFailed": "登入失敗，請重試",
      "submit.loginSuccess": "登入成功",
      "submit.logoutSuccess": "已登出",
      "submit.oauthNotConfigured": "GitHub 登入暫未配置，請聯絡管理員",
      "submit.unknownError": "未知錯誤",

      "submit.tabSubmit": "提交模組",
      "submit.tabMyModules": "我的模組",

      "manage.loading": "載入中...",
      "manage.empty": "還沒有提交過任何模組",
      "manage.cacheHint": "剛提交的模組可能需要幾分鐘才會顯示",
      "manage.loadFailed": "載入失敗，請重試",
      "manage.statusVerified": "已驗證",
      "manage.statusPending": "待驗證",
      "manage.delete": "刪除",
      "manage.edit": "編輯",
      "manage.saveEdit": "儲存修改",
      "manage.confirmDelete": "確定要刪除模組 {name} 嗎？此操作不可撤銷！",
      "manage.successDelete": "模組已刪除",
      "manage.failed": "操作失敗，請重試",

      // 文档中心
      "docs.title": "文檔中心",
      "docs.welcome": "歡迎使用 ErisPulse",
      "docs.welcomeShort": "歡迎使用",
      "docs.welcome.desc":
        "ErisPulse 是一個可擴展的多平台訊息處理框架，透過介面卡對接雲湖、Telegram、QQ 等平台，並透過靈活的模組系統擴展功能。",
      "docs.welcome.hint":
        "從左側導航選擇分類開始探索，或查看「快速開始」5 分鐘跑起你的第一個機器人。",
      "docs.edit": "編輯此頁",
      "docs.share": "分享",
      "docs.loading": "正在載入文檔...",
      "docs.loadFailed": "無法載入文檔",
      "docs.loadIndexFailed": "無法載入文檔索引",
      "docs.searchTrigger": "搜尋文檔...",
      "docs.searchPlaceholder": "搜尋文檔...",
      "docs.searchHint": "按 <kbd>ESC</kbd> 關閉 · <kbd>↑↓</kbd> 導覽結果",
      "docs.searchEmpty": "輸入關鍵字開始搜尋",
      "docs.noResults": "未找到相關文檔",
      "docs.searchResults": "搜尋結果",
      "docs.searchIndexLoading": "搜尋索引載入中...",
      "docs.backToCategories": "返回分類",
      "docs.backToDocs": "返回文檔",
      "docs.toc": "目錄",
      "docs.copyCode": "複製程式碼", "docs.copyFailed": "複製失敗", "emote.nightMode": "夜間模式", "docs.feedback.sorry": "抱歉沒能幫上忙", "docs.backToTop": "回到頂部", "docs.feedback.title": "這篇文件對你有幫助嗎？", "docs.feedback.up": "有幫助", "docs.feedback.down": "沒幫助", "docs.feedback.thanks": "感謝回饋！", "docs.feedback.sending": "提交中…", "docs.feedback.pick": "請先選擇「有幫助」或「沒幫助」", "docs.feedback.comment": "補充說明哪裡沒講清楚（可選）", "docs.feedback.send": "發送", "docs.feedback.helpful": "{n} 人覺得有幫助", "docs.feedback.failed": "回饋提交失敗，稍後再試", "docs.needHelp": "沒解決你的問題？", "docs.askCommunity": "去社群提問", "docs.reportIssue": "報告勘誤", "docs.onThisPage": "本頁目錄", "market.badgeNew": "新上架", "docs.missingTitle": "這篇文件不存在", "docs.missingHint": "連結可能已過期或路徑有誤，可以從左側目錄重新進入，或告訴我們這個壞連結。", "about.privacyNote": "本站匿名彙整文件評價與搜尋關鍵字（不含任何個人資料），僅用於改進文件內容。", "market.authorChipMulti": "{name} 等 {n} 人", "market.filter.authors": "作者", "settings.network": "GitHub 存取來源", "settings.proxyMirror": "鏡像加速（推薦）", "settings.proxyDirect": "直連 GitHub", "settings.proxyCustom": "自訂", "settings.proxyCustomPlaceholder": "https://你的鏡像位址/", "settings.networkDesc": "文件、模組索引與 README 從 GitHub 拉取。鏡像不可用時可切換直連或自訂鏡像。", "settings.proxyTest": "測試連線", "settings.proxyTesting": "測試中…", "settings.proxyOk": "連線正常 · {ms} ms", "settings.proxyFail": "連線失敗，請換一個來源", "settings.group.appearance": "外觀", "settings.group.nav": "導航", "settings.group.network": "網絡", "settings.group.cache": "快取", "settings.theme": "主題", "settings.themeDesc": "跟隨系統或手動指定亮暗", "settings.theme.auto": "跟隨系統", "settings.theme.light": "亮色", "settings.theme.dark": "暗色", "settings.proxyTestDesc": "用當前存取來源實際拉取一次設定", "settings.cacheStatsLabel": "本地快取", "settings.cacheStats": "{n} 篇文件 · 約 {size} MB", "settings.cacheStatsEmpty": "暫無快取", "about.discussions": "討論區", "about.eco": "生態", "about.eco.workbenchDesc": "身分與提交", "about.eco.marketDesc": "安裝即用", "about.eco.domains": "託管網域", "about.eco.img": "圖床", "about.eco.demo": "線上演示", "about.sponsorAria": "贊助 ErisPulse", "about.privacyNoteTitle": "隱私說明",
      "docs.linkCopied": "連結已複製到剪貼簿",
      "docs.linkCopyFailed": "複製失敗，請手動複製連結",
      "docs.linkWarning":
        '文檔連結提示：點擊的連結 "{link}" 暫未適配站內跳轉，請使用左側導航欄手動查找相關文檔內容。',
      "docs.docLoaded": "文檔已載入",
      "docs.keywordLocated": '已定位到 "{keyword}"',
      "docs.keywordNotFound": "未找到指定內容",
      "docs.prev": "上一篇",
      "docs.next": "下一篇",
      "docs.updatedAgo": "{time} 更新了此文檔",
      "docs.noDoc": "請求的文檔不存在，可能是URL錯誤",
      "docs.forbidden": "存取被拒絕，可能是權限問題",
      "docs.serverError": "伺服器內部錯誤，請稍後再試",
      "docs.networkError": "網路連線失敗",
      "docs.networkHint": "請檢查您的網路連線後重試",
      "docs.rateLimit": "GitHub API請求次數已達上限",
      "docs.rateLimitHint":
        "請等待1小時後重試，或使用GitHub個人存取令牌提高限制",
      "docs.retryHint": "請檢查網路連線或稍後再試",
      "docs.loadingModuleDoc": "正在載入文檔...",

      // 设置页
      "settings.title": "個人化設定",
      "settings.subtitle": "自訂您的 ErisPulse 體驗",
      "settings.animations": "動畫效果",
      "settings.animationsToggle": "啟用動畫效果",
      "settings.animationsDesc": "控制頁面過渡動畫和互動效果",
      "settings.content": "內容偏好",
      "settings.compact": "緊湊佈局",
      "settings.compactDesc": "減少頁面間距，顯示更多內容",
      "settings.lineNumbers": "顯示程式碼行號",
      "settings.lineNumbersDesc": "在程式碼區塊中顯示行號",
      "settings.nav": "導覽設定",
      "settings.stickyNav": "固定導覽列",
      "settings.stickyNavDesc": "捲動時保持導覽列可見",
      "settings.reset": "重置設定",
      "settings.resetBtn": "重置所有設定",
      "settings.resetDesc": "將所有設定恢復為預設值",
      "settings.resetConfirm":
        "確定要重置所有設定嗎？這將恢復所有選項為預設值。",

      // 文檔離線快取
      "settings.docsCache": "文檔離線快取",
      "settings.manageDocsCache": "管理快取",
      "settings.docsCacheManageTitle": "文檔快取管理",
      "settings.docsCacheManageDesc":
        "查看並清理各語言已快取的文檔內容；「下載目前語言全部文檔」會把目前語言加入或更新到完整離線快取。",
      "settings.offlineFirst": "離線優先模式",
      "settings.offlineFirstDesc":
        "開啟後優先使用本地快取的文檔，僅在無快取時聯網取得；斷網時自動使用快取且不會清理",
      "settings.offlineFirstOn": "已啟用：優先使用本地快取，減少聯網請求",
      "settings.offlineFirstOff": "已關閉：每次訪問都會聯網取得最新文檔",
      "settings.downloadAll": "下載目前語言全部文檔",
      "settings.clearDocsCache": "清除文檔快取",
      "settings.docsCacheNeedIndex": "文檔索引尚未載入，請稍後再試",
      "settings.docsCacheOfflineDownload": "目前處於離線狀態，無法下載",
      "settings.docsCacheProgress": "下載中... {done}/{total}",
      "settings.docsCacheDownloaded":
        "已下載 {success} 篇文檔，{failed} 篇失敗",
      "settings.docsCacheCleared": "文檔快取已清除",
      "settings.docsCacheVersion": "（v{version}）",
      "settings.docsCacheLocalized":
        "目前語言已完整本地化{version}，共 {count} 篇",
      "settings.docsCachePartial": "已快取 {count} 篇文檔",
      "settings.docsCacheEmpty": "尚未快取任何文檔",
      "settings.docsCacheFetchingVersion": "正在取得版本資訊...",
      "settings.docsCacheUpdateAvailable":
        "文檔版本已更新：{old} → {new}，建議重新下載",
      "settings.docsCacheUpdateToast":
        "文檔有更新（{old} → {new}），建議重新下載離線快取",
      "settings.docsCacheGoUpdate": "去更新",
      "settings.docsCacheLangCleared": "{lang} 文檔快取已清除",
      "settings.docsCacheClearLang": "清除",
      "settings.docsCacheDownloadLang": "下載/更新",
      "settings.docsCacheCurrentLang": "目前語言",
      "settings.docsCacheNoVersion": "未記錄版本",

      // 关于页
      "about.contributors": "感謝我們的貢獻者",
      "about.contributorsDesc": "感謝這些優秀的開發者為專案做出的貢獻",
      "about.friendLinks": "友情連結",
      "about.friendLinksDesc": "推薦一些優秀的技術和開發資源",
      "about.deps": "依賴致謝",
      "about.depsDesc": "ErisPulse 站在這些優秀開源專案的肩膀上",
      "about.copyright": "版權聲明",
      "about.copyrightText":
        "ErisPulse 使用 MIT 開源協議，允許自由分發和修改。",

      // 页脚
      "footer.home": "專案主頁",
      "footer.docs": "使用文檔",
      "footer.contribute": "貢獻與開發",
      "footer.issue": "回報 Issue",
      "footer.pr": "提交 PR",
      "footer.discussions": "討論區",
      "footer.social": "社交平台",
      "footer.copyright": "開源授權：MIT",

      // 模态框
      "modal.moduleDetail": "模組詳情",
      "modal.tags": "標籤",
      "modal.repoInfo": "倉庫資訊",
      "modal.viewSource": "檢視原始碼",
      "modal.loadDocFailed": "無法載入文檔",

      // 通用
      "common.loading": "載入中...",
      "common.noData": "暫無資料",
      "common.langSwitched": "已切換到{name}",
      "common.langSwitchFailed": "切換語言失敗，請重試",
      "common.onlineRestored": "網路已恢復",
      "common.offlineMode": "已進入離線模式，將使用本地快取",
      "common.copyFailed": "複製失敗，請手動複製",

      // AI 物料橫幅
      "banner.text": "你知道嗎？ErisPulse 支援完整的 Vibe Coding 工作流",
      "banner.link": "瞭解詳情",
      "banner.slides": [
        {
          icon: "fa-wand-magic-sparkles",
          text: "ErisPulse 支援完整的 Vibe Coding 工作流，讓 AI 直接生成可用模組",
          link: "#docs/ai-support/README.md",
        },
        {
          icon: "fa-plug",
          text: "接入 MCP 伺服器，讓 Claude / Cursor 在寫程式時直接查 ErisPulse 文檔",
          link: "#docs/ai-support/README.md",
        },
        {
          icon: "fa-paper-plane",
          text: "SendDSL 傳送規則升級：Hook、Retry、Timeout、Priority，支援 Build 模式批次傳送",
          link: "#docs/developer-guide/adapters/send-dsl.md",
        },
        {
          icon: "fa-puzzle-piece",
          text: "模組開發更簡單：ConfigClass 宣告式設定、get_meta 元資訊、activate_on 事件觸發",
          link: "#docs/developer-guide/modules/getting-started.md",
        },
        {
          icon: "fa-comments",
          text: "事件處理更精細：統一事件覆寫、認領與阻斷控制、wait_reply 支援正規表示式匹配",
          link: "#docs/getting-started/event-handling.md",
        },
        {
          icon: "fa-shield-halved",
          text: "統一作用域（Scope）系統：從模組、身分、出站三個維度精細控制可用範圍",
          link: "#docs/advanced/scope.md",
        },
        {
          icon: "fa-globe",
          text: "基於 OneBot12 統一事件格式，一份程式碼在雲湖、Telegram、QQ 等所有平台執行",
          link: "#docs/platform-guide/README.md",
        },
      ],

      // 时间格式
      "time.yearsAgo": "{n}年前",
      "time.monthsAgo": "{n}個月前",
      "time.daysAgo": "{n}天前",
      "time.hoursAgo": "{n}小時前",
      "time.minutesAgo": "{n}分鐘前",
      "time.secondsAgo": "{n}秒前",

      // 安裝
      "install.btn": "立即安裝",
      "install.title": "一鍵安裝",
      "install.desc": "自動偵測環境，引導選擇最適合的安裝方式",
      "install.hint": "支援 Docker、Python、uv 等多種安裝方式",
      "install.android.download": "下載 Android 啟動器",
      "install.android.note": "ErisPulse App 啟動器：免 root、免 Termux，自帶完整執行環境，手機上直接跑機器人",
      "install.copied": "已複製!",
      "install.winCmd":
        "irm https://get.erisdev.com/install.ps1 -OutFile install.ps1; powershell -ExecutionPolicy Bypass -File install.ps1",
      "install.unixCmd":
        "curl -fsSL https://get.erisdev.com/install.sh -o install.sh && chmod +x install.sh && ./install.sh",
    },

    ja: {
      "nav.home": "ホーム",
      "nav.market": "マーケット",
      "nav.docs": "ドキュメント",
      "nav.settings": "設定",
      "nav.about": "私たちについて",
      "footer.builder": "ビルダー",
      "footer.workbench": "ワークベンチ",
      "footer.demo": "ダッシュボードデモ",
      "submit.unifiedHint": "GitHub / Codeberg OAuth とメール認証コードに対応。ログイン後、設定で複数の ID を連携できます",

      // 統一アカウント
      "account.login": "ログイン",
      "account.submitModule": "モジュールを投稿",

      // コミュニティ（GitHub Discussions）

      // ホーム Hero 統計
      "hero.stats.stars": "Stars",
      "hero.stats.contributors": "コントリビューター",
      "hero.stats.release": "最新版",
      "hero.stats.discussions": "ディスカッション",

      // ホームコミュニティ

      // 統合パネル
      "features.pipeline.title": "チェーン送信とイベントパイプライン",
      "features.pipeline.desc": "SendDSL のチェーン送信、同優先度の並列処理、done(claim, stop) によるフロー制御で、組み合わせ可能で上書き可能な非同期イベントパイプラインを実現",
      "features.modulardev.title": "モジュール式 & 宣言型開発",
      "features.modulardev.desc": "モジュールは独立した PyPI パッケージとして配布され、遅延読み込み・ホットアップデート・依存関係のトポロジカルソートに対応。ConfigClass の宣言型設定はホットリロードされ、get_meta は help とダッシュボードに連携",
      "features.scopehooks.title": "統一スコープとライフサイクル",
      "features.scopehooks.desc": "モジュール・ID・送信の 3 つの次元で利用範囲を統制。フレームワークの各重要段階にカスタムロジックを挿入でき、アンロード時には登録リソースを自動回収",

      "hero.subtitle":
        "拡張可能なマルチプラットフォームメッセージフレームワーク",
      "hero.headline": "拡張可能なマルチプラットフォームメッセージフレームワーク",
      "hero.lead": "ひとつのコードで、雲湖・Telegram・QQ のすべてのメッセージが同じ非同期イベントパイプラインに流れ込みます。",
      "hero.cta.start": "はじめる",
      "linefield.aria": "ErisPulse ロゴの量子化ラインフィールド可視化（装飾アニメーション）",
      "docs.chapterbar.title": "ドキュメント",
      "docs.chapterbar.selectCategory": "カテゴリを選択",
      "docs.sidebar.collapseAria": "ドキュメントナビを折りたたむ",
      "docs.sidebar.restoreAria": "サイドバーを戻る",
      "docs.chapterbar.toggleAria": "このページのセクションを開閉",
      "hero.start": "始めましょう",
      "hero.docs": "ドキュメント",
      "hero.browse": "マーケット",
      "hero.demo": "オンラインデモ",
      "demo.open": "オンラインデモを開く",
      "demo.note": "デモ環境 · 読み取り専用",
      "demo.badge.connected": "接続済み",
      "demo.nav.overview": "概要",
      "demo.nav.modules": "モジュール",
      "demo.nav.adapters": "アダプター",
      "demo.nav.logs": "ログ",
      "demo.nav.settings": "設定",
      "demo.stat.adapters": "アダプター稼働中",
      "demo.stat.modules": "モジュール読込済み",
      "demo.stat.bots": "Bot 稼働中",
      "demo.events": "リアルタイムイベント",
      "features.section.title": "主要な機能",
      "features.section.sub": "イベント駆動コアから AI 支援開発まで、すべての機能は実際のコードと動作するインターフェースで裏付けられています。",

      // ホーム・ガイドエリア（何をしたいですか）
      "guide.hint": "ここから始める",
      "guide.title": "何をしたいですか？",
      "guide.subtitle": "目的を選んで、対応するドキュメントへすぐ移動",
      "guide.quickstart.title": "クイックスタート",
      "guide.quickstart.desc": "5 分でインストールして最初のボットを動かす",
      "guide.firstbot.title": "最初のボットを作る",
      "guide.firstbot.desc": "ゼロから Bot を構築し、イベントとモジュールを理解",
      "guide.module.title": "機能モジュールを開発",
      "guide.module.desc": "アイデアを配布可能なホットロード対応モジュールに",
      "guide.platform.title": "メッセージプラットフォームに接続",
      "guide.platform.desc": "雲湖 / Telegram / QQ などの接続ガイド",
      "guide.ai.title": "AI 支援開発",
      "guide.ai.desc": "開発資料を AI に与えて、そのまま使えるモジュールを生成",
      "guide.app.title": "スマホで実行",
      "guide.workbench.title": "オンラインワークベンチ",
      "guide.app.desc": "root 不要・PC 不要、1 つのアプリで複数インスタンスを管理",


      "features.title": "コア機能",
      "features.eventdriven.code":
        '@message.on_message()\nasync def handler(event):\n    text = event.get_text()\n    await event.reply(f"受信: {text}")',
      "features.eventdriven.title": "イベント駆動アーキテクチャ",
      "features.eventdriven.desc":
        "すべてのインタラクションはイベントを通じて処理され、プラットフォームからモジュールまで完全な非同期イベントパイプラインを形成します",
      "features.ob12.title": "OneBot12 準拠",
      "features.ob12.desc":
        "統一されたイベントフォーマット標準により、プラットフォーム間でのコードの一貫性と移植性を保証します",
      "features.ob12.code":
        '@command("hello")\nasync def hello_handler(event):\n    platform = event.get_platform()\n    # 同じコードで全プラットフォームで実行\n    await event.reply("Hello!")',
      "features.aicoding.title": "AI 支援開発",
      "features.aicoding.desc":
        "完全な開発ドキュメントと仕様を提供し、AI がすぐに使えるモジュールを直接生成できる Vibe Coding ワークフローをサポートします",
      "features.aicoding.code":
        '# ErisPulse のドキュメントを AI に読み込ませる\n# すぐに使えるモジュールを生成\n\nclass AIModule(BaseModule):\n    async def on_load(self):\n        self.logger.info("AI モジュール準備完了")',
      "features.senddsl.title": "SendDSL ルール & 一括送信",
      "features.senddsl.desc":
        "Send.To().Text() チェーン送信に Hook、Retry、Timeout、Priority ルールを内蔵、Build モードで一括送信も可能",
      "features.modular.title": "モジュラー & 遅延読み込み",
      "features.modular.desc":
        "モジュールは独立 PyPI パッケージとして配布され、遅延読み込み、activate_on によるイベント駆動起動、ホットアップデート、依存関係トポロジカルソートをサポート",
      "features.modular.code":
        '# pip install ErisPulse-MyModule\n# or: epsdk install MyModule\n\nclass Main(BaseModule):\n    @staticmethod\n    def get_load_strategy():\n        return ModuleLoadStrategy(\n            lazy_load=True,   # 初回アクセス時に初期化\n            priority=10,      # 値が大きいほど先に読み込み\n            # 最初に一致したコマンド/イベントで自動起動\n            activate_on=[{"command": {"name": "hello"}}],\n        )\n\n    async def on_load(self, event):\n        self.logger.info("モジュール準備完了")',
      "features.middleware.title": "イベントミドルウェア",
      "features.middleware.desc":
        "イベント配信前のフィルタリング、変換、ログ記録などを行うコンポーザブルなミドルウェアパイプライン",
      "features.interactive.title": "インタラクティブ会話",
      "features.interactive.desc":
        "確認、選択メニュー、フォーム収集、マルチターン会話などのインタラクティブプリミティブを内蔵し、複雑なワークフローを簡単に構築",
      "features.parallel.title": "並列イベント処理",
      "features.parallel.desc":
        "同じ優先度のハンドラーは並列実行、異なる優先度は直列スケジューリング、Copy-On-Write でゼロオーバーヘッド、中断制御をサポート",
      "features.parallel.code":
        "@message.on_message(priority=10)\nasync def spam_filter(event):\n    if is_spam(event.get_text()):\n        event.done(claim=False)  # block のみ\n\n# 同優先度 → 並列実行、ゼロコピー\n@message.on_message(priority=0)\nasync def handler_a(event):\n    event['result_a'] = await process_a()\n\n@message.on_message(priority=0)\nasync def handler_b(event):\n    event['result_b'] = await process_b()",
      "features.dashboard.title": "ダッシュボード",
      "features.dashboard.desc":
        "アダプター状態、モジュール読み込み進捗、Bot のオンライン状況をリアルタイム監視 — グローバル状態を一目で把握",
      "features.hooks.title": "ライフサイクルフック",
      "features.hooks.desc":
        "フレームワーク実行の各重要段階にカスタムロジックを挿入：モジュール読み込み、アダプター開始/停止、Bot オンライン/オフライン — 全プロセスを監視・応答可能",
      "features.hooks.code":
        '@sdk.lifecycle.on("module.load")\nasync def on_loaded(data):\n    sdk.logger.info(f"モジュール読み込み: {data}")\n\n@sdk.lifecycle.on("adapter.bot.online")\nasync def on_bot_online(data):\n    await notify_admin(f"Bot オンライン: {data[\'bot_id\']}")\n\n@sdk.lifecycle.on("adapter.stop")\nasync def on_stop(data):\n    sdk.logger.warning("アダプター停止中")',
      "features.multiplatform.title": "マルチプラットフォーム",
      "features.multiplatform.desc":
        "雲湖、Telegram、OneBot11/12、メールなど複数のプラットフォームに対応 — アダプターがプロトコルの違いを自動処理します",
      "features.multiplatform.code":
        '@command("hello")\nasync def hello(event):\n    # 雲湖 · Telegram · QQ · メール...\n    # 同じコード、全プラットフォームで実行\n    platform = event.get_platform()\n    await event.reply(f"Hello from {platform}!")',
      "features.overrides.title": "フロー制御とイベントオーバーライド",
      "features.overrides.desc":
        "done(claim, stop) で claim と block を直交制御 — コードを変更せずに任意のモジュールのイベント動作を上書き",
      "features.overrides.code":
        '# done()：claim × stop の直交制御\n@command("help")\nasync def help_cmd(event):\n    event.done()                # claim + block\n\n@message.on_message(priority=50)\nasync def observer(event):\n    event.done(stop=False)      # claim のみ：監視ハンドラも受信\n\n@message.on_message(priority=100)\nasync def firewall(event):\n    if denied(event):\n        event.done(claim=False) # block のみ：重複排除に影響なし\n\n# コード変更なしでモジュール動作を上書き\noverrides.command.set("MyModule", "restart", master=True)\noverrides.message.set("ChatModule", pattern="雑談*")',
      "features.declarative.title": "宣言的設定とメタ情報",
      "features.declarative.desc":
        "ConfigClass 宣言的設定はライブ反映、get_meta メタ情報は help とダッシュボードへ、activate_on でイベント駆動の遅延起動",
      "features.declarative.code":
        'class Main(BaseModule):\n    @staticmethod\n    def get_meta() -> ModuleMeta:\n        return ModuleMeta(\n            name="天気", description="都市の天気を検索",\n            version="1.0.0", group="ツール",\n            tags=["天気", "検索"],\n        )\n\n    @staticmethod\n    def get_load_strategy():\n        return ModuleLoadStrategy(\n            lazy_load=True,\n            # 最初に一致したコマンド/イベントで自動起動\n            activate_on=[{"command": {"name": "weather"}}],\n        )',
      "features.ownership.title": "オーナーシップ自動クリーンアップ",
      "features.ownership.desc":
        "on_load 内で登録したリソースは自動で帰属記録され、アンロード時にコマンド・ハンドラ・バックグラウンドタスクを一括回収 — 手動解除は不要",
      "features.ownership.code":
        'class Main(BaseModule):\n    async def on_load(self, event):\n        # バックグラウンドタスクは自動帰属、アンロード時にキャンセル\n        self.task = self.spawn(self.polling())\n        # on_load 内での登録が正しく帰属されます\n        sdk.router.register_home_entry("マイモジュール", "/my")\n\n    async def on_unload(self, event):\n        ...  # フレームワークリソースは自動回収済み',
      "features.scope.title": "統一スコープシステム",
      "features.scope.desc":
        "モジュール・アイデンティティ・送信の 3 次元で利用範囲を統制 — 設定即反映、ホットリロード、glob / 正規表現マッチに対応",
      "features.scope.code":
        '[ErisPulse.scope.platforms.onebot11]\nmodules = ["Chat", "Tool*"]   # 許可リスト：完全一致/glob/正規表現\nblocked = ["re:^Danger"]\n\n[ErisPulse.scope.identity.users.onebot11]\nallow = ["u_admin"]\ndeny = ["spam_*"]\n\n[ErisPulse.scope.actions.MyModule]\nsend = { deny = true }        # 送信を全禁止\napi  = { allow = ["get_*"] }   # 検索系 API のみ許可',

      "market.title": "モジュールマーケット",
      "market.submit": "モジュールを提出",
      "market.search": "モジュールを検索...",
      "market.total": "総モジュール数",
      "market.modules": "機能モジュール",
      "market.adapters": "プラットフォームアダプター",
      "market.drivers": "ドライバー",
      "market.clis": "CLI 拡張",
      "market.all": "すべてのモジュール",
      "market.install": "インストール",
      "market.docs": "ドキュメント",
      "market.empty": "一致するモジュールが見つかりません",
      "market.emptyCategory": "このカテゴリにはまだコンポーネントがありません",
      "market.empty.hint":
        "別のキーワードを試すか、すべてのモジュールを閲覧してください",
      "market.loadFailed":
        "モジュールの読み込みに失敗しました。後でもう一度お試しください",
      "market.reload": "再読み込み",
      "market.installCmd": "インストールコマンド",
      "market.unverified": "未確認",
      "market.filter.quick": "クイックフィルタ",
      "market.filter.featured": "おすすめ",
      "market.moduleSite": "モジュールサイト",
      "market.filter.official": "公式",
      "market.filter.verified": "検証済み",
      "market.filter.unverified": "未確認",
      "market.filter.category": "カテゴリ",
      "market.filter.tags": "タグ",
      "market.filter.sdk": "自分の SDK バージョン",
      "market.filter.sdk.any": "指定なし",
      "market.filter.sdk.hint": "SDK バージョンを選ぶと、そのバージョンで動作するコンポーネントのみ表示します",
      "category.tool": "ツール",
      "category.fun": "エンタメ",
      "category.admin": "管理",
      "category.notify": "通知",
      "category.ai": "AI",
      "category.platform": "プラットフォーム連携",
      "category.analytics": "データ分析",
      "market.filter.language": "言語",
      "market.filter.language.any": "すべての言語",
      "market.i18n": "UI 言語",
      "market.tags.all": "すべてのタグ",
      "market.tags.more": "他 {count} 件のタグ",
      "market.filter.sort": "並び替え",
      "market.sort.default": "デフォルト",
      "market.sort.name": "名前順",
      "market.sort.newest": "新着順",
      "market.filter.reset": "フィルタを解除",
      "market.filter.site": "サイトあり",
      "market.filter.toggle": "絞り込み",
      "market.filterByAuthor": "作者で絞り込み",
      "market.filter.tagsMore": "すべてのタグを表示",
      "market.filter.tagsLess": "タグを折りたたむ",
      "market.summary": "全 {count} 件のコンポーネント",
      "market.summary.filtered": "{count} 件が該当",
      "market.empty.filtered": "条件に一致するコンポーネントがありません",
      "market.minSdkVersion": "最低 SDK バージョン",
      "market.submittedAt": "投稿日時",

      "submit.title": "モジュールを提出",
      "submit.loginTitle": "ログイン方法を選択",
      "submit.loginDesc":
        "ログインしてモジュールを ErisPulse エコシステムに提出しましょう",
      "submit.loginYunhu": "雲湖",
      "submit.loginBtn": "GitHub でログイン",
      "submit.logout": "ログアウト",
      "submit.type": "提出タイプ",
      "submit.typeModule": "モジュール (Module)",
      "submit.typeAdapter": "アダプター (Adapter)",
      "submit.name": "モジュール名",
      "submit.nameHint": "英数字、アンダースコア、ハイフン",
      "submit.package": "PyPI パッケージ名",
      "submit.packageHint": "パッケージは PyPI に公開されている必要があります",
      "submit.description": "説明",
      "submit.descriptionPlaceholder": "モジュールの機能を簡単に説明...",
      "submit.author": "作者",
      "submit.repository": "リポジトリURL",
      "submit.minSdkVersion": "最小SDKバージョン",
      "submit.minSdkVersionAny": "指定なし",
      "submit.minSdkVersionHint": "PyPI 上の ErisPulse の最新バージョン一覧から選択（モジュールが対応する最小の SDK バージョン）",
      "submit.category": "カテゴリ",
      "submit.categoryHint": "カードにバッジとして表示されます。タグは自由入力です",
      "submit.tags": "タグ",
      "submit.tagsHint": "タグは自由入力（日本語・英語どちらも可）で、入力内容が原因で弾かれることはありません",
      "submit.tagsCommon": "よく使うタグ：",
      "submit.categoryPlaceholder": "カテゴリを選択",
      "submit.tagsPlaceholder": "カンマ区切り、例：ツール,AI,パーサー",
      "submit.submitBtn": "提出",
      "submit.validating": "検証中...",
      "submit.submitting": "送信中...",
      "submit.descTooShort": "説明が短すぎます（最低10文字必要）",
      "submit.pypiNotFound":
        "PyPI でパッケージ '{package}' が見つかりません。先に PyPI にパッケージを公開してください。",
      "submit.alreadyExists":
        "モジュール '{name}' は既に存在します。重複提出はできません。",
      "submit.successTitle": "提出完了！",
      "submit.successDesc":
        "提出完了！モジュールはマーケットに掲載されました（キャッシュの更新に時間がかかる場合があります）。管理者による確認が行われます。",
      "submit.submitAnother": "続けて提出",
      "submit.errorTitle": "提出に失敗しました",
      "submit.retryBtn": "再試行",
      "submit.loginFailed": "ログインに失敗しました。もう一度お試しください",
      "submit.loginSuccess": "ログインしました",
      "submit.logoutSuccess": "ログアウトしました",
      "submit.oauthNotConfigured":
        "GitHub ログインは未設定です。管理者にお問い合わせください",
      "submit.unknownError": "不明なエラー",

      "submit.tabSubmit": "提出",
      "submit.tabMyModules": "自分のモジュール",

      "manage.loading": "読み込み中...",
      "manage.empty": "まだモジュールを提出していません",
      "manage.cacheHint":
        "提出したばかりのモジュールは数分かかる場合があります",
      "manage.loadFailed": "読み込みに失敗しました。もう一度お試しください",
      "manage.statusVerified": "確認済み",
      "manage.statusPending": "確認待ち",
      "manage.delete": "削除",
      "manage.edit": "編集",
      "manage.saveEdit": "変更を保存",
      "manage.confirmDelete":
        "モジュール {name} を削除してもよろしいですか？この操作は取り消せません！",
      "manage.successDelete": "モジュールを削除しました",
      "manage.failed": "操作に失敗しました。もう一度お試しください",

      "docs.title": "ドキュメント",
      "docs.welcome": "ErisPulse へようこそ",
      "docs.welcomeShort": "ようこそ",
      "docs.welcome.desc":
        "ErisPulse は拡張可能なマルチプラットフォームメッセージフレームワークです。アダプターで雲湖・Telegram・QQ などに接続し、柔軟なモジュールシステムで機能を拡張できます。",
      "docs.welcome.hint":
        "左のナビゲーションからカテゴリを選んで探索を始めるか、「クイックスタート」で 5 分で最初のボットを動かしましょう。",
      "docs.edit": "このページを編集",
      "docs.share": "共有",
      "docs.loading": "ドキュメントを読み込み中...",
      "docs.loadFailed": "ドキュメントを読み込めません",
      "docs.loadIndexFailed": "ドキュメントインデックスを読み込めません",
      "docs.searchTrigger": "ドキュメントを検索...",
      "docs.searchPlaceholder": "ドキュメントを検索...",
      "docs.searchHint":
        "<kbd>ESC</kbd> で閉じる · <kbd>↑↓</kbd> でナビゲーション",
      "docs.searchEmpty": "キーワードを入力して検索を開始",
      "docs.noResults": "関連ドキュメントが見つかりません",
      "docs.searchResults": "検索結果",
      "docs.searchIndexLoading": "検索インデックスを読み込み中...",
      "docs.backToCategories": "カテゴリに戻る",
      "docs.backToDocs": "ドキュメントに戻る",
      "docs.toc": "目次",
      "docs.copyCode": "コードをコピー", "docs.copyFailed": "コピーに失敗しました", "emote.nightMode": "ナイトモード", "docs.feedback.sorry": "お役に立てずすみません", "docs.backToTop": "トップへ戻る", "docs.feedback.title": "このページは役に立ちましたか？", "docs.feedback.up": "役に立った", "docs.feedback.down": "役に立たなかった", "docs.feedback.thanks": "フィードバックありがとうございます！", "docs.feedback.sending": "送信中…", "docs.feedback.pick": "先に「役に立った」「役に立たなかった」を選んでください", "docs.feedback.comment": "足りない点があれば教えてください（任意）", "docs.feedback.send": "送信", "docs.feedback.helpful": "{n} 人が役に立ったと評価", "docs.feedback.failed": "フィードバックの送信に失敗しました", "docs.needHelp": "解決しない場合は", "docs.askCommunity": "コミュニティに質問", "docs.reportIssue": "誤りを報告", "docs.onThisPage": "このページの目次", "market.badgeNew": "新着", "market.authorChipMulti": "{name} ほか {n} 人", "market.filter.authors": "作者", "docs.missingTitle": "このページは存在しません", "docs.missingHint": "リンクが古いか、パスが誤っている可能性があります。左の目次から再度開くか、壊れたリンクを教えてください。", "about.privacyNote": "当サイトはドキュメントの評価と検索キーワードを匿名で集計し（個人情報は含みません）、内容の改善にのみ使用します。", "settings.network": "GitHub アクセス元", "settings.proxyMirror": "ミラー（推奨）", "settings.proxyDirect": "直接接続", "settings.proxyCustom": "カスタム", "settings.proxyCustomPlaceholder": "https://your-mirror.example/", "settings.networkDesc": "ドキュメント・モジュール索引・README は GitHub から取得します。ミラーが利用できない場合は直接接続かカスタムミラーに切り替えてください。", "settings.proxyTest": "接続テスト", "settings.proxyTesting": "テスト中…", "settings.proxyOk": "接続OK · {ms} ms", "settings.proxyFail": "失敗 — 別のソースを試してください", "settings.group.appearance": "外観", "settings.group.nav": "ナビゲーション", "settings.group.network": "ネットワーク", "settings.group.cache": "キャッシュ", "settings.theme": "テーマ", "settings.themeDesc": "システムに従うか、ライト/ダークを選択", "settings.theme.auto": "システム", "settings.theme.light": "ライト", "settings.theme.dark": "ダーク", "settings.proxyTestDesc": "現在のソースで設定を一度取得して確認", "settings.cacheStatsLabel": "ローカルキャッシュ", "settings.cacheStats": "{n} 件 · 約 {size} MB", "settings.cacheStatsEmpty": "キャッシュなし", "about.discussions": "ディスカッション", "about.eco": "エコシステム", "about.eco.workbenchDesc": "ID と投稿", "about.eco.marketDesc": "インストールして利用", "about.eco.domains": "ホスティングドメイン", "about.eco.img": "画像ホスト", "about.eco.demo": "ライブデモ", "about.sponsorAria": "ErisPulse を支援", "about.privacyNoteTitle": "プライバシー",
      "docs.linkCopied": "リンクがクリップボードにコピーされました",
      "docs.linkCopyFailed": "コピーに失敗しました。リンクを手動でコピーしてください",
      "docs.linkWarning":
        'リンクのヒント：クリックしたリンク "{link}" はサイト内ナビゲーションにまだ対応していません。サイドバーを使用して関連コンテンツを探してください。',
      "docs.docLoaded": "ドキュメントが読み込まれました",
      "docs.keywordLocated": '"{keyword}" が見つかりました',
      "docs.keywordNotFound": "コンテンツが見つかりません",
      "docs.prev": "前へ",
      "docs.next": "次へ",
      "docs.updatedAgo": "{time} に更新されました",
      "docs.noDoc": "リクエストされたドキュメントは存在しません",
      "docs.forbidden": "アクセスが拒否されました",
      "docs.serverError": "サーバー内部エラーです。後でもう一度お試しください",
      "docs.networkError": "ネットワーク接続に失敗しました",
      "docs.networkHint": "ネットワーク接続を確認して、もう一度お試しください",
      "docs.rateLimit": "GitHub API のリクエスト制限に達しました",
      "docs.rateLimitHint":
        "1時間待つか、GitHub個人アクセストークンを使用してください",
      "docs.retryHint":
        "ネットワーク接続を確認するか、後でもう一度お試しください",
      "docs.loadingModuleDoc": "ドキュメントを読み込み中...",

      "settings.title": "パーソナライズ設定",
      "settings.subtitle": "ErisPulse エクスペリエンスをカスタマイズ",
      "settings.animations": "アニメーション",
      "settings.animationsToggle": "アニメーションを有効にする",
      "settings.animationsDesc":
        "ページ遷移アニメーションとインタラクション効果を制御",
      "settings.content": "コンテンツ設定",
      "settings.compact": "コンパクトレイアウト",
      "settings.compactDesc": "間隔を減らしてより多くのコンテンツを表示",
      "settings.lineNumbers": "行番号を表示",
      "settings.lineNumbersDesc": "コードブロックに行番号を表示",
      "settings.nav": "ナビゲーション",
      "settings.stickyNav": "ナビゲーションを固定",
      "settings.stickyNavDesc": "スクロール時もナビゲーションバーを表示",
      "settings.reset": "設定をリセット",
      "settings.resetBtn": "すべての設定をリセット",
      "settings.resetDesc": "すべての設定をデフォルト値に戻す",
      "settings.resetConfirm":
        "すべての設定をリセットしてもよろしいですか？すべてのオプションがデフォルト値に戻ります。",

      // ドキュメントオフラインキャッシュ
      "settings.docsCache": "ドキュメントオフラインキャッシュ",
      "settings.manageDocsCache": "キャッシュを管理",
      "settings.docsCacheManageTitle": "ドキュメントキャッシュ管理",
      "settings.docsCacheManageDesc":
        "各言語のキャッシュされたドキュメントを表示・削除します。「現在の言語のドキュメントをすべてダウンロード」で、現在の言語を完全なオフラインキャッシュに追加または更新します。",
      "settings.offlineFirst": "オフライン優先モード",
      "settings.offlineFirstDesc":
        "有効にするとローカルキャッシュを優先し、キャッシュがない場合のみネットワークから取得します。オフライン時はキャッシュを使用し、クリアしません。",
      "settings.offlineFirstOn":
        "有効：ローカルキャッシュを優先し、ネットワークリクエストを削減",
      "settings.offlineFirstOff":
        "無効：毎回最新のドキュメントをネットワークから取得",
      "settings.downloadAll": "現在の言語のドキュメントをすべてダウンロード",
      "settings.clearDocsCache": "現在の言語のキャッシュをクリア",
      "settings.clearAllDocsCache": "すべてのキャッシュをクリア",
      "settings.docsCacheClearAllConfirm":
        "すべての言語のドキュメントキャッシュを削除しますか？",
      "settings.docsCacheAllCleared":
        "すべてのドキュメントキャッシュをクリアしました",
      "settings.docsCacheLangCleared":
        "{lang} のドキュメントキャッシュをクリアしました",
      "settings.docsCacheClearLang": "クリア",
      "settings.docsCacheDownloadLang": "ダウンロード/更新",
      "settings.docsCacheCurrentLang": "現在の言語",
      "settings.docsCacheNoVersion": "バージョン未記録",
      "settings.docsCacheNeedIndex":
        "ドキュメントインデックスがまだ読み込まれていません。後でもう一度お試しください",
      "settings.docsCacheOfflineDownload":
        "オフラインのためダウンロードできません",
      "settings.docsCacheProgress": "ダウンロード中... {done}/{total}",
      "settings.docsCacheDownloaded":
        "{success} 件のドキュメントをダウンロード、{failed} 件失敗",
      "settings.docsCacheCleared": "ドキュメントキャッシュをクリアしました",
      "settings.docsCacheVersion": "（v{version}）",
      "settings.docsCacheLocalized":
        "この言語は完全にローカライズされています{version}（{count} 件）",
      "settings.docsCachePartial": "{count} 件のドキュメントをキャッシュ済み",
      "settings.docsCacheEmpty": "まだドキュメントはキャッシュされていません",
      "settings.docsCacheFetchingVersion": "バージョン情報を取得中...",
      "settings.docsCacheUpdateAvailable":
        "ドキュメントが更新されました：{old} → {new}。再ダウンロードをお勧めします。",
      "settings.docsCacheUpdateToast":
        "ドキュメントが更新されました（{old} → {new}）。再ダウンロードをお勧めします。",
      "settings.docsCacheGoUpdate": "更新",

      "about.contributors": "コントリビューターの皆さんへ",
      "about.contributorsDesc":
        "プロジェクトに貢献した素晴らしい開発者の皆さんに感謝します",
      "about.friendLinks": "フレンドリンク",
      "about.friendLinksDesc": "おすすめの技術・開発リソース",
      "about.deps": "依存関係への感謝",
      "about.depsDesc":
        "ErisPulse はこれらの優れたオープンソースプロジェクトの上に成り立っています",
      "about.copyright": "著作権",
      "about.copyrightText":
        "ErisPulse は MIT オープンソースライセンスの下で提供されており、自由な配布と改変が可能です。",

      "footer.home": "プロジェクトホーム",
      "footer.docs": "ドキュメント",
      "footer.contribute": "貢献と開発",
      "footer.issue": "Issue を報告",
      "footer.pr": "PR を提出",
      "footer.discussions": "ディスカッション",
      "footer.social": "ソーシャル",
      "footer.copyright": "ライセンス：MIT",

      "modal.moduleDetail": "モジュール詳細",
      "modal.tags": "タグ",
      "modal.repoInfo": "リポジトリ",
      "modal.viewSource": "ソースコードを表示",
      "modal.loadDocFailed": "ドキュメントを読み込めません",

      "common.loading": "読み込み中...",
      "common.noData": "データなし",
      "common.langSwitched": "{name} に切り替えました",
      "common.langSwitchFailed":
        "言語の切り替えに失敗しました。もう一度お試しください",
      "common.onlineRestored": "ネットワークが復旧しました",
      "common.offlineMode": "オフラインモード：ローカルキャッシュを使用します",
      "common.copyFailed": "コピーに失敗しました。手動でコピーしてください",

      "banner.text":
        "ご存知ですか？ErisPulse は完全な Vibe Coding ワークフローをサポートしています",
      "banner.link": "詳細を見る",
      "banner.slides": [
        {
          icon: "fa-wand-magic-sparkles",
          text: "ErisPulse は完全な Vibe Coding ワークフローをサポート — AI がすぐに使えるモジュールを生成",
          link: "#docs/ai-support/README.md",
        },
        {
          icon: "fa-plug",
          text: "MCP サーバーを接続して、Claude / Cursor がコーディング中に ErisPulse ドキュメントを直接参照可能に",
          link: "#docs/ai-support/README.md",
        },
        {
          icon: "fa-paper-plane",
          text: "SendDSL 送信ルールが強化：Hook、Retry、Timeout、Priority に対応、Build モードで一括送信",
          link: "#docs/developer-guide/adapters/send-dsl.md",
        },
        {
          icon: "fa-puzzle-piece",
          text: "モジュール開発がさらに簡単に：ConfigClass 宣言的設定、get_meta メタ情報、activate_on イベント起動",
          link: "#docs/developer-guide/modules/getting-started.md",
        },
        {
          icon: "fa-comments",
          text: "きめ細かなイベント制御：統一イベントオーバーライド、claim / stop セマンティクス、wait_reply の正規表現マッチ",
          link: "#docs/getting-started/event-handling.md",
        },
        {
          icon: "fa-shield-halved",
          text: "統一スコープ（Scope）システム：モジュール・アイデンティティ・送信の 3 次元で利用範囲を精细に制御",
          link: "#docs/advanced/scope.md",
        },
        {
          icon: "fa-globe",
          text: "OneBot12 標準の統一イベントフォーマット — ひとつのコードで雲湖、Telegram、QQ など全プラットフォーム対応",
          link: "#docs/platform-guide/README.md",
        },
      ],

      "time.yearsAgo": "{n}年前",
      "time.monthsAgo": "{n}ヶ月前",
      "time.daysAgo": "{n}日前",
      "time.hoursAgo": "{n}時間前",
      "time.minutesAgo": "{n}分前",
      "time.secondsAgo": "{n}秒前",

      "install.btn": "今すぐインストール",
      "install.title": "クイックインストール",
      "install.desc": "環境を自動検出し、最適なインストール方法をご案内します",
      "install.hint": "Docker、Python、uv など多数のインストール方法をサポート",
      "install.android.download": "Android ランチャーを入手",
      "install.android.note": "ErisPulse App ランチャー：root 不要・Termux 不要、完全なランタイム同梱でスマホから直接ボットを動かせます",
      "install.copied": "コピーしました！",
      "install.winCmd":
        "irm https://get.erisdev.com/install.ps1 -OutFile install.ps1; powershell -ExecutionPolicy Bypass -File install.ps1",
      "install.unixCmd":
        "curl -fsSL https://get.erisdev.com/install.sh -o install.sh && chmod +x install.sh && ./install.sh",
    },

    ru: {
      "nav.home": "Главная",
      "nav.market": "Маркет",
      "nav.docs": "Документация",
      "nav.settings": "Настройки",
      "nav.about": "О нас",
      "footer.builder": "Конструктор",
      "footer.workbench": "Рабочая станция",
      "footer.demo": "Демо дашборда",
      "submit.unifiedHint": "Поддерживаются GitHub / Codeberg OAuth и коды по почте; после входа привяжите идентичности в настройках",

      // Единый аккаунт
      "account.login": "Войти",
      "account.submitModule": "Опубликовать модуль",

      // Сообщество (GitHub Discussions)

      // Статистика на главной
      "hero.stats.stars": "Звёзды",
      "hero.stats.contributors": "Участники",
      "hero.stats.release": "Версия",
      "hero.stats.discussions": "Обсуждения",

      // Блок сообщества на главной

      // Объединённые панели
      "features.pipeline.title": "Цепочки отправки и конвейер событий",
      "features.pipeline.desc": "SendDSL-цепочки, параллельная обработка в рамках приоритета и управление done(claim, stop) — компонуемый и переопределяемый асинхронный конвейер событий",
      "features.modulardev.title": "Модульная и декларативная разработка",
      "features.modulardev.desc": "Модули распространяются как независимые PyPI-пакеты с ленивой загрузкой, горячим обновлением и топологической сортировкой зависимостей; декларативный ConfigClass горячо перечитывается, get_meta питает help и панель",
      "features.scopehooks.title": "Единые скоупы и жизненный цикл",
      "features.scopehooks.desc": "Единое управление доступностью по модулям, личностям и исходящим действиям; хуки на каждом ключевом этапе, автоматическая очистка зарегистрированных ресурсов при выгрузке",

      "hero.subtitle":
        "Расширяемый мультиплатформенный фреймворк обработки сообщений",
      "hero.headline": "Расширяемый мультиплатформенный фреймворк обработки сообщений",
      "hero.lead": "Одна кодовая база — каждое сообщение из Yunhu, Telegram и QQ попадает в единый асинхронный конвейер событий.",
      "hero.cta.start": "Быстрый старт",
      "linefield.aria": "Квантованное линейное поле логотипа ErisPulse (декоративная анимация)",
      "docs.chapterbar.title": "Навигация",
      "docs.chapterbar.selectCategory": "Выберите раздел",
      "docs.sidebar.collapseAria": "Свернуть навигацию документации",
      "docs.sidebar.restoreAria": "Вернуть боковую панель",
      "docs.chapterbar.toggleAria": "Развернуть или свернуть разделы страницы",
      "hero.start": "Начать",
      "hero.docs": "Документация",
      "hero.browse": "Маркет",
      "hero.demo": "Онлайн-демо",
      "demo.open": "Открыть онлайн-демо",
      "demo.note": "Демо-стенд · только чтение",
      "demo.badge.connected": "Подключено",
      "demo.nav.overview": "Обзор",
      "demo.nav.modules": "Модули",
      "demo.nav.adapters": "Адаптеры",
      "demo.nav.logs": "Журналы",
      "demo.nav.settings": "Настройки",
      "demo.stat.adapters": "Адаптеры онлайн",
      "demo.stat.modules": "Модулей загружено",
      "demo.stat.bots": "Боты онлайн",
      "demo.events": "События в реальном времени",
      "features.section.title": "Ключевые возможности",
      "features.section.sub": "От событийного ядра до разработки с помощью ИИ — каждая возможность подкреплена реальным кодом и работающим интерфейсом.",

      // Гид на главной (с чего начать)
      "guide.hint": "Начните здесь",
      "guide.title": "Что вы хотите сделать?",
      "guide.subtitle": "Выберите цель — и сразу переходите к нужной документации",
      "guide.quickstart.title": "Быстрый старт",
      "guide.quickstart.desc": "Установка и первый бот за 5 минут",
      "guide.firstbot.title": "Создайте первого бота",
      "guide.firstbot.desc": "Соберите бота с нуля, разберитесь в событиях и модулях",
      "guide.module.title": "Разработка модулей",
      "guide.module.desc": "Превратите идею в распространяемый модуль с горячей загрузкой",
      "guide.platform.title": "Подключение платформ",
      "guide.platform.desc": "Руководства по Yunhu, Telegram, QQ и другим платформам",
      "guide.ai.title": "Разработка с ИИ",
      "guide.ai.desc": "Скармливайте материалы ИИ — получайте готовые модули",
      "guide.app.title": "Запуск на телефоне",
      "guide.workbench.title": "Рабочая станция",
      "guide.app.desc": "Без root и ПК — одно приложение для нескольких инстансов",


      "features.title": "Ключевые возможности",
      "features.eventdriven.code":
        '@message.on_message()\nasync def handler(event):\n    text = event.get_text()\n    await event.reply(f"Получено: {text}")',
      "features.eventdriven.title": "Событийно-ориентированная архитектура",
      "features.eventdriven.desc":
        "Все взаимодействия проходят через события, формируя полный асинхронный конвейер от платформы до модуля",
      "features.ob12.title": "Совместимость с OneBot12",
      "features.ob12.desc":
        "Единый стандарт формата событий, обеспечивающий согласованность и переносимость кода между платформами",
      "features.ob12.code":
        '@command("hello")\nasync def hello_handler(event):\n    platform = event.get_platform()\n    # Тот же код на всех платформах\n    await event.reply("Hello!")',
      "features.aicoding.title": "Разработка с помощью ИИ",
      "features.aicoding.desc":
        "Полная документация и спецификации позволяют ИИ напрямую генерировать готовые модули, поддерживая рабочий процесс Vibe Coding",
      "features.aicoding.code":
        '# Загрузите документацию ErisPulse в ИИ\n# Он сгенерирует готовые модули\n\nclass AIModule(BaseModule):\n    async def on_load(self):\n        self.logger.info("AI модуль готов")',
      "features.senddsl.title": "SendDSL: правила и массовая отправка",
      "features.senddsl.desc":
        "Цепочки Send.To().Text() со встроенными правилами Hook, Retry, Timeout, Priority и режимом Build для массовой отправки",
      "features.modular.title": "Модульность и ленивая загрузка",
      "features.modular.desc":
        "Модули распространяются как независимые PyPI-пакеты с ленивой загрузкой, событийной активацией activate_on, горячими обновлениями и топологической сортировкой зависимостей",
      "features.modular.code":
        '# pip install ErisPulse-MyModule\n# or: epsdk install MyModule\n\nclass Main(BaseModule):\n    @staticmethod\n    def get_load_strategy():\n        return ModuleLoadStrategy(\n            lazy_load=True,   # Инициализация при первом доступе\n            priority=10,      # Больше значение = загружается раньше\n            # Автоактивация при первом совпавшем событии/команде\n            activate_on=[{"command": {"name": "hello"}}],\n        )\n\n    async def on_load(self, event):\n        self.logger.info("Модуль готов")',
      "features.middleware.title": "Посредники событий",
      "features.middleware.desc":
        "Компонуемый конвейер посредников для фильтрации, преобразования и логирования перед диспетчеризацией событий",
      "features.interactive.title": "Интерактивные диалоги",
      "features.interactive.desc":
        "Встроенные примитивы: подтверждение, меню выбора, сбор форм и многоходовые диалоги для сложных сценариев",
      "features.parallel.title": "Параллельная обработка событий",
      "features.parallel.desc":
        "Обработчики с одинаковым приоритетом выполняются параллельно, разные приоритеты — последовательно, Copy-On-Write с нулевыми накладными расходами, поддержка прерываний",
      "features.parallel.code":
        "@message.on_message(priority=10)\nasync def spam_filter(event):\n    if is_spam(event.get_text()):\n        event.done(claim=False)  # только блокировка: без дедупликации\n\n# Одинаковый приоритет → параллельно, zero-copy\n@message.on_message(priority=0)\nasync def handler_a(event):\n    event['result_a'] = await process_a()\n\n@message.on_message(priority=0)\nasync def handler_b(event):\n    event['result_b'] = await process_b()",
      "features.dashboard.title": "Панель управления",
      "features.dashboard.desc":
        "Мониторинг в реальном времени состояния адаптеров, прогресса загрузки модулей и статуса ботов — полная видимость работы системы",
      "features.hooks.title": "Хуки жизненного цикла",
      "features.hooks.desc":
        "Вставляйте пользовательскую логику на каждом ключевом этапе работы фреймворка: загрузка модулей, запуск/остановка адаптеров, подключение/отключение ботов — всё отслеживаемо и управляемо",
      "features.hooks.code":
        '@sdk.lifecycle.on("module.load")\nasync def on_loaded(data):\n    sdk.logger.info(f"Модуль загружен: {data}")\n\n@sdk.lifecycle.on("adapter.bot.online")\nasync def on_bot_online(data):\n    await notify_admin(f"Bot онлайн: {data[\'bot_id\']}")\n\n@sdk.lifecycle.on("adapter.stop")\nasync def on_stop(data):\n    sdk.logger.warning("Адаптер останавливается")',
      "features.multiplatform.title": "Мультиплатформенность",
      "features.multiplatform.desc":
        "Единая кодовая база для Yunhu, Telegram, OneBot11/12, Email и других платформ — адаптеры автоматически обрабатывают различия протоколов",
      "features.multiplatform.code":
        '@command("hello")\nasync def hello(event):\n    # Yunhu · Telegram · QQ · Email...\n    # Одна кодовая база, все платформы\n    platform = event.get_platform()\n    await event.reply(f"Hello from {platform}!")',
      "features.overrides.title": "Управление потоком и переопределения",
      "features.overrides.desc":
        "done(claim, stop) разделяет захват и блокировку — переопределяйте поведение любого модуля через конфиг, не меняя код",
      "features.overrides.code":
        '# done(): claim × stop — ортогональное управление\n@command("help")\nasync def help_cmd(event):\n    event.done()                # захват + блокировка\n\n@message.on_message(priority=50)\nasync def observer(event):\n    event.done(stop=False)      # только захват: наблюдатели видят событие\n\n@message.on_message(priority=100)\nasync def firewall(event):\n    if denied(event):\n        event.done(claim=False) # только блокировка: без дедупликации\n\n# Переопределение модулей без изменения кода\noverrides.command.set("MyModule", "restart", master=True)\noverrides.message.set("ChatModule", pattern="болтать*")',
      "features.declarative.title": "Декларативная конфигурация и метаданные",
      "features.declarative.desc":
        "Декларативная конфигурация ConfigClass с живым обновлением, метаданные get_meta для help и дашборда, событийная активация activate_on",
      "features.declarative.code":
        'class Main(BaseModule):\n    @staticmethod\n    def get_meta() -> ModuleMeta:\n        return ModuleMeta(\n            name="Погода", description="Погода в городе",\n            version="1.0.0", group="Инструменты",\n            tags=["погода", "поиск"],\n        )\n\n    @staticmethod\n    def get_load_strategy():\n        return ModuleLoadStrategy(\n            lazy_load=True,\n            # Автоактивация при первом совпавшем событии/команде\n            activate_on=[{"command": {"name": "weather"}}],\n        )',
      "features.ownership.title": "Автоочистка по владению",
      "features.ownership.desc":
        "Ресурсы, зарегистрированные в on_load, автоматически атрибутируются; при выгрузке модуля команды, обработчики и фоновые задачи освобождаются автоматически",
      "features.ownership.code":
        'class Main(BaseModule):\n    async def on_load(self, event):\n        # Фоновая задача атрибутируется автоматически\n        self.task = self.spawn(self.polling())\n        # Регистрируйте в on_load для корректной атрибуции\n        sdk.router.register_home_entry("Мой модуль", "/my")\n\n    async def on_unload(self, event):\n        ...  # ресурсы фреймворка уже освобождены',
      "features.scope.title": "Единая система scope",
      "features.scope.desc":
        "Единое управление доступностью по модулям, идентификаторам и исходящим действиям — конфигурацией, с горячим обновлением, glob и regex",
      "features.scope.code":
        '[ErisPulse.scope.platforms.onebot11]\nmodules = ["Chat", "Tool*"]   # белый список: точный/glob/regex\nblocked = ["re:^Danger"]\n\n[ErisPulse.scope.identity.users.onebot11]\nallow = ["u_admin"]\ndeny = ["spam_*"]\n\n[ErisPulse.scope.actions.MyModule]\nsend = { deny = true }        # запретить все отправки\napi  = { allow = ["get_*"] }   # только API запросов',

      "market.title": "Маркет модулей",
      "market.submit": "Добавить модуль",
      "market.search": "Поиск модулей...",
      "market.total": "Всего модулей",
      "market.modules": "Модули",
      "market.adapters": "Адаптеры",
      "market.drivers": "Драйверы",
      "market.clis": "CLI-расширения",
      "market.all": "Все модули",
      "market.install": "Установить",
      "market.docs": "Документация",
      "market.empty": "Подходящих модулей не найдено",
      "market.emptyCategory": "В этой категории пока нет компонентов",
      "market.empty.hint":
        "Попробуйте другие ключевые слова или просмотрите все модули",
      "market.loadFailed":
        "Не удалось загрузить модули. Повторите попытку позже",
      "market.reload": "Обновить",
      "market.installCmd": "Команда установки",
      "market.unverified": "Непроверенный",
      "market.filter.quick": "Быстрые фильтры",
      "market.filter.featured": "Рекомендуемые",
      "market.moduleSite": "Сайт модуля",
      "market.filter.official": "Официальные",
      "market.filter.verified": "Проверенные",
      "market.filter.unverified": "Непроверенные",
      "market.filter.category": "Категория",
      "market.filter.tags": "Теги",
      "market.filter.sdk": "Моя версия SDK",
      "market.filter.sdk.any": "Любая",
      "market.filter.sdk.hint": "Выберите свою версию SDK, чтобы видеть только совместимые компоненты",
      "category.tool": "Инструменты",
      "category.fun": "Развлечения",
      "category.admin": "Управление",
      "category.notify": "Уведомления",
      "category.ai": "AI",
      "category.platform": "Интеграции",
      "category.analytics": "Аналитика",
      "market.filter.language": "Язык",
      "market.filter.language.any": "Любой язык",
      "market.i18n": "Языки интерфейса",
      "market.tags.all": "Все теги",
      "market.tags.more": "ещё {count} тегов",
      "market.filter.sort": "Сортировка",
      "market.sort.default": "По умолчанию",
      "market.sort.name": "По названию",
      "market.sort.newest": "Сначала новые",
      "market.filter.reset": "Сбросить фильтры",
      "market.filter.site": "Есть сайт",
      "market.filter.toggle": "Фильтры",
      "market.filterByAuthor": "Фильтр по автору",
      "market.filter.tagsMore": "Показать все теги",
      "market.filter.tagsLess": "Свернуть теги",
      "market.summary": "Всего компонентов: {count}",
      "market.summary.filtered": "Найдено: {count}",
      "market.empty.filtered": "Нет компонентов, подходящих под фильтры",
      "market.minSdkVersion": "Минимальная версия SDK",
      "market.submittedAt": "Дата отправки",

      "submit.title": "Добавить модуль",
      "submit.loginTitle": "Выберите способ входа",
      "submit.loginDesc":
        "Войдите, чтобы добавить свой модуль в экосистему ErisPulse",
      "submit.loginYunhu": "Yunhu",
      "submit.loginBtn": "Войти через GitHub",
      "submit.logout": "Выйти",
      "submit.type": "Тип",
      "submit.typeModule": "Модуль (Module)",
      "submit.typeAdapter": "Адаптер (Adapter)",
      "submit.name": "Название модуля",
      "submit.nameHint": "Буквы, цифры, подчёркивания, дефисы",
      "submit.package": "Имя пакета PyPI",
      "submit.packageHint": "Пакет должен быть опубликован на PyPI",
      "submit.description": "Описание",
      "submit.descriptionPlaceholder": "Краткое описание модуля...",
      "submit.author": "Автор",
      "submit.repository": "URL репозитория",
      "submit.minSdkVersion": "Мин. версия SDK",
      "submit.minSdkVersionAny": "Без ограничений",
      "submit.minSdkVersionHint": "Список берётся из актуальных версий ErisPulse на PyPI — минимальная поддерживаемая версия SDK",
      "submit.category": "Категория",
      "submit.categoryHint": "Показывается на карточке; теги можно задавать свободно",
      "submit.tags": "Теги",
      "submit.tagsHint": "Любые теги на любом языке — они не влияют на отправку",
      "submit.tagsCommon": "Частые теги:",
      "submit.categoryPlaceholder": "Выберите категорию",
      "submit.tagsPlaceholder": "Через запятую, например: инструмент,ИИ,парсер",
      "submit.submitBtn": "Добавить",
      "submit.validating": "Проверка...",
      "submit.submitting": "Отправка...",
      "submit.descTooShort": "Описание слишком короткое (минимум 10 символов)",
      "submit.pypiNotFound":
        "Пакет '{package}' не найден на PyPI. Сначала опубликуйте его.",
      "submit.alreadyExists":
        "Модуль '{name}' уже существует. Повторная отправка запрещена.",
      "submit.successTitle": "Отправлено!",
      "submit.successDesc":
        "Отправлено! Модуль добавлен в маркет (обновление кэша может занять некоторое время). Администратор проверит его позже.",
      "submit.submitAnother": "Отправить ещё",
      "submit.errorTitle": "Ошибка отправки",
      "submit.retryBtn": "Повторить",
      "submit.loginFailed": "Ошибка входа. Повторите попытку",
      "submit.loginSuccess": "Вход выполнен",
      "submit.logoutSuccess": "Вы вышли из аккаунта",
      "submit.oauthNotConfigured":
        "Вход через GitHub не настроен. Обратитесь к администратору",
      "submit.unknownError": "Неизвестная ошибка",

      "submit.tabSubmit": "Добавить",
      "submit.tabMyModules": "Мои модули",

      "manage.loading": "Загрузка...",
      "manage.empty": "Вы ещё не отправляли модули",
      "manage.cacheHint": "Новый модуль может появиться через несколько минут",
      "manage.loadFailed": "Ошибка загрузки. Повторите попытку",
      "manage.statusVerified": "Проверено",
      "manage.statusPending": "Ожидает проверки",
      "manage.delete": "Удалить",
      "manage.edit": "Редактировать",
      "manage.saveEdit": "Сохранить",
      "manage.confirmDelete":
        "Вы уверены, что хотите удалить модуль {name}? Это нельзя отменить!",
      "manage.successDelete": "Модуль удалён",
      "manage.failed": "Операция не удалась. Повторите попытку",

      "docs.title": "Документация",
      "docs.welcome": "Добро пожаловать в ErisPulse",
      "docs.welcomeShort": "Добро пожаловать",
      "docs.welcome.desc":
        "ErisPulse — расширяемый мультиплатформенный фреймворк обработки сообщений. Подключайтесь к Yunhu, Telegram, QQ через адаптеры и расширяйте возможности через гибкую модульную систему.",
      "docs.welcome.hint":
        "Выберите категорию в боковой панели или начните с «Быстрого старта», чтобы запустить первого бота за 5 минут.",
      "docs.edit": "Редактировать страницу",
      "docs.share": "Поделиться",
      "docs.loading": "Загрузка документа...",
      "docs.loadFailed": "Не удалось загрузить документ",
      "docs.loadIndexFailed": "Не удалось загрузить индекс документов",
      "docs.searchTrigger": "Поиск в документации...",
      "docs.searchPlaceholder": "Поиск в документации...",
      "docs.searchHint": "<kbd>ESC</kbd> закрыть · <kbd>↑↓</kbd> навигация",
      "docs.searchEmpty": "Введите ключевые слова для поиска",
      "docs.noResults": "Документы не найдены",
      "docs.searchResults": "Результаты поиска",
      "docs.searchIndexLoading": "Загрузка поискового индекса...",
      "docs.backToCategories": "К категориям",
      "docs.backToDocs": "К документации",
      "docs.toc": "Содержание",
      "docs.copyCode": "Копировать код", "docs.copyFailed": "Не удалось скопировать", "emote.nightMode": "Ночной режим", "docs.feedback.sorry": "Жаль, что не помогло", "docs.backToTop": "Наверх", "docs.feedback.title": "Была ли эта страница полезной?", "docs.feedback.up": "Полезно", "docs.feedback.down": "Не полезно", "docs.feedback.thanks": "Спасибо за отзыв!", "docs.feedback.sending": "Отправка…", "docs.feedback.pick": "Сначала выберите «Полезно» или «Не полезно»", "docs.feedback.comment": "Что стоит пояснить подробнее (необязательно)", "docs.feedback.send": "Отправить", "docs.feedback.helpful": "{n} чел. считают страницу полезной", "docs.feedback.failed": "Не удалось отправить отзыв, попробуйте позже", "docs.needHelp": "Не нашли ответ?", "docs.askCommunity": "Спросить в сообществе", "docs.reportIssue": "Сообщить об ошибке", "docs.onThisPage": "На этой странице", "market.badgeNew": "NEW", "docs.missingTitle": "Страница не существует", "docs.missingHint": "Ссылка могла устареть или содержать опечатку. Откройте раздел из бокового меню или сообщите о неработающей ссылке.", "about.privacyNote": "Сайт анонимно собирает оценки документации и поисковые запросы (без личных данных) — только для улучшения материалов.", "market.authorChipMulti": "{name} +{n}", "market.filter.authors": "Авторы", "settings.network": "Доступ к GitHub", "settings.proxyMirror": "Зеркало (рекомендуется)", "settings.proxyDirect": "Напрямую", "settings.proxyCustom": "Свой", "settings.proxyCustomPlaceholder": "https://your-mirror.example/", "settings.networkDesc": "Документация, индекс модулей и README загружаются с GitHub. Если зеркало недоступно, выберите прямое подключение или своё зеркало.", "settings.proxyTest": "Проверить соединение", "settings.proxyTesting": "Проверка…", "settings.proxyOk": "Соединение OK · {ms} мс", "settings.proxyFail": "Ошибка — попробуйте другой источник", "settings.group.appearance": "Внешний вид", "settings.group.nav": "Навигация", "settings.group.network": "Сеть", "settings.group.cache": "Кэш", "settings.theme": "Тема", "settings.themeDesc": "Как в системе или светлая/тёмная", "settings.theme.auto": "Системная", "settings.theme.light": "Светлая", "settings.theme.dark": "Тёмная", "settings.proxyTestDesc": "Загрузить конфиг через текущий источник", "settings.cacheStatsLabel": "Локальный кэш", "settings.cacheStats": "{n} стр. · ~{size} МБ", "settings.cacheStatsEmpty": "Кэша пока нет", "about.discussions": "Обсуждения", "about.eco": "Экосистема", "about.eco.workbenchDesc": "профиль и отправка", "about.eco.marketDesc": "установка в один клик", "about.eco.domains": "домены модулей", "about.eco.img": "хостинг изображений", "about.eco.demo": "демо", "about.sponsorAria": "Поддержать ErisPulse", "about.privacyNoteTitle": "Приватность",
      "docs.linkCopied": "Ссылка скопирована в буфер обмена",
      "docs.linkCopyFailed": "Не удалось скопировать. Скопируйте ссылку вручную",
      "docs.linkWarning":
        'Подсказка: ссылка "{link}" ещё не адаптирована для навигации по сайту. Используйте боковую панель.',
      "docs.docLoaded": "Документ загружен",
      "docs.keywordLocated": 'Найдено: "{keyword}"',
      "docs.keywordNotFound": "Содержимое не найдено",
      "docs.prev": "Назад",
      "docs.next": "Далее",
      "docs.updatedAgo": "Обновлено {time}",
      "docs.noDoc": "Запрашиваемый документ не существует",
      "docs.forbidden": "Доступ запрещён",
      "docs.serverError": "Внутренняя ошибка сервера. Повторите попытку позже",
      "docs.networkError": "Ошибка сетевого подключения",
      "docs.networkHint": "Проверьте сетевое подключение и повторите попытку",
      "docs.rateLimit": "Превышен лимит запросов GitHub API",
      "docs.rateLimitHint":
        "Подождите 1 час или используйте личный токен GitHub",
      "docs.retryHint":
        "Проверьте сетевое подключение или повторите попытку позже",
      "docs.loadingModuleDoc": "Загрузка документации...",

      "settings.title": "Персонализация",
      "settings.subtitle": "Настройте ErisPulse под себя",
      "settings.animations": "Анимации",
      "settings.animationsToggle": "Включить анимации",
      "settings.animationsDesc":
        "Управление анимациями переходов и интерактивными эффектами",
      "settings.content": "Настройки контента",
      "settings.compact": "Компактный макет",
      "settings.compactDesc":
        "Уменьшить отступы для отображения большего контента",
      "settings.lineNumbers": "Показать номера строк",
      "settings.lineNumbersDesc": "Отображать номера строк в блоках кода",
      "settings.nav": "Навигация",
      "settings.stickyNav": "Фиксированная навигация",
      "settings.stickyNavDesc":
        "Панель навигации остаётся видимой при прокрутке",
      "settings.reset": "Сбросить настройки",
      "settings.resetBtn": "Сбросить все настройки",
      "settings.resetDesc": "Восстановить все настройки по умолчанию",
      "settings.resetConfirm":
        "Вы уверены, что хотите сбросить все настройки? Все параметры вернутся к значениям по умолчанию.",

      // Офлайн-кэш документов
      "settings.docsCache": "Офлайн-кэш документов",
      "settings.manageDocsCache": "Управление кэшем",
      "settings.docsCacheManageTitle": "Управление кэшем документов",
      "settings.docsCacheManageDesc":
        "Просмотр и очистка кэша документов для каждого языка. «Скачать все документы текущего языка» добавит или обновит текущий язык в полном офлайн-кэше.",
      "settings.offlineFirst": "Офлайн-приоритет",
      "settings.offlineFirstDesc":
        "Если включено, сначала используется локальный кэш, а сеть — только при отсутствии кэша. В офлайне кэш используется и не очищается.",
      "settings.offlineFirstOn":
        "Включено: приоритет локального кэша, меньше сетевых запросов",
      "settings.offlineFirstOff":
        "Выключено: при каждом посещении документы загружаются из сети",
      "settings.downloadAll": "Скачать все документы текущего языка",
      "settings.clearDocsCache": "Очистить кэш текущего языка",
      "settings.clearAllDocsCache": "Очистить весь кэш",
      "settings.docsCacheClearAllConfirm":
        "Удалить кэш документов для всех языков?",
      "settings.docsCacheAllCleared": "Весь кэш документов очищен",
      "settings.docsCacheLangCleared": "Кэш документов {lang} очищен",
      "settings.docsCacheClearLang": "Очистить",
      "settings.docsCacheDownloadLang": "Скачать/обновить",
      "settings.docsCacheCurrentLang": "Текущий язык",
      "settings.docsCacheNoVersion": "Версия не записана",
      "settings.docsCacheNeedIndex":
        "Индекс документов ещё не загружен, попробуйте позже",
      "settings.docsCacheOfflineDownload": "Вы офлайн, загрузка невозможна",
      "settings.docsCacheProgress": "Загрузка... {done}/{total}",
      "settings.docsCacheDownloaded":
        "Загружено документов: {success}, неудачно: {failed}",
      "settings.docsCacheCleared": "Кэш документов очищен",
      "settings.docsCacheVersion": " (v{version})",
      "settings.docsCacheLocalized":
        "Этот язык полностью локализован{version}, {count} документов",
      "settings.docsCachePartial": "В кэше {count} документов",
      "settings.docsCacheEmpty": "Документы ещё не кэшированы",
      "settings.docsCacheFetchingVersion": "Получение информации о версии...",
      "settings.docsCacheUpdateAvailable":
        "Документы обновлены: {old} → {new}. Рекомендуется загрузить заново.",
      "settings.docsCacheUpdateToast":
        "Документы обновлены ({old} → {new}). Рекомендуется загрузить заново.",
      "settings.docsCacheGoUpdate": "Обновить",

      "about.contributors": "Спасибо нашим контрибьюторам",
      "about.contributorsDesc":
        "Благодарим этих прекрасных разработчиков за их вклад в проект",
      "about.friendLinks": "Дружественные ссылки",
      "about.friendLinksDesc":
        "Рекомендуемые технические ресурсы и материалы для разработки",
      "about.deps": "Благодарность зависимостям",
      "about.depsDesc":
        "ErisPulse стоит на плечах этих прекрасных open-source проектов",
      "about.copyright": "Авторские права",
      "about.copyrightText":
        "ErisPulse распространяется под лицензией MIT, разрешающей свободное распространение и модификацию.",

      "footer.home": "Главная проекта",
      "footer.docs": "Документация",
      "footer.contribute": "Вклад и разработка",
      "footer.issue": "Сообщить об Issue",
      "footer.pr": "Отправить PR",
      "footer.discussions": "Обсуждения",
      "footer.social": "Социальные сети",
      "footer.copyright": "Лицензия：MIT",

      "modal.moduleDetail": "Подробности модуля",
      "modal.tags": "Теги",
      "modal.repoInfo": "Репозиторий",
      "modal.viewSource": "Исходный код",
      "modal.loadDocFailed": "Не удалось загрузить документацию",

      "common.loading": "Загрузка...",
      "common.noData": "Нет данных",
      "common.langSwitched": "Переключено на {name}",
      "common.langSwitchFailed":
        "Не удалось переключить язык. Повторите попытку",
      "common.onlineRestored": "Сеть восстановлена",
      "common.offlineMode": "Офлайн-режим: используется локальный кэш",
      "common.copyFailed": "Не удалось скопировать. Скопируйте вручную",

      "banner.text":
        "Знаете ли вы? ErisPulse поддерживает полный рабочий процесс Vibe Coding",
      "banner.link": "Подробнее",
      "banner.slides": [
        {
          icon: "fa-wand-magic-sparkles",
          text: "ErisPulse поддерживает полный рабочий процесс Vibe Coding — ИИ генерирует готовые модули",
          link: "#docs/ai-support/README.md",
        },
        {
          icon: "fa-plug",
          text: "Подключите MCP-сервер, чтобы Claude / Cursor могли обращаться к документации ErisPulse прямо во время кодинга",
          link: "#docs/ai-support/README.md",
        },
        {
          icon: "fa-paper-plane",
          text: "SendDSL стал мощнее: правила Hook, Retry, Timeout, Priority и режим Build для массовой отправки",
          link: "#docs/developer-guide/adapters/send-dsl.md",
        },
        {
          icon: "fa-puzzle-piece",
          text: "Проще разрабатывать модули: декларативная конфигурация ConfigClass, метаданные get_meta и триггеры activate_on",
          link: "#docs/developer-guide/modules/getting-started.md",
        },
        {
          icon: "fa-comments",
          text: "Тонкий контроль событий: единые переопределения, семантика claim / stop и regex в wait_reply",
          link: "#docs/getting-started/event-handling.md",
        },
        {
          icon: "fa-shield-halved",
          text: "Единая система scope: гибкое управление доступностью по модулям, идентификаторам и исходящим действиям",
          link: "#docs/advanced/scope.md",
        },
        {
          icon: "fa-globe",
          text: "Единый формат событий OneBot12 — одна кодовая база для Yunhu, Telegram, QQ и других платформ",
          link: "#docs/platform-guide/README.md",
        },
      ],

      "time.yearsAgo": "{n} г. назад",
      "time.monthsAgo": "{n} мес. назад",
      "time.daysAgo": "{n} дн. назад",
      "time.hoursAgo": "{n} ч. назад",
      "time.minutesAgo": "{n} мин. назад",
      "time.secondsAgo": "{n} сек. назад",

      "install.btn": "Установить",
      "install.title": "Быстрая установка",
      "install.desc":
        "Автоматическое определение среды и выбор лучшего способа установки",
      "install.hint":
        "Поддержка Docker, Python, uv и других способов установки",
      "install.android.download": "Скачать Android-лаунчер",
      "install.android.note":
        "Лаунчер ErisPulse App: без root и Termux, полноценный runtime на борту — запускайте бота прямо на телефоне",
      "install.copied": "Скопировано!",
      "install.winCmd":
        "irm https://get.erisdev.com/install.ps1 -OutFile install.ps1; powershell -ExecutionPolicy Bypass -File install.ps1",
      "install.unixCmd":
        "curl -fsSL https://get.erisdev.com/install.sh -o install.sh && chmod +x install.sh && ./install.sh",
    },
  };

  // ==================== 核心方法 ====================

  /**
   * 获取翻译文本
   * @param {string} key - 翻译键
   * @param {Object} params - 替换参数，如 { name: 'xxx', n: 5 }
   * @returns {string}
   */
  function t(key, params) {
    const lang = currentLang;
    let text =
      (messages[lang] && messages[lang][key]) ||
      (messages["zh-CN"] && messages["zh-CN"][key]) ||
      key;

    if (params) {
      Object.keys(params).forEach((k) => {
        text = text.replace(new RegExp(`\\{${k}\\}`, "g"), params[k]);
      });
    }

    return text;
  }

  /**
   * 获取当前语言
   */
  function getLang() {
    return currentLang;
  }

  /**
   * 设置语言并更新所有 UI
   * @param {string} lang - 语言代码
   * @param {boolean} syncDocs - 是否同步文档语言
   */
  function setLang(lang, syncDocs = true) {
    if (!messages[lang]) {
      console.warn(`不支持的语言: ${lang}`);
      return;
    }

    currentLang = lang;
    localStorage.setItem(STORAGE_KEY, lang);

    // 更新 HTML lang 属性
    const langMap = {
      "zh-CN": "zh-CN",
      en: "en",
      "zh-TW": "zh-TW",
      ja: "ja",
      ru: "ru",
    };
    document.documentElement.lang = langMap[lang] || lang;

    // 更新所有全局语言切换器的选中状态
    document.querySelectorAll(".global-lang-select").forEach((select) => {
      select.value = lang;
    });

    // 同步文档语言
    if (syncDocs) {
      localStorage.setItem("erispulse-docs-lang", lang);
    }

    // 更新所有带 data-i18n 属性的元素
    applyTranslations();

    // 通知动态渲染模块（社区列表、首页数据条等）按新语言重渲染
    document.dispatchEvent(new CustomEvent("erispulse-lang-changed"));

    return true;
  }

  /**
   * 应用翻译到所有带 data-i18n 属性的元素
   */
  function applyTranslations() {
    // 文本内容
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      el.textContent = t(key);

      // 代码块文本替换后需要重新高亮
      if (el.tagName === "CODE" && typeof Prism !== "undefined") {
        Prism.highlightElement(el);
      }
    });

    // placeholder 属性
    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const key = el.getAttribute("data-i18n-placeholder");
      el.placeholder = t(key);
    });

    // title 属性
    document.querySelectorAll("[data-i18n-title]").forEach((el) => {
      const key = el.getAttribute("data-i18n-title");
      el.title = t(key);
    });

    // aria-label 属性
    document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
      const key = el.getAttribute("data-i18n-aria");
      el.setAttribute("aria-label", t(key));
    });

    // innerHTML 属性（用于渲染 Markdown 等含 HTML 的翻译）
    document.querySelectorAll("[data-i18n-html]").forEach((el) => {
      const key = el.getAttribute("data-i18n-html");
      el.innerHTML = t(key);
    });
  }

  /**
   * 获取语言显示名称
   */
  function getLanguageName(lang) {
    const names = {
      "zh-CN": "简体中文",
      en: "English",
      "zh-TW": "繁體中文",
      ja: "日本語",
      ru: "Русский",
    };
    return names[lang] || lang;
  }

  /**
   * 获取支持的语言列表
   */
  function getSupportedLanguages() {
    return [
      { code: "zh-CN", name: "简体中文" },
      { code: "en", name: "English" },
      { code: "zh-TW", name: "繁體中文" },
      { code: "ja", name: "日本語" },
      { code: "ru", name: "Русский" },
    ];
  }

  /**
   * 初始化（在 DOMContentLoaded 时调用）
   */
  function init() {
    // 同步 localStorage
    localStorage.setItem("erispulse-docs-lang", currentLang);

    // 应用翻译
    applyTranslations();

    // 设置 HTML lang
    document.documentElement.lang = currentLang;
  }

  // 公共 API
  return {
    t,
    getLang,
    setLang,
    applyTranslations,
    getLanguageName,
    getSupportedLanguages,
    init,
    STORAGE_KEY,
  };
})();
