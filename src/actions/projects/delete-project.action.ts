'use server'

import { z } from 'zod'

import { isAdminSession } from '@/lib/admin-auth'
import { db } from '@/lib/prisma'
import { revalidatePortfolioCache } from '@/lib/revalidate-portfolio'
import { StorageService } from '@/lib/storage/r2-storage'

export async function deleteProjectAction(projectId: string) {
  try {
    if (!(await isAdminSession())) {
      return { success: false, error: 'Unauthorized.' }
    }

    const validatedProjectId = z.string().trim().min(1).parse(projectId)
    const project = await db.project.findUnique({
      where: {
        id: validatedProjectId,
      },
      include: {
        gallery: true,
      },
    })

    if (!project) {
      return {
        success: false,
        error: 'Project not found.',
      }
    }

    for (const image of project.gallery) {
      await StorageService.delete(image.url)
    }

    await db.project.delete({
      where: {
        id: validatedProjectId,
      },
    })

    revalidatePortfolioCache({
      adminSection: 'projects',
      projectSlugs: [project.slug],
    })

    return {
      success: true,
    }
  } catch (error) {
    console.error('Error deleting project:', error)

    return {
      success: false,
      error: 'Internal error deleting project.',
    }
  }
}
