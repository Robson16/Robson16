'use server'

import { CertificationType } from '@prisma/client'
import { z } from 'zod'

import { isAdminSession } from '@/app/_lib/admin-auth'
import { db } from '@/app/_lib/prisma'
import { revalidatePortfolioCache } from '@/app/_lib/revalidate-portfolio'
import { validateTranslations } from '@/app/_utils/validate-translations'

const createCertificationSchema = z.object({
  issuer: z.string().trim().min(1),
  type: z.enum(CertificationType).default(CertificationType.COURSE),
  issuedAt: z.iso.date(),
  workloadHours: z.number().int().positive().nullable().optional(),
  credentialId: z.string().trim().nullable().optional(),
  credentialUrl: z.string().trim().url().nullable().optional(),
  showInResume: z.boolean().default(false),
  order: z.number().int().nonnegative().default(0),
  parentId: z.string().trim().min(1).nullable().optional(),
  translations: z.array(
    z.object({
      locale: z.string().trim().min(1),
      title: z.string(),
      description: z.string().nullable().optional(),
    }),
  ),
  skillIds: z.array(z.string().trim().min(1)).default([]),
})

export type CreateCertificationInput = z.infer<typeof createCertificationSchema>

export async function createCertificationAction(
  data: CreateCertificationInput,
) {
  try {
    if (!(await isAdminSession())) {
      return { success: false, error: 'Unauthorized.' }
    }

    const validatedData = createCertificationSchema.parse(data)
    const translationError = await validateTranslations(
      validatedData.translations,
      ['title'],
    )

    if (translationError) {
      return { success: false, error: translationError }
    }

    if (validatedData.parentId) {
      const parent = await db.certification.findUnique({
        where: { id: validatedData.parentId },
        select: { id: true },
      })
      if (!parent) {
        return { success: false, error: 'Invalid parent certification.' }
      }
    }

    const certification = await db.certification.create({
      data: {
        issuer: validatedData.issuer,
        type: validatedData.type,
        issuedAt: new Date(validatedData.issuedAt),
        workloadHours: validatedData.workloadHours ?? null,
        credentialId: validatedData.credentialId?.trim() || null,
        credentialUrl: validatedData.credentialUrl?.trim() || null,
        showInResume: validatedData.showInResume,
        order: validatedData.order,
        parentId: validatedData.parentId ?? null,
        translations: {
          create: validatedData.translations.map((translation) => ({
            locale: translation.locale,
            title: translation.title,
            description: translation.description?.trim() || null,
          })),
        },
        skills: {
          create: Array.from(new Set(validatedData.skillIds)).map(
            (skillId) => ({
              skillId,
            }),
          ),
        },
      },
    })

    revalidatePortfolioCache({ adminSection: 'certifications' })

    return { success: true, certificationId: certification.id }
  } catch (error) {
    console.error('Error creating certification: ', error)
    return {
      success: false,
      error: 'Error saving certification to database.',
    }
  }
}
