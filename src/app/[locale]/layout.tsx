import { notFound } from 'next/navigation'
import { setRequestLocale } from 'next-intl/server'
import { ReactNode } from 'react'

import { env } from '@/env'
import { routing } from '@/i18n/routing'
import AppProviders from '@/providers/AppProviders'

interface LocaleLayoutProps {
  children: ReactNode
  params: Promise<{ locale: string }>
}

interface GenerateMetadataProps {
  params: Promise<{ locale: string }>
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }))
}

export async function generateMetadata({ params }: GenerateMetadataProps) {
  const { locale } = await params

  if (!routing.locales.includes(locale as (typeof routing.locales)[number])) {
    notFound()
  }

  setRequestLocale(locale)

  const messages = (await import(`../../../messages/${locale}.json`))
    .default as {
    MetaData?: {
      title?: string
      description?: string
      keywords?: string[] | string
    }
  }

  const meta = messages?.MetaData || {}

  return {
    title: meta.title,
    description: meta.description,
    keywords: meta.keywords,
  }
}

export default async function LocaleLayout({
  children,
  params,
}: LocaleLayoutProps) {
  const { locale } = await params
  setRequestLocale(locale)

  if (!routing.locales.includes(locale as (typeof routing.locales)[number])) {
    notFound()
  }

  const messages = (await import(`../../../messages/${locale}.json`)).default

  return (
    <AppProviders locale={locale} messages={messages} gtmId={env.GOOGLE_TAG_ID}>
      {children}
    </AppProviders>
  )
}
