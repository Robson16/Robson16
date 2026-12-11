'use client'

import { Prisma, SkillCategory } from '@prisma/client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'

import { createSkillAction } from '@/actions/skills/create-skill.action'
import { updateSkillAction } from '@/actions/skills/update-skill.action'
import { getSkillCategoryLabel } from '@/utils/get-skill-category-label'

interface Language {
  code: string
  name: string
  isDefault: boolean
}

type TranslationData = {
  name: string
}

export type SkillWithRelations = Prisma.SkillGetPayload<{
  include: {
    translations: true
  }
}>

interface SkillFormProps {
  languages: Language[]
  initialData?: SkillWithRelations
}

export default function SkillForm({ languages, initialData }: SkillFormProps) {
  const [isPending, startTransition] = useTransition()
  const [message, setMessage] = useState('')
  const router = useRouter()
  const [activeTab, setActiveTab] = useState(languages[0]?.code || 'pt')

  const initialTranslations =
    initialData?.translations?.reduce(
      (translationsByLocale: Record<string, TranslationData>, translation) => {
        translationsByLocale[translation.locale] = { name: translation.name }
        return translationsByLocale
      },
      {},
    ) || {}

  const [translations, setTranslations] =
    useState<Record<string, TranslationData>>(initialTranslations)

  const handleTranslationChange = (locale: string, value: string) => {
    setTranslations((previousTranslations) => ({
      ...previousTranslations,
      [locale]: { name: value },
    }))
  }

  const isEditing = !!initialData

  function isSkillCategory(value: unknown): value is SkillCategory {
    return (
      typeof value === 'string' &&
      Object.values(SkillCategory).some((category) => category === value)
    )
  }

  async function handleFormSubmit(formData: FormData) {
    const category = formData.get('category')

    if (!isSkillCategory(category)) {
      setMessage('Please select a valid category.')
      return
    }

    startTransition(async () => {
      setMessage(isEditing ? 'Updating skill...' : 'Saving skill...')

      const formattedTranslations = languages.map((language) => ({
        locale: language.code,
        name: translations[language.code]?.name || '',
      }))

      const iconValue = formData.get('icon')
      const rawIcon = typeof iconValue === 'string' ? iconValue.trim() : ''

      const data = {
        icon: rawIcon || null,
        category,
        showInResume: formData.get('showInResume') === 'on',
        translations: formattedTranslations,
      }

      let result
      if (isEditing) {
        result = await updateSkillAction(initialData.id, data)
      } else {
        result = await createSkillAction(data)
      }

      if (result.success) {
        if (!isEditing && 'skillId' in result) {
          router.push(`/admin/skills/${result.skillId}/edit`)
          return
        }

        setMessage(
          isEditing
            ? 'Skill updated successfully!'
            : 'Skill created successfully!',
        )
      } else {
        setMessage(result.error || 'An error occurred.')
      }
    })
  }

  return (
    <form
      action={handleFormSubmit}
      className="flex w-full max-w-2xl flex-col gap-6 rounded-lg bg-zinc-800 p-8 shadow-2xl"
    >
      <div className="flex items-center justify-between border-b border-zinc-700 pb-4">
        <h2 className="text-2xl font-medium text-zinc-100">
          {isEditing ? 'Edit Skill' : 'New Skill'}
        </h2>
        <Link
          href="/admin/skills"
          className="rounded-full bg-zinc-700 px-4 py-2 text-sm font-medium text-zinc-300 transition-colors hover:bg-zinc-600 hover:text-white"
        >
          ← Back to List
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-2">
          <label className="text-zinc-300">Category</label>
          <select
            name="category"
            required
            defaultValue={initialData?.category || ''}
            disabled={isPending}
            className="rounded border border-zinc-700 bg-zinc-900 p-3 text-zinc-100 focus:border-emerald-500 focus:outline-none"
          >
            <option value="" disabled>
              Select a category
            </option>
            {Object.values(SkillCategory).map((category) => (
              <option key={category} value={category}>
                {getSkillCategoryLabel(category)}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-zinc-300">
            Icon (SVG or React Icons class)
          </label>
          <input
            type="text"
            name="icon"
            required
            defaultValue={initialData?.icon || ''}
            disabled={isPending}
            placeholder="e.g., SiTypescript"
            className="rounded border border-zinc-700 bg-zinc-900 p-3 text-zinc-100 focus:border-emerald-500 focus:outline-none"
          />
        </div>
      </div>

      <label className="flex cursor-pointer items-center gap-3 rounded border border-zinc-700/60 bg-zinc-900/50 p-3 text-sm text-zinc-200">
        <input
          type="checkbox"
          name="showInResume"
          defaultChecked={initialData?.showInResume ?? true}
          disabled={isPending}
          className="size-4 accent-emerald-600"
        />
        <span>Show this skill in the ATS Resume (PDF)</span>
      </label>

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
            className={`flex flex-col gap-2 ${activeTab === language.code ? 'block' : 'hidden'}`}
          >
            <label className="text-zinc-300">
              Skill Name ({language.code.toUpperCase()})
            </label>
            <input
              type="text"
              required={language.isDefault}
              value={translations[language.code]?.name || ''}
              onChange={(event) =>
                handleTranslationChange(language.code, event.target.value)
              }
              disabled={isPending}
              placeholder="e.g., TypeScript"
              className="rounded border border-zinc-700 bg-zinc-900 p-3 text-zinc-100 focus:border-emerald-500 focus:outline-none"
            />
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
            : 'Register Skill'}
      </button>

      {message && (
        <p
          className={`text-center text-sm font-medium ${message.includes('Error') ? 'text-red-500' : 'text-emerald-500'}`}
        >
          {message}
        </p>
      )}
    </form>
  )
}
