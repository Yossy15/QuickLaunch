import { describe, expect, it } from 'vitest';
import {
  APP_NAME,
  DEFAULT_HOTKEY,
  DEFAULT_SHORTCUT_COUNT,
} from '../../src/shared/constants';

describe('shared constants', () => {
  it('match the project plan defaults', () => {
    expect(APP_NAME).toBe('QuickLaunch');
    expect(DEFAULT_HOTKEY).toBe('Alt+Space');
    expect(DEFAULT_SHORTCUT_COUNT).toBe(6);
  });
});
