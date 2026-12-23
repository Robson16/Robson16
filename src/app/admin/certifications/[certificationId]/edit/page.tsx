import { notFound } from 'next/navigation'

import CertificationForm from '@/components/admin/certifications/CertificationForm'
import { db } from '@/lib/prisma'
import { getAdminLanguages } from '@/queries/get-admin-languages.query'
import { getDefaultLanguageCode } from '@/utils/get-default-language-code'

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

  const [languages, certification, rawSkills, rawParents] = await Promise.all([
    getAdminLanguages(),
    db.certification.findUnique({
      where: { id: certificationId },
      include: { translations: true, skills: true },
    }),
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
    db.certification.findMany({
      include: { translations: true },
      orderBy: [{ order: 'asc' }, { issuedAt: 'desc' }],
    }),
  ])

  if (!certification) notFound()

  const defaultLocale = getDefaultLanguageCode(languages)

  const skills = rawSkills.map((skill) => ({
    id: skill.id,
    name: skill.translations[0]?.name || 'Unnamed Skill',
  }))

  const parents = rawParents.map((item) => ({
    id: item.id,
    title:
      item.translations.find(
        (translation) => translation.locale === defaultLocale,
      )?.title ||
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
