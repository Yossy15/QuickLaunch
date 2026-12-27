import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { SettingsService } from '../../src/main/services/settings-service';
import { createDefaultSettings } from '../../src/shared/defaults';

let dir: string;
let service: SettingsService;

beforeEach(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ql-settings-'));
  service = new SettingsService(dir);
});

afterEach(() => {
  fs.rmSync(dir, { recursive: true, force: true });
});

describe('SettingsService', () => {
  it('creates default settings when no file exists', () => {
    expect(service.get()).toEqual(createDefaultSettings());
    expect(fs.existsSync(path.join(dir, 'config.json'))).toBe(true);
  });

  it('persists and reloads settings', () => {
    const next = createDefaultSettings();
    next.hotkey.toggleOverlay = 'Ctrl+Alt+K';
    service.save(next);

    const reloaded = new SettingsService(dir);
    expect(reloaded.get().hotkey.toggleOverlay).toBe('Ctrl+Alt+K');
  });

  it('recovers with defaults and backs up a corrupt file', () => {
    fs.writeFileSync(path.join(dir, 'config.json'), '{not json', 'utf8');
    const recovered = new SettingsService(dir);

    expect(recovered.get()).toEqual(createDefaultSettings());
    const backups = fs
      .readdirSync(dir)
      .filter((f) => f.includes('.corrupt-'));
    expect(backups).toHaveLength(1);
  });

  it('recovers with defaults when schema validation fails', () => {
    fs.writeFileSync(
      path.join(dir, 'config.json'),
      JSON.stringify({ schemaVersion: 1, hotkey: {} }),
      'utf8',
    );
    const recovered = new SettingsService(dir);
    expect(recovered.get()).toEqual(createDefaultSettings());
  });
});
