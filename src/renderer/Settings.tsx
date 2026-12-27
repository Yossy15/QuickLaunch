import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from 'react';
import type {
  AppSettings,
  LaunchTarget,
  Shortcut,
} from '../shared/settings-schema';

const platformKey = window.quickLaunch.platform === 'win32' ? 'windows' : 'linux';

function guessType(target: string): LaunchTarget['type'] {
  if (target.endsWith('.desktop')) return 'desktop-entry';
  if (/^[a-zA-Z][\w.-]*$/.test(target)) return 'command';
  return 'executable';
}

function ShortcutForm({
  initial,
  onSave,
  onCancel,
}: {
  initial: Shortcut | null;
  onSave: (payload: {
    name: string;
    icon: Shortcut['icon'];
    launch: Shortcut['launch'];
  }) => Promise<void>;
  onCancel: () => void;
}) {
  const existing = initial?.launch[platformKey];
  const [name, setName] = useState(initial?.name ?? '');
  const [target, setTarget] = useState(existing?.target ?? '');
  const [args, setArgs] = useState(existing?.args.join('\n') ?? '');
  const [cwd, setCwd] = useState(existing?.workingDirectory ?? '');
  const [iconType, setIconType] = useState<Shortcut['icon']['type']>(
    initial?.icon.type ?? 'system',
  );
  const [iconPath, setIconPath] = useState(initial?.icon.path ?? '');
  const [error, setError] = useState<string | null>(null);
  const fields = useRef({ name, args, cwd });
  fields.current = { name, args, cwd };

  // Auto-fill name/args/cwd from the real program metadata (debounced).
  useEffect(() => {
    const t = target.trim();
    if (!t) return;
    const timer = setTimeout(() => {
      void window.quickLaunch.describeTarget(t).then((info) => {
        if (!info) return;
        const f = fields.current;
        if (info.name && !f.name.trim()) setName(info.name);
        if (info.resolvedArgs.length && !f.args.trim()) {
          setArgs(info.resolvedArgs.join('\n'));
        }
        if (info.workingDirectory && !f.cwd.trim()) {
          setCwd(info.workingDirectory);
        }
      });
    }, 400);
    return () => clearTimeout(timer);
  }, [target]);

  const browse = async () => {
    const picked = await window.quickLaunch.pickFile();
    if (picked) setTarget(picked);
  };

  const browseIcon = async () => {
    const picked = await window.quickLaunch.pickFile();
    if (picked) setIconPath(picked);
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim() || !target.trim()) {
      setError('Name and target are required');
      return;
    }
    const argList = args
      .split('\n')
      .map((a) => a.trim())
      .filter(Boolean);
    const launchTarget: LaunchTarget = {
      type: guessType(target.trim()),
      target: target.trim(),
      args: argList,
      workingDirectory: cwd.trim() || null,
    };
    await onSave({
      name: name.trim(),
      icon: {
        type: iconType as 'system' | 'file' | 'none',
        path: iconType === 'file' ? iconPath || null : null,
      },
      launch: { [platformKey]: launchTarget },
    });
  };

  return (
    <form className="shortcut-form" onSubmit={submit}>
      <h3>{initial ? 'Edit shortcut' : 'Add shortcut'}</h3>
      <label>
        Name
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
      </label>
      <label>
        Target
        <span className="target-row">
          <input
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            placeholder={
              platformKey === 'windows'
                ? 'C:\\Path\\To\\App.exe'
                : 'app-name or /path/to/app.desktop'
            }
            required
          />
          <button type="button" onClick={() => void browse()}>
            Browse…
          </button>
        </span>
      </label>
      <label>
        Arguments (one per line)
        <textarea
          value={args}
          onChange={(e) => setArgs(e.target.value)}
          rows={3}
        />
      </label>
      <label>
        Working directory (optional)
        <input value={cwd} onChange={(e) => setCwd(e.target.value)} />
      </label>
      <label>
        Icon
        <select
          value={iconType}
          onChange={(e) =>
            setIconType(e.target.value as Shortcut['icon']['type'])
          }
        >
          <option value="system">From app</option>
          <option value="file">Custom file</option>
          <option value="none">None</option>
        </select>
      </label>
      {iconType === 'file' && (
        <label>
          Icon file
          <span className="target-row">
            <input value={iconPath} onChange={(e) => setIconPath(e.target.value)} />
            <button type="button" onClick={() => void browseIcon()}>
              Browse…
            </button>
          </span>
        </label>
      )}
      {error && <p className="form-error">{error}</p>}
      <div className="form-actions">
        <button type="submit">{initial ? 'Save' : 'Add'}</button>
        <button type="button" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}

