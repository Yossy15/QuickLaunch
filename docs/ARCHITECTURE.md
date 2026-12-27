# Architecture

QuickLaunch is an Electron app with three processes:

- **Main** (`src/main/`): lifecycle, single-instance lock, windows
  (`overlay.ts`, settings window in `main.ts`), hotkeys (`hotkeys.ts`),
  tray (`tray.ts`), IPC (`ipc.ts`), and services (`services/`):
  settings persistence, launcher, startup, icons.
- **Preload** (`src/preload/preload.ts`): the only bridge. Exposes
  `window.quickLaunch` via `contextBridge`; no Node APIs reach the renderer.
- **Renderer** (`src/renderer/`): React UI. `Root.tsx` picks `Overlay`
  (`?view=overlay`) or `Settings` by URL query.
- **Shared** (`src/shared/`): zod settings schema, defaults, IPC channel
  names, payload schemas, pure helpers (`shortcuts.ts`, `overlay-layout.ts`).

Security posture: `contextIsolation`, `sandbox`, no `nodeIntegration`, CSP
meta tag, all IPC payloads validated with zod, launch args passed as arrays
with `shell: false`, URI launches restricted to `http/https/mailto`.

Build: Electron Forge + `@electron-forge/plugin-vite` (main → `.vite/build/main.cjs`,
preload → `preload.cjs`, renderer → `.vite/renderer/main_window/`).
Fuses enabled: no RunAsNode, no Node options/inspect, ASAR integrity.
