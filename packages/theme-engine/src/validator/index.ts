import { ThemeDefinition, ThemeDefinitionSchema } from '@sfg/shared';

export function validateTheme(data: unknown): { valid: boolean; theme?: ThemeDefinition; error?: string } {
  const result = ThemeDefinitionSchema.safeParse(data);
  if (!result.success) {
    return {
      valid: false,
      error: result.error.errors.map((e) => `${e.path.join('.')}: ${e.message}`).join(', ')
    };
  }
  return {
    valid: true,
    theme: result.data as ThemeDefinition
  };
}
