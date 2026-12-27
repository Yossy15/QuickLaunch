import { contextBridge, ipcRenderer } from 'electron';
import { IPC_CHANNELS } from '../shared/ipc-channels';
import type { LaunchResult } from '../main/services/launcher';
import type { TargetInfo } from '../main/services/target-info';
import type {
  CreateShortcutPayload,
  UpdateShortcutPayload,
} from '../shared/shortcut-payloads';
import type { AppSettings, Shortcut } from '../shared/settings-schema';

type OverlaySettingsPatch = Partial<AppSettings['overlay']>;

const api = {
  platform: process.platform,
  hideOverlay: () => ipcRenderer.send(IPC_CHANNELS.overlayHide),
  getState: () =>
    ipcRenderer.invoke(IPC_CHANNELS.appGetState) as Promise<AppSettings>,
  launchShortcut: (id: string) =>
    ipcRenderer.invoke(IPC_CHANNELS.shortcutLaunch, { id }) as Promise<LaunchResult>,
  createShortcut: (payload: CreateShortcutPayload) =>
    ipcRenderer.invoke(
      IPC_CHANNELS.shortcutsCreate,
      payload,
    ) as Promise<Shortcut>,
  updateShortcut: (id: string, patch: UpdateShortcutPayload['patch']) =>
    ipcRenderer.invoke(IPC_CHANNELS.shortcutsUpdate, { id, patch }) as Promise<
      Shortcut | null
    >,
  deleteShortcut: (id: string) =>
    ipcRenderer.invoke(IPC_CHANNELS.shortcutsDelete, { id }) as Promise<boolean>,
  reorderShortcuts: (ids: string[]) =>
    ipcRenderer.invoke(IPC_CHANNELS.shortcutsReorder, { ids }) as Promise<boolean>,
  pickFile: () =>
    ipcRenderer.invoke(IPC_CHANNELS.dialogPickFile, {}) as Promise<string | null>,
  onSettingsChanged: (callback: () => void) => {
    const listener = () => callback();
    ipcRenderer.on(IPC_CHANNELS.settingsChanged, listener);
    return () => {
      ipcRenderer.removeListener(IPC_CHANNELS.settingsChanged, listener);
    };
  },
  describeTarget: (target: string) =>
    ipcRenderer.invoke(IPC_CHANNELS.targetDescribe, target) as Promise<TargetInfo | null>,
  setHotkey: (accelerator: string) =>
    ipcRenderer.invoke(IPC_CHANNELS.hotkeySet, accelerator) as Promise<{
      ok: boolean;
      error?: string;
    }>,
  setStartAtLogin: (enabled: boolean) =>
    ipcRenderer.invoke(IPC_CHANNELS.startupSet, enabled) as Promise<{
      ok: boolean;
      error?: string;
    }>,
  getShortcutIcon: (id: string) =>
    ipcRenderer.invoke(IPC_CHANNELS.shortcutIcon, { id }) as Promise<
      string | null
    >,
  updateOverlaySettings: (patch: OverlaySettingsPatch) =>
    ipcRenderer.invoke(IPC_CHANNELS.settingsUpdateOverlay, patch) as Promise<{
      ok: boolean;
      error?: string;
    }>,
};

contextBridge.exposeInMainWorld('quickLaunch', api);

export type QuickLaunchApi = typeof api;
