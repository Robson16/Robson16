import { z } from 'zod'

const experienceFields = z.object({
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

export const createExperienceSchema = experienceFields

export type CreateExperienceInput = z.infer<typeof createExperienceSchema>

export const updateExperienceSchema = experienceFields

export type UpdateExperienceInput = z.infer<typeof updateExperienceSchema>
