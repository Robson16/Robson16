import EducationForm from '@/components/admin/education/EducationForm'
import { db } from '@/lib/prisma'

export default async function NewEducationPage() {
  const languages = await db.language.findMany({
    orderBy: {
      isDefault: 'desc',
    },
  })

  return (
    <div className="container mx-auto flex min-h-screen flex-col items-center p-4 py-10">
      <EducationForm languages={languages} />
    </div>
  )
}
