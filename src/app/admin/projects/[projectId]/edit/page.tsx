import { notFound } from 'next/navigation'

import ProjectForm from '@/components/admin/projects/ProjectForm'
import { db } from '@/lib/prisma'
import { getAdminLanguages } from '@/queries/get-admin-languages.query'

interface EditProjectPageProps {
  params: Promise<{
    projectId: string
  }>
  searchParams: Promise<{
    feedback?: string
  }>
}

export default async function EditProjectPage({
  params,
  searchParams,
}: EditProjectPageProps) {
  const { projectId } = await params
  const { feedback } = await searchParams

  const project = await db.project.findUnique({
    where: {
      id: projectId,
    },
    include: {
      translations: true,
      gallery: {
        orderBy: {
          order: 'asc',
        },
      },
      skills: true,
      links: true,
      experiences: true,
    },
  })

  if (!project) {
    notFound()
  }

  const [languages, rawSkills, experiences] = await Promise.all([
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
      select: {
        id: true,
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

  const skills = rawSkills.map((skill) => ({
    id: skill.id,
    name: skill.translations[0]?.name || 'Unknown',
  }))

  const formattedExperiences = experiences.map((experience) => ({
    id: experience.id,
    company: experience.translations[0]?.companyName || 'Unnamed Experience',
  }))

  return (
    <div className="container mx-auto flex min-h-screen flex-col items-center p-4 py-10">
      <ProjectForm
        languages={languages}
        initialData={project}
        skills={skills}
        experiences={formattedExperiences}
        initialFeedback={
          feedback === 'created'
            ? { status: 'success', message: 'Project created successfully!' }
            : undefined
        }
      />
    </div>
  )
}
