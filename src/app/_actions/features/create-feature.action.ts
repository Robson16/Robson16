'use server'

import { z } from 'zod'

import { isAdminSession } from '@/app/_lib/admin-auth'
import { db } from '@/app/_lib/prisma'
import { revalidatePortfolioCache } from '@/app/_lib/revalidate-portfolio'
import { validateTranslations } from '@/app/_utils/validate-translations'

const createFeatureSchema = z.object({
  icon: z.string().trim().min(1),
  order: z.number().int(),
  translations: z.array(
    z.object({
      locale: z.string().trim().min(1),
      title: z.string(),
      description: z.string(),
    }),
  ),
})

export type CreateFeatureInput = z.infer<typeof createFeatureSchema>

export async function createFeatureAction(data: CreateFeatureInput) {
  try {
    if (!(await isAdminSession())) {
      return { success: false, error: 'Unauthorized.' }
    }

    const validatedData = createFeatureSchema.parse(data)
    const translationError = await validateTranslations(
      validatedData.translations,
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
