import { useCallback, useEffect, useState, type FormEvent } from 'react';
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
    launch: Shortcut['launch'];
  }) => Promise<void>;
  onCancel: () => void;
}) {
  const existing = initial?.launch[platformKey];
  const [name, setName] = useState(initial?.name ?? '');
  const [target, setTarget] = useState(existing?.target ?? '');
  const [args, setArgs] = useState(existing?.args.join('\n') ?? '');
  const [cwd, setCwd] = useState(existing?.workingDirectory ?? '');
  const [error, setError] = useState<string | null>(null);

  const browse = async () => {
    const picked = await window.quickLaunch.pickFile();
    if (picked) setTarget(picked);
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
    launch: Shortcut['launch'];
  }) => {
    if (editing === 'new') {
      await window.quickLaunch.createShortcut(payload);
    } else if (editing) {
      const current = editing.launch[platformKey];
      await window.quickLaunch.updateShortcut(editing.id, {
        name: payload.name,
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
