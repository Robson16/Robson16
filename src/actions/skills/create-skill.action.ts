'use server'

import { isAdminSession } from '@/lib/admin-auth'
import { db } from '@/lib/prisma'
import { revalidatePortfolioCache } from '@/lib/revalidate-portfolio'
import { CreateSkillInput, createSkillSchema } from '@/schemas/skill.schema'
import { validateTranslations } from '@/utils/validate-translations'

export async function createSkillAction(data: CreateSkillInput) {
  try {
    if (!(await isAdminSession())) {
      return { success: false, error: 'Unauthorized.' }
    }

    const validatedData = createSkillSchema.parse(data)
    const translationError = await validateTranslations(
      validatedData.translations,
      ['name'],
    )

    if (translationError) {
      return { success: false, error: translationError }
    }

    const skill = await db.skill.create({
      data: {
        icon: validatedData.icon || null,
        category: validatedData.category,
        showInResume: validatedData.showInResume,
        translations: {
          create: validatedData.translations.map((translation) => ({
            locale: translation.locale,
            name: translation.name,
          })),
        },
      },
    })

    revalidatePortfolioCache({ adminSection: 'skills' })

    return { success: true, skillId: skill.id }
  } catch (error) {
    console.error('Error creating skill: ', error)

    return {
      success: false,
      error: 'Error saving skill to database.',
    }
  }
}
