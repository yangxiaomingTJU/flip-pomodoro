const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  showNotification: (title, body) => ipcRenderer.invoke('show-notification', { title, body }),
  forceQuit: () => ipcRenderer.invoke('force-quit'),
  hideWindow: () => ipcRenderer.invoke('hide-window'),
});
