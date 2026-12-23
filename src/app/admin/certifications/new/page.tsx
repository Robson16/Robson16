import CertificationForm from '@/components/admin/certifications/CertificationForm'
import { db } from '@/lib/prisma'
import { getAdminLanguages } from '@/queries/get-admin-languages.query'
import { getDefaultLanguageCode } from '@/utils/get-default-language-code'

export default async function NewCertificationPage() {
  const [languages, rawSkills, rawParents] = await Promise.all([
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
    db.certification.findMany({
      include: { translations: true },
      orderBy: [{ order: 'asc' }, { issuedAt: 'desc' }],
    }),
  ])

  const defaultLocale = getDefaultLanguageCode(languages)

  const skills = rawSkills.map((skill) => ({
    id: skill.id,
    name: skill.translations[0]?.name || 'Unnamed Skill',
  }))

  const parents = rawParents.map((certification) => ({
    id: certification.id,
    title:
      certification.translations.find((item) => item.locale === defaultLocale)
        ?.title ||
      certification.translations[0]?.title ||
      'Untitled',
  }))

  return (
    <div className="container mx-auto flex min-h-screen flex-col items-center p-4 py-10">
      <CertificationForm
        languages={languages}
        skills={skills}
        parents={parents}
      />
    </div>
  )
}
