import { db } from '@/lib/prisma'

export async function getAdminLanguages() {
  return db.language.findMany({
    orderBy: { isDefault: 'desc' },
    select: { code: true, name: true, isDefault: true },
  })
}
