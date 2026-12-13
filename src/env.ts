import { z } from 'zod'

const envSchema = z.object({
  // Public site URL for metadata
  SITE_URL: z.string().url().optional(),

  // Database
  DATABASE_URL: z.string().url({
    message: 'DATABASE_URL deve ser uma URL válida.',
  }),

  // Google Tag Manager
  GOOGLE_TAG_ID: z.string().min(1, {
    message: 'GOOGLE_TAG_ID não pode estar vazio.',
  }),

  // GitLab
  GITLAB_ACCESS_TOKEN: z.string().min(1, {
    message: 'GITLAB_ACCESS_TOKEN não pode estar vazio.',
  }),
  GITLAB_USERNAME: z.string().min(1, {
    message: 'GITLAB_USERNAME não pode estar vazio.',
  }),

  // GitHub
  GITHUB_ACCESS_TOKEN: z.string().min(1, {
    message: 'GITHUB_ACCESS_TOKEN não pode estar vazio.',
  }),
  GITHUB_USERNAME: z.string().min(1, {
    message: 'GITHUB_USERNAME não pode estar vazio.',
  }),

  // GitHub Auth
  ALLOWED_EMAIL: z.string().email({
    message: 'ALLOWED_EMAIL não pode estar vazio.',
  }),
  NEXTAUTH_SECRET: z.string().min(1, {
    message: 'NEXTAUTH_SECRET não pode estar vazio.',
  }),
  NEXTAUTH_GITHUB_ID: z.string().min(1, {
    message: 'NEXTAUTH_GITHUB_ID não pode estar vazio.',
  }),
  NEXTAUTH_GITHUB_SECRET: z.string().min(1, {
    message: 'NEXTAUTH_GITHUB_SECRET não pode estar vazio.',
  }),

  // Cloudflare R2 / MinIO
  CLOUDFLARE_ENDPOINT: z.string().url({
    message: 'CLOUDFLARE_ENDPOINT deve ser uma URL válida.',
  }),
  CLOUDFLARE_ACCESS_KEY_ID: z.string().min(1, {
    message: 'CLOUDFLARE_ACCESS_KEY_ID não pode estar vazio.',
  }),
  CLOUDFLARE_SECRET_ACCESS_KEY: z.string().min(1, {
    message: 'CLOUDFLARE_SECRET_ACCESS_KEY não pode estar vazio.',
  }),
  CLOUDFLARE_BUCKET_NAME: z.string().min(1, {
    message: 'CLOUDFLARE_BUCKET_NAME não pode estar vazio.',
  }),
  CLOUDFLARE_PUBLIC_URL: z.string().url({
    message: 'CLOUDFLARE_PUBLIC_URL deve ser uma URL válida.',
  }),
})

type Env = z.infer<typeof envSchema>

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace NodeJS {
    interface ProcessEnv extends Omit<
      Env,
      'NEXTAUTH_SECRET' | 'NEXTAUTH_URL'
    > {}
  }
}

export const env = envSchema.parse({
  SITE_URL: process.env.SITE_URL,
  DATABASE_URL: process.env.DATABASE_URL,
  GOOGLE_TAG_ID: process.env.GOOGLE_TAG_ID,
  GITLAB_ACCESS_TOKEN: process.env.GITLAB_ACCESS_TOKEN,
  GITLAB_USERNAME: process.env.GITLAB_USERNAME,
  GITHUB_ACCESS_TOKEN: process.env.GITHUB_ACCESS_TOKEN,
  GITHUB_USERNAME: process.env.GITHUB_USERNAME,
  ALLOWED_EMAIL: process.env.ALLOWED_EMAIL,
  NEXTAUTH_SECRET: process.env.NEXTAUTH_SECRET,
  NEXTAUTH_GITHUB_ID: process.env.NEXTAUTH_GITHUB_ID,
  NEXTAUTH_GITHUB_SECRET: process.env.NEXTAUTH_GITHUB_SECRET,
  CLOUDFLARE_ENDPOINT: process.env.CLOUDFLARE_ENDPOINT,
  CLOUDFLARE_ACCESS_KEY_ID: process.env.CLOUDFLARE_ACCESS_KEY_ID,
  CLOUDFLARE_SECRET_ACCESS_KEY: process.env.CLOUDFLARE_SECRET_ACCESS_KEY,
  CLOUDFLARE_BUCKET_NAME: process.env.CLOUDFLARE_BUCKET_NAME,
  CLOUDFLARE_PUBLIC_URL: process.env.CLOUDFLARE_PUBLIC_URL,
})
