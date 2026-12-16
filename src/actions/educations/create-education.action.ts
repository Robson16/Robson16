'use server'

import { isAdminSession } from '@/lib/admin-auth'
import { db } from '@/lib/prisma'
import { revalidatePortfolioCache } from '@/lib/revalidate-portfolio'
import {
  CreateEducationInput,
  createEducationSchema,
} from '@/schemas/education.schema'
import { validateTranslations } from '@/utils/validate-translations'

export async function createEducationAction(inputData: CreateEducationInput) {
  try {
    if (!(await isAdminSession())) {
      return { success: false, error: 'Unauthorized.' }
    }

    const data = createEducationSchema.parse(inputData)

    const translationError = await validateTranslations(data.translations, [
      'title',
      'institution',
      'description',
    ])

    if (translationError) {
      return { success: false, error: translationError }
    }

    const education = await db.education.create({
      data: {
        startDate: new Date(data.startDate),
        endDate: data.endDate ? new Date(data.endDate) : null,
        order: data.order,
        translations: {
          create: data.translations.map((translation) => ({
            locale: translation.locale,
            title: translation.title,
            institution: translation.institution,
            description: translation.description,
          })),
        },
      },
    })

    revalidatePortfolioCache({ adminSection: 'education' })

    return { success: true, educationId: education.id }
  } catch (error) {
    console.error('Error creating education: ', error)

    return {
      success: false,
      error: 'Error saving education to database.',
    }
  }
}
