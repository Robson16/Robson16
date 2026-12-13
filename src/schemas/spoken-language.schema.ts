import { z } from 'zod'

const spokenLanguageFields = z.object({
  level: z.enum(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']),
  isNative: z.boolean(),
  order: z.number().int().min(0),
  translations: z.array(
    z.object({
      locale: z.string().trim().min(1),
      name: z.string().trim(),
    }),
  ),
})

export const createSpokenLanguageSchema = spokenLanguageFields

export type CreateSpokenLanguageInput = z.infer<
  typeof createSpokenLanguageSchema
>

export const updateSpokenLanguageSchema = spokenLanguageFields

export type UpdateSpokenLanguageInput = z.infer<
  typeof updateSpokenLanguageSchema
>
