import { notFound } from 'next/navigation'

import SkillForm from '@/components/admin/skills/SkillForm'
import { db } from '@/lib/prisma'
import { getAdminLanguages } from '@/queries/get-admin-languages.query'

interface EditSkillPageProps {
  params: Promise<{
    skillId: string
  }>
}

export default async function EditSkillPage({ params }: EditSkillPageProps) {
  const { skillId } = await params

  const [languages, skill] = await Promise.all([
    getAdminLanguages(),
    db.skill.findUnique({
      where: {
        id: skillId,
      },
      include: {
        translations: true,
      },
    }),
  ])

  if (!skill) {
    notFound()
  }

  return (
    <div className="container mx-auto flex min-h-screen flex-col items-center p-4 py-10">
      <SkillForm languages={languages} initialData={skill} />
    </div>
  )
}
