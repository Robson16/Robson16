import { SkillCategory } from '@prisma/client'
import { z } from 'zod'

const skillFields = z.object({
  icon: z.string().trim().nullable().optional(),
  category: z.enum(SkillCategory).default(SkillCategory.FRONTEND),
  showInResume: z.boolean().default(true),
  translations: z.array(
    z.object({
      locale: z.string().trim().min(1),
      name: z.string(),
    }),
  ),
})

export const createSkillSchema = skillFields

export type CreateSkillInput = z.infer<typeof createSkillSchema>

export const updateSkillSchema = skillFields

export type UpdateSkillInput = z.infer<typeof updateSkillSchema>
