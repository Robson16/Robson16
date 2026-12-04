'use server'

import { Prisma } from '@prisma/client'
import { z } from 'zod'

import { isAdminSession } from '@/app/_lib/admin-auth'
import { db } from '@/app/_lib/prisma'
import { revalidatePortfolioCache } from '@/app/_lib/revalidate-portfolio'
import { validateTranslations } from '@/app/_utils/validate-translations'

const createSpokenLanguageSchema = z.object({
  level: z.enum(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']),
  isNative: z.boolean(),
  order: z.number().int().min(0),
  translations: z.array(
    z.object({
      locale: z.string().trim().min(1),
      name: z.string().trim(),
    }),
  ),
})

export type CreateSpokenLanguageInput = z.infer<
  typeof createSpokenLanguageSchema
>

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
