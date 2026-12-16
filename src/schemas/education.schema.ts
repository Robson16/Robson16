import { z } from 'zod'

import { requireAtLeastOneTranslation } from '@/schemas/common.schema'

const educationFields = z
  .object({
    startDate: z.iso.date(),
    endDate: z.iso.date().nullable(),
    order: z.number().int(),
    translations: z.array(
      z.object({
        locale: z.string().trim().min(1),
        title: z.string(),
        institution: z.string(),
        description: z.string(),
      }),
    ),
  })
  .superRefine((data, ctx) => {
    requireAtLeastOneTranslation(data.translations, ctx, [
      { field: 'title', message: 'Title is required.' },
      { field: 'institution', message: 'Institution is required.' },
      { field: 'description', message: 'Description is required.' },
    ])
  })

export const createEducationSchema = educationFields

export type CreateEducationInput = z.infer<typeof createEducationSchema>

export const updateEducationSchema = educationFields

export type UpdateEducationInput = z.infer<typeof updateEducationSchema>
