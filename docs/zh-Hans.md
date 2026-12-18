# ChatGPT Connect · 简体中文

[English](../README.md) · [한국어](ko.md) · [简体中文](zh-Hans.md) · [हिन्दी](hi.md) · [Español](es.md) · [Français](fr.md)

## 安装与连接

ChatGPT Connect 为 DeepSeek Harness 添加独立的 ChatGPT 提供商。建议使用 DSH 0.2.2-rc.5，0.3.0-alpha.1, 0.3.0-rc.1, 0.3.0-rc.2 和 0.3.0-rc.4 为实验支持。先解锁系统密钥环，再将插件安装到测试配置中。

```sh
dsh plugin --profile demo add @0disoft/dsh-chatgpt-connect
```

1. 重启该配置，在设置中打开 ChatGPT，选择简体中文。
2. 点击“使用 ChatGPT 继续”，在浏览器中检查账号和工作区后授权。
3. 点击“同步模型”，在对话中选择 `chatgpt-connect` 下的模型。内置 `openai-codex` 有独立的登录配置。

诊断不会执行推理。响应测试将使用一次套餐请求，工具测试最多两次。可用模型取决于套餐和工作区策略。本地用量仅包含本设备上该账号通过插件发出的请求，不代表套餐余额。

## 语言与故障排查

浏览器会保存语言选择。自动模式跟随 Harness，缺少对应语言包时可使用浏览器语言。命令行优先使用 `--lang`，然后检查 `LC_ALL`、`LC_MESSAGES`、`LANG`。如无模型，请检查账号权限、运行诊断并重新同步。请勿分享令牌或授权链接。

```sh
dsh-chatgpt-connect doctor --lang zh-Hans
dsh-chatgpt-connect --help --lang zh-Hans
```
