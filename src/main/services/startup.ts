import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { app } from 'electron';

const AUTOSTART_FILE = 'quicklaunch.desktop';

function linuxAutostartPath(): string {
  return path.join(
    os.homedir(),
    '.config',
    'autostart',
    AUTOSTART_FILE,
  );
}

function applyLinuxAutostart(enabled: boolean): void {
  const file = linuxAutostartPath();
  if (!enabled) {
    fs.rmSync(file, { force: true });
    return;
  }
  fs.mkdirSync(path.dirname(file), { recursive: true });
  // shortcut: in dev this points at the Electron binary without the app path;
  // autostart is only meaningful for packaged builds.
  const exe = process.execPath;
  fs.writeFileSync(
    file,
    [
      '[Desktop Entry]',
      'Type=Application',
      'Name=QuickLaunch',
      `Exec=${exe}`,
      'X-GNOME-Autostart-enabled=true',
      '',
    ].join('\n'),
    'utf8',
  );
}

export function applyStartAtLogin(enabled: boolean): {
  ok: boolean;
  error?: string;
} {
  try {
    if (process.platform === 'linux') {
      applyLinuxAutostart(enabled);
      return { ok: true };
    }
    app.setLoginItemSettings({ openAtLogin: enabled });
    return { ok: app.getLoginItemSettings().openAtLogin === enabled };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : 'Failed to update startup',
    };
  }
}
