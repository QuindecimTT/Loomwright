const { contextBridge, ipcRenderer } = require('electron');

// A small, safe bridge so the settings page can talk to the app's updater.
contextBridge.exposeInMainWorld('loomwright', {
  version: () => ipcRenderer.invoke('lw:version'),
  check: () => ipcRenderer.invoke('lw:check'),
  restart: () => ipcRenderer.invoke('lw:restart'),
  clearCache: () => ipcRenderer.invoke('lw:clearCache'),
  onStatus: cb => ipcRenderer.on('lw:status', (_e, s) => cb(s))
});
