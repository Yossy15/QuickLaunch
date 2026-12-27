import { execFile } from 'node:child_process';

export interface TargetInfo {
  name: string | null;
  resolvedTarget: string | null;
  resolvedArgs: string[];
  workingDirectory: string | null;
  iconPath: string | null;
}

const EMPTY: TargetInfo = {
  name: null,
  resolvedTarget: null,
  resolvedArgs: [],
  workingDirectory: null,
  iconPath: null,
};

function baseName(file: string): string {
  const base = file.split(/[\\/]/).pop() ?? file;
  return base.replace(/\.(lnk|exe|bat|cmd|url|desktop)$/i, '');
}

// Split a command-line string into args, honoring double quotes.
function parseArgs(input: string): string[] {
  const args: string[] = [];
  const re = /"([^"]*)"|(\S+)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(input)) !== null) {
    args.push(m[1] ?? m[2]);
  }
  return args;
}

// Windows: read real shortcut/program metadata via WScript.Shell + VersionInfo.
function describeWindows(target: string): Promise<TargetInfo> {
  const ps = [
    '$sh = New-Object -ComObject WScript.Shell',
    'try { $s = $sh.CreateShortcut($args[0]) } catch { $s = $null }',
    '$vi = (Get-Item -LiteralPath $args[0] -ErrorAction SilentlyContinue).VersionInfo',
    '[pscustomobject]@{',
    '  Target = if ($s) { $s.TargetPath } else { $null },',
    '  Args = if ($s) { $s.Arguments } else { $null },',
    '  WorkDir = if ($s) { $s.WorkingDirectory } else { $null },',
    '  Icon = if ($s) { $s.IconLocation } else { $null },',
    '  Desc = $vi.FileDescription,',
    '  Product = $vi.ProductName',
    '} | ConvertTo-Json -Compress',
  ].join('; ');

  return new Promise((resolve) => {
    execFile(
      'powershell.exe',
      ['-NoProfile', '-NonInteractive', '-Command', ps, target],
      { timeout: 10000, windowsHide: true },
      (error, stdout) => {
        if (error) {
          resolve({ ...EMPTY, name: baseName(target) });
          return;
        }
        try {
          const data = JSON.parse(stdout) as Record<string, string | null>;
          const name =
            (data.Product || '').trim() ||
            (data.Desc || '').trim() ||
            baseName(target);
          resolve({
            name: name || null,
            resolvedTarget: data.Target || null,
            resolvedArgs: data.Args ? parseArgs(data.Args) : [],
            workingDirectory: data.WorkDir || null,
            iconPath: data.Icon || null,
          });
        } catch {
          resolve({ ...EMPTY, name: baseName(target) });
        }
      },
    );
  });
}

export function describeTarget(target: string): Promise<TargetInfo> {
  const trimmed = target.trim();
  if (!trimmed) return Promise.resolve(EMPTY);
  if (process.platform === 'win32') {
    return describeWindows(trimmed);
  }
  return Promise.resolve({ ...EMPTY, name: baseName(trimmed) });
}
