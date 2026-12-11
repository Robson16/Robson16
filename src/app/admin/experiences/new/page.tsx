import ExperienceForm from '@/components/admin/experiences/ExperienceForm'
import { ADMIN_LOCALE } from '@/i18n/routing'
import { db } from '@/lib/prisma'

export default async function NewExperiencePage() {
  const languages = await db.language.findMany({
    orderBy: {
      isDefault: 'desc',
    },
  })

  const skills = await db.skill.findMany({
    include: {
      translations: {
        where: {
          locale: ADMIN_LOCALE,
        },
      },
    },
  })

  const formattedSkills = skills.map((skill) => ({
    id: skill.id,
    name: skill.translations[0]?.name || 'Unnamed Skill',
  }))

  return (
    <div className="container mx-auto flex min-h-screen flex-col items-center p-4 py-10">
      <ExperienceForm
        experienceSkills={formattedSkills}
        languages={languages}
      />
    </div>
  )
}
