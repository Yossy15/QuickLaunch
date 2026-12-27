import { useEffect } from 'react';

export function Overlay() {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        window.quickLaunch.hideOverlay();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <main className="overlay">
      <h1>QuickLaunch</h1>
      <p>Overlay is up. Esc to close.</p>
    </main>
  );
}
