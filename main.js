const { app, BrowserWindow, screen } = require('electron');
const path = require('path');

function createWindow() {
  // Tall enough for the toolbar, word line, suggestions and all six rows of letters.
  const area = screen.getPrimaryDisplay().workAreaSize;
  const win = new BrowserWindow({
    width: Math.min(1200, area.width),
    height: Math.min(900, area.height),
    minWidth: 600,
    minHeight: 400,
    backgroundColor: '#000000',
    autoHideMenuBar: true,
    title: 'ScanSpeak',
    icon: path.join(__dirname, 'build', 'icon.ico'),
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });
  win.removeMenu();
  win.loadFile(path.join(__dirname, 'index.html'));
}

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
