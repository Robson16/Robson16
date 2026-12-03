import { redirect } from 'next/navigation'
import { ReactNode } from 'react'

import AdminSidebar from '@/app/[locale]/admin/_components/AdminSidebar'
import { env } from '@/app/env'
import { getAuthSession } from '@/auth'

export const dynamic = 'force-dynamic'

interface AdminLayoutProps {
  children: ReactNode
  params: Promise<{ locale: string }>
}

export default async function AdminLayout({
  children,
  params,
}: AdminLayoutProps) {
  const { locale } = await params
  const session = await getAuthSession()

  if (session?.user?.email !== env.ALLOWED_EMAIL) {
    redirect(`/${locale}/login`)
  }

  return (
    <div className="flex min-h-screen flex-col bg-zinc-900 text-zinc-100 md:flex-row">
      <AdminSidebar />

      <main className="flex-1 overflow-y-auto p-6 md:p-10">{children}</main>
    </div>
  )
}
