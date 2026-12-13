'use server'

import { z } from 'zod'

import { isAdminSession } from '@/lib/admin-auth'
import { db } from '@/lib/prisma'
import { revalidatePortfolioCache } from '@/lib/revalidate-portfolio'
import {
  UpdateSpokenLanguageInput,
  updateSpokenLanguageSchema,
} from '@/schemas/spoken-language.schema'
import { validateTranslations } from '@/utils/validate-translations'

export async function updateSpokenLanguageAction(
  id: string,
  data: UpdateSpokenLanguageInput,
) {
  try {
    if (!(await isAdminSession())) {
      return { success: false, error: 'Unauthorized.' }
    }

    const validatedId = z.string().trim().min(1).parse(id)
    const validatedData = updateSpokenLanguageSchema.parse(data)
    const translationError = await validateTranslations(
      validatedData.translations,
      ['name'],
    )
    if (translationError) return { success: false, error: translationError }

    await db.spokenLanguage.update({
      where: { id: validatedId },
      data: {
        level: validatedData.level,
        isNative: validatedData.isNative,
        order: validatedData.order,
        translations: {
          deleteMany: { spokenLanguageId: validatedId },
          create: validatedData.translations.map((translation) => ({
            locale: translation.locale,
            name: translation.name,
          })),
        },
      },
    })

    revalidatePortfolioCache({ adminSection: 'profile' })
    return { success: true }
  } catch (error) {
    console.error('Error updating spoken language:', error)
    return { success: false, error: 'Internal error updating spoken language.' }
  }
}
