'use client'

import { Prisma } from '@prisma/client'
import { useState, useTransition } from 'react'

import { createEducationAction } from '@/app/_actions/educations/create-education.action'
import { updateEducationAction } from '@/app/_actions/educations/update-education.action'
import { Link, useRouter } from '@/app/_i18n/navigation'
import AdminFeedback, {
  type AdminFeedbackState,
} from '@/app/[locale]/admin/_components/AdminFeedback'

interface Language {
  code: string
  name: string
  isDefault: boolean
}

export type EducationWithRelations = Prisma.EducationGetPayload<{
  include: {
    translations: true
  }
}>

interface EducationFormProps {
  languages: Language[]
  initialData?: EducationWithRelations
  initialFeedback?: AdminFeedbackState
}

export default function EducationForm({
  languages,
  initialData,
  initialFeedback = { status: 'idle', message: '' },
}: EducationFormProps) {
  const [isPending, startTransition] = useTransition()
  const [feedback, setFeedback] = useState<AdminFeedbackState>(initialFeedback)
  const router = useRouter()
  const [activeTab, setActiveTab] = useState(languages[0]?.code || 'pt')

  const initialTranslations =
    initialData?.translations?.reduce(
      (
        translationsByLocale: Record<
          string,
          { title: string; institution: string; description: string }
        >,
        translation,
      ) => {
        translationsByLocale[translation.locale] = {
          title: translation.title,
          institution: translation.institution,
          description: translation.description,
        }
        return translationsByLocale
      },
      {},
    ) || {}

  const [translations, setTranslations] =
    useState<
      Record<
        string,
        { title: string; institution: string; description: string }
      >
    >(initialTranslations)

  const handleTranslationChange = (
    locale: string,
    field: 'title' | 'institution' | 'description',
    value: string,
  ) => {
    setTranslations((previousTranslations) => ({
      ...previousTranslations,
      [locale]: {
        ...previousTranslations[locale],
        [field]: value,
      },
    }))
  }

  const isEditing = !!initialData

  async function handleFormSubmit(formData: FormData) {
    startTransition(async () => {
      setFeedback({
        status: 'loading',
        message: isEditing ? 'Updating education...' : 'Saving education...',
      })

      const formattedTranslations = languages.map((language) => ({
        locale: language.code,
        title: translations[language.code]?.title || '',
        institution: translations[language.code]?.institution || '',
        description: translations[language.code]?.description || '',
      }))

      const data = {
        startDate: formData.get('startDate') as string,
        endDate: (formData.get('endDate') as string) || null,
        order: Number(formData.get('order')) || 0,
        translations: formattedTranslations,
      }

      let result

      if (isEditing) {
        result = await updateEducationAction(initialData.id, data)
      } else {
        result = await createEducationAction(data)
      }

      if (result.success) {
        if (!isEditing && 'educationId' in result) {
          router.push(
            `/admin/education/${result.educationId}/edit?feedback=created`,
          )
          return
        }

        setFeedback({
          status: 'success',
          message: isEditing
            ? 'Education updated successfully!'
            : 'Education created successfully!',
        })
      } else {
        setFeedback({
          status: 'error',
          message: result.error || 'An error occurred.',
        })
      }
    })
  }

  return (
    <form
      action={handleFormSubmit}
      className="flex w-full max-w-3xl flex-col gap-6 rounded-lg bg-zinc-800 p-8 shadow-2xl"
    >
      <div className="flex items-center justify-between border-b border-zinc-700 pb-4">
        <h2 className="text-2xl font-medium text-zinc-100">
          {isEditing ? 'Edit Education' : 'New Education'}
        </h2>
        <Link
          href="/admin/education"
          className="rounded-full bg-zinc-700 px-4 py-2 text-sm font-medium text-zinc-300 transition-colors hover:bg-zinc-600 hover:text-white"
        >
          ← Back to List
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-5">
        <div className="flex flex-col gap-2 md:col-span-2">
          <label className="text-zinc-300">Start Date</label>
          <input
            type="date"
            name="startDate"
            required
            defaultValue={
              initialData?.startDate
                ? new Date(initialData.startDate).toISOString().split('T')[0]
                : ''
            }
            disabled={isPending}
            className="rounded border border-zinc-700 bg-zinc-900 p-3 text-zinc-100 focus:border-emerald-500 focus:outline-none"
          />
        </div>
        <div className="flex flex-col gap-2 md:col-span-2">
          <label className="text-zinc-300">
            End Date (Leave blank if current)
          </label>
          <input
            type="date"
            name="endDate"
            defaultValue={
              initialData?.endDate
                ? new Date(initialData.endDate).toISOString().split('T')[0]
                : ''
            }
            disabled={isPending}
            className="rounded border border-zinc-700 bg-zinc-900 p-3 text-zinc-100 focus:border-emerald-500 focus:outline-none"
          />
        </div>
        <div className="flex flex-col gap-2 md:col-span-1">
          <label className="text-zinc-300">Order</label>
          <input
            type="number"
            name="order"
            defaultValue={initialData?.order || 0}
            disabled={isPending}
            className="rounded border border-zinc-700 bg-zinc-900 p-3 text-zinc-100 focus:border-emerald-500 focus:outline-none"
          />
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-4">
        <div className="flex gap-2 border-b border-zinc-700 pb-2">
          {languages.map((language) => (
            <button
              key={language.code}
              type="button"
              onClick={() => setActiveTab(language.code)}
              className={`rounded px-4 py-2 transition-colors ${
                activeTab === language.code
                  ? 'bg-emerald-800 text-white'
                  : 'bg-zinc-900 text-zinc-400 hover:bg-zinc-700'
              }`}
            >
              {language.name}
            </button>
          ))}
        </div>

        {languages.map((language) => (
          <div
            key={language.code}
            className={`flex flex-col gap-4 ${activeTab === language.code ? 'block' : 'hidden'}`}
          >
            <div className="flex flex-col gap-2">
              <label className="text-zinc-300">
                Institution Name ({language.code.toUpperCase()})
              </label>
              <input
                type="text"
                required={language.isDefault}
                value={translations[language.code]?.institution || ''}
                onChange={(event) =>
                  handleTranslationChange(
                    language.code,
                    'institution',
                    event.target.value,
                  )
                }
                disabled={isPending}
                className="rounded border border-zinc-700 bg-zinc-900 p-3 text-zinc-100 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-zinc-300">
                Title / Degree ({language.code.toUpperCase()})
              </label>
              <input
                type="text"
                required={language.isDefault}
                value={translations[language.code]?.title || ''}
                onChange={(event) =>
                  handleTranslationChange(
                    language.code,
                    'title',
                    event.target.value,
                  )
                }
                disabled={isPending}
                className="rounded border border-zinc-700 bg-zinc-900 p-3 text-zinc-100 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-zinc-300">
                Description ({language.code.toUpperCase()})
              </label>
              <textarea
                rows={4}
                value={translations[language.code]?.description || ''}
                onChange={(event) =>
                  handleTranslationChange(
                    language.code,
                    'description',
                    event.target.value,
                  )
                }
                disabled={isPending}
                className="resize-none rounded border border-zinc-700 bg-zinc-900 p-3 text-zinc-100 focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>
        ))}
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="mt-4 w-full rounded-full bg-emerald-800 py-4 font-bold text-white transition-all hover:bg-emerald-700 disabled:opacity-50"
      >
        {isPending
          ? 'Processing...'
          : isEditing
            ? 'Save Changes'
            : 'Register Education'}
      </button>

      <AdminFeedback feedback={feedback} />
    </form>
  )
}
