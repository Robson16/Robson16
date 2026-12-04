'use server'

import { z } from 'zod'

import { isAdminSession } from '@/app/_lib/admin-auth'
import { db } from '@/app/_lib/prisma'
import { revalidatePortfolioCache } from '@/app/_lib/revalidate-portfolio'
import { validateTranslations } from '@/app/_utils/validate-translations'

const updateSpokenLanguageSchema = z.object({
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

export type UpdateSpokenLanguageInput = z.infer<
  typeof updateSpokenLanguageSchema
>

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
