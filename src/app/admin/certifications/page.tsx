import type { Metadata } from 'next'
import Link from 'next/link'

import CertificationsTable from '@/components/admin/certifications/CertificationsTable'
import { ADMIN_LOCALE } from '@/i18n/routing'
import { db } from '@/lib/prisma'

export const metadata: Metadata = {
  title: 'Certifications',
}

export default async function CertificationsPage() {
  const rawCertifications = await db.certification.findMany({
    include: {
      translations: true,
      skills: true,
      parent: { include: { translations: true } },
    },
    orderBy: [{ order: 'asc' }, { issuedAt: 'desc' }],
  })

  const certifications = rawCertifications.map((certification) => {
    const translation =
      certification.translations.find((item) => item.locale === ADMIN_LOCALE) ??
      certification.translations[0]
    const parentTranslation =
      certification.parent?.translations.find(
        (item) => item.locale === ADMIN_LOCALE,
      ) ?? certification.parent?.translations[0]

    return {
      id: certification.id,
      title: translation?.title || 'Title not set',
      issuer: certification.issuer,
      type: certification.type,
      issuedAt: certification.issuedAt,
      workloadHours: certification.workloadHours,
      showInResume: certification.showInResume,
      order: certification.order,
      parentTitle: parentTranslation?.title || null,
      skillsCount: certification.skills.length,
    }
  })

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold text-zinc-100">Certifications</h2>
        <Link
          href="/admin/certifications/new"
          className="rounded-full bg-emerald-800 px-6 py-2.5 font-bold text-white transition-all hover:bg-emerald-700 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
        >
          + New Certification
        </Link>
      </div>
      <CertificationsTable
        certifications={certifications}
        currentLocale={ADMIN_LOCALE}
      />
    </div>
  )
}
