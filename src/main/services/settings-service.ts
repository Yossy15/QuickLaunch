import fs from 'node:fs';
import path from 'node:path';
import {
  CURRENT_SCHEMA_VERSION,
  createDefaultSettings,
} from '../../shared/defaults';
import {
  type AppSettings,
  settingsSchema,
} from '../../shared/settings-schema';

const MIGRATIONS: Record<
  number,
  (raw: Record<string, unknown>) => Record<string, unknown>
> = {};

export class SettingsService {
  private readonly filePath: string;
  private settings: AppSettings;
  onChange: (() => void) | null = null;

  constructor(userDataDir: string) {
    this.filePath = path.join(userDataDir, 'config.json');
    this.settings = this.load();
  }

  get(): AppSettings {
    return this.settings;
  }

  save(next: AppSettings): void {
    const parsed = settingsSchema.parse(next);
    const tmpPath = `${this.filePath}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(parsed, null, 2), 'utf8');
    fs.renameSync(tmpPath, this.filePath);
    this.settings = parsed;
    this.onChange?.();
  }

  private load(): AppSettings {
    let raw: string;
    try {
      raw = fs.readFileSync(this.filePath, 'utf8');
    } catch {
      const defaults = createDefaultSettings();
      this.persist(defaults);
      return defaults;
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      this.backupCorrupt();
      const defaults = createDefaultSettings();
      this.persist(defaults);
      return defaults;
    }

    const migrated = this.migrate(parsed);
    const result = settingsSchema.safeParse(migrated);
    if (!result.success) {
      this.backupCorrupt();
      const defaults = createDefaultSettings();
      this.persist(defaults);
      return defaults;
    }
    return result.data;
  }

  private migrate(raw: unknown): unknown {
    if (typeof raw !== 'object' || raw === null) return raw;
    let data = raw as Record<string, unknown>;
    let version = typeof data.schemaVersion === 'number' ? data.schemaVersion : 0;

    while (version < CURRENT_SCHEMA_VERSION) {
      const migrate = MIGRATIONS[version];
      if (!migrate) break;
      data = migrate(data);
      version += 1;
    }
    return { ...data, schemaVersion: CURRENT_SCHEMA_VERSION };
  }

  private persist(settings: AppSettings): void {
    try {
      fs.mkdirSync(path.dirname(this.filePath), { recursive: true });
      const tmpPath = `${this.filePath}.tmp`;
      fs.writeFileSync(tmpPath, JSON.stringify(settings, null, 2), 'utf8');
      fs.renameSync(tmpPath, this.filePath);
    } catch {
      // Persistence failed; defaults stay in memory only.
    }
  }

  private backupCorrupt(): void {
    try {
      const backupPath = `${this.filePath}.corrupt-${Date.now()}`;
      fs.copyFileSync(this.filePath, backupPath);
    } catch {
      // Nothing to back up.
    }
  }
}
