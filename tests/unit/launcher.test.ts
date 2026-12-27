import { describe, expect, it, vi } from 'vitest';
import type { Shortcut } from '../../src/shared/settings-schema';

vi.mock('electron', () => ({
  shell: { openExternal: vi.fn().mockResolvedValue(undefined) },
}));

import { launchShortcut } from '../../src/main/services/launcher';

const executableTarget = {
  type: 'executable' as const,
  target: process.execPath,
  args: ['-e', 'process.exit(0)'],
  workingDirectory: null,
};

const makeShortcut = (launch: Shortcut['launch']): Shortcut => ({
  id: 'test',
  name: 'test',
  enabled: true,
  sortOrder: 0,
  icon: { type: 'none', path: null },
  launch,
});

describe('launchShortcut', () => {
  it('launches an executable target successfully', async () => {
    const shortcut = makeShortcut({
      windows: executableTarget,
      linux: executableTarget,
    });
    const result = await launchShortcut(shortcut);
    expect(result.ok).toBe(true);
  });

  it('reports an error when the executable does not exist', async () => {
    const missing = {
      ...executableTarget,
      target: 'C:\\definitely\\missing\\app.exe',
    };
    const shortcut = makeShortcut({ windows: missing, linux: missing });
    const result = await launchShortcut(shortcut);
    expect(result.ok).toBe(false);
    expect(result.error).toBeTruthy();
  });

  it('fails when no target exists for the current platform', async () => {
    const shortcut = makeShortcut({});
    const result = await launchShortcut(shortcut);
    expect(result.ok).toBe(false);
  });
});
