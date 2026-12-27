import { useEffect, useState } from 'react';
import type { AppSettings, Shortcut } from '../shared/settings-schema';
import { visibleShortcuts } from '../shared/shortcuts';

function ShortcutCard({ shortcut }: { shortcut: Shortcut }) {
  return (
    <button type="button" className="shortcut-card">
      <span className="shortcut-icon" aria-hidden="true">
        {shortcut.name.charAt(0).toUpperCase()}
      </span>
      <span className="shortcut-name">{shortcut.name}</span>
    </button>
  );
}

export function Overlay() {
  const [settings, setSettings] = useState<AppSettings | null>(null);

  useEffect(() => {
    window.quickLaunch.getState().then(setSettings);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        window.quickLaunch.hideOverlay();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  if (!settings) {
    return (
      <main className="overlay">
        <p>Loading…</p>
      </main>
    );
  }

  const shortcuts = visibleShortcuts(settings);
  const columns = settings.overlay.columns ?? 3;

  return (
    <main className="overlay">
      <div
        className="shortcut-grid"
        style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}
      >
        {shortcuts.length === 0 ? (
          <p className="empty-state">No shortcuts configured yet.</p>
        ) : (
          shortcuts.map((shortcut) => (
            <ShortcutCard key={shortcut.id} shortcut={shortcut} />
          ))
        )}
      </div>
      <footer className="overlay-footer">Esc to close</footer>
    </main>
  );
}
