import { notFound } from 'next/navigation'

import ExperienceForm from '@/components/admin/experiences/ExperienceForm'
import { db } from '@/lib/prisma'
import { getAdminLanguages } from '@/queries/get-admin-languages.query'

interface EditExperiencePageProps {
  params: Promise<{
    experienceId: string
  }>
  searchParams: Promise<{
    feedback?: string
  }>
}

export default async function EditExperiencePage({
  params,
  searchParams,
}: EditExperiencePageProps) {
  const { experienceId } = await params
  const { feedback } = await searchParams

  const experience = await db.experience.findUnique({
    where: {
      id: experienceId,
    },
    include: {
      translations: true,
      experienceSkills: true,
    },
  })

  if (!experience) {
    notFound()
  }

  const [languages, rawSkills] = await Promise.all([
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

  const skills = rawSkills.map((skill) => ({
    id: skill.id,
    name: skill.translations[0]?.name || 'Unknown',
  }))

  return (
    <div className="container mx-auto flex min-h-screen flex-col items-center p-4 py-10">
      <ExperienceForm
        languages={languages}
        initialData={experience}
        experienceSkills={skills}
        initialFeedback={
          feedback === 'created'
            ? { status: 'success', message: 'Experience created successfully!' }
            : undefined
        }
      />
    </div>
  )
}
