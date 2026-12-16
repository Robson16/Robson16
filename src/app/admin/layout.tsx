import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { ReactNode } from 'react'

import { getAuthSession } from '@/auth'
import AdminSidebar from '@/components/admin/AdminSidebar'
import { env } from '@/env'
import { routing } from '@/i18n/routing'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: {
    default: 'Admin',
    template: '%s | Admin',
  },
}

interface AdminLayoutProps {
  children: ReactNode
}

export default async function AdminLayout({ children }: AdminLayoutProps) {
  const session = await getAuthSession()

  if (session?.user?.email !== env.ALLOWED_EMAIL) {
    redirect(`/${routing.defaultLocale}/login`)
  }

  return (
    <div className="flex min-h-screen flex-col bg-zinc-900 text-zinc-100 md:flex-row">
      <AdminSidebar />

      <main className="flex-1 overflow-y-auto p-6 md:p-10">{children}</main>
    </div>
  )
}
