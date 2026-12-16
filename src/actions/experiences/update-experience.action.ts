'use server'

import { z } from 'zod'

import { isAdminSession } from '@/lib/admin-auth'
import { db } from '@/lib/prisma'
import { revalidatePortfolioCache } from '@/lib/revalidate-portfolio'
import {
  UpdateExperienceInput,
  updateExperienceSchema,
} from '@/schemas/experience.schema'
import { validateTranslations } from '@/utils/validate-translations'

export async function updateExperienceAction(
  id: string,
  data: UpdateExperienceInput,
) {
  try {
    if (!(await isAdminSession())) {
      return { success: false, error: 'Unauthorized.' }
    }

    const validatedId = z.string().trim().min(1).parse(id)
    const validatedData = updateExperienceSchema.parse(data)
    const translationError = await validateTranslations(
      validatedData.translations,
      ['role', 'description'],
    )

    if (translationError) {
      return { success: false, error: translationError }
    }

    await db.experience.update({
      where: { id: validatedId },
      data: {
        startDate: new Date(validatedData.startDate),
        endDate: validatedData.endDate ? new Date(validatedData.endDate) : null,
        resumeVisibility: validatedData.resumeVisibility,
        resumeGroup:
          validatedData.resumeVisibility === 'COMPACT'
            ? (validatedData.resumeGroup ?? null)
            : null,
        translations: {
          deleteMany: {
            experienceId: validatedId,
          },
          create: validatedData.translations.map((translation) => ({
            locale: translation.locale,
            companyName: translation.companyName,
            role: translation.role,
            description: translation.description,
          })),
        },
        experienceSkills: {
          deleteMany: {
            experienceId: validatedId,
          },
          create: Array.from(new Set(validatedData.skillIds)).map(
            (skillId) => ({
              skillId,
            }),
          ),
        },
      },
    })

    revalidatePortfolioCache({ adminSection: 'experiences' })

    return {
      success: true,
    }
  } catch (error) {
    console.error('Error updating experience: ', error)

    return {
      success: false,
      error: 'Error updating experience in database.',
    }
  }
}
