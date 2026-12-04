import type { SpokenLanguageLevel } from '@prisma/client'

export const LANGUAGE_LEVEL_LABELS: Record<
  SpokenLanguageLevel,
  { pt: string; en: string }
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

export function getLanguageLevelLabel(
  level: SpokenLanguageLevel,
  locale: string,
  isNative = false,
): string {
  const lang = locale === 'pt' ? 'pt' : 'en'
  if (isNative) return lang === 'pt' ? 'Nativo' : 'Native'
  return LANGUAGE_LEVEL_LABELS[level][lang]
}
