import { db } from '@/app/_lib/prisma'
import CertificationForm from '@/app/[locale]/admin/certifications/_components/CertificationForm'

export default async function NewCertificationPage() {
  const [languages, rawSkills, rawParents] = await Promise.all([
    db.language.findMany({ orderBy: { isDefault: 'desc' } }),
    db.skill.findMany({
      include: { translations: { where: { locale: 'en' } } },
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
      certification.translations.find((item) => item.locale === 'en')?.title ||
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
