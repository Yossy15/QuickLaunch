import type { AppSettings } from './settings-schema';

const CARD_SIZE = 104;
const GAP = 10;
const PADDING_X = 36;
const PADDING_Y = 100;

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
    width: columns * CARD_SIZE + (columns - 1) * GAP + PADDING_X,
    height: rows * CARD_SIZE + (rows - 1) * GAP + PADDING_Y,
  };
}
