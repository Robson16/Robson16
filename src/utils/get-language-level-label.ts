import type { SpokenLanguageLevel } from '@prisma/client'

type SupportedLabelLocale = 'pt' | 'en'

const NATIVE_LABELS: Record<SupportedLabelLocale, string> = {
  pt: 'Nativo',
  en: 'Native',
}

export const LANGUAGE_LEVEL_LABELS: Record<
  SpokenLanguageLevel,
  Record<SupportedLabelLocale, string>
> = {
  A1: {
    pt: 'A1 – Iniciante',
    en: 'A1 – Beginner',
  },
  A2: {
    pt: 'A2 – Básico',
    en: 'A2 – Basic',
  },
  B1: {
    pt: 'B1 – Intermediário',
    en: 'B1 – Intermediate',
  },
  B2: {
    pt: 'B2 – Intermediário superior',
    en: 'B2 – Upper-Intermediate',
  },
  C1: {
    pt: 'C1 – Avançado',
    en: 'C1 – Advanced',
  },
  C2: {
    pt: 'C2 – Fluente / Domínio pleno',
    en: 'C2 – Fluent / Proficient',
  },
}

function resolveLabelLocale(locale: string): SupportedLabelLocale {
  const normalized = locale.toLowerCase()
  if (normalized.startsWith('pt')) return 'pt'
  return 'en'
}

export function getLanguageLevelLabel(
  level: SpokenLanguageLevel,
  locale: string,
  isNative = false,
  nativeLabel?: string,
): string {
  const lang = resolveLabelLocale(locale)
  if (isNative) return nativeLabel ?? NATIVE_LABELS[lang]
  return LANGUAGE_LEVEL_LABELS[level][lang]
}
