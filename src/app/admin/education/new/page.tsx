import EducationForm from '@/components/admin/education/EducationForm'
import { getAdminLanguages } from '@/queries/get-admin-languages.query'

export default async function NewEducationPage() {
  const languages = await getAdminLanguages()

  return (
    <div className="container mx-auto flex min-h-screen flex-col items-center p-4 py-10">
      <EducationForm languages={languages} />
    </div>
  )
}
