'use server'

import { z } from 'zod'

import { isAdminSession } from '@/app/_lib/admin-auth'
import { db } from '@/app/_lib/prisma'
import { revalidatePortfolioCache } from '@/app/_lib/revalidate-portfolio'
import { validateTranslations } from '@/app/_utils/validate-translations'

const updateExperienceSchema = z.object({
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

export type UpdateExperienceInput = z.infer<typeof updateExperienceSchema>

export async function updateExperienceAction(
  id: string,
  data: UpdateExperienceInput,
) {
  try {
    if (!(await isAdminSession())) {
      return { success: false, error: 'Unauthorized.' }
    }

    const validatedId = z.string().trim().min(1).parse(id)
    const validatedData = updateExperienceSchema.parse(data)
    const translationError = await validateTranslations(
      validatedData.translations,
      ['companyName', 'role'],
    )

    if (translationError) {
      return { success: false, error: translationError }
    }

    await db.experience.update({
      where: { id: validatedId },
      data: {
        startDate: new Date(validatedData.startDate),
        endDate: validatedData.endDate ? new Date(validatedData.endDate) : null,
        resumeVisibility: validatedData.resumeVisibility,
        resumeGroup:
          validatedData.resumeVisibility === 'COMPACT'
            ? (validatedData.resumeGroup ?? null)
            : null,
        translations: {
          deleteMany: {
            experienceId: validatedId,
          },
          create: validatedData.translations.map((translation) => ({
            locale: translation.locale,
            companyName: translation.companyName,
            role: translation.role,
            description: translation.description,
          })),
        },
        experienceSkills: {
          deleteMany: {
            experienceId: validatedId,
          },
          create: Array.from(new Set(validatedData.skillIds)).map(
            (skillId) => ({
              skillId,
            }),
          ),
        },
      },
    })

    revalidatePortfolioCache({ adminSection: 'experiences' })

    return {
      success: true,
    }
  } catch (error) {
    console.error('Error updating experience: ', error)

    return {
      success: false,
      error: 'Error updating experience in database.',
    }
  }
}
