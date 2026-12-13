'use server'

import { isAdminSession } from '@/lib/admin-auth'
import { db } from '@/lib/prisma'
import { revalidatePortfolioCache } from '@/lib/revalidate-portfolio'
import { StorageService } from '@/lib/storage/r2-storage'
import { parseEntityId } from '@/schemas/common.schema'

export async function deleteProjectAction(id: string) {
  try {
    if (!(await isAdminSession())) {
      return { success: false, error: 'Unauthorized.' }
    }

    const validatedId = parseEntityId(id)

    const project = await db.project.findUnique({
      where: {
        id: validatedId,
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
        id: validatedId,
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
