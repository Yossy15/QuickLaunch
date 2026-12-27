import type { AppSettings, Shortcut } from './settings-schema';

export function visibleShortcuts(settings: AppSettings): Shortcut[] {
  return settings.shortcuts
    .filter((s) => s.enabled)
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .slice(0, settings.overlay.shortcutLimit);
}
