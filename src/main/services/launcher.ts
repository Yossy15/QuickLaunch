import { spawn } from 'node:child_process';
import { shell } from 'electron';
import type { LaunchTarget, Shortcut } from '../../shared/settings-schema';
import { describeTarget } from './target-info';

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

// Windows file types that cannot be spawned directly.
async function resolveWindowsTarget(
  target: LaunchTarget,
): Promise<{ command: string; args: string[]; cwd: string | null } | LaunchResult> {
  const file = target.target;
  const lower = file.toLowerCase();

  // .url / unresolvable .lnk: let Explorer handle them (opens browser/app).
  if (lower.endsWith('.url')) {
    return { command: 'explorer.exe', args: [file], cwd: null };
  }

  if (lower.endsWith('.lnk')) {
    const info = await describeTarget(file);
    if (info.resolvedTarget) {
      return {
        command: info.resolvedTarget,
        args: [...info.resolvedArgs, ...target.args],
        cwd: info.workingDirectory ?? target.workingDirectory,
      };
    }
    // Fall through: let the OS handle the .lnk via explorer.
    return { command: 'explorer.exe', args: [file], cwd: null };
  }

  if (lower.endsWith('.bat') || lower.endsWith('.cmd')) {
    if (target.args.length === 0) {
      return { command: 'explorer.exe', args: [file], cwd: null };
    }
    // shortcut: cmd /c quoting is fragile for exotic arg shapes; covers normal cases.
    const argLine = [file, ...target.args]
      .map((a) => (/\s/.test(a) ? `"${a}"` : a))
      .join(' ');
    return {
      command: process.env.ComSpec ?? 'cmd.exe',
      args: ['/d', '/s', '/c', argLine],
      cwd: target.workingDirectory,
    };
  }

  return { command: file, args: target.args, cwd: target.workingDirectory };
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
    case 'command': {
      if (process.platform === 'win32' && target.type === 'executable') {
        const resolved = await resolveWindowsTarget(target);
        if ('ok' in resolved) return resolved;
        return spawnDetached(
          resolved.command,
          resolved.args,
          resolved.cwd,
        );
      }
      return spawnDetached(target.target, target.args, target.workingDirectory);
    }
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
