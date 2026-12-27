import { app } from 'electron';
import type { Shortcut } from '../../shared/settings-schema';

const cache = new Map<string, string | null>();
const MAX_CACHE = 200;

function iconSource(shortcut: Shortcut): string | null {
  if (shortcut.icon.type === 'file' && shortcut.icon.path) {
    return shortcut.icon.path;
  }
  if (shortcut.icon.type === 'system') {
    const target =
      process.platform === 'win32'
        ? shortcut.launch.windows
        : shortcut.launch.linux;
    return target?.target ?? null;
  }
  return null;
}

export async function resolveShortcutIcon(
  shortcut: Shortcut,
): Promise<string | null> {
  const source = iconSource(shortcut);
  if (!source) return null;

  const cached = cache.get(source);
  if (cached !== undefined) return cached;

  let dataUrl: string | null = null;
  try {
    const image = await app.getFileIcon(source, { size: 'normal' });
    if (!image.isEmpty()) {
      dataUrl = image.toDataURL();
    }
  } catch {
    dataUrl = null;
  }

  if (cache.size >= MAX_CACHE) {
    const oldest = cache.keys().next().value;
    if (oldest !== undefined) cache.delete(oldest);
  }
  cache.set(source, dataUrl);
  return dataUrl;
}
