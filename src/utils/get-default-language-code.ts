import { ADMIN_LOCALE } from '@/i18n/routing'

export interface LanguageOption {
  code: string
  isDefault?: boolean
}

export function getDefaultLanguageCode(
  languages: LanguageOption[],
  fallback: string = ADMIN_LOCALE,
): string {
  return (
    languages.find((language) => language.isDefault)?.code ??
    languages[0]?.code ??
    fallback
  )
}
