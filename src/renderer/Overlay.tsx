import { useEffect, useState } from 'react';
import type { AppSettings, Shortcut } from '../shared/settings-schema';
import { visibleShortcuts } from '../shared/shortcuts';

function ShortcutCard({
  shortcut,
  index,
  focused,
  onLaunch,
}: {
  shortcut: Shortcut;
  index: number;
  focused: boolean;
  onLaunch: (shortcut: Shortcut) => void;
}) {
  const [iconUrl, setIconUrl] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    window.quickLaunch
      .getShortcutIcon(shortcut.id)
      .then((url) => {
        if (!cancelled) setIconUrl(url);
      });
    return () => {
      cancelled = true;
    };
  }, [shortcut.id]);

  return (
    <button
      type="button"
      className={`shortcut-card${focused ? ' focused' : ''}`}
      style={{ animationDelay: `${Math.min(index, 12) * 25}ms` }}
      onClick={() => onLaunch(shortcut)}
    >
      <span className="shortcut-icon" aria-hidden="true">
        {iconUrl ? (
          <img src={iconUrl} alt="" width={26} height={26} />
        ) : (
          shortcut.name.charAt(0).toUpperCase()
        )}
      </span>
      <span className="shortcut-name">
        <span className="shortcut-index">{index + 1}</span>
        <span className="shortcut-label">{shortcut.name}</span>
      </span>
    </button>
  );
}

function useTheme(theme: AppSettings['overlay']['theme']): string {
  const [resolved, setResolved] = useState(() =>
    theme === 'system'
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light'
      : theme,
  );
  useEffect(() => {
    if (theme !== 'system') {
      setResolved(theme);
      return;
    }
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => setResolved(media.matches ? 'dark' : 'light');
    media.addEventListener('change', onChange);
    onChange();
    return () => media.removeEventListener('change', onChange);
  }, [theme]);
  return resolved;
}

export function Overlay() {
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [focusIndex, setFocusIndex] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const theme = useTheme(settings?.overlay.theme ?? 'system');

  useEffect(() => {
    document.body.classList.add('overlay-view');
    return () => document.body.classList.remove('overlay-view');
  }, []);

  useEffect(() => {
    window.quickLaunch.getState().then(setSettings);
    return window.quickLaunch.onSettingsChanged(() => {
      void window.quickLaunch.getState().then(setSettings);
    });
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
        case 'Enter': {
          const selected = items[focusIndex];
          if (selected) void launch(selected);
          break;
        }
        default:
          if (/^[1-9]$/.test(event.key)) {
            const index = Number(event.key) - 1;
            if (index < items.length) void launch(items[index]);
          }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [items, focusIndex, columns]);

  if (!settings) {
    return (
      <main className="overlay">
        <p>Loading…</p>
      </main>
    );
  }

  return (
    <main className={`overlay theme-${theme}`}>
      <div
        className="ov-grid"
        style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}
      >
        {items.length === 0 ? (
          <p className="empty-state">No shortcuts configured yet.</p>
        ) : (
          items.map((shortcut, index) => (
            <ShortcutCard
              key={shortcut.id}
              shortcut={shortcut}
              index={index}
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
