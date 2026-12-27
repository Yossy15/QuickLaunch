import type { AppSettings } from './settings-schema';

const OVERLAY_WIDTH = 380;
const ROW_HEIGHT = 40;
const GAP = 6;
const CHROME_HEIGHT = 72;

export function overlayContentSize(
  settings: AppSettings,
  itemCount: number,
): { width: number; height: number } {
  const visible = Math.min(
    Math.max(0, itemCount),
    settings.overlay.shortcutLimit,
  );
  const rows = Math.max(1, visible);
  return {
    width: OVERLAY_WIDTH,
    height: rows * ROW_HEIGHT + Math.max(0, rows - 1) * GAP + CHROME_HEIGHT,
  };
}
