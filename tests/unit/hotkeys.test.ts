import { beforeEach, describe, expect, it, vi } from 'vitest';

const registerMock = vi.fn();
const unregisterMock = vi.fn();

vi.mock('electron', () => ({
  globalShortcut: {
    register: (...args: unknown[]) => registerMock(...args),
    unregister: (...args: unknown[]) => unregisterMock(...args),
  },
  BrowserWindow: { fromWebContents: vi.fn() },
  screen: {},
}));

vi.mock('../../src/main/overlay', () => ({ toggleOverlay: vi.fn() }));

import {
  getRegisteredHotkey,
  registerHotkey,
  unregisterHotkey,
} from '../../src/main/hotkeys';

beforeEach(() => {
  registerMock.mockReset();
  unregisterMock.mockReset();
  unregisterHotkey();
});

describe('hotkey manager', () => {
  it('registers a hotkey and reports success', () => {
    registerMock.mockReturnValue(true);
    expect(registerHotkey('Alt+Space')).toBe(true);
    expect(getRegisteredHotkey()).toBe('Alt+Space');
    expect(registerMock).toHaveBeenCalledWith('Alt+Space', expect.any(Function));
  });

  it('reports failure without tracking the accelerator', () => {
    registerMock.mockReturnValue(false);
    expect(registerHotkey('Alt+Space')).toBe(false);
    expect(getRegisteredHotkey()).toBeNull();
  });

  it('unregisters the previous hotkey before registering a new one', () => {
    registerMock.mockReturnValue(true);
    registerHotkey('Alt+Space');
    registerHotkey('Ctrl+Alt+K');
    expect(unregisterMock).toHaveBeenCalledWith('Alt+Space');
    expect(getRegisteredHotkey()).toBe('Ctrl+Alt+K');
  });

  it('unregister releases the hotkey', () => {
    registerMock.mockReturnValue(true);
    registerHotkey('Alt+Space');
    unregisterHotkey();
    expect(unregisterMock).toHaveBeenCalledWith('Alt+Space');
    expect(getRegisteredHotkey()).toBeNull();
  });
});
