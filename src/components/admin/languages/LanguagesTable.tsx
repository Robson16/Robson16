'use client'

import Link from 'next/link'
import { useCallback, useMemo, useState, useTransition } from 'react'

import { deleteLanguageAction } from '@/actions/languages/delete-language.action'
import { AdminColumnDef, DataTable } from '@/components/ui/DataTable'

interface LanguageData {
  code: string
  name: string
  isDefault: boolean
}

interface LanguagesTableProps {
  languages: LanguageData[]
}

export default function LanguagesTable({ languages }: LanguagesTableProps) {
  const [isPending, startTransition] = useTransition()
  const [deletingCode, setDeletingCode] = useState<string | null>(null)

  const handleDelete = useCallback((code: string, isDefault: boolean) => {
    if (isDefault) {
      alert('You cannot delete the default language.')
      return
    }

    if (
      !window.confirm(
        'DANGER: Are you sure you want to delete this language? This will PERMANENTLY DELETE ALL translations (Projects, Experiences, and Skills) associated with it!',
      )
    ) {
      return
    }

    setDeletingCode(code)

    startTransition(async () => {
      const result = await deleteLanguageAction(code)

      if (!result.success) {
        alert(result.error)
      }

      setDeletingCode(null)
    })
  }, [])

  const columns = useMemo<AdminColumnDef<LanguageData>[]>(
    () => [
      {
        accessorKey: 'code',
        header: 'Code',
        cell: ({ row }) => (
          <span className="font-bold whitespace-nowrap text-zinc-100">
            {row.original.code.toUpperCase()}
          </span>
        ),
      },
      {
        accessorKey: 'name',
        header: 'Name',
        cell: ({ row }) => (
          <span className="font-medium">{row.original.name}</span>
        ),
      },
      {
        id: 'status',
        accessorFn: (row) => (row.isDefault ? 'Default' : 'Secondary'),
        header: 'Status',
        cell: ({ row }) =>
          row.original.isDefault ? (
            <span className="inline-flex items-center rounded-full border border-emerald-800 bg-emerald-900/50 px-2.5 py-0.5 text-xs font-medium text-emerald-400">
              Default
            </span>
          ) : (
            <span className="inline-flex items-center rounded-full border border-zinc-700 bg-zinc-800 px-2.5 py-0.5 text-xs font-medium text-zinc-400">
              Secondary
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
          const { code, isDefault } = row.original

          return (
            <div className="flex justify-end gap-3">
              <Link
                href={`/admin/languages/${code}/edit`}
                className={`font-medium transition-colors hover:text-blue-400 ${
                  isPending && deletingCode
                    ? 'pointer-events-none opacity-50'
                    : 'text-zinc-400'
                }`}
              >
                Edit
              </Link>
              <button
                type="button"
                onClick={() => handleDelete(code, isDefault)}
                disabled={isPending || isDefault}
                className={`cursor-pointer font-medium transition-colors ${
                  isDefault
                    ? 'cursor-not-allowed opacity-30'
                    : deletingCode === code
                      ? 'cursor-not-allowed text-red-500 opacity-50'
                      : 'text-zinc-400 hover:text-red-400'
                }`}
              >
                {deletingCode === code ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          )
        },
      },
    ],
    [deletingCode, handleDelete, isPending],
  )

  return (
    <DataTable
      columns={columns}
      data={languages}
      searchPlaceholder="Search languages..."
      emptyMessage="No languages found."
    />
  )
}
