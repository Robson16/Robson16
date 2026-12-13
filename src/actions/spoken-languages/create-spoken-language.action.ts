'use server'

import { Prisma } from '@prisma/client'

import { isAdminSession } from '@/lib/admin-auth'
import { db } from '@/lib/prisma'
import { revalidatePortfolioCache } from '@/lib/revalidate-portfolio'
import {
  CreateSpokenLanguageInput,
  createSpokenLanguageSchema,
} from '@/schemas/spoken-language.schema'
import { validateTranslations } from '@/utils/validate-translations'

export async function createSpokenLanguageAction(
  data: CreateSpokenLanguageInput,
) {
  try {
    if (!(await isAdminSession())) {
      return { success: false, error: 'Unauthorized.' }
    }

    const validatedData = createSpokenLanguageSchema.parse(data)
    const translationError = await validateTranslations(
      validatedData.translations,
      ['name'],
    )
    if (translationError) return { success: false, error: translationError }

    const spokenLanguage = await db.spokenLanguage.create({
      data: {
        level: validatedData.level,
        isNative: validatedData.isNative,
        order: validatedData.order,
        translations: {
          create: validatedData.translations.map((translation) => ({
            locale: translation.locale,
            name: translation.name,
          })),
        },
      },
    })

    revalidatePortfolioCache({ adminSection: 'profile' })
    return { success: true, languageId: spokenLanguage.id }
  } catch (error) {
    console.error('Error creating spoken language:', error)
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      return { success: false, error: 'Error creating spoken language.' }
    }
    return { success: false, error: 'Internal error creating spoken language.' }
  }
}
