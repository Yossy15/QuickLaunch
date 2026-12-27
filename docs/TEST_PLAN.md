# Test Plan

See `docs/PROJECT_PLAN.md` §9 for the full strategy.

## Automated (run in CI on windows-latest + ubuntu-latest)

- `npm run lint` — ESLint
- `npm run typecheck` — tsc --noEmit
- `npm test` — Vitest unit tests (`tests/unit/`)
- `npm run package` — Forge package smoke build

## Manual (pending — requires real OS sessions)

- Windows: hotkey toggle, overlay over other apps, multi-monitor, DPI scaling,
  installer install/uninstall, start-at-login after reboot
- Ubuntu X11/Wayland: portal consent for global hotkey, `.desktop` autostart,
  `.deb` install/uninstall — record OS/DE/session/Electron version per run

## E2E

Not implemented yet. Playwright Electron support is experimental; evaluate
before adopting (plan §9.3).
