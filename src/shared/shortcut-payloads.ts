import { z } from 'zod';
import { launchTargetSchema, shortcutSchema } from './settings-schema';

export const createShortcutPayloadSchema = z.object({
  name: z.string().min(1),
  enabled: z.boolean().optional(),
  icon: shortcutSchema.shape.icon.optional(),
  launch: z.object({
    windows: launchTargetSchema.optional(),
    linux: launchTargetSchema.optional(),
  }),
});

export const updateShortcutPayloadSchema = z.object({
  id: z.string().min(1),
  patch: createShortcutPayloadSchema.partial(),
});

export const deleteShortcutPayloadSchema = z.object({
  id: z.string().min(1),
});

export const reorderShortcutsPayloadSchema = z.object({
  ids: z.array(z.string().min(1)),
});

export const launchShortcutPayloadSchema = z.object({
  id: z.string().min(1),
});

export const pickFilePayloadSchema = z.object({
  filters: z
    .array(z.object({ name: z.string(), extensions: z.array(z.string()) }))
    .optional(),
});

export type CreateShortcutPayload = z.infer<typeof createShortcutPayloadSchema>;
export type UpdateShortcutPayload = z.infer<typeof updateShortcutPayloadSchema>;
