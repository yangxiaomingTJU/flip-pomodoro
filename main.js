const { app, BrowserWindow, Tray, Menu, ipcMain, Notification, nativeImage } = require('electron');
const path = require('path');

let mainWindow = null;
let tray = null;
let trayIcon = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 440,
    height: 240,
    minWidth: 320,
    minHeight: 180,
    frame: false,
    transparent: false,
    alwaysOnTop: true,
    resizable: true,
    skipTaskbar: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  mainWindow.loadFile(path.join(__dirname, 'renderer', 'index.html'));

  // 拦截关闭 → 隐藏到托盘
  mainWindow.on('close', (e) => {
    if (!app.isQuitting) {
      e.preventDefault();
      mainWindow.hide();
    }
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// 生成一个简单的时钟图标 RGBA buffer
function createIconCanvas(size) {
  const buf = Buffer.alloc(size * size * 4, 0);
  const cx = size / 2, cy = size / 2, r = size / 2 - 1;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = x - cx, dy = y - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const idx = (y * size + x) * 4;
      // 圆环
      if (dist >= r - 1.2 && dist <= r) {
        buf[idx] = 240; buf[idx + 1] = 96; buf[idx + 2] = 144; buf[idx + 3] = 255;
      }
      // 时针（向上）
      if (Math.abs(dx) < 0.8 && dy < 0 && dy > -r * 0.55) {
        buf[idx] = 240; buf[idx + 1] = 96; buf[idx + 2] = 144; buf[idx + 3] = 255;
      }
      // 分针（向右）
      if (Math.abs(dy) < 0.8 && dx > 0 && dx < r * 0.55) {
        buf[idx] = 240; buf[idx + 1] = 96; buf[idx + 2] = 144; buf[idx + 3] = 255;
      }
    }
  }
  return buf;
}

function createTray() {
  // 程序生成一个 16x16 简单时钟图标（白色圆环 + 指针）
  const size = 16;
  const canvas = createIconCanvas(size);
  const icon = nativeImage.createFromBuffer(canvas, { width: size, height: size });
  tray = new Tray(icon);

  const contextMenu = Menu.buildFromTemplate([
    {
      label: '显示 / 隐藏',
      click: () => {
        if (mainWindow.isVisible()) {
          mainWindow.hide();
        } else {
          mainWindow.show();
          mainWindow.focus();
        }
      },
    },
    { type: 'separator' },
    {
      label: '始终置顶',
      type: 'checkbox',
      checked: true,
      click: (menuItem) => {
        mainWindow.setAlwaysOnTop(menuItem.checked);
      },
    },
    { type: 'separator' },
    {
      label: '退出',
      click: () => {
        app.isQuitting = true;
        app.quit();
      },
    },
  ]);

  tray.setToolTip('翻钟');
  tray.setContextMenu(contextMenu);

  tray.on('double-click', () => {
    if (mainWindow) {
      mainWindow.show();
      mainWindow.focus();
    }
  });
}

// 渲染进程请求发送通知
ipcMain.handle('show-notification', (event, { title, body }) => {
  if (Notification.isSupported()) {
    new Notification({ title, body }).show();
  }
});

// 渲染进程请求关闭（真正退出）
ipcMain.handle('force-quit', () => {
  app.isQuitting = true;
  app.quit();
});

// 渲染进程请求隐藏窗口（最小化到托盘）
ipcMain.handle('hide-window', () => {
  if (mainWindow) {
    mainWindow.hide();
  }
});

app.whenReady().then(() => {
  createWindow();
  createTray();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (mainWindow === null) {
    createWindow();
  } else {
    mainWindow.show();
  }
});
