# DSH ChatGPT Connect · 简体中文

[English](../README.md) · [한국어](ko.md) · [简体中文](zh-Hans.md) · [हिन्दी](hi.md) · [Español](es.md) · [Français](fr.md) · [兼容性](compatibility.md) · [更新日志](../CHANGELOG.md) · [贡献指南](../CONTRIBUTING.md)

按配置（profile）将 ChatGPT 账号连接到 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness)（DSH），支持浏览器 OAuth 登录、模型自动发现、流式响应、工具调用、图片附件以及可选的 Advisor 模式。

当前版本：`v0.51.0`（`@0disoft/dsh-chatgpt-connect`，MIT）。本项目与 OpenAI 或 DeepSeek 无关。

## 功能概览

- **多账号配置** — 通过 `default` 或自定义本地 ID 注册多个 ChatGPT 账号，凭据保存在系统密钥环中。
- **模型发现与预设** — 6 小时缓存与手动同步；支持收藏筛选、最多 32 个预设、上下文与推理强度覆盖以及响应/工具检查。
- **无状态流式响应与工具** — 向 OpenAI Responses 接口发送无状态 SSE 请求，支持 Harness 原生模式和 PTC（`run_code`）模式。
- **图片附件** — 为声明支持 `image` 输入的模型发送内联 PNG、JPEG 或 WebP 图片（每次最多 8 张、base64 总计 16 MiB、编码前单张 4 MiB、最长边 2048 px）。
- **Advisor 模式** — 可选单/双只读审查模型（支持外部 Harness 提供商），在设计、诊断、编辑后和 `/advise` 咨询阶段提供反馈，附带每日预算和历史记录。
- **本地用量与备份** — 在本地 SQLite 中统计最近 30 天（UTC）请求与 token，支持预算警告（50%/80%/100%）、JSON/CSV 导出和带预览与撤销的设置备份/恢复。
- **多语言界面与 CLI** — 支持 `en`、`ko`、`zh-Hans`、`hi`、`es`、`fr`。

## 环境要求与兼容性

- **Node.js** `>=22.18`（CI 运行 Node 24 与 26）
- **系统密钥环** — 已解锁的 Secret Service（Linux）、凭据管理器（Windows）或钥匙串（macOS）
- **DeepSeek Harness** `>=0.2.2-rc.5`

| 状态 | DSH 版本 | 说明 |
| --- | --- | --- |
| 已验证 | `0.2.2-rc.5` | 已在 Ubuntu 本地和 CI 验证 |
| 实验性 | `0.3.0-alpha.1`、`0.3.0-rc.1`、`0.3.0-rc.2`、`0.3.0-rc.4` | 上游 API 可能变更 |
| 未验证 | 其他 `>=0.2.2-rc.5` | 允许安装，启动时检查所需 API |

自动化测试使用模拟 OpenAI 端点。实时 Business 登录和具体模型权限取决于工作区策略，目前尚未验证。Windows 上已使用 DSH `0.3.0-rc.4` 手动验证登录和套餐授权。详见 [compatibility.md](compatibility.md)。

## 安装与快速开始

npm 包名为 **`@0disoft/dsh-chatgpt-connect`**（无作用域的同名包属于其他项目）。

```sh
dsh plugin --profile demo add @0disoft/dsh-chatgpt-connect
```

也可以通过插件市场索引安装：启用 **Plugins → Experimental plugins → Custom plugin indexes**，添加 `https://raw.githubusercontent.com/0disoft/dsh-chatgpt-connect/main/market/index.json` 后安装 **ChatGPT Connect**；或从 [GitHub Releases](https://github.com/0disoft/dsh-chatgpt-connect/releases) 下载对应版本的 tarball 与 `SHA256SUMS` 并校验安装。

1. 重启目标配置，打开 **Settings → ChatGPT**，选择简体中文。
2. 完成浏览器登录并点击 **同步模型**。
3. 收藏要使用的模型，然后在对话的 **ChatGPT Connect** 下选择。内置 `openai-codex` 路由使用独立配置。

卸载前如需清除本地凭据，请先在设置中移除账号，再执行：

```sh
dsh plugin --profile demo remove @0disoft/dsh-chatgpt-connect
```

## Advisor 模式与常用命令

- 在对话中选择主模型，收藏审查模型后，通过输入框模型菜单或 **Settings → ChatGPT → Advisor Mode** 开启（默认关闭）。
- 审查前允许只读检查与检索工具；`Design and implementation`、`Smart`、`Manual only` 三种触发模式可在 **Advisor budget and usage** 中切换。
- 使用 `/advise [dual] [balanced|architect|reviewer|performance|devil] [问题]` 发起只读咨询；开启辅助审查模型后可并行运行 Dual Advisor 模式。
- 仅审查提交的内容。对于未确认的更改，请使用 `/advise`。可按相同的主供应商、模型及阶段比较最近 7 天或 30 天的记录。主供应商已知且评价达到 10 条时，可选择其他可用顾问并确认。未报告的结果不计为拒绝。

语言选择会保存在浏览器中；自动模式跟随 Harness，缺少语言包时回退到浏览器语言。CLI 按 `--lang`、`LC_ALL`、`LC_MESSAGES`、`LANG` 顺序选择语言。

```sh
dsh-chatgpt-connect compatibility [version]
dsh-chatgpt-connect doctor --json --lang zh-Hans
dsh-chatgpt-connect models
dsh-chatgpt-connect usage [--days 1|7|30] [--format json|csv]
dsh-chatgpt-connect backup <file> [--include-usage]
dsh-chatgpt-connect restore <file> [--only alias,favorites,models,presets,budget,advisor,usage] [--merge] [--apply] [--include-usage]
dsh-chatgpt-connect --help --lang zh-Hans
```

`doctor` 不执行推理；`test --model <id>` 消耗套餐请求（文本 1 次，`--tool` 最多 2 次）。本地用量仅统计本设备该账号通过插件发出的请求，不显示套餐余额。请勿分享令牌、授权链接或原始对话。

完整说明请参阅 [英文 README](../README.md) 与 [compatibility.md](compatibility.md)。
