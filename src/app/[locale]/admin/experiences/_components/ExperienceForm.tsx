'use client'

import { Prisma, ResumeVisibility } from '@prisma/client'
import { useState, useTransition } from 'react'

import { createExperienceAction } from '@/app/_actions/experiences/create-experience.action'
import { updateExperienceAction } from '@/app/_actions/experiences/update-experience.action'
import { Link, useRouter } from '@/app/_i18n/navigation'
import AdminFeedback, {
  type AdminFeedbackState,
} from '@/app/[locale]/admin/_components/AdminFeedback'
import SkillsSelector from '@/app/[locale]/admin/_components/SkillsSelector'

interface Language {
  code: string
  name: string
  isDefault: boolean
}

interface Item {
  id: string
  name?: string
  company?: string
}

export type ExperienceWithRelations = Prisma.ExperienceGetPayload<{
  include: {
    translations: true
    experienceSkills: true
  }
}>

interface ExperienceFormProps {
  languages: Language[]
  experienceSkills: Item[]
  initialData?: ExperienceWithRelations
  initialFeedback?: AdminFeedbackState
}

type TranslationData = {
  companyName: string | null
  role: string
  description: string
}

export default function ExperienceForm({
  languages,
  experienceSkills,
  initialData,
  initialFeedback = { status: 'idle', message: '' },
}: ExperienceFormProps) {
  const [isPending, startTransition] = useTransition()
  const [feedback, setFeedback] = useState<AdminFeedbackState>(initialFeedback)
  const router = useRouter()
  const [activeTab, setActiveTab] = useState(languages[0]?.code || 'pt')
  const [resumeVisibility, setResumeVisibility] = useState<ResumeVisibility>(
    initialData?.resumeVisibility ?? ResumeVisibility.FULL,
  )
  const [resumeGroup, setResumeGroup] = useState(initialData?.resumeGroup ?? '')

  const initialTranslations =
    initialData?.translations?.reduce(
      (translationsByLocale: Record<string, TranslationData>, translation) => {
        translationsByLocale[translation.locale] = {
          companyName: translation.companyName,
          role: translation.role,
          description: translation.description,
        }
        return translationsByLocale
      },
      {},
    ) || {}

  const [translations, setTranslations] =
    useState<Record<string, TranslationData>>(initialTranslations)

  const handleTranslationChange = (
    locale: string,
    field: 'companyName' | 'role' | 'description',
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
        message: isEditing ? 'Updating experience...' : 'Saving experience...',
      })

      const formattedTranslations = languages.map((language) => ({
        locale: language.code,
        companyName: translations[language.code]?.companyName?.trim() || null,
        role: translations[language.code]?.role || '',
        description: translations[language.code]?.description || '',
      }))

      const data = {
        startDate: formData.get('startDate') as string,
        endDate: (formData.get('endDate') as string) || null,
        resumeVisibility,
        resumeGroup:
          resumeVisibility === ResumeVisibility.COMPACT
            ? resumeGroup.trim() || null
            : null,
        translations: formattedTranslations,
        skillIds: formData.getAll('skills') as string[],
      }

      let result

      if (isEditing) {
        result = await updateExperienceAction(initialData.id, data)
      } else {
        result = await createExperienceAction(data)
      }

      if (result.success) {
        if (!isEditing && 'experienceId' in result) {
          router.push(
            `/admin/experiences/${result.experienceId}/edit?feedback=created`,
          )
          return
        }

        setFeedback({
          status: 'success',
          message: isEditing
            ? 'Experience updated successfully!'
            : 'Experience created successfully!',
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
          {isEditing ? 'Edit Experience' : 'New Experience'}
        </h2>
        <Link
          href="/admin/experiences"
          className="rounded-full bg-zinc-700 px-4 py-2 text-sm font-medium text-zinc-300 transition-colors hover:bg-zinc-600 hover:text-white"
        >
          ← Back to List
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-2">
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
        <div className="flex flex-col gap-2">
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
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-2">
          <label htmlFor="resumeVisibility" className="text-zinc-300">
            ATS Resume Visibility
          </label>
          <select
            id="resumeVisibility"
            name="resumeVisibility"
            value={resumeVisibility}
            onChange={(event) =>
              setResumeVisibility(event.target.value as ResumeVisibility)
            }
            disabled={isPending}
            className="rounded border border-zinc-700 bg-zinc-900 p-3 text-zinc-100 transition-colors focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
          >
            <option value={ResumeVisibility.FULL}>FULL - Full block</option>
            <option value={ResumeVisibility.COMPACT}>
              COMPACT - Previous experience group
            </option>
            <option value={ResumeVisibility.HIDDEN}>
              HIDDEN - Portfolio only
            </option>
          </select>
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="resumeGroup" className="text-zinc-300">
            Resume Group
          </label>
          <input
            id="resumeGroup"
            type="text"
            name="resumeGroup"
            value={resumeGroup}
            onChange={(event) => setResumeGroup(event.target.value)}
            disabled={
              isPending || resumeVisibility !== ResumeVisibility.COMPACT
            }
            placeholder="e.g. web_2017_2020"
            className="rounded border border-zinc-700 bg-zinc-900 p-3 text-zinc-100 transition-colors focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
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
                Company Name ({language.code.toUpperCase()})
              </label>
              <input
                type="text"
                required={language.isDefault}
                value={translations[language.code]?.companyName || ''}
                onChange={(event) =>
                  handleTranslationChange(
                    language.code,
                    'companyName',
                    event.target.value,
                  )
                }
                disabled={isPending}
                className="rounded border border-zinc-700 bg-zinc-900 p-3 text-zinc-100 focus:border-emerald-500 focus:outline-none"
              />

              <label className="text-zinc-300">
                Role / Job Title ({language.code.toUpperCase()})
              </label>
              <input
                type="text"
                required={language.isDefault}
                value={translations[language.code]?.role || ''}
                onChange={(event) =>
                  handleTranslationChange(
                    language.code,
                    'role',
                    event.target.value,
                  )
                }
                disabled={isPending}
                className="rounded border border-zinc-700 bg-zinc-900 p-3 text-zinc-100 focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-zinc-300">
                Description & Responsibilities ({language.code.toUpperCase()})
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

      <SkillsSelector
        skills={experienceSkills}
        defaultSelectedIds={
          initialData?.experienceSkills.map(
            (experienceSkill) => experienceSkill.skillId,
          ) ?? []
        }
        disabled={isPending}
      />

      <button
        type="submit"
        disabled={isPending}
        className="mt-4 w-full rounded-full bg-emerald-800 py-4 font-bold text-white transition-all hover:bg-emerald-700 disabled:opacity-50"
      >
        {isPending
          ? 'Processing...'
          : isEditing
            ? 'Save Changes'
            : 'Register Experience'}
      </button>

      <AdminFeedback feedback={feedback} />
    </form>
  )
}