function acceleratorFromEvent(event: KeyboardEvent): string | null {
  const key = event.key === ' ' ? 'Space' : event.key;
  if (['Control', 'Alt', 'Shift', 'Meta'].includes(key)) return null;
  const parts: string[] = [];
  if (event.ctrlKey) parts.push('Ctrl');
  if (event.altKey) parts.push('Alt');
  if (event.shiftKey) parts.push('Shift');
  if (event.metaKey) parts.push('Super');
  parts.push(key.length === 1 ? key.toUpperCase() : key);
  return parts.join('+');
}

function HotkeySection({
  current,
  onChanged,
}: {
  current: string;
  onChanged: () => Promise<void>;
}) {
  const [recording, setRecording] = useState(false);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!recording) return;
    const onKeyDown = (event: KeyboardEvent) => {
      event.preventDefault();
      const acc = acceleratorFromEvent(event);
      if (acc) setDraft(acc);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [recording]);

  const save = async () => {
    const result = await window.quickLaunch.setHotkey(draft);
    if (!result.ok) {
      setError(result.error ?? 'Failed to set hotkey');
      return;
    }
    setError(null);
    setRecording(false);
    await onChanged();
  };

  return (
    <section>
      <h2>Hotkey</h2>
      <p>
        Toggle overlay:{' '}
        <strong>{recording ? draft || 'Press keys…' : current}</strong>
      </p>
      {error && <p className="form-error">{error}</p>}
      {recording ? (
        <div className="form-actions">
          <button onClick={() => void save()} disabled={!draft}>
            Save
          </button>
          <button
            onClick={() => {
              setRecording(false);
              setDraft('');
            }}
          >
            Cancel
          </button>
        </div>
      ) : (
        <button onClick={() => setRecording(true)}>Change hotkey</button>
      )}
    </section>
  );
}

function GeneralSection({
  settings,
  onChanged,
}: {
  settings: AppSettings;
  onChanged: () => Promise<void>;
}) {
  const [error, setError] = useState<string | null>(null);

  const toggle = async (enabled: boolean) => {
    const result = await window.quickLaunch.setStartAtLogin(enabled);
    if (!result.ok) {
      setError(result.error ?? 'Failed to update startup setting');
      return;
    }
    setError(null);
    await onChanged();
  };

  return (
    <section>
      <h2>General</h2>
      <label className="shortcut-enabled">
        <input
          type="checkbox"
          checked={settings.general.startAtLogin}
          onChange={(e) => void toggle(e.target.checked)}
        />
        Start QuickLaunch when I log in
      </label>
      {error && <p className="form-error">{error}</p>}
    </section>
  );
}

function OverlaySection({
  settings,
  onChanged,
}: {
  settings: AppSettings;
  onChanged: () => Promise<void>;
}) {
  const [error, setError] = useState<string | null>(null);
  const overlay = settings.overlay;

  const update = async (patch: Parameters<
    typeof window.quickLaunch.updateOverlaySettings
  >[0]) => {
    const result = await window.quickLaunch.updateOverlaySettings(patch);
    if (!result.ok) {
      setError(result.error ?? 'Failed to save overlay settings');
      return;
    }
    setError(null);
    await onChanged();
  };

  return (
    <section>
      <h2>Overlay</h2>
      <div className="overlay-settings">
        <label>
          Shortcuts shown
          <input
            type="number"
            min={1}
            max={24}
            value={overlay.shortcutLimit}
            onChange={(e) =>
              void update({
                shortcutLimit: Math.min(24, Math.max(1, Number(e.target.value))),
              })
            }
          />
        </label>
        <label>
          Columns
          <select
            value={overlay.columns ?? 'auto'}
            onChange={(e) =>
              void update({
                columns: e.target.value === 'auto' ? null : Number(e.target.value),
              })
            }
          >
            <option value="auto">Auto</option>
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>
        <label>
          Opacity: {overlay.opacity}%
          <input
            type="range"
            min={10}
            max={100}
            value={overlay.opacity}
            onChange={(e) => void update({ opacity: Number(e.target.value) })}
          />
        </label>
        <label>
          Theme
          <select
            value={overlay.theme}
            onChange={(e) =>
              void update({
                theme: e.target.value as AppSettings['overlay']['theme'],
              })
            }
          >
            <option value="system">System</option>
            <option value="dark">Dark</option>
            <option value="light">Light</option>
          </select>
        </label>
        <label className="shortcut-enabled">
          <input
            type="checkbox"
            checked={overlay.closeOnOutsideClick}
            onChange={(e) =>
              void update({ closeOnOutsideClick: e.target.checked })
            }
          />
          Close when clicking outside
        </label>
        <label className="shortcut-enabled">
          <input
            type="checkbox"
            checked={overlay.closeAfterLaunch}
            onChange={(e) => void update({ closeAfterLaunch: e.target.checked })}
          />
          Close after launching an app
        </label>
      </div>
      {error && <p className="form-error">{error}</p>}
    </section>
  );
}

