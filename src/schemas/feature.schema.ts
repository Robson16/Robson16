import { z } from 'zod'

import { requireAtLeastOneTranslation } from '@/schemas/common.schema'

const featureFields = z
  .object({
    icon: z.string().trim().min(1, 'Icon is required.'),
    order: z.number().int(),
    translations: z.array(
      z.object({
        locale: z.string().trim().min(1),
        title: z.string().trim(),
        description: z.string().trim(),
      }),
    ),
  })
  .superRefine((data, ctx) => {
    requireAtLeastOneTranslation(data.translations, ctx, [
      { field: 'title', message: 'Title is required.' },
      { field: 'description', message: 'Description is required.' },
    ])
  })

export const createFeatureSchema = featureFields

export type CreateFeatureInput = z.infer<typeof createFeatureSchema>

export const updateFeatureSchema = featureFields

export type UpdateFeatureInput = z.infer<typeof updateFeatureSchema>
