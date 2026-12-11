import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { cache } from 'react'
import { FaBriefcase, FaCalendarDays } from 'react-icons/fa6'

import CommitTimeline from '@/components/portfolio/CommitTimeline'
import Header from '@/components/portfolio/Header'
import ProjectImageModal from '@/components/portfolio/ProjectImageModal'
import { PlatformIcon } from '@/components/ui/PlatformIcon'
import { env } from '@/env'
import { db } from '@/lib/prisma'
import { getProjectLinkLabel } from '@/utils/get-project-link-label'

interface ProjectPageProps {
  params: Promise<{
    locale: string
    slug: string
  }>
}

const getProject = cache(async (slug: string, locale: string) => {
  return await db.project.findUnique({
    where: {
      slug: slug,
    },
    include: {
      translations: {
        where: {
          locale,
        },
      },
      gallery: {
        orderBy: {
          order: 'asc',
        },
      },
      skills: {
        include: {
          skill: {
            include: {
              translations: {
                where: {
                  locale,
                },
              },
            },
          },
        },
      },
      links: true,
      experiences: {
        include: {
          experience: {
            select: {
              id: true,
              startDate: true,
              endDate: true,
              translations: {
                where: {
                  OR: [{ locale }, { language: { isDefault: true } }],
                },
                select: { locale: true, companyName: true, role: true },
              },
            },
          },
        },
      },
    },
  })
})

const getProfileName = cache(async () => {
  const profile = await db.profile.findFirst({
    select: {
      name: true,
    },
  })
  return profile?.name.trim()
})

export const revalidate = 86400

