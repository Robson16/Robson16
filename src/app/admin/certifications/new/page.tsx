import CertificationForm from '@/components/admin/certifications/CertificationForm'
import { ADMIN_LOCALE } from '@/i18n/routing'
import { db } from '@/lib/prisma'

export default async function NewCertificationPage() {
  const [languages, rawSkills, rawParents] = await Promise.all([
    db.language.findMany({ orderBy: { isDefault: 'desc' } }),
    db.skill.findMany({
      include: {
        translations: { where: { locale: ADMIN_LOCALE } },
      },
    }),
    db.certification.findMany({
      include: { translations: true },
      orderBy: [{ order: 'asc' }, { issuedAt: 'desc' }],
    }),
  ])

  const skills = rawSkills.map((skill) => ({
    id: skill.id,
    name: skill.translations[0]?.name || 'Unnamed Skill',
  }))

  const parents = rawParents.map((certification) => ({
    id: certification.id,
    title:
      certification.translations.find((item) => item.locale === ADMIN_LOCALE)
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
