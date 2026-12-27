import type { QuickLaunchApi } from '../preload/preload';

declare global {
  interface Window {
    quickLaunch: QuickLaunchApi;
  }
}

export {};
