import { z } from 'zod';

export const LAUNCH_TARGET_TYPES = [
  'executable',
  'command',
  'desktop-entry',
  'uri',
] as const;

export const launchTargetSchema = z.object({
  type: z.enum(LAUNCH_TARGET_TYPES),
  target: z.string().min(1),
  args: z.array(z.string()).default([]),
  workingDirectory: z.string().nullable().default(null),
});

export const shortcutSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  enabled: z.boolean().default(true),
  sortOrder: z.number().int().default(0),
  icon: z
    .object({
      type: z.enum(['system', 'file', 'none']),
      path: z.string().nullable(),
    })
    .default({ type: 'none', path: null }),
  launch: z.object({
    windows: launchTargetSchema.optional(),
    linux: launchTargetSchema.optional(),
  }),
});

export const settingsSchema = z.object({
  schemaVersion: z.literal(1),
  general: z.object({
    startAtLogin: z.boolean(),
    minimizeToTray: z.boolean(),
    launchOnStartupHidden: z.boolean(),
  }),
  hotkey: z.object({
    toggleOverlay: z.string().min(1),
  }),
  overlay: z.object({
    shortcutLimit: z.number().int().min(1).max(24),
    columns: z.number().int().min(1).max(8).nullable(),
    placement: z.string(),
    size: z.string(),
    theme: z.enum(['system', 'dark', 'light']),
    opacity: z.number().int().min(0).max(100),
    closeOnOutsideClick: z.boolean(),
    closeAfterLaunch: z.boolean(),
    rememberPosition: z.boolean(),
  }),
  shortcuts: z.array(shortcutSchema),
});

export type LaunchTarget = z.infer<typeof launchTargetSchema>;
export type Shortcut = z.infer<typeof shortcutSchema>;
export type AppSettings = z.infer<typeof settingsSchema>;
