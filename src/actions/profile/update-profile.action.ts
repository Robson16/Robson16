'use server'

import { z } from 'zod'

import { isAdminSession } from '@/lib/admin-auth'
import { db } from '@/lib/prisma'
import { revalidatePortfolioCache } from '@/lib/revalidate-portfolio'
import { StorageService } from '@/lib/storage/r2-storage'
import {
  UpdateProfileInput,
  updateProfileSchema,
} from '@/schemas/profile.schema'
import { validateTranslations } from '@/utils/validate-translations'

export async function updateProfileAction(
  id: string,
  data: UpdateProfileInput,
) {
  try {
    if (!(await isAdminSession())) {
      return { success: false, error: 'Unauthorized.' }
    }

    const validatedId = z.string().trim().min(1).parse(id)
    const validatedData = updateProfileSchema.parse(data)
    const translationError = await validateTranslations(
      validatedData.translations,
      ['title', 'locationName', 'bio', 'objective'],
    )

    if (translationError) {
      return { success: false, error: translationError }
    }

    const existingProfile = await db.profile.findUnique({
      where: { id: validatedId },
    })

    if (!existingProfile) {
      return {
        success: false,
        error: 'Profile not found.',
      }
    }

    if (
      validatedData.avatarUrl &&
      existingProfile.avatarUrl &&
      validatedData.avatarUrl !== existingProfile.avatarUrl
    ) {
      try {
        await StorageService.delete(existingProfile.avatarUrl)
      } catch (e) {
        console.error('Failed to delete old avatar from storage', e)
      }
    }

    await db.profile.update({
      where: { id: validatedId },
      data: {
        name: validatedData.name,
        email: validatedData.email,
        phone: validatedData.phone,
        locationUrl: validatedData.locationUrl,
        ...(validatedData.avatarUrl && {
          avatarUrl: validatedData.avatarUrl,
        }),
        translations: {
          deleteMany: { profileId: validatedId },
          create: validatedData.translations.map((translation) => ({
            locale: translation.locale,
            title: translation.title,
            locationName: translation.locationName,
            bio: translation.bio,
            objective: translation.objective,
          })),
        },
      },
    })

    revalidatePortfolioCache({ adminSection: 'profile' })

    return { success: true }
  } catch (error) {
    console.error('Error updating profile:', error)
    return {
      success: false,
      error: 'Internal error updating profile.',
    }
  }
}
