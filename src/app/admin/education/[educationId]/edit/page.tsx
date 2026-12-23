import { notFound } from 'next/navigation'

import EducationForm from '@/components/admin/education/EducationForm'
import { db } from '@/lib/prisma'
import { getAdminLanguages } from '@/queries/get-admin-languages.query'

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

  const [education, languages] = await Promise.all([
    db.education.findUnique({
      where: {
        id: educationId,
      },
      include: {
        translations: true,
      },
    }),
    getAdminLanguages(),
  ])

  if (!education) {
    notFound()
  }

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
