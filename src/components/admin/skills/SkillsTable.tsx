'use client'

import { SkillCategory } from '@prisma/client'
import Link from 'next/link'
import { useCallback, useMemo, useState, useTransition } from 'react'

import { deleteSkillAction } from '@/actions/skills/delete-skill.action'
import { AdminColumnDef, DataTable } from '@/components/ui/DataTable'
import { getSkillCategoryLabel } from '@/utils/get-skill-category-label'

interface SkillData {
  id: string
  name: string
  category: SkillCategory
  icon: string | null
  showInResume: boolean
  projectsCount: number
}

interface SkillsTableProps {
  skills: SkillData[]
}

export default function SkillsTable({ skills }: SkillsTableProps) {
  const [isPending, startTransition] = useTransition()
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const handleDelete = useCallback((id: string) => {
    if (
      !window.confirm(
        'Are you sure you want to delete this skill? This action cannot be undone.',
      )
    ) {
      return
    }

    setDeletingId(id)

    startTransition(async () => {
      const result = await deleteSkillAction(id)

      if (!result.success) {
        alert(result.error)
      }

      setDeletingId(null)
    })
  }, [])

  const columns = useMemo<AdminColumnDef<SkillData>[]>(
    () => [
      {
        accessorKey: 'name',
        header: 'Skill',
        cell: ({ row }) => {
          const { icon, name } = row.original

          return (
            <div className="flex items-center gap-3 whitespace-nowrap">
              <span className="flex size-8 items-center justify-center rounded bg-zinc-800 text-zinc-400">
                {(icon || name).slice(0, 2)}
              </span>
              <span className="font-medium text-zinc-100">{name}</span>
            </div>
          )
        },
      },
      {
        id: 'category',
        accessorFn: (row) => getSkillCategoryLabel(row.category),
        header: 'Category',
        cell: ({ row }) => (
          <span className="text-zinc-400">
            {getSkillCategoryLabel(row.original.category)}
          </span>
        ),
      },
      {
        accessorKey: 'projectsCount',
        header: 'Used In',
        cell: ({ row }) => (
          <span className="text-zinc-400">
            {row.original.projectsCount} project(s)
          </span>
        ),
      },
      {
        id: 'showInResume',
        accessorFn: (row) => (row.showInResume ? 'In Resume' : 'Hidden'),
        header: 'On ATS CV',
        cell: ({ row }) =>
          row.original.showInResume ? (
            <span className="rounded-full bg-emerald-900/50 px-2.5 py-0.5 text-xs font-medium text-emerald-400">
              In Resume
            </span>
          ) : (
            <span className="rounded-full bg-zinc-700/50 px-2.5 py-0.5 text-xs font-medium text-zinc-400">
              Hidden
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
                href={`/admin/skills/${id}/edit`}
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
    [deletingId, handleDelete, isPending],
  )

  return (
    <DataTable
      columns={columns}
      data={skills}
      searchPlaceholder="Search skills..."
      emptyMessage="No skills found. Create your first one!"
    />
  )
}
