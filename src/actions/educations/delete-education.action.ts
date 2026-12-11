'use server'

import { z } from 'zod'

import { isAdminSession } from '@/lib/admin-auth'
import { db } from '@/lib/prisma'
import { revalidatePortfolioCache } from '@/lib/revalidate-portfolio'

export async function deleteEducationAction(id: string) {
  try {
    if (!(await isAdminSession())) {
      return { success: false, error: 'Unauthorized.' }
    }

    const validatedId = z.string().trim().min(1).parse(id)

    await db.education.delete({
      where: { id: validatedId },
    })

    revalidatePortfolioCache({ adminSection: 'education' })

    return {
      success: true,
    }
  } catch (error) {
    console.error('Error deleting education: ', error)

    return {
      success: false,
      error: 'Error deleting education.',
    }
  }
}
