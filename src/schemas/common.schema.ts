import { z } from 'zod'

export const entityIdSchema = z.string().trim().min(1, 'ID is required.')

export function parseEntityId(id: string): string {
  return entityIdSchema.parse(id)
}

interface TranslationItem {
  locale: string
}

export function requireAtLeastOneTranslation<T extends TranslationItem>(
  translations: T[],
  ctx: z.RefinementCtx,
  checks: Array<{
    field: keyof Omit<T, 'locale'>
    message: string
  }>,
  defaultLocale?: string,
) {
  const defaultIndex = defaultLocale
    ? translations.findIndex((item) => item.locale === defaultLocale)
    : -1
  const translationsToCheck =
    defaultIndex >= 0 ? [translations[defaultIndex]] : translations
  const issueIndex = defaultIndex >= 0 ? defaultIndex : 0

  for (const { field, message } of checks) {
    const hasValue = translationsToCheck.some((item) => {
      const value = item?.[field]
      return typeof value === 'string' && value.trim().length > 0
    })

    if (!hasValue) {
      ctx.addIssue({
        code: 'custom',
        path: ['translations', issueIndex, field],
        message,
      })
    }
  }
}
