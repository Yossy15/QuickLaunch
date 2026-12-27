import { describe, expect, it } from 'vitest';
import { createDefaultSettings } from '../../src/shared/defaults';
import type { Shortcut } from '../../src/shared/settings-schema';
import { visibleShortcuts } from '../../src/shared/shortcuts';

const makeShortcut = (id: string, sortOrder: number, enabled = true): Shortcut => ({
  id,
  name: id,
  enabled,
  sortOrder,
  icon: { type: 'none', path: null },
  launch: {},
});

describe('visibleShortcuts', () => {
  it('returns enabled shortcuts sorted by sortOrder up to the limit', () => {
    const settings = createDefaultSettings();
    settings.overlay.shortcutLimit = 2;
    settings.shortcuts = [
      makeShortcut('c', 2),
      makeShortcut('a', 0),
      makeShortcut('b', 1, false),
      makeShortcut('d', 3),
    ];

    expect(visibleShortcuts(settings).map((s) => s.id)).toEqual(['a', 'c']);
  });

  it('does not mutate the stored shortcuts array', () => {
    const settings = createDefaultSettings();
    settings.shortcuts = [makeShortcut('b', 1), makeShortcut('a', 0)];
    visibleShortcuts(settings);
    expect(settings.shortcuts.map((s) => s.id)).toEqual(['b', 'a']);
  });
});
