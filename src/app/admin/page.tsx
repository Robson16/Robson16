import type { Metadata } from 'next'
import Link from 'next/link'
import {
  FaAward,
  FaBriefcase,
  FaCode,
  FaFileAlt,
  FaFolderOpen,
  FaGlobe,
  FaGraduationCap,
  FaPlus,
  FaUserCog,
} from 'react-icons/fa'

import { getAdminLanguages } from '@/queries/get-admin-languages.query'
import { getAdminMetrics } from '@/queries/get-admin-metrics.query'
import { getDefaultLanguageCode } from '@/utils/get-default-language-code'

export const metadata: Metadata = {
  title: 'Dashboard',
}

const shortcuts = [
  {
    label: 'New Project',
    href: '/admin/projects/new',
    icon: FaPlus,
    accent: true,
  },
  { label: 'Projects', href: '/admin/projects', icon: FaFolderOpen },
  { label: 'Skills', href: '/admin/skills', icon: FaCode },
  { label: 'Experiences', href: '/admin/experiences', icon: FaBriefcase },
  { label: 'Certifications', href: '/admin/certifications', icon: FaAward },
  { label: 'Education', href: '/admin/education', icon: FaGraduationCap },
  { label: 'Profile & Socials', href: '/admin/profile', icon: FaUserCog },
  { label: 'Languages', href: '/admin/languages', icon: FaGlobe },
]

export default async function AdminDashboardPage() {
  const [metrics, languages] = await Promise.all([
    getAdminMetrics(),
    getAdminLanguages(),
  ])

  const {
    projectsCount,
    resumeProjectsCount,
    projectsWithoutGalleryCount,
    skillsCount,
    languagesCount,
    experiencesCount,
    certificationsCount,
    recentProjects,
  } = metrics

  const defaultLocale = getDefaultLanguageCode(languages)

  const kpis = [
    {
      label: 'Total Projects',
      value: projectsCount,
      hint: `${resumeProjectsCount} in ATS CV`,
      href: '/admin/projects',
    },
    {
      label: 'Active Skills',
      value: skillsCount,
      hint: `${experiencesCount} experiences · ${certificationsCount} certs`,
      href: '/admin/skills',
    },
    {
      label: 'UI Languages',
      value: languagesCount,
      hint: 'i18n locales configured',
      href: '/admin/languages',
    },
  ]

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-3xl font-bold text-zinc-100">Dashboard</h2>
          <p className="mt-1 text-sm text-zinc-400">
            Quick overview, shortcuts, and portfolio readiness.
          </p>
        </div>

        <Link
          href="/admin/projects/new"
          className="inline-flex items-center justify-center gap-2 rounded-full bg-emerald-800 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700"
        >
          <FaPlus aria-hidden="true" />
          New Project
        </Link>
      </header>

      <section className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {kpis.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            className="group rounded-lg border border-zinc-800 bg-zinc-900 p-6 shadow transition-colors hover:border-emerald-700/70"
          >
            <h3 className="text-sm font-medium text-zinc-400 group-hover:text-zinc-200">
              {item.label}
            </h3>
            <p className="mt-2 text-4xl font-bold text-emerald-500">
              {item.value}
            </p>
            <p className="mt-2 text-xs text-zinc-500">{item.hint}</p>
          </Link>
        ))}
      </section>

      <section className="rounded-lg border border-zinc-800 bg-zinc-900 p-6 shadow">
        <h3 className="mb-4 text-sm font-semibold tracking-wide text-zinc-300 uppercase">
          Quick Shortcuts
        </h3>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {shortcuts.map((item) => {
            const Icon = item.icon
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2.5 rounded-md border px-4 py-3 text-sm font-medium transition-colors ${
                  item.accent
                    ? 'border-emerald-700/60 bg-emerald-950/50 text-emerald-300 hover:bg-emerald-900/50'
                    : 'border-zinc-800 bg-zinc-950/60 text-zinc-300 hover:border-zinc-700 hover:bg-zinc-800/70 hover:text-white'
                }`}
              >
                <Icon aria-hidden="true" className="shrink-0" />
                <span className="truncate">{item.label}</span>
              </Link>
            )
          })}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <section className="rounded-lg border border-zinc-800 bg-zinc-900 p-6 shadow lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-semibold tracking-wide text-zinc-300 uppercase">
              Recently Updated Projects
            </h3>
            <Link
              href="/admin/projects"
              className="text-xs font-medium text-emerald-400 hover:text-emerald-300"
            >
              View all
            </Link>
          </div>

          {recentProjects.length === 0 ? (
            <p className="text-sm text-zinc-500">No projects yet.</p>
          ) : (
            <ul className="divide-y divide-zinc-800">
              {recentProjects.map((project) => {
                const title =
                  project.translations.find((t) => t.locale === defaultLocale)
                    ?.title ||
                  project.translations[0]?.title ||
                  project.slug

                return (
                  <li
                    key={project.id}
                    className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <Link
                        href={`/admin/projects/${project.id}/edit`}
                        className="block truncate font-medium text-zinc-100 hover:text-emerald-400"
                      >
                        {title}
                      </Link>
                      <span className="text-xs text-zinc-500">
                        Tier {project.tier}
                      </span>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      {project.showInResume && (
                        <span className="rounded bg-emerald-950 px-2 py-0.5 text-[11px] font-medium text-emerald-400 ring-1 ring-emerald-800/60">
                          ATS CV
                        </span>
                      )}
                      <Link
                        href={`/admin/projects/${project.id}/edit`}
                        className="rounded px-2.5 py-1 text-xs text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100"
                      >
                        Edit
                      </Link>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </section>

        <section className="rounded-lg border border-zinc-800 bg-zinc-900 p-6 shadow">
          <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold tracking-wide text-zinc-300 uppercase">
            <FaFileAlt aria-hidden="true" className="text-emerald-500" />
            Readiness Notes
          </h3>
          <ul className="flex flex-col gap-3 text-sm text-zinc-300">
            <li className="flex items-center justify-between rounded bg-zinc-950/60 px-3 py-2.5">
              <span className="text-zinc-400">CV highlights</span>
              <span className="font-semibold text-zinc-100">
                {resumeProjectsCount}
              </span>
            </li>
            <li className="flex items-center justify-between rounded bg-zinc-950/60 px-3 py-2.5">
              <span className="text-zinc-400">No gallery (APIs/CLI)</span>
              <span className="font-semibold text-zinc-100">
                {projectsWithoutGalleryCount}
              </span>
            </li>
          </ul>
        </section>
      </div>
    </div>
  )
}
