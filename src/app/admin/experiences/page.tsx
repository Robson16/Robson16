import type { Metadata } from 'next'
import Link from 'next/link'

import ExperiencesTable from '@/components/admin/experiences/ExperiencesTable'
import { ADMIN_LOCALE } from '@/i18n/routing'
import { db } from '@/lib/prisma'

export const metadata: Metadata = {
  title: 'Experiences',
}

export default async function ExperiencesPage() {
  const rawExperiences = await db.experience.findMany({
    include: {
      translations: true,
    },
    orderBy: {
      startDate: 'desc',
    },
  })

  const experiences = rawExperiences.map((exp) => {
    const translation =
      exp.translations.find((t) => t.locale === ADMIN_LOCALE) ||
      exp.translations[0]
    const companyName =
      translation?.companyName ||
      exp.translations.find((item) => item.companyName)?.companyName

    return {
      id: exp.id,
      company: companyName || 'No company set',
      role: translation?.role || 'No role set',
      resumeVisibility: exp.resumeVisibility,
      resumeGroup: exp.resumeGroup,
      startDate: exp.startDate,
      endDate: exp.endDate,
    }
  })

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold text-zinc-100">Experiences</h2>
        <Link
          href="/admin/experiences/new"
          className="rounded-full bg-emerald-800 px-6 py-2.5 font-bold text-white transition-all hover:bg-emerald-700 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
        >
          + New Experience
        </Link>
      </div>

      <ExperiencesTable
        experiences={experiences}
        currentLocale={ADMIN_LOCALE}
      />
    </div>
  )
}
