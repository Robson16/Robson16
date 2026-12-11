import { notFound } from 'next/navigation'

import { db } from '@/app/_lib/prisma'
import CertificationForm from '@/app/[locale]/admin/certifications/_components/CertificationForm'

interface EditCertificationPageProps {
  params: Promise<{ certificationId: string }>
  searchParams: Promise<{ feedback?: string }>
}

export default async function EditCertificationPage({
  params,
  searchParams,
}: EditCertificationPageProps) {
  const { certificationId } = await params
  const { feedback } = await searchParams

  const [certification, languages, rawSkills, rawParents] = await Promise.all([
    db.certification.findUnique({
      where: { id: certificationId },
      include: { translations: true, skills: true },
    }),
    db.language.findMany({ orderBy: { isDefault: 'desc' } }),
    db.skill.findMany({
      include: { translations: { where: { locale: 'en' } } },
    }),
    db.certification.findMany({
      include: { translations: true },
      orderBy: [{ order: 'asc' }, { issuedAt: 'desc' }],
    }),
  ])

  if (!certification) notFound()

  const skills = rawSkills.map((skill) => ({
    id: skill.id,
    name: skill.translations[0]?.name || 'Unnamed Skill',
  }))

  const parents = rawParents.map((item) => ({
    id: item.id,
    title:
      item.translations.find((translation) => translation.locale === 'en')
        ?.title ||
      item.translations[0]?.title ||
      'Untitled',
  }))

  return (
    <div className="container mx-auto flex min-h-screen flex-col items-center p-4 py-10">
      <CertificationForm
        languages={languages}
        skills={skills}
        parents={parents}
        initialData={certification}
        initialFeedback={
          feedback === 'created'
            ? {
                status: 'success',
                message: 'Certification created successfully!',
              }
            : undefined
        }
      />
    </div>
  )
}
