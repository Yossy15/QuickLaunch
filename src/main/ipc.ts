import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { BrowserWindow, dialog, ipcMain } from 'electron';
import { IPC_CHANNELS } from '../shared/ipc-channels';
import {
  createShortcutPayloadSchema,
  deleteShortcutPayloadSchema,
  launchShortcutPayloadSchema,
  pickFilePayloadSchema,
  reorderShortcutsPayloadSchema,
  updateShortcutPayloadSchema,
} from '../shared/shortcut-payloads';
import { nextSortOrder, withSortOrder } from '../shared/shortcut-ops';
import { settingsSchema, type Shortcut } from '../shared/settings-schema';
import { applyOverlayChrome, hideOverlay } from './overlay';
import { registerHotkey } from './hotkeys';
import { launchShortcut } from './services/launcher';
import { describeTarget } from './services/target-info';
import { applyStartAtLogin } from './services/startup';
import { resolveShortcutIcon } from './services/icons';
import type { SettingsService } from './services/settings-service';

function isAppSender(event: Electron.IpcMainInvokeEvent): boolean {
  return BrowserWindow.fromWebContents(event.sender) !== null;
}

export function registerAppIpc(settings: SettingsService): void {
  ipcMain.handle(IPC_CHANNELS.appGetState, (event) => {
    if (!isAppSender(event)) return null;
    return settings.get();
  });

  ipcMain.handle(IPC_CHANNELS.shortcutsCreate, (event, payload) => {
    if (!isAppSender(event)) return null;
    const data = createShortcutPayloadSchema.parse(payload);
    const current = settings.get();
    const shortcut: Shortcut = {
      id: randomUUID(),
      name: data.name,
      enabled: data.enabled ?? true,
      sortOrder: nextSortOrder(current.shortcuts),
      icon: data.icon ?? { type: 'none', path: null },
      launch: data.launch,
    };
    settings.save({ ...current, shortcuts: [...current.shortcuts, shortcut] });
    return shortcut;
  });

  ipcMain.handle(IPC_CHANNELS.shortcutsUpdate, (event, payload) => {
    if (!isAppSender(event)) return null;
    const { id, patch } = updateShortcutPayloadSchema.parse(payload);
    const current = settings.get();
    const index = current.shortcuts.findIndex((s) => s.id === id);
    if (index === -1) return null;
    const updated = { ...current.shortcuts[index], ...patch };
    const shortcuts = [...current.shortcuts];
    shortcuts[index] = updated;
    settings.save({ ...current, shortcuts });
    return updated;
  });

  ipcMain.handle(IPC_CHANNELS.shortcutsDelete, (event, payload) => {
    if (!isAppSender(event)) return false;
    const { id } = deleteShortcutPayloadSchema.parse(payload);
    const current = settings.get();
    const shortcuts = current.shortcuts.filter((s) => s.id !== id);
    if (shortcuts.length === current.shortcuts.length) return false;
    settings.save({ ...current, shortcuts });
    return true;
  });

  ipcMain.handle(IPC_CHANNELS.shortcutsReorder, (event, payload) => {
    if (!isAppSender(event)) return false;
    const { ids } = reorderShortcutsPayloadSchema.parse(payload);
    const current = settings.get();
    settings.save({
      ...current,
      shortcuts: withSortOrder(current.shortcuts, ids),
    });
    return true;
  });

  ipcMain.handle(IPC_CHANNELS.shortcutLaunch, async (event, payload) => {
    if (!isAppSender(event)) return { ok: false, error: 'Unauthorized' };
    const { id } = launchShortcutPayloadSchema.parse(payload);
    const shortcut = settings.get().shortcuts.find((s) => s.id === id);
    if (!shortcut) return { ok: false, error: 'Shortcut not found' };
    const result = await launchShortcut(shortcut);
    if (result.ok && settings.get().overlay.closeAfterLaunch) {
      hideOverlay();
    }
    return result;
  });

  ipcMain.handle(IPC_CHANNELS.hotkeySet, (event, payload) => {
    if (!isAppSender(event)) return { ok: false, error: 'Unauthorized' };
    const accelerator = z.string().min(1).parse(payload);
    const current = settings.get();
    const previous = current.hotkey.toggleOverlay;
    if (accelerator === previous) return { ok: true };

    if (!registerHotkey(accelerator)) {
      registerHotkey(previous);
      return { ok: false, error: 'Hotkey is already in use or invalid' };
    }
    try {
      settings.save({
        ...settings.get(),
        hotkey: { toggleOverlay: accelerator },
      });
    } catch {
      registerHotkey(previous);
      return { ok: false, error: 'Failed to save settings' };
    }
    return { ok: true };
  });

  ipcMain.handle(IPC_CHANNELS.startupSet, (event, payload) => {
    if (!isAppSender(event)) return { ok: false, error: 'Unauthorized' };
    const enabled = z.boolean().parse(payload);
    const result = applyStartAtLogin(enabled);
    if (result.ok) {
      try {
        settings.save({
          ...settings.get(),
          general: { ...settings.get().general, startAtLogin: enabled },
        });
      } catch {
        return { ok: false, error: 'Failed to save settings' };
      }
    }
    return result;
  });

  ipcMain.handle(IPC_CHANNELS.settingsUpdateOverlay, (event, payload) => {
    if (!isAppSender(event)) return { ok: false, error: 'Unauthorized' };
    const patch = settingsSchema.shape.overlay.partial().parse(payload);
    const current = settings.get();
    try {
      settings.save({
        ...current,
        overlay: { ...current.overlay, ...patch },
      });
    } catch {
      return { ok: false, error: 'Failed to save settings' };
    }
    applyOverlayChrome();
    return { ok: true };
  });

  ipcMain.handle(IPC_CHANNELS.shortcutIcon, async (event, payload) => {
    if (!isAppSender(event)) return null;
    const { id } = z.object({ id: z.string().min(1) }).parse(payload);
    const shortcut = settings.get().shortcuts.find((s) => s.id === id);
    if (!shortcut) return null;
    return resolveShortcutIcon(shortcut);
  });

  ipcMain.handle(IPC_CHANNELS.targetDescribe, (event, payload) => {
    if (!isAppSender(event)) return null;
    return describeTarget(z.string().min(1).parse(payload));
  });

  ipcMain.handle(IPC_CHANNELS.dialogPickFile, async (event, payload) => {
    if (!isAppSender(event)) return null;
    const { filters } = pickFilePayloadSchema.parse(payload ?? {});
    const win = BrowserWindow.fromWebContents(event.sender);
    const options: Electron.OpenDialogOptions = {
      properties: ['openFile'],
      filters,
    };
    const result = win
      ? await dialog.showOpenDialog(win, options)
      : await dialog.showOpenDialog(options);
    return result.canceled ? null : (result.filePaths[0] ?? null);
  });
}
