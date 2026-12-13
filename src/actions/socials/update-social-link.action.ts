'use server'

import { isAdminSession } from '@/lib/admin-auth'
import { db } from '@/lib/prisma'
import { revalidatePortfolioCache } from '@/lib/revalidate-portfolio'
import {
  UpdateSocialLinkInput,
  updateSocialLinksSchema,
} from '@/schemas/social.schema'

export async function updateSocialLinkAction(links: UpdateSocialLinkInput[]) {
  try {
    if (!(await isAdminSession())) {
      return { success: false, error: 'Unauthorized.' }
    }

    const validatedLinks = updateSocialLinksSchema.parse(links)

    await db.$transaction(async (tx) => {
      await tx.socialLink.deleteMany()

      if (validatedLinks.length > 0) {
        await tx.socialLink.createMany({
          data: validatedLinks.map((link) => ({
            icon: link.icon,
            name: link.name,
            url: link.url,
            order: link.order,
          })),
        })
      }
    })

    const socialLinks = await db.socialLink.findMany({
      orderBy: { order: 'asc' },
    })

    revalidatePortfolioCache({ adminSection: 'profile' })

    return {
      success: true,
      socialLinks,
    }
  } catch (error) {
    console.error('Error updating social links: ', error)

    return {
      success: false,
      error: 'Error updating social links.',
    }
  }
}
