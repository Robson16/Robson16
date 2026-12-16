import { SkillCategory } from '@prisma/client'
import { z } from 'zod'

import { requireAtLeastOneTranslation } from '@/schemas/common.schema'

const skillFields = z
  .object({
    icon: z
      .string()
      .trim()
      .transform((value) => value || null)
      .nullable()
      .optional(),
    category: z
      .enum(SkillCategory, {
        error: 'Please select a valid category.',
      })
      .default(SkillCategory.FRONTEND),
    showInResume: z.boolean().default(true),
    translations: z.array(
      z.object({
        locale: z.string().trim().min(1),
        name: z.string().trim(),
      }),
    ),
  })
  .superRefine((data, ctx) => {
    requireAtLeastOneTranslation(data.translations, ctx, [
      { field: 'name', message: 'Skill name is required.' },
    ])
  })

export const createSkillSchema = skillFields

export type CreateSkillInput = z.infer<typeof createSkillSchema>

export const updateSkillSchema = skillFields

export type UpdateSkillInput = z.infer<typeof updateSkillSchema>
