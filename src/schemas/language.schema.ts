import { z } from 'zod'

const languageFields = z.object({
  name: z.string().trim().min(1),
  isDefault: z.boolean(),
})

export const createLanguageSchema = languageFields.extend({
  code: z.string().trim().min(2).max(5),
})

export type CreateLanguageInput = z.infer<typeof createLanguageSchema>

export const languageCodeSchema = z.string().trim().min(2).max(5)

export const updateLanguageSchema = languageFields

export type UpdateLanguageInput = z.infer<typeof updateLanguageSchema>
