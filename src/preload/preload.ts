import { contextBridge, ipcRenderer } from 'electron';
import { IPC_CHANNELS } from '../shared/ipc-channels';
import type { AppSettings } from '../shared/settings-schema';

const api = {
  hideOverlay: () => ipcRenderer.send(IPC_CHANNELS.overlayHide),
  getState: () =>
    ipcRenderer.invoke(IPC_CHANNELS.appGetState) as Promise<AppSettings>,
};

contextBridge.exposeInMainWorld('quickLaunch', api);

export type QuickLaunchApi = typeof api;
