'use client'

import Link from 'next/link'
import { useCallback, useMemo, useState, useTransition } from 'react'

import { deleteEducationAction } from '@/actions/educations/delete-education.action'
import { AdminColumnDef, DataTable } from '@/components/ui/DataTable'
import { formatDate } from '@/utils/format-date'

interface EducationData {
  id: string
  institution: string
  title: string
  startDate: Date
  endDate: Date | null
}

interface EducationTableProps {
  educationList: EducationData[]
  currentLocale: string
}

export default function EducationTable({
  educationList,
  currentLocale,
}: EducationTableProps) {
  const [isPending, startTransition] = useTransition()
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const handleDelete = useCallback((id: string) => {
    if (
      !window.confirm(
        'Are you sure you want to delete this education entry? This action cannot be undone.',
      )
    ) {
      return
    }

    setDeletingId(id)

    startTransition(async () => {
      const result = await deleteEducationAction(id)

      if (!result.success) {
        alert(result.error)
      }

      setDeletingId(null)
    })
  }, [])

  const columns = useMemo<AdminColumnDef<EducationData>[]>(
    () => [
      {
        accessorKey: 'institution',
        header: 'Institution',
        cell: ({ row }) => (
          <span className="font-medium whitespace-nowrap text-zinc-100">
            {row.original.institution}
          </span>
        ),
      },
      {
        accessorKey: 'title',
        header: 'Title / Degree',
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
                href={`/admin/education/${id}/edit`}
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
      data={educationList}
      searchPlaceholder="Search education..."
      emptyMessage="No education records found. Create your first one!"
    />
  )
}
