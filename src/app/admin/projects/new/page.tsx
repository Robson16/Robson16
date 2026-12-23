import ProjectForm from '@/components/admin/projects/ProjectForm'
import { db } from '@/lib/prisma'
import { getAdminLanguages } from '@/queries/get-admin-languages.query'

export default async function NewProjectPage() {
  const [languages, skills, experiences] = await Promise.all([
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
    db.experience.findMany({
      include: {
        translations: {
          where: {
            language: {
              isDefault: true,
            },
          },
          select: {
            companyName: true,
          },
        },
      },
      orderBy: {
        startDate: 'desc',
      },
    }),
  ])

  const formattedSkills = skills.map((skill) => ({
    id: skill.id,
    name: skill.translations[0]?.name || 'Unnamed Skill',
  }))

  const formattedExperiences = experiences.map((exp) => ({
    id: exp.id,
    company: exp.translations[0]?.companyName || 'Unnamed Experience',
  }))

  return (
    <div className="container mx-auto flex min-h-screen flex-col items-center p-4 py-10">
      <ProjectForm
        languages={languages}
        skills={formattedSkills}
        experiences={formattedExperiences}
      />
    </div>
  )
}
