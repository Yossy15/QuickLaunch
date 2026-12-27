import { contextBridge } from 'electron';

const api = {
  getAppInfo: () => ({
    name: 'QuickLaunch',
    version: process.env.npm_package_version ?? '0.0.0',
  }),
};

contextBridge.exposeInMainWorld('quickLaunch', api);

export type QuickLaunchApi = typeof api;
