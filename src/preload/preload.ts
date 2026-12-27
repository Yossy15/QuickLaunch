import { contextBridge, ipcRenderer } from 'electron';
import { IPC_CHANNELS } from '../shared/ipc-channels';

const api = {
  hideOverlay: () => ipcRenderer.send(IPC_CHANNELS.overlayHide),
};

contextBridge.exposeInMainWorld('quickLaunch', api);

export type QuickLaunchApi = typeof api;
