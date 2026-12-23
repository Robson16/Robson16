'use client'

import { ReactNode } from 'react'

interface ProfileEntityListProps<T extends { id: string }> {
  items: T[]
  emptyMessage?: string
  isBusy: boolean
  onEdit: (item: T) => void
  onDelete: (id: string) => void
  renderContent: (item: T) => ReactNode
}

export default function ProfileEntityList<T extends { id: string }>({
  items,
  emptyMessage,
  isBusy,
  onEdit,
  onDelete,
  renderContent,
}: ProfileEntityListProps<T>) {
  if (items.length === 0) {
    return emptyMessage ? (
      <p className="text-sm text-zinc-500">{emptyMessage}</p>
    ) : null
  }

  return (
    <div className="flex flex-col gap-3">
      {items.map((item) => (
        <div
          key={item.id}
          className="flex flex-col gap-3 rounded border border-zinc-700 bg-zinc-900 p-3 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="min-w-0 flex-1 wrap-break-word">
            {renderContent(item)}
          </div>

          <div className="flex shrink-0 items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => onEdit(item)}
              disabled={isBusy}
              className="cursor-pointer rounded px-3 py-1 text-sm font-medium text-blue-400 transition-colors hover:bg-blue-900/30 hover:text-blue-300 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Edit
            </button>
            <button
              type="button"
              onClick={() => onDelete(item.id)}
              disabled={isBusy}
              className="cursor-pointer rounded px-3 py-1 text-sm font-medium text-red-400 transition-colors hover:bg-red-900/30 hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Remove
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}
