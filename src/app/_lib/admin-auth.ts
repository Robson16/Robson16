import { getServerSession } from 'next-auth'

import { env } from '@/app/env'
import { authOptions } from '@/auth'

export async function isAdminSession(): Promise<boolean> {
  const session = await getServerSession(authOptions)
  return session?.user?.email === env.ALLOWED_EMAIL
}
