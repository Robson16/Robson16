'use server'

import { isAdminSession } from '@/lib/admin-auth'
import { db } from '@/lib/prisma'
import { revalidatePortfolioCache } from '@/lib/revalidate-portfolio'
import {
  CreateFeatureInput,
  createFeatureSchema,
} from '@/schemas/feature.schema'
import { validateTranslations } from '@/utils/validate-translations'

export async function createFeatureAction(data: CreateFeatureInput) {
  try {
    if (!(await isAdminSession())) {
      return { success: false, error: 'Unauthorized.' }
    }

    const validatedData = createFeatureSchema.parse(data)
    const translationError = await validateTranslations(
      validatedData.translations,
      ['title', 'description'],
    )

    if (translationError) {
      return { success: false, error: translationError }
    }

    const feature = await db.feature.create({
      data: {
        icon: validatedData.icon,
        order: validatedData.order,
        translations: {
          create: validatedData.translations.map((translation) => ({
            locale: translation.locale,
            title: translation.title,
            description: translation.description,
          })),
        },
      },
    })

    revalidatePortfolioCache({ adminSection: 'profile' })

    return { success: true, featureId: feature.id }
  } catch (error) {
    console.error('Error creating feature: ', error)

    return {
      success: false,
      error: 'Error saving feature to database.',
    }
  }
}
