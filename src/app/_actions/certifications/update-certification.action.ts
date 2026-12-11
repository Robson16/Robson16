'use server'

import { CertificationType } from '@prisma/client'
import { z } from 'zod'

import { isAdminSession } from '@/app/_lib/admin-auth'
import { db } from '@/app/_lib/prisma'
import { revalidatePortfolioCache } from '@/app/_lib/revalidate-portfolio'
import { validateTranslations } from '@/app/_utils/validate-translations'

const updateCertificationSchema = z.object({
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

export type UpdateCertificationInput = z.infer<typeof updateCertificationSchema>

export async function updateCertificationAction(
  id: string,
  data: UpdateCertificationInput,
) {
  try {
    if (!(await isAdminSession())) {
      return { success: false, error: 'Unauthorized.' }
    }

    const validatedId = z.string().trim().min(1).parse(id)
    const validatedData = updateCertificationSchema.parse(data)
    const translationError = await validateTranslations(
      validatedData.translations,
      ['title'],
    )

    if (translationError) {
      return { success: false, error: translationError }
    }

    if (validatedData.parentId) {
      if (validatedData.parentId === validatedId) {
        return {
          success: false,
          error: 'A certification cannot be its own parent.',
        }
      }
      const parent = await db.certification.findUnique({
        where: { id: validatedData.parentId },
        select: { id: true },
      })
      if (!parent) {
        return { success: false, error: 'Invalid parent certification.' }
      }
    }

    await db.certification.update({
      where: { id: validatedId },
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
          deleteMany: { certificationId: validatedId },
          create: validatedData.translations.map((translation) => ({
            locale: translation.locale,
            title: translation.title,
            description: translation.description?.trim() || null,
          })),
        },
        skills: {
          deleteMany: { certificationId: validatedId },
          create: Array.from(new Set(validatedData.skillIds)).map(
            (skillId) => ({
              skillId,
            }),
          ),
        },
      },
    })

    revalidatePortfolioCache({ adminSection: 'certifications' })

    return { success: true }
  } catch (error) {
    console.error('Error updating certification: ', error)
    return {
      success: false,
      error: 'Error updating certification.',
    }
  }
}