export function Settings() {
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [editing, setEditing] = useState<Shortcut | 'new' | null>(null);

  const refresh = useCallback(async () => {
    setSettings(await window.quickLaunch.getState());
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  if (!settings) return <main>Loading…</main>;

  const shortcuts = [...settings.shortcuts].sort(
    (a, b) => a.sortOrder - b.sortOrder,
  );

  const move = async (index: number, direction: -1 | 1) => {
    const ids = shortcuts.map((s) => s.id);
    const target = index + direction;
    if (target < 0 || target >= ids.length) return;
    [ids[index], ids[target]] = [ids[target], ids[index]];
    await window.quickLaunch.reorderShortcuts(ids);
    await refresh();
  };

  const remove = async (shortcut: Shortcut) => {
    if (!window.confirm(`Delete "${shortcut.name}"?`)) return;
    await window.quickLaunch.deleteShortcut(shortcut.id);
    await refresh();
  };

  const toggle = async (shortcut: Shortcut) => {
    await window.quickLaunch.updateShortcut(shortcut.id, {
      enabled: !shortcut.enabled,
    });
    await refresh();
  };

  const save = async (payload: {
    name: string;
    icon: Shortcut['icon'];
    launch: Shortcut['launch'];
  }) => {
    if (editing === 'new') {
      await window.quickLaunch.createShortcut(payload);
    } else if (editing) {
      const current = editing.launch[platformKey];
      await window.quickLaunch.updateShortcut(editing.id, {
        name: payload.name,
        icon: payload.icon,
        launch: {
          ...editing.launch,
          [platformKey]: payload.launch[platformKey] ?? current,
        },
      });
    }
    setEditing(null);
    await refresh();
  };

  return (
    <main className="settings">
      <h1>QuickLaunch Settings</h1>
      <HotkeySection current={settings.hotkey.toggleOverlay} onChanged={refresh} />
      <GeneralSection settings={settings} onChanged={refresh} />
      <OverlaySection settings={settings} onChanged={refresh} />
      <section>
        <div className="section-header">
          <h2>Shortcuts</h2>
          <button onClick={() => setEditing('new')}>Add shortcut</button>
        </div>
        {editing !== null && (
          <ShortcutForm
            initial={editing === 'new' ? null : editing}
            onSave={save}
            onCancel={() => setEditing(null)}
          />
        )}
        <ul className="shortcut-list">
          {shortcuts.map((shortcut, index) => (
            <li key={shortcut.id}>
              <label className="shortcut-enabled">
                <input
                  type="checkbox"
                  checked={shortcut.enabled}
                  onChange={() => void toggle(shortcut)}
                />
                {shortcut.name}
              </label>
              <span className="shortcut-target">
                {shortcut.launch[platformKey]?.target ?? 'No target'}
              </span>
              <span className="shortcut-actions">
                <button onClick={() => move(index, -1)} disabled={index === 0}>
                  ↑
                </button>
                <button
                  onClick={() => move(index, 1)}
                  disabled={index === shortcuts.length - 1}
                >
                  ↓
                </button>
                <button onClick={() => setEditing(shortcut)}>Edit</button>
                <button onClick={() => void remove(shortcut)}>Delete</button>
              </span>
            </li>
          ))}
          {shortcuts.length === 0 && <li>No shortcuts yet.</li>}
        </ul>
      </section>
    </main>
  );
}
