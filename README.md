# QuickLaunch

A Windows/Ubuntu desktop app that shows a configurable grid of app shortcuts
behind a global hotkey. Built with Electron + React + TypeScript.

> Status: early development. See
> [QuickLaunch_Electron_Project_Plan.md](QuickLaunch_Electron_Project_Plan.md)
> for scope, architecture, and the feature roadmap.

## Supported platforms

Windows 10/11 and Ubuntu Linux (X11 and Wayland — Wayland hotkey support
depends on the desktop portal; see the plan's support matrix).

## Development

Requires Node.js >= 20 and npm.

```bash
npm ci
npm start        # electron-forge dev (Vite dev server + Electron)
npm run lint     # eslint
npm run typecheck
npm test         # vitest unit tests
npm run package  # build a packaged app (no installer)
npm run make     # build installers (.exe squirrel, .deb, .zip)
```

## Project layout

- `src/main/` — Electron main process (windows, hotkeys, services, IPC)
- `src/preload/` — contextBridge API surface
- `src/renderer/` — React UI (overlay + settings)
- `src/shared/` — constants, schemas, IPC channel names
- `tests/` — unit / integration / e2e / fixtures
- `docs/` — plan, architecture, test plan, changelog

## License

MIT
