import { z } from 'zod'

const socialLinkFields = z.object({
  icon: z.string(),
  name: z.string().trim().min(1),
  url: z.url(),
})

export const createSocialLinkSchema = socialLinkFields

export type CreateSocialLinkInput = z.infer<typeof createSocialLinkSchema>

export const updateSocialLinksSchema = z.array(
  socialLinkFields.extend({
    id: z.string().trim().min(1).optional(),
    order: z.number().int(),
  }),
)

export type UpdateSocialLinkInput = z.infer<
  typeof updateSocialLinksSchema
>[number]
