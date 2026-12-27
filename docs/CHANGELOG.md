# Changelog

## Unreleased

### Added
- Electron + React + TypeScript + Vite application bootstrap (F-001)
- Single instance lock and lifecycle cleanup (F-002)
- Frameless, always-on-top, hidden-by-default overlay window (F-010)
- Configurable shortcut grid with empty state and focus indicator (F-011)
- Global hotkey manager (`Alt+Space` default) with register/unregister (F-020)
- Hotkey editor in Settings with conflict rollback (F-021)
- Validated persistent settings (zod schema, atomic write, corrupt backup) (F-030)
- Shortcut CRUD IPC and service (F-031)
- Platform launcher: executable/command spawn (no shell), `.desktop` via `gio`, allowlisted URIs (F-032)
- Shortcut list management UI: add/edit/delete/enable/reorder (F-040/F-041, minimal)
- Keyboard navigation: arrows, Enter, 1-9, Esc (F-051)
- System tray with Show Overlay / Settings / Quit; app now runs in background (F-060)
- Start with OS: Windows login item + Linux XDG autostart (F-061)
- Overlay settings: shortcut limit, columns, opacity, theme, close behaviors (F-050/F-052, partial)
- Shortcut icons via `app.getFileIcon` with cache + custom icon picker (F-042, partial)
- App icon assets and Squirrel Windows installer; tag-based release workflow (F-080/F-081, partial)

### Known limitations
- Wayland global hotkey requires desktop portal consent; not yet validated on a real Ubuntu session (F-070 pending)
- `.deb` package builds on Linux CI/release only; not verified locally
- `rememberPosition` and overlay `size`/`placement` presets not implemented
- No E2E tests yet; manual OS testing pending
