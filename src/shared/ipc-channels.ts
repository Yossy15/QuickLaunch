export const IPC_CHANNELS = {
  overlayHide: 'overlay:hide',
  appGetState: 'app:get-state',
  shortcutLaunch: 'shortcut:launch',
  shortcutsCreate: 'shortcuts:create',
  shortcutsUpdate: 'shortcuts:update',
  shortcutsDelete: 'shortcuts:delete',
  shortcutsReorder: 'shortcuts:reorder',
  dialogPickFile: 'dialog:pick-file',
  hotkeySet: 'hotkey:set',
  startupSet: 'startup:set',
  settingsUpdateOverlay: 'settings:update-overlay',
  shortcutIcon: 'shortcut:icon',
} as const;
