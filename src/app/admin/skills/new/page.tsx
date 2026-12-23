import SkillForm from '@/components/admin/skills/SkillForm'
import { getAdminLanguages } from '@/queries/get-admin-languages.query'

export default async function NewSkillPage() {
  const languages = await getAdminLanguages()

  return (
    <div className="container mx-auto flex min-h-screen flex-col items-center p-4 py-10">
      <SkillForm languages={languages} />
    </div>
  )
}
