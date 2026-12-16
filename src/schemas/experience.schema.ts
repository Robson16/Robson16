import { z } from 'zod'

import { requireAtLeastOneTranslation } from '@/schemas/common.schema'

const experienceFields = z
  .object({
    startDate: z.iso.date(),
    endDate: z.iso.date().nullable(),
    resumeVisibility: z.enum(['FULL', 'COMPACT', 'HIDDEN']).default('FULL'),
    resumeGroup: z.string().trim().nullable().optional(),
    translations: z.array(
      z.object({
        locale: z.string().trim().min(1),
        companyName: z.string().nullable(),
        role: z.string(),
        description: z.string(),
      }),
    ),
    skillIds: z.array(z.string().trim().min(1)),
  })
  .superRefine((data, ctx) => {
    requireAtLeastOneTranslation(data.translations, ctx, [
      { field: 'role', message: 'Role is required.' },
      { field: 'description', message: 'Description is required.' },
    ])
  })

export const createExperienceSchema = experienceFields

export type CreateExperienceInput = z.infer<typeof createExperienceSchema>

export const updateExperienceSchema = experienceFields

export type UpdateExperienceInput = z.infer<typeof updateExperienceSchema>
