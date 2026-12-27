import type { AppSettings } from './settings-schema';

export const CURRENT_SCHEMA_VERSION = 1;

export function createDefaultSettings(): AppSettings {
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    general: {
      startAtLogin: false,
      minimizeToTray: true,
      launchOnStartupHidden: true,
    },
    hotkey: {
      toggleOverlay: 'Alt+Space',
    },
    overlay: {
      shortcutLimit: 6,
      columns: 3,
      placement: 'active-display-center',
      size: 'medium',
      theme: 'system',
      opacity: 92,
      closeOnOutsideClick: true,
      closeAfterLaunch: true,
      rememberPosition: false,
    },
    shortcuts: [],
  };
}
