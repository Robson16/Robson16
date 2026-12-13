'use server'

import { isAdminSession } from '@/lib/admin-auth'
import { db } from '@/lib/prisma'
import { revalidatePortfolioCache } from '@/lib/revalidate-portfolio'
import { parseEntityId } from '@/schemas/common.schema'

export async function deleteSpokenLanguageAction(id: string) {
  try {
    if (!(await isAdminSession())) {
      return { success: false, error: 'Unauthorized.' }
    }

    const validatedId = parseEntityId(id)

    await db.spokenLanguage.delete({
      where: {
        id: validatedId,
      },
    })
    revalidatePortfolioCache({ adminSection: 'profile' })
    return { success: true }
  } catch (error) {
    console.error('Error deleting spoken language:', error)
    return { success: false, error: 'Internal error deleting spoken language.' }
  }
}
