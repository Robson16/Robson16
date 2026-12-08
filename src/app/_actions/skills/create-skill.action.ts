'use server'

import { SkillCategory } from '@prisma/client'
import { z } from 'zod'

import { isAdminSession } from '@/app/_lib/admin-auth'
import { db } from '@/app/_lib/prisma'
import { revalidatePortfolioCache } from '@/app/_lib/revalidate-portfolio'
import { validateTranslations } from '@/app/_utils/validate-translations'

const createSkillSchema = z.object({
  icon: z.string().trim().nullable().optional(),
  category: z.enum(SkillCategory).default(SkillCategory.FRONTEND),
  showInResume: z.boolean().default(true),
  translations: z.array(
    z.object({
      locale: z.string().trim().min(1),
      name: z.string(),
    }),
  ),
})

export type CreateSkillInput = z.infer<typeof createSkillSchema>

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
