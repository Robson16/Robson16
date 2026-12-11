'use server'

import { ProjectLinkType } from '@prisma/client'
import { z } from 'zod'

import { isAdminSession } from '@/app/_lib/admin-auth'
import { db } from '@/app/_lib/prisma'
import { revalidatePortfolioCache } from '@/app/_lib/revalidate-portfolio'
import { StorageService } from '@/app/_lib/storage/r2-storage'
import { validateTranslations } from '@/app/_utils/validate-translations'

const ProjectLinkTypeValues = Object.values(ProjectLinkType) as [
  string,
  ...string[],
]

const updateProjectSchema = z.object({
  tier: z.number().int(),
  showInResume: z.boolean().default(false),
  resumeOrder: z.number().int().positive().nullable().optional(),
  developedAt: z.preprocess(
    (val) => (typeof val === 'string' ? new Date(val) : val),
    z.date(),
  ),
  gallery: z.array(z.string().url()).optional(),
  existingGalleryOrder: z.array(z.string().trim().min(1)).optional(),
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

export type UpdateProjectInput = z.infer<typeof updateProjectSchema>

export async function updateProjectAction(
  projectId: string,
  inputData: UpdateProjectInput,
) {
  try {
    if (!(await isAdminSession())) {
      return { success: false, error: 'Unauthorized.' }
    }

    const validatedProjectId = z.string().trim().min(1).parse(projectId)
    const data = updateProjectSchema.parse(inputData)
    const translationError = await validateTranslations(data.translations, [
      'title',
      'description',
    ])

    if (translationError) {
      return { success: false, error: translationError }
    }

    const existingProject = await db.project.findUnique({
      where: {
        id: validatedProjectId,
      },
      include: {
        gallery: true,
      },
    })

    if (!existingProject) {
      return {
        success: false,
        error: 'Project not found.',
      }
    }

    // If the user uploaded new images, we deleted the old ones.
    if (data.gallery && data.gallery.length > 0) {
      for (const oldImage of existingProject.gallery) {
        await StorageService.delete(oldImage.url)
      }

      await db.projectImage.deleteMany({
        where: { projectId: validatedProjectId },
      })
    } else if (
      data.existingGalleryOrder &&
      data.existingGalleryOrder.length > 0
    ) {
      for (let i = 0; i < data.existingGalleryOrder.length; i++) {
        const imageId = data.existingGalleryOrder[i]

        await db.projectImage.update({
          where: { id: imageId },
          data: { order: i },
        })
      }
    }

    const updatedProject = await db.project.update({
      where: {
        id: validatedProjectId,
      },
      data: {
        tier: data.tier,
        showInResume: data.showInResume,
        resumeOrder: data.showInResume ? (data.resumeOrder ?? null) : null,
        developedAt: data.developedAt,
        ...(data.gallery &&
          data.gallery.length > 0 && {
            gallery: {
              create: data.gallery.map((url, index) => ({
                url,
                order: index,
              })),
            },
          }),
        translations: {
          deleteMany: {
            projectId: validatedProjectId,
          },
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
          deleteMany: {
            projectId: validatedProjectId,
          },
          create: data.skillIds.map((skillId) => ({
            skillId,
          })),
        },
        links: {
          deleteMany: {
            projectId: validatedProjectId,
          },
          create: (data.links || []).map((link) => ({
            type: link.type as ProjectLinkType,
            url: link.url,
          })),
        },
        experiences: {
          deleteMany: {
            projectId: validatedProjectId,
          },
          ...(data.experienceId && {
            create: [{ experienceId: data.experienceId }],
          }),
        },
      },
    })

    revalidatePortfolioCache({
      adminSection: 'projects',
      projectSlugs: [existingProject.slug, updatedProject.slug],
    })

    return { success: true }
  } catch (error) {
    console.error('Error updating project:', error)
    return {
      success: false,
      error: 'Internal error updating project.',
    }
  }
}
