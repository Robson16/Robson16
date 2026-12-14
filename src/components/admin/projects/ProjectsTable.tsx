'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useCallback, useMemo, useState, useTransition } from 'react'

import { deleteProjectAction } from '@/actions/projects/delete-project.action'
import { AdminColumnDef, DataTable } from '@/components/ui/DataTable'
import { formatDate } from '@/utils/format-date'

interface ProjectData {
  id: string
  tier: number
  showInResume: boolean
  resumeOrder: number | null
  title: string
  thumbnailUrl?: string
  skillsCount: number
  developedAt: Date
  createdAt: Date
  updatedAt: Date
}

interface ProjectsTableProps {
  projects: ProjectData[]
  currentLocale: string
}

export default function ProjectsTable({
  projects,
  currentLocale,
}: ProjectsTableProps) {
  const [isPending, startTransition] = useTransition()
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const handleDelete = useCallback((id: string) => {
    if (
      !window.confirm(
        'Are you sure you want to delete this project? This action cannot be undone.',
      )
    ) {
      return
    }

    setDeletingId(id)

    startTransition(async () => {
      const result = await deleteProjectAction(id)

      if (!result.success) {
        alert(result.error)
      }

      setDeletingId(null)
    })
  }, [])

  const columns = useMemo<AdminColumnDef<ProjectData>[]>(
    () => [
      {
        accessorKey: 'title',
        header: 'Project',
        cell: ({ row }) => {
          const { title, thumbnailUrl } = row.original

          return (
            <div className="flex min-w-0 items-center gap-4">
              <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded bg-zinc-800">
                {thumbnailUrl ? (
                  <Image
                    src={thumbnailUrl}
                    alt={title}
                    fill
                    className="object-cover"
                    sizes="64px"
                  />
                ) : (
                  <div className="flex size-full items-center justify-center text-xs text-zinc-500">
                    No Image
                  </div>
                )}
              </div>
              <span
                className="max-w-64 truncate font-medium text-zinc-100"
                title={title}
              >
                {title}
              </span>
            </div>
          )
        },
      },
      {
        accessorKey: 'tier',
        header: 'Tier',
        cell: ({ row }) => {
          const { tier } = row.original

          return (
            <span
              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${
                tier === 1
                  ? 'border border-emerald-800 bg-emerald-900/50 text-emerald-400'
                  : tier === 2
                    ? 'border border-blue-800 bg-blue-900/50 text-blue-400'
                    : 'border border-zinc-700 bg-zinc-800 text-zinc-400'
              }`}
            >
              Tier {tier}
            </span>
          )
        },
      },
      {
        id: 'onAtsCv',
        accessorFn: (row) =>
          row.showInResume
            ? row.resumeOrder !== null
              ? `In Resume (#${String(row.resumeOrder).padStart(2, '0')})`
              : 'In Resume'
            : 'Hidden',
        header: 'On ATS CV',
        cell: ({ row }) => {
          const { showInResume, resumeOrder } = row.original

          return (
            <div className="whitespace-nowrap">
              {showInResume ? (
                <span className="inline-flex items-center rounded-full border border-emerald-800 bg-emerald-900/50 px-2.5 py-0.5 text-xs font-medium text-emerald-400">
                  {resumeOrder !== null
                    ? `In Resume (#${resumeOrder})`
                    : 'In Resume'}
                </span>
              ) : (
                <span className="inline-flex items-center rounded-full border border-zinc-700 bg-zinc-800 px-2.5 py-0.5 text-xs font-medium text-zinc-400">
                  Hidden
                </span>
              )}
            </div>
          )
        },
      },
      {
        accessorKey: 'skillsCount',
        header: 'Skills',
        cell: ({ row }) => (
          <span className="whitespace-nowrap">
            {row.original.skillsCount} tech(s)
          </span>
        ),
      },
      {
        accessorKey: 'developedAt',
        header: 'Developed At',
        cell: ({ row }) => (
          <span className="whitespace-nowrap text-zinc-400">
            {formatDate(row.original.developedAt, currentLocale)}
          </span>
        ),
      },
      {
        accessorKey: 'createdAt',
        header: 'Created At',
        cell: ({ row }) => (
          <span className="whitespace-nowrap text-zinc-400">
            {formatDate(row.original.createdAt, currentLocale)}
          </span>
        ),
      },
      {
        accessorKey: 'updatedAt',
        header: 'Updated At',
        cell: ({ row }) => (
          <span className="whitespace-nowrap text-zinc-400">
            {formatDate(row.original.updatedAt, currentLocale)}
          </span>
        ),
      },
      {
        id: 'actions',
        header: 'Actions',
        enableSorting: false,
        enableGlobalFilter: false,
        meta: { align: 'right' },
        cell: ({ row }) => {
          const { id } = row.original

          return (
            <div className="flex justify-end gap-3">
              <Link
                href={`/admin/projects/${id}/edit`}
                className={`font-medium transition-colors hover:text-blue-400 ${
                  isPending ? 'pointer-events-none opacity-50' : 'text-zinc-400'
                }`}
              >
                Edit
              </Link>
              <button
                type="button"
                onClick={() => handleDelete(id)}
                disabled={isPending}
                className={`cursor-pointer font-medium transition-colors ${
                  deletingId === id
                    ? 'cursor-not-allowed text-red-500 opacity-50'
                    : 'text-zinc-400 hover:text-red-400'
                }`}
              >
                {deletingId === id ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          )
        },
      },
    ],
    [currentLocale, deletingId, handleDelete, isPending],
  )

  return (
    <DataTable
      columns={columns}
      data={projects}
      searchPlaceholder="Search projects..."
      emptyMessage="No projects found."
    />
  )
}
