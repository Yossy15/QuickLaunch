import type { Shortcut } from './settings-schema';

export function nextSortOrder(shortcuts: Shortcut[]): number {
  return shortcuts.reduce((max, s) => Math.max(max, s.sortOrder), -1) + 1;
}

export function withSortOrder(shortcuts: Shortcut[], ids: string[]): Shortcut[] {
  const order = new Map(ids.map((id, index) => [id, index]));
  return shortcuts.map((s) => ({
    ...s,
    sortOrder: order.get(s.id) ?? s.sortOrder,
  }));
}
