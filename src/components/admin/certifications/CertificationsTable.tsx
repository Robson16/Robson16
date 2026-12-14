'use client'

import { CertificationType } from '@prisma/client'
import Link from 'next/link'
import { useCallback, useMemo, useState, useTransition } from 'react'

import { deleteCertificationAction } from '@/actions/certifications/delete-certification.action'
import { AdminColumnDef, DataTable } from '@/components/ui/DataTable'
import { formatDate } from '@/utils/format-date'

interface CertificationData {
  id: string
  title: string
  issuer: string
  type: CertificationType
  issuedAt: Date
  workloadHours: number | null
  showInResume: boolean
  order: number
  parentTitle: string | null
  skillsCount: number
}

interface CertificationsTableProps {
  certifications: CertificationData[]
  currentLocale: string
}

export default function CertificationsTable({
  certifications,
  currentLocale,
}: CertificationsTableProps) {
  const [isPending, startTransition] = useTransition()
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const handleDelete = useCallback((id: string) => {
    if (
      !window.confirm(
        'Are you sure you want to delete this certification? This action cannot be undone.',
      )
    ) {
      return
    }

    setDeletingId(id)

    startTransition(async () => {
      const result = await deleteCertificationAction(id)

      if (!result.success) {
        alert(result.error)
      }

      setDeletingId(null)
    })
  }, [])

  const columns = useMemo<AdminColumnDef<CertificationData>[]>(
    () => [
      {
        accessorKey: 'title',
        header: 'Certification',
        cell: ({ row }) => (
          <span
            className="block max-w-64 truncate font-medium text-zinc-100"
            title={row.original.title}
          >
            {row.original.title}
          </span>
        ),
      },
      {
        id: 'issuer',
        accessorFn: (row) => `${row.issuer} ${row.type}`,
        header: 'Issuer / Type',
        cell: ({ row }) => (
          <div className="whitespace-nowrap">
            <div className="text-zinc-200">{row.original.issuer}</div>
            <div className="text-xs text-zinc-500">{row.original.type}</div>
          </div>
        ),
      },
      {
        accessorKey: 'issuedAt',
        header: 'Issued At',
        cell: ({ row }) => (
          <span className="whitespace-nowrap text-zinc-400">
            {formatDate(row.original.issuedAt, currentLocale)}
          </span>
        ),
      },
      {
        accessorKey: 'workloadHours',
        header: 'Workload',
        cell: ({ row }) => (
          <span className="whitespace-nowrap text-zinc-400">
            {row.original.workloadHours
              ? `${row.original.workloadHours}h`
              : '—'}
          </span>
        ),
      },
      {
        accessorKey: 'parentTitle',
        header: 'Parent',
        cell: ({ row }) => (
          <span
            className="block max-w-48 truncate text-zinc-400"
            title={row.original.parentTitle || undefined}
          >
            {row.original.parentTitle || '—'}
          </span>
        ),
      },
      {
        accessorKey: 'skillsCount',
        header: 'Skills',
        cell: ({ row }) => (
          <span className="whitespace-nowrap text-zinc-400">
            {row.original.skillsCount}
          </span>
        ),
      },
      {
        id: 'showInResume',
        accessorFn: (row) => (row.showInResume ? 'In Resume' : 'Hidden'),
        header: 'ATS',
        cell: ({ row }) => (
          <div className="whitespace-nowrap">
            {row.original.showInResume ? (
              <span className="rounded-full border border-emerald-800 bg-emerald-900/50 px-2.5 py-0.5 text-xs font-medium text-emerald-400">
                In Resume
              </span>
            ) : (
              <span className="rounded-full border border-zinc-700 bg-zinc-800 px-2.5 py-0.5 text-xs font-medium text-zinc-400">
                Hidden
              </span>
            )}
          </div>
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
                href={`/admin/certifications/${id}/edit`}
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
      data={certifications}
      searchPlaceholder="Search certifications..."
      emptyMessage="No certifications found. Create your first one!"
    />
  )
}
