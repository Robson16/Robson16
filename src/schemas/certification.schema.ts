import { CertificationType } from '@prisma/client'
import { z } from 'zod'

import { requireAtLeastOneTranslation } from '@/schemas/common.schema'

const certificationFields = z
  .object({
    issuer: z.string().trim().min(1),
    type: z.enum(CertificationType).default(CertificationType.COURSE),
    issuedAt: z.iso.date(),
    workloadHours: z.number().int().positive().nullable().optional(),
    credentialId: z.string().trim().nullable().optional(),
    credentialUrl: z.string().trim().url().nullable().optional(),
    showInResume: z.boolean().default(false),
    order: z.number().int().nonnegative().default(0),
    parentId: z
      .string()
      .trim()
      .transform((val) => (val === '' ? null : val))
      .nullable()
      .optional(),
    translations: z.array(
      z.object({
        locale: z.string().trim().min(1),
        title: z.string(),
        description: z.string().nullable().optional(),
      }),
    ),
    skillIds: z.array(z.string().trim().min(1)).default([]),
  })
  .superRefine((data, ctx) => {
    requireAtLeastOneTranslation(data.translations, ctx, [
      { field: 'title', message: 'Title is required.' },
    ])
  })

export const createCertificationSchema = certificationFields

export type CreateCertificationInput = z.infer<typeof createCertificationSchema>

export const updateCertificationSchema = certificationFields

export type UpdateCertificationInput = z.infer<typeof updateCertificationSchema>
