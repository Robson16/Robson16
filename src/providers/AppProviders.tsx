'use client'

import type { Session } from 'next-auth'
import type { AbstractIntlMessages } from 'next-intl'
import type { ReactNode } from 'react'

import ConditionalAnalytics from '@/components/analytics/ConditionalAnalytics'

import AuthProvider from './AuthProvider'
import IntlProvider from './IntlProvider'

interface AppProvidersProps {
  locale: string
  messages: AbstractIntlMessages
  session?: Session | null
  gtmId?: string
  children: ReactNode
}

export default function AppProviders({
  locale,
  messages,
  session,
  gtmId,
  children,
}: AppProvidersProps) {
  return (
    <IntlProvider locale={locale} messages={messages}>
      <AuthProvider session={session}>
        {children}
        <ConditionalAnalytics gtmId={gtmId} />
      </AuthProvider>
    </IntlProvider>
  )
}
