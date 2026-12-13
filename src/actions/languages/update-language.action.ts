'use server'

import { isAdminSession } from '@/lib/admin-auth'
import { db } from '@/lib/prisma'
import { revalidatePortfolioCache } from '@/lib/revalidate-portfolio'
import {
  languageCodeSchema,
  UpdateLanguageInput,
  updateLanguageSchema,
} from '@/schemas/language.schema'

export async function updateLanguageAction(
  code: string,
  data: UpdateLanguageInput,
) {
  try {
    if (!(await isAdminSession())) {
      return { success: false, error: 'Unauthorized.' }
    }

    const validatedCode = languageCodeSchema.parse(code)
    const validatedData = updateLanguageSchema.parse(data)

    // If the user is marking THIS language as the new default
    if (validatedData.isDefault) {
      // Remove o status de padrão de todos os outros idiomas primeiro
      await db.language.updateMany({
        where: { isDefault: true, code: { not: validatedCode } },
        data: { isDefault: false },
      })
    } else {
      // Security lock: Prevent the user from "unchecking" the single default language.
      const currentLanguage = await db.language.findUnique({
        where: {
          code: validatedCode,
        },
      })

      if (currentLanguage?.isDefault && !validatedData.isDefault) {
        return {
          success: false,
          error:
            'You cannot remove the default status from this language. Set another language as default first.',
        }
      }
    }

    await db.language.update({
      where: { code: validatedCode },
      data: {
        name: validatedData.name,
        isDefault: validatedData.isDefault,
      },
    })

    revalidatePortfolioCache({ adminSection: 'languages' })

    return { success: true }
  } catch (error: unknown) {
    console.error('Error updating language: ', error)

    if (error instanceof Error) {
      return {
        success: false,
        error: `Error updating language: ${error.message}`,
      }
    }

    return {
      success: false,
      error: 'An unexpected error occurred.',
    }
  }
}
