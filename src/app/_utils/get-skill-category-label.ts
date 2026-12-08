import { SkillCategory } from '@prisma/client'

const SKILL_CATEGORY_LABELS: Record<SkillCategory, string> = {
  FRONTEND: 'Frontend',
  BACKEND: 'Backend',
  DATA: 'Data & Databases',
  DEVOPS: 'DevOps & Tools',
  LEGACY: 'Legacy & Low-Code',
  SOFT: 'Soft Skills',
}

export function getSkillCategoryLabel(category: SkillCategory): string {
  return SKILL_CATEGORY_LABELS[category] ?? category
}
