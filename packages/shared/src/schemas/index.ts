import { z } from 'zod';

export const HealthResponseSchema = z.object({
  status: z.enum(['ok', 'error']),
  service: z.string(),
  version: z.string().optional(),
  uptime: z.number().optional()
});

export const OpenRepoSchema = z.object({
  path: z.string().min(1, 'Path is required')
});

export const CommitsQuerySchema = z.object({
  limit: z.coerce.number().min(1).max(500).default(50),
  branch: z.string().optional()
});

export const ThemeColorsSchema = z.object({
  background: z.string(),
  surface: z.string(),
  primary: z.string(),
  secondary: z.string(),
  success: z.string(),
  warning: z.string(),
  error: z.string(),
  text: z.string(),
  muted: z.string(),
  border: z.string().optional(),
  glow: z.string().optional()
});

export const ThemeEffectsSchema = z.object({
  glow: z.boolean(),
  scanlines: z.boolean(),
  animations: z.boolean(),
  crt: z.boolean().optional()
});

export const ThemeTypographySchema = z.object({
  font: z.string(),
  monoFont: z.string().optional()
});

export const ThemeDefinitionSchema = z.object({
  name: z.string().min(1),
  version: z.string(),
  description: z.string().optional(),
  colors: ThemeColorsSchema,
  effects: ThemeEffectsSchema,
  typography: ThemeTypographySchema
});
