'use server'

import { ProjectLinkType } from '@prisma/client'
import { z } from 'zod'

import { isAdminSession } from '@/app/_lib/admin-auth'
import { db } from '@/app/_lib/prisma'
import { revalidatePortfolioCache } from '@/app/_lib/revalidate-portfolio'
import { generateSlug } from '@/app/_utils/generate-slug'
import { validateTranslations } from '@/app/_utils/validate-translations'

const ProjectLinkTypeValues = Object.values(ProjectLinkType) as [
  string,
  ...string[],
]

const createProjectSchema = z.object({
  tier: z.number().int(),
  showInResume: z.boolean().default(false),
  resumeOrder: z.number().int().positive().nullable().optional(),
  developedAt: z.preprocess(
    (val) => (typeof val === 'string' ? new Date(val) : val),
    z.date(),
  ),
  gallery: z.array(z.string().url()).optional(),
  translations: z.array(
    z.object({
      locale: z.string().trim().min(1),
      title: z.string(),
      description: z.string(),
      challenge: z.string().optional(),
      resumeSummary: z.string().optional(),
      solution: z.string().optional(),
      impact: z.string().optional(),
    }),
  ),
  skillIds: z.array(z.string().trim().min(1)),
  links: z
    .array(
      z.object({
        type: z.enum(ProjectLinkTypeValues),
        url: z.string().url({ message: 'Invalid URL format' }),
      }),
    )
    .optional(),
  experienceId: z.string().optional(),
})

export type CreateProjectInput = z.infer<typeof createProjectSchema>

export async function createProjectAction(inputData: CreateProjectInput) {
  try {
    if (!(await isAdminSession())) {
      return { success: false, error: 'Unauthorized.' }
    }

    const data = createProjectSchema.parse(inputData)

    const translationError = await validateTranslations(data.translations, [
      'title',
      'description',
    ])

    if (translationError) {
      return {
        success: false,
        error: translationError,
      }
    }

    const defaultLanguage = await db.language.findFirst({
      where: {
        isDefault: true,
      },
      select: {
        code: true,
      },
    })

    if (!defaultLanguage) {
      return {
        success: false,
        error: 'No default language is configured.',
      }
    }

    const defaultTranslation = data.translations.find(
      (translation) => translation.locale === defaultLanguage.code,
    )

    if (!defaultTranslation) {
      return {
        success: false,
        error: 'A translation for the default language is required.',
      }
    }

    const baseSlug = generateSlug(defaultTranslation.title)
    let finalSlug = baseSlug
    let isUnique = false
    let suffix = 1

    while (!isUnique) {
      const existing = await db.project.findUnique({
        where: {
          slug: finalSlug,
        },
      })

      if (!existing) {
        isUnique = true
      } else {
        finalSlug = `${baseSlug}-${suffix}`
        suffix++
      }
    }

    const project = await db.project.create({
      data: {
        slug: finalSlug,
        tier: data.tier,
        showInResume: data.showInResume,
        resumeOrder: data.showInResume ? (data.resumeOrder ?? null) : null,
        developedAt: data.developedAt,
        gallery: {
          create: (data.gallery || []).map((url, index) => ({
            url,
            order: index,
          })),
        },
        translations: {
          create: data.translations.map((translation) => ({
            locale: translation.locale,
            title: translation.title,
            description: translation.description,
            resumeSummary: translation.resumeSummary?.trim() || undefined,
            challenge: translation.challenge?.trim() || undefined,
            solution: translation.solution?.trim() || undefined,
            impact: translation.impact?.trim() || undefined,
          })),
        },
        skills: {
          create: data.skillIds.map((id) => ({ skillId: id })),
        },
        links: {
          create: (data.links || []).map((link) => ({
            type: link.type as ProjectLinkType,
            url: link.url,
          })),
        },
        experiences: data.experienceId
          ? {
              create: [{ experienceId: data.experienceId }],
            }
          : undefined,
      },
    })

    revalidatePortfolioCache({
      adminSection: 'projects',
      projectSlugs: [project.slug],
    })

    return { success: true, projectId: project.id }
  } catch (error) {
    console.error('Error creating project:', error)
    return {
      success: false,
      error: 'Error saving project to database.',
    }
  }
}
