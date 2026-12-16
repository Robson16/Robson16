'use server'

import { isAdminSession } from '@/lib/admin-auth'
import { db } from '@/lib/prisma'
import { revalidatePortfolioCache } from '@/lib/revalidate-portfolio'
import {
  UpdateEducationInput,
  updateEducationSchema,
} from '@/schemas/education.schema'
import { validateTranslations } from '@/utils/validate-translations'

export async function updateEducationAction(
  id: string,
  updateData: UpdateEducationInput,
) {
  try {
    if (!(await isAdminSession())) {
      return { success: false, error: 'Unauthorized.' }
    }

    const data = updateEducationSchema.parse(updateData)
    const translationError = await validateTranslations(data.translations, [
      'title',
      'institution',
      'description',
    ])

    if (translationError) {
      return { success: false, error: translationError }
    }

    await db.education.update({
      where: { id },
      data: {
        startDate: new Date(data.startDate),
        endDate: data.endDate ? new Date(data.endDate) : null,
        order: data.order,
        translations: {
          deleteMany: { educationId: id },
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

    return {
      success: true,
    }
  } catch (error) {
    console.error('Error updating education: ', error)

    return {
      success: false,
      error: 'Error updating education in database.',
    }
  }
}
