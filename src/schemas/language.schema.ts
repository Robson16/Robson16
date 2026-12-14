import { z } from 'zod'

export const languageCodeSchema = z
  .string()
  .trim()
  .min(2, 'Language code must be at least 2 characters.')
  .max(5, 'Language code must be at most 5 characters.')

export const updateLanguageSchema = z.object({
  name: z.string().trim().min(1, 'Language name is required.'),
  isDefault: z.boolean(),
})

export type UpdateLanguageInput = z.infer<typeof updateLanguageSchema>

export const createLanguageSchema = updateLanguageSchema.extend({
  code: languageCodeSchema,
})

export type CreateLanguageInput = z.infer<typeof createLanguageSchema>

export function parseLanguageCode(code: string): string {
  return languageCodeSchema.parse(code)
}
