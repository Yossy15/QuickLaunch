import { app, BrowserWindow, ipcMain } from 'electron';
import path from 'node:path';
import started from 'electron-squirrel-startup';
import { IPC_CHANNELS } from '../shared/ipc-channels';
import { registerAppIpc } from './ipc';
import { registerHotkey, unregisterHotkey } from './hotkeys';
import {
  applyOverlayChrome,
  configureOverlay,
  registerOverlayIpc,
  showOverlay,
} from './overlay';
import { SettingsService } from './services/settings-service';
import { createTray } from './tray';

// Handle creating/removing shortcuts on Windows when installing/uninstalling.
if (started) {
  app.quit();
}

const gotSingleInstanceLock = app.requestSingleInstanceLock();

if (!gotSingleInstanceLock) {
  app.quit();
} else {
  let settingsWindow: BrowserWindow | null = null;

  const showSettings = () => {
    if (settingsWindow && !settingsWindow.isDestroyed()) {
      if (settingsWindow.isMinimized()) settingsWindow.restore();
      settingsWindow.show();
      settingsWindow.focus();
      return;
    }
    settingsWindow = new BrowserWindow({
      width: 800,
      height: 600,
      webPreferences: {
        preload: path.join(__dirname, 'preload.cjs'),
        contextIsolation: true,
        nodeIntegration: false,
        sandbox: true,
      },
    });
    settingsWindow.on('closed', () => {
      settingsWindow = null;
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

  app.on('second-instance', () => {
    if (settingsWindow && !settingsWindow.isDestroyed()) {
      showSettings();
    } else {
      showOverlay();
    }
  });

  app.whenReady().then(() => {
    const settings = new SettingsService(app.getPath('userData'));
    settings.onChange = () => {
      applyOverlayChrome();
      for (const win of BrowserWindow.getAllWindows()) {
        if (!win.isDestroyed()) {
          win.webContents.send(IPC_CHANNELS.settingsChanged);
        }
      }
    };
    configureOverlay(settings);
    registerAppIpc(settings);
    registerOverlayIpc(ipcMain);
    registerHotkey(settings.get().hotkey.toggleOverlay);
    createTray({
      showOverlay,
      showSettings,
      quit: () => app.quit(),
    });
  });
}

app.on('will-quit', () => {
  unregisterHotkey();
});
