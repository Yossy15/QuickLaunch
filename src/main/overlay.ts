import { BrowserWindow, screen } from 'electron';
import path from 'node:path';
import { IPC_CHANNELS } from '../shared/ipc-channels';
import { overlayContentSize } from '../shared/overlay-layout';
import type { SettingsService } from './services/settings-service';

let overlayWindow: BrowserWindow | null = null;
let settingsService: SettingsService | null = null;

const preloadPath = path.join(__dirname, 'preload.cjs');

export function configureOverlay(service: SettingsService): void {
  settingsService = service;
}

function enabledShortcutCount(): number {
  return (
    settingsService
      ?.get()
      .shortcuts.filter((s) => s.enabled).length ?? 0
  );
}

export function applyOverlayChrome(): void {
  const win = overlayWindow;
  const settings = settingsService?.get();
  if (!win || win.isDestroyed() || !settings) return;
  const { width, height } = overlayContentSize(
    settings,
    enabledShortcutCount(),
  );
  win.setContentSize(width, height);
  win.setOpacity(settings.overlay.opacity / 100);
}

export function createOverlayWindow(): BrowserWindow {
  if (overlayWindow && !overlayWindow.isDestroyed()) {
    return overlayWindow;
  }

  overlayWindow = new BrowserWindow({
    width: 480,
    height: 320,
    frame: false,
    transparent: true,
    backgroundColor: '#00000000',
    alwaysOnTop: true,
    skipTaskbar: true,
    resizable: false,
    show: false,
    webPreferences: {
      preload: preloadPath,
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  overlayWindow.on('blur', () => {
    if (settingsService?.get().overlay.closeOnOutsideClick) {
      hideOverlay();
    }
  });

  overlayWindow.on('closed', () => {
    overlayWindow = null;
  });

  if (MAIN_WINDOW_VITE_DEV_SERVER_URL) {
    overlayWindow.loadURL(`${MAIN_WINDOW_VITE_DEV_SERVER_URL}?view=overlay`);
  } else {
    overlayWindow.loadFile(
      path.join(__dirname, `../renderer/${MAIN_WINDOW_VITE_NAME}/index.html`),
      { search: '?view=overlay' },
    );
  }

  return overlayWindow;
}

export function showOverlay(): void {
  const win = createOverlayWindow();
  const settings = settingsService?.get();
  if (settings) {
    const { width, height } = overlayContentSize(
      settings,
      enabledShortcutCount(),
    );
    win.setContentSize(width, height);
    win.setOpacity(settings.overlay.opacity / 100);
  }
  const display = screen.getDisplayNearestPoint(screen.getCursorScreenPoint());
  const { x, y, width, height } = display.workArea;
  const [winWidth, winHeight] = win.getSize();
  win.setPosition(
    Math.round(x + (width - winWidth) / 2),
    Math.round(y + (height - winHeight) / 2),
  );
  win.show();
  win.focus();
}

export function hideOverlay(): void {
  if (overlayWindow && !overlayWindow.isDestroyed()) {
    overlayWindow.hide();
  }
}

export function toggleOverlay(): void {
  const win = overlayWindow;
  if (win && !win.isDestroyed() && win.isVisible()) {
    hideOverlay();
  } else {
    showOverlay();
  }
}

export function isOverlayWindow(win: BrowserWindow | null): boolean {
  return win !== null && win === overlayWindow;
}

export function registerOverlayIpc(ipcMain: Electron.IpcMain): void {
  ipcMain.on(IPC_CHANNELS.overlayHide, (event) => {
    const sender = BrowserWindow.fromWebContents(event.sender);
    if (isOverlayWindow(sender)) {
      hideOverlay();
    }
  });
}
