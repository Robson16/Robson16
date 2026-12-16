'use client'

import {
  ColumnDef,
  columnFilteringFeature,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  filterFns,
  flexRender,
  globalFilteringFeature,
  metaHelper,
  RowData,
  rowPaginationFeature,
  rowSortingFeature,
  sortFns,
  tableFeatures,
  useTable,
} from '@tanstack/react-table'
import { ReactNode } from 'react'

export const adminTableFeatures = tableFeatures({
  columnFilteringFeature,
  globalFilteringFeature,
  rowSortingFeature,
  rowPaginationFeature,
  filteredRowModel: createFilteredRowModel(),
  sortedRowModel: createSortedRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  filterFns,
  sortFns,
  columnMeta: metaHelper<{
    align?: 'left' | 'center' | 'right'
  }>(),
})

export type AdminColumnDef<TData extends RowData, TValue = unknown> = ColumnDef<
  typeof adminTableFeatures,
  TData,
  TValue
>

const ALIGN_CLASSES = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
} as const

interface DataTableProps<TData extends RowData> {
  columns: AdminColumnDef<TData>[]
  data: TData[]
  searchPlaceholder?: string
  emptyMessage?: string
  initialPageSize?: number
  toolbarActions?: ReactNode
}

export function DataTable<TData extends RowData>({
  columns,
  data,
  searchPlaceholder = 'Search...',
  emptyMessage = 'No records found.',
  initialPageSize = 10,
  toolbarActions,
}: DataTableProps<TData>) {
  const table = useTable({
    features: adminTableFeatures,
    data,
    columns,
    globalFilterFn: 'includesString',
    initialState: {
      pagination: {
        pageIndex: 0,
        pageSize: initialPageSize,
      },
    },
  })

  const { globalFilter, pagination } = table.state
  const totalFiltered = table.getFilteredRowModel().rows.length
  const { pageIndex, pageSize } = pagination
  const from = totalFiltered === 0 ? 0 : pageIndex * pageSize + 1
  const to = Math.min((pageIndex + 1) * pageSize, totalFiltered)

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="relative w-full sm:max-w-xs">
          <input
            type="text"
            value={String(globalFilter ?? '')}
            onChange={(event) => table.setGlobalFilter(event.target.value)}
            placeholder={searchPlaceholder}
            className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3.5 py-2 pr-8 text-sm text-zinc-100 placeholder-zinc-500 transition-colors focus:border-emerald-600 focus:outline-none"
          />
          {Boolean(globalFilter) && (
            <button
              type="button"
              onClick={() => table.setGlobalFilter('')}
              aria-label="Clear search"
              className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer text-xs text-zinc-400 hover:text-zinc-200"
            >
              ✕
            </button>
          )}
        </div>

        {toolbarActions && (
          <div className="flex flex-wrap items-center gap-2">
            {toolbarActions}
          </div>
        )}
      </div>

      <div className="overflow-x-auto rounded-lg border border-zinc-800 bg-zinc-900 shadow-2xl">
        <table className="w-full text-left text-sm text-zinc-300">
          <thead className="bg-zinc-950 text-xs text-zinc-400 uppercase">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  const align = header.column.columnDef.meta?.align ?? 'left'
                  const canSort = header.column.getCanSort()
                  const sorted = header.column.getIsSorted()

                  return (
                    <th
                      key={header.id}
                      scope="col"
                      className={`px-6 py-4 ${ALIGN_CLASSES[align]}`}
                    >
                      {header.isPlaceholder ? null : canSort ? (
                        <button
                          type="button"
                          onClick={header.column.getToggleSortingHandler()}
                          className={`inline-flex cursor-pointer items-center gap-1.5 uppercase transition-colors select-none hover:text-zinc-200 ${
                            align === 'right' ? 'flex-row-reverse' : ''
                          }`}
                        >
                          {flexRender(
                            header.column.columnDef.header,
                            header.getContext(),
                          )}
                          <span className="text-[11px] text-zinc-500">
                            {sorted === 'asc'
                              ? '▲'
                              : sorted === 'desc'
                                ? '▼'
                                : '⇅'}
                          </span>
                        </button>
                      ) : (
                        flexRender(
                          header.column.columnDef.header,
                          header.getContext(),
                        )
                      )}
                    </th>
                  )
                })}
              </tr>
            ))}
          </thead>

          <tbody className="divide-y divide-zinc-800">
            {table.getRowModel().rows.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="px-6 py-8 text-center text-zinc-500"
                >
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              table.getRowModel().rows.map((row) => (
                <tr
                  key={row.id}
                  className="transition-colors hover:bg-zinc-800/50"
                >
                  {row.getAllCells().map((cell) => {
                    const align = cell.column.columnDef.meta?.align ?? 'left'

                    return (
                      <td
                        key={cell.id}
                        className={`px-6 py-4 ${ALIGN_CLASSES[align]}`}
                      >
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext(),
                        )}
                      </td>
                    )
                  })}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {totalFiltered > 0 && (
        <div className="flex flex-col items-center justify-between gap-3 text-xs text-zinc-400 sm:flex-row">
          <div className="flex items-center gap-3">
            <span>
              Showing <strong className="text-zinc-200">{from}</strong>–
              <strong className="text-zinc-200">{to}</strong> of{' '}
              <strong className="text-zinc-200">{totalFiltered}</strong>
            </span>

            <select
              aria-label="Rows per page"
              value={pageSize}
              onChange={(event) =>
                table.setPageSize(Number(event.target.value))
              }
              className="rounded-md border border-zinc-800 bg-zinc-900 px-2 py-1 text-zinc-300 focus:border-emerald-600 focus:outline-none"
            >
              {[10, 20, 50].map((size) => (
                <option key={size} value={size}>
                  {size} / page
                </option>
              ))}
            </select>
          </div>

          {table.getPageCount() > 1 && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => table.previousPage()}
                disabled={!table.getCanPreviousPage()}
                className="cursor-pointer rounded-md border border-zinc-800 bg-zinc-900 px-3 py-1.5 font-medium text-zinc-300 transition-colors hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>
              <span className="px-1 text-zinc-400">
                Page <strong className="text-zinc-200">{pageIndex + 1}</strong>{' '}
                of{' '}
                <strong className="text-zinc-200">
                  {table.getPageCount()}
                </strong>
              </span>
              <button
                type="button"
                onClick={() => table.nextPage()}
                disabled={!table.getCanNextPage()}
                className="cursor-pointer rounded-md border border-zinc-800 bg-zinc-900 px-3 py-1.5 font-medium text-zinc-300 transition-colors hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
