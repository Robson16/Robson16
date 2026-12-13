import { z } from 'zod'

export const uploadImageSchema = z.object({
  file: z
    .file()
    .refine((file) => file.type.startsWith('image/'), {
      message: 'The file must be an image.',
    })
    .max(5242880, { message: 'The image must be a maximum of 5MB.' }),
})
