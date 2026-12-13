import { z } from 'zod'

const featureFields = z.object({
  icon: z.string().trim().min(1),
  order: z.number().int(),
  translations: z.array(
    z.object({
      locale: z.string().trim().min(1),
      title: z.string(),
      description: z.string(),
    }),
  ),
})

export const createFeatureSchema = featureFields

export type CreateFeatureInput = z.infer<typeof createFeatureSchema>

export const updateFeatureSchema = featureFields

export type UpdateFeatureInput = z.infer<typeof updateFeatureSchema>
