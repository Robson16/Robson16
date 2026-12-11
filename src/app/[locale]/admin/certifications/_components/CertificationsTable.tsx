'use client'

import { CertificationType } from '@prisma/client'
import { useState, useTransition } from 'react'

import { deleteCertificationAction } from '@/app/_actions/certifications/delete-certification.action'
import { Link } from '@/app/_i18n/navigation'
import { formatDate } from '@/app/_utils/format-date'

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

  const handleDelete = (id: string) => {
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
      if (!result.success) alert(result.error)
      setDeletingId(null)
    })
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-zinc-800 bg-zinc-900 shadow-2xl">
      <table className="w-full text-left text-sm text-zinc-300">
        <thead className="bg-zinc-950 text-xs text-zinc-400 uppercase">
          <tr>
            <th className="px-6 py-4">Certification</th>
            <th className="px-6 py-4">Issuer / Type</th>
            <th className="px-6 py-4">Issued At</th>
            <th className="px-6 py-4">Workload</th>
            <th className="px-6 py-4">Parent</th>
            <th className="px-6 py-4">Skills</th>
            <th className="px-6 py-4">ATS</th>
            <th className="px-6 py-4 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-800">
          {certifications.length === 0 ? (
            <tr>
              <td colSpan={8} className="px-6 py-8 text-center text-zinc-500">
                No certifications found. Create your first one!
              </td>
            </tr>
          ) : (
            certifications.map((certification) => (
              <tr
                key={certification.id}
                className="transition-colors hover:bg-zinc-800/50"
              >
                <td className="max-w-64 px-6 py-4">
                  <span
                    className="block truncate font-medium text-zinc-100"
                    title={certification.title}
                  >
                    {certification.title}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-zinc-200">{certification.issuer}</div>
                  <div className="text-xs text-zinc-500">
                    {certification.type}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-zinc-400">
                  {formatDate(certification.issuedAt, currentLocale)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-zinc-400">
                  {certification.workloadHours
                    ? `${certification.workloadHours}h`
                    : '—'}
                </td>
                <td className="max-w-48 px-6 py-4">
                  <span
                    className="block truncate text-zinc-400"
                    title={certification.parentTitle || undefined}
                  >
                    {certification.parentTitle || '—'}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-zinc-400">
                  {certification.skillsCount}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {certification.showInResume ? (
                    <span className="rounded-full border border-emerald-800 bg-emerald-900/50 px-2.5 py-0.5 text-xs font-medium text-emerald-400">
                      In Resume
                    </span>
                  ) : (
                    <span className="rounded-full border border-zinc-700 bg-zinc-800 px-2.5 py-0.5 text-xs font-medium text-zinc-400">
                      Hidden
                    </span>
                  )}
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex justify-end gap-3">
                    <Link
                      href={`/admin/certifications/${certification.id}/edit`}
                      className={`font-medium transition-colors hover:text-blue-400 ${
                        isPending
                          ? 'pointer-events-none opacity-50'
                          : 'text-zinc-400'
                      }`}
                    >
                      Edit
                    </Link>
                    <button
                      onClick={() => handleDelete(certification.id)}
                      disabled={isPending}
                      className={`cursor-pointer font-medium transition-colors ${
                        deletingId === certification.id
                          ? 'cursor-not-allowed text-red-500 opacity-50'
                          : 'text-zinc-400 hover:text-red-400'
                      }`}
                    >
                      {deletingId === certification.id
                        ? 'Deleting...'
                        : 'Delete'}
                    </button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}
