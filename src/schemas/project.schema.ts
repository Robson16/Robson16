import { ProjectLinkType } from '@prisma/client'
import { z } from 'zod'

import { requireAtLeastOneTranslation } from '@/schemas/common.schema'

export const ProjectLinkTypeValues = Object.values(ProjectLinkType) as [
  string,
  ...string[],
]

const projectFieldsObject = z.object({
  tier: z.number().int(),
  showInResume: z.boolean().default(false),
  resumeOrder: z.number().int().positive().nullable().optional(),
  developedAt: z.preprocess(
    (val) => (typeof val === 'string' ? new Date(val) : val),
    z.date(),
  ),
  gallery: z.array(z.string().url()).optional(),
  translations: z.array(
    z.object({
      locale: z.string().trim().min(1),
      title: z.string(),
      description: z.string(),
      challenge: z.string().optional(),
      resumeSummary: z.string().optional(),
      solution: z.string().optional(),
      impact: z.string().optional(),
    }),
  ),
  skillIds: z.array(z.string().trim().min(1)),
  links: z
    .array(
      z.object({
        type: z.enum(ProjectLinkTypeValues),
        url: z.string().url({ message: 'Invalid URL format' }),
      }),
    )
    .optional(),
  experienceId: z.string().optional(),
})

const projectFields = projectFieldsObject.superRefine((data, ctx) => {
  requireAtLeastOneTranslation(data.translations, ctx, [
    { field: 'title', message: 'Title is required.' },
    { field: 'description', message: 'Description is required.' },
  ])
})

export const createProjectSchema = projectFields

export type CreateProjectInput = z.infer<typeof createProjectSchema>

export const updateProjectSchema = projectFieldsObject
  .extend({
    existingGalleryOrder: z.array(z.string().trim().min(1)).optional(),
  })
  .superRefine((data, ctx) => {
    requireAtLeastOneTranslation(data.translations, ctx, [
      { field: 'title', message: 'Title is required.' },
      { field: 'description', message: 'Description is required.' },
    ])
  })

export type UpdateProjectInput = z.infer<typeof updateProjectSchema>
