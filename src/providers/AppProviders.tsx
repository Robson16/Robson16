'use client'

import type { Session } from 'next-auth'
import type { AbstractIntlMessages } from 'next-intl'
import type { ReactNode } from 'react'

import AuthProvider from './AuthProvider'
import IntlProvider from './IntlProvider'

interface AppProvidersProps {
  locale: string
  messages: AbstractIntlMessages
  session?: Session | null
  children: ReactNode
}

export default function AppProviders({
  locale,
  messages,
  session,
  children,
}: AppProvidersProps) {
  return (
    <IntlProvider locale={locale} messages={messages}>
      <AuthProvider session={session}>{children}</AuthProvider>
    </IntlProvider>
  )
}
