const { app, BrowserWindow, dialog, ipcMain, shell } = require('electron');
const path = require('path');
const { autoUpdater } = require('electron-updater');

let win;

// Only one Loomwright at a time: opening it again brings the existing window forward.
const gotLock = app.requestSingleInstanceLock();
if (!gotLock) { app.quit(); }
app.on('second-instance', () => {
  if (win && !win.isDestroyed()) { if (win.isMinimized()) win.restore(); win.focus(); }
});
const send = (state, extra) => {
  if (win && !win.isDestroyed()) win.webContents.send('lw:status', Object.assign({ state }, extra));
};

function createWindow() {
  win = new BrowserWindow({
    width: 1400, height: 900, minWidth: 900, minHeight: 600,
    backgroundColor: '#080d15', autoHideMenuBar: true,
    webPreferences: { contextIsolation: true, preload: path.join(__dirname, 'preload.js') }
  });
  win.removeMenu();
  // Show the version in the title bar so you can confirm updates landed.
  win.on('page-title-updated', e => e.preventDefault());
  win.setTitle('Loomwright ' + app.getVersion());
  // Web links written inside Chronicles open in the normal browser, never inside the app window.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^(https?:|mailto:)/i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (e, url) => {
    if (!/^file:/i.test(url)) { e.preventDefault(); if (/^(https?:|mailto:)/i.test(url)) shell.openExternal(url); }
  });
  win.loadFile('index.html');
}

function setupUpdates() {
  ipcMain.handle('lw:version', () => app.getVersion());
  ipcMain.handle('lw:check', () => {
    if (!app.isPackaged) { send('dev'); return; }
    autoUpdater.checkForUpdates().catch(() => send('error'));
  });
  ipcMain.handle('lw:restart', () => autoUpdater.quitAndInstall());
  // Empties temporary files only (never worlds or pictures, which live in local storage and IndexedDB).
  ipcMain.handle('lw:clearCache', async () => {
    const ses = win.webContents.session;
    await ses.clearCache();
    try { await ses.clearCodeCaches({}); } catch (e) {}
    try { await ses.clearStorageData({ storages: ['shadercache', 'cachestorage', 'serviceworkers'] }); } catch (e) {}
    return true;
  });

  autoUpdater.on('checking-for-update', () => send('checking'));
  autoUpdater.on('update-available', i => send('found', { version: i.version }));
  autoUpdater.on('update-not-available', () => send('none'));
  autoUpdater.on('download-progress', p => send('progress', { percent: p.percent }));
  autoUpdater.on('error', () => send('error'));
  autoUpdater.on('update-downloaded', info => {
    send('ready', { version: info.version });
    dialog.showMessageBox(win, {
      type: 'info', buttons: ['Restart now', 'Later'], defaultId: 0, cancelId: 1,
      title: 'Update ready',
      message: 'Loomwright ' + info.version + ' is ready to install.',
      detail: 'Restart to finish updating. Your worlds are kept.'
    }).then(r => { if (r.response === 0) autoUpdater.quitAndInstall(); });
  });

  if (app.isPackaged) autoUpdater.checkForUpdates().catch(() => {});
}

app.whenReady().then(() => {
  if (!gotLock) return;
  createWindow();
  setupUpdates();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
