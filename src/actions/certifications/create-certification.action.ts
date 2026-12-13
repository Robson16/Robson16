'use server'

import { isAdminSession } from '@/lib/admin-auth'
import { db } from '@/lib/prisma'
import { revalidatePortfolioCache } from '@/lib/revalidate-portfolio'
import {
  CreateCertificationInput,
  createCertificationSchema,
} from '@/schemas/certification.schema'
import { validateTranslations } from '@/utils/validate-translations'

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
