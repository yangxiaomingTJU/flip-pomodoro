# 🕐 翻钟 + 番茄钟

基于 Electron 的桌面时钟应用，融合经典翻牌动画时钟与番茄工作法计时器。

## 功能

**翻钟模式**
- 小时 + 分钟翻牌动画显示（HH:MM）
- CSS 3D perspective 翻牌动画效果
- 支持 12/24 小时制切换
- 冒号每秒闪烁

**番茄钟模式**
- 25 分钟专注计时
- 5 分钟短休息 / 15 分钟长休息（每 4 个番茄一次长休）
- 开始 / 暂停 / 重置
- 倒计时结束系统通知 + 提示音（Web Audio API）

**系统托盘**
- 托盘图标右键菜单：显示/隐藏窗口、始终置顶、退出
- 双击托盘图标恢复窗口
- 关闭按钮最小化到托盘

## 使用

```bash
npm install
npm start
```

## 技术栈

- **Electron** — 桌面应用框架
- **原生 HTML/CSS/JS** — 纯前端，无框架依赖
- **CSS 3D Transform** — 翻牌动画效果
- **Web Audio API** — 提示音生成（无需外部音频文件）

## 配色

浅色主题，玫红强调色，暖色渐变翻牌卡片。配色源自参考图片。

## 项目结构

```
├── main.js               # Electron 主进程（窗口管理、托盘、IPC）
├── preload.js            # 安全桥接（contextBridge）
├── renderer/
│   ├── index.html        # 主页面
│   ├── styles.css        # 全局样式 + 翻牌动画
│   ├── clock.js          # 翻钟逻辑
│   ├── pomodoro.js       # 番茄钟逻辑
│   └── tray-menu.js      # Tab 切换 + 窗口控制
└── package.json
```
