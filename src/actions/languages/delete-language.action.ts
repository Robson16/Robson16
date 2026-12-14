'use server'

import { isAdminSession } from '@/lib/admin-auth'
import { db } from '@/lib/prisma'
import { revalidatePortfolioCache } from '@/lib/revalidate-portfolio'
import { parseLanguageCode } from '@/schemas/language.schema'

export async function deleteLanguageAction(code: string) {
  try {
    if (!(await isAdminSession())) {
      return { success: false, error: 'Unauthorized.' }
    }

    const validatedCode = parseLanguageCode(code)

    const language = await db.language.findUnique({
      where: { code: validatedCode },
    })

    if (language?.isDefault) {
      return {
        success: false,
        error:
          'Cannot delete the default language. Change the default language first.',
      }
    }

    await db.language.delete({
      where: {
        code: validatedCode,
      },
    })

    revalidatePortfolioCache({ adminSection: 'languages' })

    return {
      success: true,
    }
  } catch (error: unknown) {
    console.error('Error deleting language: ', error)

    return {
      success: false,
      error: 'Error deleting language.',
    }
  }
}
