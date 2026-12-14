// Glimmertief – Electron-Hauptprozess
const { app, BrowserWindow, ipcMain, Menu } = require('electron');
const path = require('path');

let win = null;

function createWindow() {
  win = new BrowserWindow({
    width: 1280,
    height: 720,
    minWidth: 640,
    minHeight: 360,
    backgroundColor: '#040407',
    title: 'Glimmertief',
    icon: path.join(__dirname, 'build', 'icon.png'),
    autoHideMenuBar: true,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      backgroundThrottling: false
    }
  });
  Menu.setApplicationMenu(null);
  win.loadFile(path.join(__dirname, 'src', 'index.html'));
  win.once('ready-to-show', () => { win.show(); win.focus(); });

  // F11 = Vollbild, Alt+Enter = Vollbild, F12 = Entwicklerwerkzeuge (nur im Testmodus)
  win.webContents.on('before-input-event', (e, input) => {
    if (input.type !== 'keyDown') return;
    if (input.key === 'F11' || (input.alt && input.key === 'Enter')) {
      win.setFullScreen(!win.isFullScreen());
      e.preventDefault();
    }
    if (input.key === 'F12' && !app.isPackaged) win.webContents.toggleDevTools();
  });
}

ipcMain.on('app:version', (e) => { e.returnValue = app.getVersion(); });
ipcMain.on('app:quit', () => app.quit());
ipcMain.on('app:fullscreen', () => { if (win) win.setFullScreen(!win.isFullScreen()); });
ipcMain.handle('app:isFullscreen', () => (win ? win.isFullScreen() : false));

app.whenReady().then(createWindow);
app.on('window-all-closed', () => app.quit());
