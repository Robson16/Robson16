import type { Metadata } from 'next'
import Link from 'next/link'

import ProjectsTable from '@/components/admin/projects/ProjectsTable'
import { ADMIN_LOCALE } from '@/i18n/routing'
import { db } from '@/lib/prisma'

export const metadata: Metadata = {
  title: 'Projects',
}

export default async function ProjectsListPage() {
  const rawProjects = await db.project.findMany({
    orderBy: [{ tier: 'asc' }, { developedAt: 'desc' }],
    include: {
      gallery: {
        where: { order: 0 },
        take: 1,
      },
      translations: {
        where: { locale: ADMIN_LOCALE },
      },
      skills: true,
    },
  })

  const formattedProjects = rawProjects.map((project) => ({
    id: project.id,
    tier: project.tier,
    showInResume: project.showInResume,
    resumeOrder: project.resumeOrder,
    title: project.translations[0]?.title || 'Untitled Project',
    thumbnailUrl: project.gallery[0]?.url,
    skillsCount: project.skills.length,
    developedAt: project.developedAt,
    createdAt: project.createdAt,
    updatedAt: project.updatedAt,
  }))

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold text-zinc-100">Projects</h2>
        <Link
          href="/admin/projects/new"
          className="rounded-full bg-emerald-800 px-6 py-2 text-sm font-bold text-white transition-all hover:bg-emerald-700"
        >
          + Add New Project
        </Link>
      </div>

      <ProjectsTable
        projects={formattedProjects}
        currentLocale={ADMIN_LOCALE}
      />
    </div>
  )
}
