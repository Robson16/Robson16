import { z } from 'zod'

export const updateProfileSchema = z.object({
  name: z.string().trim().min(1),
  email: z.email(),
  phone: z.string().trim().min(1),
  locationUrl: z.url(),
  avatarUrl: z.union([z.url(), z.literal('')]).optional(),
  translations: z.array(
    z.object({
      locale: z.string().trim().min(1),
      title: z.string(),
      locationName: z.string(),
      bio: z.string(),
      objective: z.string(),
    }),
  ),
})

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>
