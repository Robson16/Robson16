import { z } from 'zod'

export const entityIdSchema = z.string().trim().min(1, 'ID is required.')

export function parseEntityId(id: string): string {
  return entityIdSchema.parse(id)
}

export const languageCodeSchema = z.string().trim().min(2).max(5)

export function parseLanguageCode(code: string): string {
  return languageCodeSchema.parse(code)
}
