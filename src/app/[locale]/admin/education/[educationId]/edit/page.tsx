import { notFound } from 'next/navigation'

import { db } from '@/app/_lib/prisma'
import EducationForm from '@/app/[locale]/admin/education/_components/EducationForm'

interface EditEducationPageProps {
  params: Promise<{
    educationId: string
  }>
  searchParams: Promise<{
    feedback?: string
  }>
}

export default async function EditEducationPage({
  params,
  searchParams,
}: EditEducationPageProps) {
  const { educationId } = await params
  const { feedback } = await searchParams

  const education = await db.education.findUnique({
    where: {
      id: educationId,
    },
    include: {
      translations: true,
    },
  })

  if (!education) {
    notFound()
  }

  const languages = await db.language.findMany({
    orderBy: {
      isDefault: 'desc',
    },
  })

  return (
    <div className="container mx-auto flex min-h-screen flex-col items-center p-4 py-10">
      <EducationForm
        languages={languages}
        initialData={education}
        initialFeedback={
          feedback === 'created'
            ? { status: 'success', message: 'Education created successfully!' }
            : undefined
        }
      />
    </div>
  )
}
