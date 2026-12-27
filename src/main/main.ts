import { app, BrowserWindow, ipcMain } from 'electron';
import path from 'node:path';
import started from 'electron-squirrel-startup';
import { registerAppIpc } from './ipc';
import { registerOverlayIpc } from './overlay';
import { registerHotkey, unregisterHotkey } from './hotkeys';
import { SettingsService } from './services/settings-service';

// Handle creating/removing shortcuts on Windows when installing/uninstalling.
if (started) {
  app.quit();
}

const gotSingleInstanceLock = app.requestSingleInstanceLock();

if (!gotSingleInstanceLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    const [window] = BrowserWindow.getAllWindows();
    if (!window) return;
    if (window.isMinimized()) window.restore();
    window.focus();
  });

  const createSettingsWindow = () => {
    const settingsWindow = new BrowserWindow({
      width: 800,
      height: 600,
      webPreferences: {
        preload: path.join(__dirname, 'preload.cjs'),
        contextIsolation: true,
        nodeIntegration: false,
        sandbox: true,
      },
    });

    if (MAIN_WINDOW_VITE_DEV_SERVER_URL) {
      settingsWindow.loadURL(MAIN_WINDOW_VITE_DEV_SERVER_URL);
      settingsWindow.webContents.openDevTools();
    } else {
      settingsWindow.loadFile(
        path.join(__dirname, `../renderer/${MAIN_WINDOW_VITE_NAME}/index.html`),
      );
    }
  };

  app.whenReady().then(() => {
    const settings = new SettingsService(app.getPath('userData'));
    registerAppIpc(settings);
    registerOverlayIpc(ipcMain);
    registerHotkey(settings.get().hotkey.toggleOverlay);
    createSettingsWindow();

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        createSettingsWindow();
      }
    });
  });
}

app.on('will-quit', () => {
  unregisterHotkey();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
