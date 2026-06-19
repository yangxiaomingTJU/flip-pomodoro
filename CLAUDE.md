# CLAUDE.md

指导 Claude Code（claude.ai/code）在此仓库中工作时使用。

## 命令

- `npm start` — 启动 Electron 应用
- `npm install` — 安装依赖（Electron）

## 架构

三层 Electron 应用，原生 HTML/CSS/JS（无前端框架）。

**main.js** — Electron 主进程。创建无边框、始终置顶窗口（440×240）。管理系统托盘（运行时绘制 16×16 时钟图标）、窗口生命周期（关闭→隐藏到托盘）、IPC 处理器（通知/退出/隐藏）。无菜单栏。

**preload.js** — 上下文桥接，通过 `window.electronAPI` 暴露三个 API：`showNotification`、`forceQuit`、`hideWindow`。启用 `contextIsolation: true`，禁止 nodeIntegration。

**renderer/** — 三个独立的 IIFE 模块（无 import）：
- `clock.js` — 翻牌动画时钟。每秒轮询，仅在数字变化时触发动画，支持 12/24 小时制切换。
- `pomodoro.js` — 番茄钟（25 分钟工作 / 5 分钟短休息 / 15 分钟长休息，每 4 个番茄一次长休）。`setInterval` 每秒 tick，使用 Web Audio API 播放提示音，通过 IPC 发送系统通知。暴露 `window.pomodoro`。
- `tray-menu.js` — Tab 切换模式、关闭按钮事件处理。通过添加/移除 `.hidden` class 切换显示。

**styles.css** — 全部样式及翻牌动画关键帧（`flipTop`/`flipBottom`）。配色来自参考图片：浅色背景（`#f0f0f0`）、玫红强调色（`#f06090`）、暖色渐变卡片（`#f0c0c0` → `#f09090` 系列）。

**关键细节：**
- 翻牌动画：上半部向下翻（rotateX 0→-90°，0.3s），下半部翻入（rotateX 90→0°，延迟 0.3s）。使用 `backface-visibility: hidden`。
- 托盘图标：运行时通过 RGBA 缓冲绘制生成（非图片文件）。
- 无数据库和持久化状态 — 全部数据在内存中，重启后重置。
