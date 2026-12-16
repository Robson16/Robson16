import { z } from 'zod'

import { requireAtLeastOneTranslation } from '@/schemas/common.schema'

export const updateProfileSchema = z
  .object({
    name: z.string().trim().min(1),
    email: z.email(),
    phone: z.string().trim().min(1),
    locationUrl: z.url(),
    avatarUrl: z.union([z.url(), z.literal('')]).optional(),
    translations: z.array(
      z.object({
        locale: z.string().trim().min(1),
        title: z.string(),
        locationName: z.string(),
        bio: z.string(),
        objective: z.string(),
      }),
    ),
  })
  .superRefine((data, ctx) => {
    requireAtLeastOneTranslation(data.translations, ctx, [
      { field: 'title', message: 'Title is required.' },
      { field: 'locationName', message: 'Location name is required.' },
      { field: 'bio', message: 'Bio is required.' },
      { field: 'objective', message: 'Objective is required.' },
    ])
  })

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>
