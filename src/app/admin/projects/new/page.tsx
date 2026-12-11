import ProjectForm from '@/components/admin/projects/ProjectForm'
import { ADMIN_LOCALE } from '@/i18n/routing'
import { db } from '@/lib/prisma'

export default async function NewProjectPage() {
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

  const experiences = await db.experience.findMany({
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
  })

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
