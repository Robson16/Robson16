import { z } from 'zod'

export const entityIdSchema = z.string().trim().min(1, 'ID is required.')

export function parseEntityId(id: string): string {
  return entityIdSchema.parse(id)
}
