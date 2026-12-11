'use server'

import { z } from 'zod'

import { isAdminSession } from '@/lib/admin-auth'
import { db } from '@/lib/prisma'
import { revalidatePortfolioCache } from '@/lib/revalidate-portfolio'

export async function deleteSpokenLanguageAction(id: string) {
  try {
    if (!(await isAdminSession())) {
      return { success: false, error: 'Unauthorized.' }
    }

    await db.spokenLanguage.delete({
      where: { id: z.string().trim().min(1).parse(id) },
    })
    revalidatePortfolioCache({ adminSection: 'profile' })
    return { success: true }
  } catch (error) {
    console.error('Error deleting spoken language:', error)
    return { success: false, error: 'Internal error deleting spoken language.' }
  }
}
