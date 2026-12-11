import { getServerSession } from 'next-auth'

import { authOptions } from '@/auth'
import { env } from '@/env'

export async function isAdminSession(): Promise<boolean> {
  const session = await getServerSession(authOptions)
  return session?.user?.email === env.ALLOWED_EMAIL
}
