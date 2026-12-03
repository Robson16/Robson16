import { db } from '@/app/_lib/prisma'
import ExperienceForm from '@/app/[locale]/admin/experiences/_components/ExperienceForm'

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
          locale: 'en',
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
