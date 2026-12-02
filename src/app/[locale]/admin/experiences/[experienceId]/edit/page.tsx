import { notFound } from 'next/navigation'

import { db } from '@/app/_lib/prisma'

import ExperienceForm from '../../_components/ExperienceForm'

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
    },
  })

  if (!experience) {
    notFound()
  }

  const languages = await db.language.findMany({
    orderBy: {
      isDefault: 'desc',
    },
  })

  return (
    <div className="container mx-auto flex min-h-screen flex-col items-center p-4 py-10">
      <ExperienceForm
        languages={languages}
        initialData={experience}
        initialFeedback={
          feedback === 'created'
            ? { status: 'success', message: 'Experience created successfully!' }
            : undefined
        }
      />
    </div>
  )
}
