'use server'

import { z } from 'zod'

import { isAdminSession } from '@/app/_lib/admin-auth'
import { db } from '@/app/_lib/prisma'
import { revalidatePortfolioCache } from '@/app/_lib/revalidate-portfolio'
import { validateTranslations } from '@/app/_utils/validate-translations'

const createExperienceSchema = z.object({
  startDate: z.iso.date(),
  endDate: z.iso.date().nullable(),
  resumeVisibility: z.enum(['FULL', 'COMPACT', 'HIDDEN']).default('FULL'),
  resumeGroup: z.string().trim().nullable().optional(),
  translations: z.array(
    z.object({
      locale: z.string().trim().min(1),
      companyName: z.string().nullable(),
      role: z.string(),
      description: z.string(),
    }),
  ),
  skillIds: z.array(z.string().trim().min(1)),
})

export type CreateExperienceInput = z.infer<typeof createExperienceSchema>

export async function createExperienceAction(data: CreateExperienceInput) {
  try {
    if (!(await isAdminSession())) {
      return { success: false, error: 'Unauthorized.' }
    }

    const validatedData = createExperienceSchema.parse(data)
    const translationError = await validateTranslations(
      validatedData.translations,
      ['companyName', 'role'],
    )

    if (translationError) {
      return { success: false, error: translationError }
    }

    const experience = await db.experience.create({
      data: {
        startDate: new Date(validatedData.startDate),
        endDate: validatedData.endDate ? new Date(validatedData.endDate) : null,
        resumeVisibility: validatedData.resumeVisibility,
        resumeGroup:
          validatedData.resumeVisibility === 'COMPACT'
            ? (validatedData.resumeGroup ?? null)
            : null,
        translations: {
          create: validatedData.translations.map((translation) => ({
            locale: translation.locale,
            companyName: translation.companyName,
            role: translation.role,
            description: translation.description,
          })),
        },
        experienceSkills: {
          create: Array.from(new Set(validatedData.skillIds)).map(
            (skillId) => ({
              skillId,
            }),
          ),
        },
      },
    })

    revalidatePortfolioCache({ adminSection: 'experiences' })

    return { success: true, experienceId: experience.id }
  } catch (error) {
    console.error('Error creating experience: ', error)

    return {
      success: false,
      error: 'Error saving experience to database.',
    }
  }
}
