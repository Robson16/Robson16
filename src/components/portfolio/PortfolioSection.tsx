'use client'

import clsx from 'clsx'
import { useTranslations } from 'next-intl'
import { useState } from 'react'

import PortfolioThumb from '@/components/portfolio/PortfolioThumb'
import useMasonry from '@/hooks/useMasonry'
import { getPaginatedProjects } from '@/queries/get-paginated-projects.query'
import type { ProjectWithRelations } from '@/types/project'

interface PortfolioSectionProps {
  locale: string
  initialProjects: ProjectWithRelations[]
}

export default function PortfolioSection({
  locale,
  initialProjects,
}: PortfolioSectionProps) {
  const [projects, setProjects] = useState(initialProjects)
  const [isLoading, setIsLoading] = useState(false)
  const [hasMore, setHasMore] = useState(initialProjects.length === 6)

  const masonryContainer = useMasonry()
  const t = useTranslations('Portfolio')

  const handleLoadMore = async () => {
    setIsLoading(true)
    try {
      const nextProjects = await getPaginatedProjects(
        locale,
        projects.length,
        6,
      )

      if (nextProjects.length < 6) {
        setHasMore(false)
      }

      setProjects((prev) => [...prev, ...nextProjects])
    } catch (error) {
      console.error('Erro ao carregar mais projetos', error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <section id="portfolio" aria-labelledby="portfolio-title">
      <div className="container mx-auto max-w-3xl px-4 py-28 xl:max-w-7xl">
        <h3
          id="portfolio-title"
          className="mb-16 text-center text-4xl font-medium"
        >
          {t('title')}
        </h3>

        <div
          className="grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-8 xl:grid-cols-3"
          ref={masonryContainer}
        >
          {projects.length > 0 ? (
            projects.map((project) => (
              <PortfolioThumb project={project} key={project.id} />
            ))
          ) : (
            <p className="col-span-full text-center text-zinc-500">
              {t('noProjects')}
            </p>
          )}
        </div>

        {hasMore && (
          <div className="mt-8 flex items-center justify-center text-center">
            <button
              type="button"
              onClick={handleLoadMore}
              disabled={isLoading}
              className={clsx(
                'flex cursor-pointer items-center gap-2 rounded-full px-8 py-3',
                'bg-emerald-800 font-bold text-white transition-all',
                'hover:bg-emerald-700 focus:ring-2 focus:ring-emerald-500 focus:outline-none',
                'disabled:cursor-not-allowed disabled:opacity-60',
              )}
            >
              {isLoading ? t('loading') : t('loadMore')}
            </button>
          </div>
        )}
      </div>
    </section>
  )
}
