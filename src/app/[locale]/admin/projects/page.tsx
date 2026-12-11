import { Link } from '@/app/_i18n/navigation'
import { db } from '@/app/_lib/prisma'
import ProjectsTable from '@/app/[locale]/admin/projects/_components/ProjectsTable'

interface ProjectsListPageProps {
  params: Promise<{ locale: string }>
  searchParams: Promise<{
    sort?: string
    dir?: string
  }>
}

export default async function ProjectsListPage({
  params,
  searchParams,
}: ProjectsListPageProps) {
  const { locale } = await params
  const resolvedSearchParams = await searchParams

  const sortBy = resolvedSearchParams.sort || 'tier'
  const sortDir = resolvedSearchParams.dir === 'desc' ? 'desc' : 'asc'

  const rawProjects = await db.project.findMany({
    include: {
      gallery: {
        where: { order: 0 },
        take: 1,
      },
      translations: {
        where: { locale },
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

  const sortedProjects = [...formattedProjects].sort((a, b) => {
    if (sortBy === 'resumeOrder') {
      if (a.showInResume !== b.showInResume) {
        return a.showInResume ? -1 : 1
      }

      if (a.resumeOrder === null && b.resumeOrder === null) return 0
      if (a.resumeOrder === null) return 1
      if (b.resumeOrder === null) return -1

      return sortDir === 'asc'
        ? a.resumeOrder - b.resumeOrder
        : b.resumeOrder - a.resumeOrder
    }

    if (sortBy === 'title') {
      const comparison = a.title.localeCompare(b.title, locale)
      return sortDir === 'asc' ? comparison : -comparison
    }

    if (sortBy === 'tier') {
      return sortDir === 'asc' ? a.tier - b.tier : b.tier - a.tier
    }

    const dateKey =
      sortBy === 'createdAt' || sortBy === 'updatedAt' ? sortBy : 'developedAt'

    const timeA = a[dateKey].getTime()
    const timeB = b[dateKey].getTime()

    return sortDir === 'asc' ? timeA - timeB : timeB - timeA
  })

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
        projects={sortedProjects}
        currentSort={sortBy}
        currentDir={sortDir}
        currentLocale={locale}
      />
    </div>
  )
}
