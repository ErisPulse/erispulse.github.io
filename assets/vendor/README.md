# 本地第三方依赖

由页面直接加载的第三方库副本，来源为 cdnjs 对应版本的官方发布文件：

| 目录 | 库 | 版本 | 许可证 |
| --- | --- | --- | --- |
| `fontawesome/` | Font Awesome Free | 6.4.0 | 图标 CC BY 4.0；字体 SIL OFL 1.1；代码 MIT |
| `marked/` | marked | 4.3.0 | MIT |
| `dompurify/` | DOMPurify | 3.2.6 | Apache-2.0 / MPL-2.0 |
| `prism/` | Prism | 1.29.0 | MIT |

`fontawesome/` 仅包含 woff2 字体；`prism/components/` 为文档常用语法组件，由 Prism autoloader 按需加载。
