'use client'

import Link from 'next/link'
import { useParams, usePathname } from 'next/navigation'
import { signOut, useSession } from 'next-auth/react'
import { FaPlus, FaUserCircle } from 'react-icons/fa'
import { IoExitOutline } from 'react-icons/io5'
import { MdEdit, MdOutlineDashboard } from 'react-icons/md'

export default function AdminBar() {
  const { data: session, status } = useSession()
  const pathname = usePathname()
  const params = useParams()
  const locale = typeof params?.locale === 'string' ? params.locale : ''

  if (status !== 'authenticated' || !session) {
    return null
  }

  const isProjectPage = /\/projects\/[^/]+/.test(pathname)
  const signOutCallbackUrl = locale ? `/${locale}` : '/'

  return (
    <div className="w-full border-b border-zinc-700/80 bg-zinc-950/95 text-xs text-zinc-200">
      <div className="container mx-auto flex h-9 items-center justify-between px-4">
        <div className="flex items-center gap-6">
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 font-semibold text-emerald-400 transition-colors hover:text-emerald-300"
          >
            <MdOutlineDashboard className="size-4 shrink-0" />
            <span>Admin</span>
          </Link>
          <Link
            href="/admin/projects/new"
            className="inline-flex items-center gap-1.5 transition-colors hover:text-white"
          >
            <FaPlus className="size-3.5 shrink-0" />
            <span>Projeto</span>
          </Link>
          {isProjectPage && (
            <Link
              href="/admin/projects"
              className="inline-flex items-center gap-1.5 transition-colors hover:text-white"
            >
              <MdEdit className="size-4 shrink-0" />
              <span>Editar projeto</span>
            </Link>
          )}
        </div>
        <div className="flex items-center gap-4">
          <span className="hidden items-center gap-1.5 text-zinc-400 sm:inline-flex">
            <FaUserCircle className="size-3.5 shrink-0" />
            <span>{session.user?.email}</span>
          </span>
          <button
            type="button"
            onClick={() => signOut({ callbackUrl: signOutCallbackUrl })}
            className="inline-flex cursor-pointer items-center gap-1.5 text-zinc-300 transition-colors hover:text-white"
          >
            <IoExitOutline className="size-4 shrink-0" />
            <span>Sair</span>
          </button>
        </div>
      </div>
    </div>
  )
}
