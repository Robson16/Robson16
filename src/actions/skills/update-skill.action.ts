'use server'

import { z } from 'zod'

import { isAdminSession } from '@/lib/admin-auth'
import { db } from '@/lib/prisma'
import { revalidatePortfolioCache } from '@/lib/revalidate-portfolio'
import { UpdateSkillInput, updateSkillSchema } from '@/schemas/skill.schema'
import { validateTranslations } from '@/utils/validate-translations'

export async function updateSkillAction(id: string, data: UpdateSkillInput) {
  try {
    if (!(await isAdminSession())) {
      return { success: false, error: 'Unauthorized.' }
    }
    const validatedId = z.string().trim().min(1).parse(id)
    const validatedData = updateSkillSchema.parse(data)
    const translationError = await validateTranslations(
      validatedData.translations,
      ['name'],
    )

    if (translationError) {
      return { success: false, error: translationError }
    }

    await db.skill.update({
      where: { id: validatedId },
      data: {
        icon: validatedData.icon || null,
        category: validatedData.category,
        showInResume: validatedData.showInResume,
        translations: {
          deleteMany: { skillId: validatedId },
          create: validatedData.translations.map((translation) => ({
            locale: translation.locale,
            name: translation.name,
          })),
        },
      },
    })

    revalidatePortfolioCache({ adminSection: 'skills' })

    return {
      success: true,
    }
  } catch (error) {
    console.error('Error updating skill: ', error)

    return {
      success: false,
      error: 'Error updating skill in database.',
    }
  }
}
