import { spawn } from 'node:child_process';
import { shell } from 'electron';
import type { LaunchTarget, Shortcut } from '../../shared/settings-schema';

export interface LaunchResult {
  ok: boolean;
  error?: string;
}

const ALLOWED_URI_SCHEMES = new Set(['http:', 'https:', 'mailto:']);

function platformTarget(shortcut: Shortcut): LaunchTarget | undefined {
  return process.platform === 'win32'
    ? shortcut.launch.windows
    : shortcut.launch.linux;
}

function spawnDetached(
  command: string,
  args: string[],
  cwd: string | null,
): Promise<LaunchResult> {
  return new Promise((resolve) => {
    const child = spawn(command, args, {
      cwd: cwd ?? undefined,
      detached: true,
      stdio: 'ignore',
      shell: false,
    });
    child.once('error', (error) =>
      resolve({ ok: false, error: error.message }),
    );
    child.once('spawn', () => {
      child.unref();
      resolve({ ok: true });
    });
  });
}

export async function launchShortcut(
  shortcut: Shortcut,
): Promise<LaunchResult> {
  const target = platformTarget(shortcut);
  if (!target) {
    return { ok: false, error: 'No launch target configured for this OS' };
  }

  switch (target.type) {
    case 'executable':
    case 'command':
      return spawnDetached(target.target, target.args, target.workingDirectory);
    case 'desktop-entry':
      // shortcut: assumes `gio` is on PATH (standard on GNOME/most Ubuntu desktops);
      // upgrade to portal/dbus activation if gio is unavailable.
      return spawnDetached('gio', ['launch', target.target], null);
    case 'uri': {
      let url: URL;
      try {
        url = new URL(target.target);
      } catch {
        return { ok: false, error: 'Invalid URI' };
      }
      if (!ALLOWED_URI_SCHEMES.has(url.protocol)) {
        return { ok: false, error: `URI scheme not allowed: ${url.protocol}` };
      }
      try {
        await shell.openExternal(url.toString());
        return { ok: true };
      } catch (error) {
        return {
          ok: false,
          error: error instanceof Error ? error.message : 'Open failed',
        };
      }
    }
  }
}
