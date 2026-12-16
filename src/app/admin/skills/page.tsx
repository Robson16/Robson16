import type { Metadata } from 'next'
import Link from 'next/link'

import SkillsTable from '@/components/admin/skills/SkillsTable'
import { ADMIN_LOCALE } from '@/i18n/routing'
import { db } from '@/lib/prisma'

export const metadata: Metadata = {
  title: 'Skills',
}

export default async function SkillsPage() {
  const rawSkills = await db.skill.findMany({
    include: {
      translations: true,
      projects: true,
    },
    orderBy: {
      category: 'asc',
    },
  })

  const skills = rawSkills.map((skill) => {
    const translation =
      skill.translations.find((t) => t.locale === ADMIN_LOCALE) ||
      skill.translations[0]

    return {
      id: skill.id,
      name: translation?.name || 'No name',
      category: skill.category || 'Uncategorized',
      icon: skill.icon || '',
      showInResume: skill.showInResume,
      projectsCount: skill.projects.length,
    }
  })

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold text-zinc-100">Skills</h2>
        <Link
          href="/admin/skills/new"
          className="rounded-full bg-emerald-800 px-6 py-2.5 font-bold text-white transition-all hover:bg-emerald-700 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
        >
          + New Skill
        </Link>
      </div>

      <SkillsTable skills={skills} />
    </div>
  )
}