export async function generateStaticParams() {
  const projects = await db.project.findMany({ select: { slug: true } })
  const locales = ['pt', 'en']

  return locales.flatMap((locale) =>
    projects.map((project) => ({ locale, slug: project.slug })),
  )
}

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const { locale, slug } = await params
  setRequestLocale(locale)
  const origin = env.SITE_URL

  const [project, profileName] = await Promise.all([
    getProject(slug, locale),
    getProfileName(),
  ])

  if (!project || project.translations.length === 0) {
    return {
      title: profileName
        ? `Project Not Found | ${profileName}`
        : 'Project Not Found',
    }
  }

  const translation = project.translations[0]
  const coverImage = project.gallery[0]?.url

  return {
    title: profileName
      ? `${translation.title} | ${profileName}`
      : translation.title,
    description: translation.description,
    openGraph: {
      title: translation.title,
      description: translation.description,
      type: 'article',
      url: origin
        ? new URL(`/${locale}/projects/${slug}`, origin).toString()
        : undefined,
      images: coverImage
        ? [
            {
              url: coverImage,
              width: 1200,
              height: 630,
              alt: translation.title,
            },
          ]
        : [],
    },
    twitter: {
      card: 'summary_large_image',
      title: translation.title,
      description: translation.description,
      images: coverImage ? [coverImage] : [],
    },
  }
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { locale, slug } = await params
  const t = await getTranslations({ locale, namespace: 'ProjectDetails' })

  const project = await getProject(slug, locale)

  if (!project || project.translations.length === 0) {
    notFound()
  }

  const translation = project.translations[0]

  const rawDate = new Date(project.developedAt).toLocaleDateString(locale, {
    month: 'long',
    year: 'numeric',
  })

  const formattedDate = rawDate.charAt(0).toUpperCase() + rawDate.slice(1)

  return (
    <>
      <Header />
      <main className="min-h-screen bg-zinc-950 pt-32 pb-20">
        <div className="container mx-auto max-w-5xl px-4">
          {/* Cabeçalho */}
          <div className="mb-12 text-center md:text-left">
            <h1 className="mb-4 text-4xl font-bold text-white md:text-5xl">
              {translation.title}
            </h1>
          </div>

          {/* Imagem Principal (Hero) */}
          {project.gallery.length > 0 && (
            <ProjectImageModal
              src={project.gallery[0].url}
              alt={`Hero image for ${translation.title}`}
              triggerClassName="relative mb-16 block aspect-[4/3] w-full overflow-hidden rounded-xl border border-zinc-800 shadow-2xl"
              imageClassName="object-cover"
              sizes="(max-width: 1024px) 100vw, 1024px"
              loading="eager"
            />
          )}

          {/* Layout Grid do Estudo de Caso */}
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-3">
            {/* Coluna Principal: Sobre o Projeto */}
            <div className="lg:col-span-2">
              <section className="mb-12">
                <h2 className="mb-6 text-3xl font-semibold text-emerald-500">
                  {t('aboutProject')}
                </h2>
                <div className="max-w-none text-zinc-300">
                  <p className="whitespace-pre-wrap">
                    {translation.description}
                  </p>
                </div>
              </section>

              {translation.challenge && (
                <section className="mb-12">
                  <h3 className="mb-4 text-2xl font-semibold text-white">
                    {t('challenge')}
                  </h3>
                  <div className="max-w-none text-zinc-300">
                    <p className="whitespace-pre-wrap">
                      {translation.challenge}
                    </p>
                  </div>
                </section>
              )}

              {translation.solution && (
                <section className="mb-12">
                  <h3 className="mb-4 text-2xl font-semibold text-white">
                    {t('solution')}
                  </h3>
                  <div className="max-w-none text-zinc-300">
                    <p className="whitespace-pre-wrap">
                      {translation.solution}
                    </p>
                  </div>
                </section>
              )}

              {translation.impact && (
                <section className="mb-12">
                  <h3 className="mb-4 text-2xl font-semibold text-white">
                    {t('impact')}
                  </h3>
                  <div className="max-w-none text-zinc-300">
                    <p className="whitespace-pre-wrap">{translation.impact}</p>
                  </div>
                </section>
              )}
            </div>

            {/* Coluna Lateral: Detalhes Técnicos e Links */}
            <div className="flex h-fit flex-col gap-8 rounded-xl bg-zinc-900/50 p-6 shadow-inner">
              {/* Links Dinâmicos */}
              {project.links.length > 0 && (
                <div className="flex flex-col gap-4">
                  {project.links.map((link) => (
                    <a
                      key={link.id}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-6 py-3 font-medium text-white transition-colors hover:bg-emerald-500 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    >
                      <PlatformIcon platform={link.type} size={20} />
                      {getProjectLinkLabel(link.type, t)}
                    </a>
                  ))}
                </div>
              )}

              {project.experiences.length > 0 && (
                <section className="border-t border-zinc-800 pt-6">
                  <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-zinc-200">
                    <FaBriefcase className="text-emerald-500" />
                    {t('relatedExperience')}
                  </h3>
                  <ul className="space-y-4">
                    {project.experiences.map(({ experience }) => {
                      const dateFormatter = new Intl.DateTimeFormat(locale, {
                        month: 'short',
                        year: 'numeric',
                      })
                      const experienceTranslation =
                        experience.translations.find(
                          (translation) => translation.locale === locale,
                        ) || experience.translations[0]
                      const companyName =
                        experienceTranslation?.companyName ||
                        experience.translations.find(
                          (translation) => translation.companyName,
                        )?.companyName

                      return (
                        <li key={experience.id}>
                          {experienceTranslation && (
                            <p className="font-medium text-white">
                              {experienceTranslation.role}
                            </p>
                          )}
                          <p className="text-sm text-zinc-300">
                            {companyName || t('companyNotSpecified')}
                          </p>
                          <p className="mt-1 text-xs text-zinc-500">
                            {dateFormatter.format(experience.startDate)}
                            {' - '}
                            {experience.endDate
                              ? dateFormatter.format(experience.endDate)
                              : t('present')}
                          </p>
                        </li>
                      )
                    })}
                  </ul>
                </section>
              )}

              <section className="border-y border-zinc-800 py-6">
                <h3 className="mb-2 flex items-center gap-2 text-lg font-semibold text-zinc-200">
                  <FaCalendarDays className="text-emerald-500" />
                  {t('developedAt')}
                </h3>
                <p className="text-sm text-zinc-300">{formattedDate}</p>
              </section>

              {/* Tecnologias */}
              {project.skills.length > 0 && (
                <div>
                  <h3 className="mb-4 text-lg font-semibold text-zinc-200">
                    {t('technologies')}
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {project.skills.map((ps) => (
                      <span
                        key={ps.skillId}
                        className="rounded-full bg-zinc-800 px-3 py-1 text-sm text-zinc-300"
                      >
                        {ps.skill.translations[0]?.name || 'Tecnologia'}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {project.gallery.length > 1 && (
            <section className="mt-20 border-t border-zinc-800/50 pt-16">
              <h2 className="mb-12 text-center text-3xl font-semibold text-white">
                {t('gallery')}
              </h2>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {project.gallery.slice(1).map((image) => (
                  <ProjectImageModal
                    key={image.id}
                    src={image.url}
                    alt={`${translation.title} gallery image`}
                    triggerClassName="group relative aspect-video w-full overflow-hidden rounded-xl border border-zinc-800 shadow-lg"
                    imageClassName="object-cover transition-transform duration-500 group-hover:scale-105"
                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  />
                ))}
              </div>
            </section>
          )}

          {project.links.map((link) => {
            if (link.type === 'GITHUB' || link.type === 'GITLAB') {
              return (
                <CommitTimeline
                  key={link.id}
                  locale={locale}
                  repoUrl={link.url}
                />
              )
            }
          })}
        </div>
      </main>
    </>
  )
}
