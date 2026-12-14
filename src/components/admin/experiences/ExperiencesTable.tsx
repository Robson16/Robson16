'use client'

import Link from 'next/link'
import { useCallback, useMemo, useState, useTransition } from 'react'

import { deleteExperienceAction } from '@/actions/experiences/delete-experience.action'
import { AdminColumnDef, DataTable } from '@/components/ui/DataTable'
import { formatDate } from '@/utils/format-date'

interface ExperienceData {
  id: string
  company: string
  role: string
  resumeVisibility: 'FULL' | 'COMPACT' | 'HIDDEN'
  resumeGroup: string | null
  startDate: Date
  endDate: Date | null
}

interface ExperiencesTableProps {
  experiences: ExperienceData[]
  currentLocale: string
}

export default function ExperiencesTable({
  experiences,
  currentLocale,
}: ExperiencesTableProps) {
  const [isPending, startTransition] = useTransition()
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const handleDelete = useCallback((id: string) => {
    if (
      !window.confirm(
        'Are you sure you want to delete this experience? This action cannot be undone.',
      )
    ) {
      return
    }

    setDeletingId(id)

    startTransition(async () => {
      const result = await deleteExperienceAction(id)

      if (!result.success) {
        alert(result.error)
      }

      setDeletingId(null)
    })
  }, [])

  const columns = useMemo<AdminColumnDef<ExperienceData>[]>(
    () => [
      {
        accessorKey: 'company',
        header: 'Company',
        cell: ({ row }) => (
          <span className="font-medium whitespace-nowrap text-zinc-100">
            {row.original.company}
          </span>
        ),
      },
      {
        accessorKey: 'role',
        header: 'Role',
      },
      {
        accessorKey: 'resumeVisibility',
        header: 'ATS',
        cell: ({ row }) => {
          const { resumeVisibility } = row.original

          return (
            <div className="whitespace-nowrap">
              <span
                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                  resumeVisibility === 'FULL'
                    ? 'border border-emerald-800 bg-emerald-900/50 text-emerald-400'
                    : resumeVisibility === 'COMPACT'
                      ? 'border border-blue-800 bg-blue-900/50 text-blue-400'
                      : 'border border-zinc-700 bg-zinc-800 text-zinc-400'
                }`}
              >
                {resumeVisibility}
              </span>
            </div>
          )
        },
      },
      {
        id: 'resumeGroup',
        accessorFn: (row) =>
          row.resumeVisibility === 'COMPACT' ? row.resumeGroup || '' : '',
        header: 'Resume Group',
        cell: ({ row }) => (
          <span className="whitespace-nowrap text-zinc-400">
            {row.original.resumeVisibility === 'COMPACT'
              ? row.original.resumeGroup || '—'
              : '—'}
          </span>
        ),
      },
      {
        accessorKey: 'startDate',
        header: 'Period',
        cell: ({ row }) => {
          const startDate = formatDate(row.original.startDate, currentLocale)
          const endDate = row.original.endDate
            ? formatDate(row.original.endDate, currentLocale)
            : 'Present'

          return (
            <span className="whitespace-nowrap text-zinc-400">
              {startDate} — {endDate}
            </span>
          )
        },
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
                href={`/admin/experiences/${id}/edit`}
                className={`font-medium transition-colors hover:text-blue-400 ${
                  isPending && deletingId
                    ? 'pointer-events-none opacity-50'
                    : 'text-zinc-400'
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
      data={experiences}
      searchPlaceholder="Search experiences..."
      emptyMessage="No experiences found. Create your first one!"
    />
  )
}
