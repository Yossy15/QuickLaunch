import { globalShortcut } from 'electron';
import { toggleOverlay } from './overlay';

let registeredAccelerator: string | null = null;

export function registerHotkey(accelerator: string): boolean {
  unregisterHotkey();
  if (!accelerator) return false;
  const ok = globalShortcut.register(accelerator, toggleOverlay);
  registeredAccelerator = ok ? accelerator : null;
  return ok;
}

export function unregisterHotkey(): void {
  if (registeredAccelerator) {
    globalShortcut.unregister(registeredAccelerator);
    registeredAccelerator = null;
  }
}

export function getRegisteredHotkey(): string | null {
  return registeredAccelerator;
}
