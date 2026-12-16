'use server'

import { isAdminSession } from '@/lib/admin-auth'
import { db } from '@/lib/prisma'
import { revalidatePortfolioCache } from '@/lib/revalidate-portfolio'
import {
  CreateExperienceInput,
  createExperienceSchema,
} from '@/schemas/experience.schema'
import { validateTranslations } from '@/utils/validate-translations'

export async function createExperienceAction(data: CreateExperienceInput) {
  try {
    if (!(await isAdminSession())) {
      return { success: false, error: 'Unauthorized.' }
    }

    const validatedData = createExperienceSchema.parse(data)
    const translationError = await validateTranslations(
      validatedData.translations,
      ['role', 'description'],
    )

    if (translationError) {
      return { success: false, error: translationError }
    }

    const experience = await db.experience.create({
      data: {
        startDate: new Date(validatedData.startDate),
        endDate: validatedData.endDate ? new Date(validatedData.endDate) : null,
        resumeVisibility: validatedData.resumeVisibility,
        resumeGroup:
          validatedData.resumeVisibility === 'COMPACT'
            ? (validatedData.resumeGroup ?? null)
            : null,
        translations: {
          create: validatedData.translations.map((translation) => ({
            locale: translation.locale,
            companyName: translation.companyName,
            role: translation.role,
            description: translation.description,
          })),
        },
        experienceSkills: {
          create: Array.from(new Set(validatedData.skillIds)).map(
            (skillId) => ({
              skillId,
            }),
          ),
        },
      },
    })

    revalidatePortfolioCache({ adminSection: 'experiences' })

    return { success: true, experienceId: experience.id }
  } catch (error) {
    console.error('Error creating experience: ', error)

    return {
      success: false,
      error: 'Error saving experience to database.',
    }
  }
}
