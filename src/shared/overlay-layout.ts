import type { AppSettings } from './settings-schema';

const CARD_WIDTH = 120;
const CARD_HEIGHT = 118;
const GAP = 12;
const PADDING_X = 48;
const PADDING_Y = 150;

export function overlayContentSize(
  settings: AppSettings,
  itemCount: number,
): { width: number; height: number } {
  const columns = Math.max(1, settings.overlay.columns ?? 3);
  const visible = Math.min(
    Math.max(0, itemCount),
    settings.overlay.shortcutLimit,
  );
  const rows = Math.max(1, Math.ceil(visible / columns));
  return {
    width: columns * CARD_WIDTH + (columns - 1) * GAP + PADDING_X,
    height: rows * CARD_HEIGHT + (rows - 1) * GAP + PADDING_Y,
  };
}
