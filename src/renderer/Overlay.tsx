import { useEffect, useState } from 'react';
import type { AppSettings, Shortcut } from '../shared/settings-schema';
import { visibleShortcuts } from '../shared/shortcuts';

function ShortcutCard({
  shortcut,
  focused,
  onLaunch,
}: {
  shortcut: Shortcut;
  focused: boolean;
  onLaunch: (shortcut: Shortcut) => void;
}) {
  return (
    <button
      type="button"
      className={`shortcut-card${focused ? ' focused' : ''}`}
      onClick={() => onLaunch(shortcut)}
    >
      <span className="shortcut-icon" aria-hidden="true">
        {shortcut.name.charAt(0).toUpperCase()}
      </span>
      <span className="shortcut-name">{shortcut.name}</span>
    </button>
  );
}

export function Overlay() {
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [focusIndex, setFocusIndex] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    window.quickLaunch.getState().then(setSettings);
  }, []);

  const items = settings ? visibleShortcuts(settings) : [];
  const columns = settings?.overlay.columns ?? 3;

  const launch = async (shortcut: Shortcut) => {
    setError(null);
    const result = await window.quickLaunch.launchShortcut(shortcut.id);
    if (!result.ok) {
      setError(result.error ?? 'Failed to launch');
    }
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        window.quickLaunch.hideOverlay();
        return;
      }
      if (items.length === 0) return;

      const move = (delta: number) =>
        setFocusIndex((i) => (i + delta + items.length) % items.length);

      switch (event.key) {
        case 'ArrowRight':
          move(1);
          break;
        case 'ArrowLeft':
          move(-1);
          break;
        case 'ArrowDown':
          move(columns);
          break;
        case 'ArrowUp':
          move(-columns);
          break;
        case 'Enter':
          void launch(items[focusIndex]);
          break;
        default:
          if (/^[1-9]$/.test(event.key)) {
            const index = Number(event.key) - 1;
            if (index < items.length) void launch(items[index]);
          }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, focusIndex, columns]);

  if (!settings) {
    return (
      <main className="overlay">
        <p>Loading…</p>
      </main>
    );
  }

  return (
    <main className="overlay">
      <div
        className="shortcut-grid"
        style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}
      >
        {items.length === 0 ? (
          <p className="empty-state">No shortcuts configured yet.</p>
        ) : (
          items.map((shortcut, index) => (
            <ShortcutCard
              key={shortcut.id}
              shortcut={shortcut}
              focused={index === focusIndex}
              onLaunch={(s) => void launch(s)}
            />
          ))
        )}
      </div>
      {error && <p className="overlay-error">{error}</p>}
      <footer className="overlay-footer">
        Arrows · Enter · 1-9 · Esc to close
      </footer>
    </main>
  );
}
