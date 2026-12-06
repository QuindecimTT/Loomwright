const { app, BrowserWindow, dialog } = require('electron');
const { autoUpdater } = require('electron-updater');

let win;

function createWindow() {
  win = new BrowserWindow({
    width: 1400, height: 900, minWidth: 900, minHeight: 600,
    backgroundColor: '#080d15', autoHideMenuBar: true,
    webPreferences: { contextIsolation: true }
  });
  win.removeMenu();
  // Show the version in the title bar so you can confirm updates landed.
  win.on('page-title-updated', e => e.preventDefault());
  win.setTitle('Loomwright ' + app.getVersion());
  win.loadFile('index.html');
}

function setupUpdates() {
  if (!app.isPackaged) return; // only check when running the installed app
  autoUpdater.on('update-downloaded', info => {
    dialog.showMessageBox(win, {
      type: 'info', buttons: ['Restart now', 'Later'], defaultId: 0, cancelId: 1,
      title: 'Update ready',
      message: 'Loomwright ' + info.version + ' is ready to install.',
      detail: 'Restart to finish updating. Your worlds are kept.'
    }).then(r => { if (r.response === 0) autoUpdater.quitAndInstall(); });
  });
  autoUpdater.on('error', () => {}); // offline or no release yet: stay quiet
  autoUpdater.checkForUpdates().catch(() => {});
}

app.whenReady().then(() => {
  createWindow();
  setupUpdates();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
