import ExperienceForm from '@/components/admin/experiences/ExperienceForm'
import { db } from '@/lib/prisma'
import { getAdminLanguages } from '@/queries/get-admin-languages.query'

export default async function NewExperiencePage() {
  const [languages, skills] = await Promise.all([
    getAdminLanguages(),
    db.skill.findMany({
      include: {
        translations: {
          where: {
            language: {
              isDefault: true,
            },
          },
        },
      },
    }),
  ])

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
