import { z } from 'zod'

const educationFields = z.object({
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

export const createEducationSchema = educationFields

export type CreateEducationInput = z.infer<typeof createEducationSchema>

export const updateEducationSchema = educationFields

export type UpdateEducationInput = z.infer<typeof updateEducationSchema>
