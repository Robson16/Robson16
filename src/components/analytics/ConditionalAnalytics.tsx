'use client'

import { GoogleTagManager } from '@next/third-parties/google'
import { Analytics } from '@vercel/analytics/next'
import { SpeedInsights } from '@vercel/speed-insights/next'
import { useSession } from 'next-auth/react'

interface ConditionalAnalyticsProps {
  gtmId?: string
}

export default function ConditionalAnalytics({
  gtmId,
}: ConditionalAnalyticsProps) {
  const { status } = useSession()

  if (status !== 'unauthenticated') {
    return null
  }

  return (
    <>
      {gtmId && <GoogleTagManager gtmId={gtmId} />}
      <Analytics />
      <SpeedInsights />
    </>
  )
}
