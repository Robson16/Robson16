'use client'

import { Prisma, type SpokenLanguageLevel } from '@prisma/client'
import { useLocale } from 'next-intl'
import { useState, useTransition } from 'react'

import { createSpokenLanguageAction } from '@/app/_actions/spoken-languages/create-spoken-language.action'
import { deleteSpokenLanguageAction } from '@/app/_actions/spoken-languages/delete-spoken-language.action'
import { updateSpokenLanguageAction } from '@/app/_actions/spoken-languages/update-spoken-language.action'
import { useRouter } from '@/app/_i18n/navigation'
import {
  getLanguageLevelLabel,
  LANGUAGE_LEVEL_LABELS,
} from '@/app/_utils/get-language-level-label'
import AdminFeedback, {
  type AdminFeedbackState,
} from '@/app/[locale]/admin/_components/AdminFeedback'

interface Language {
  code: string
  name: string
  isDefault: boolean
}

type TranslationData = {
  name: string
}

export type SpokenLanguageWithTranslations = Prisma.SpokenLanguageGetPayload<{
  include: { translations: true }
}>

interface SpokenLanguageFormProps {
  languages: Language[]
  initialLanguages: SpokenLanguageWithTranslations[]
}

export default function SpokenLanguageForm({
  languages,
  initialLanguages,
}: SpokenLanguageFormProps) {
  const locale = useLocale()
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [feedback, setFeedback] = useState<AdminFeedbackState>({
    status: 'idle',
    message: '',
  })
  const [editingId, setEditingId] = useState<string | null>(null)
  const [level, setLevel] = useState<SpokenLanguageLevel>('B1')
  const [isNative, setIsNative] = useState(false)
  const [order, setOrder] = useState(0)
  const [activeTab, setActiveTab] = useState(languages[0]?.code || 'pt')
  const [translations, setTranslations] = useState<
    Record<string, TranslationData>
  >({})

  const handleEdit = (language: SpokenLanguageWithTranslations) => {
    setEditingId(language.id)
    setLevel(language.level)
    setIsNative(language.isNative)
    setOrder(language.order)
    setTranslations(
      language.translations.reduce(
        (
          translationsByLocale: Record<string, TranslationData>,
          translation,
        ) => {
          translationsByLocale[translation.locale] = {
            name: translation.name,
          }
          return translationsByLocale
        },
        {},
      ),
    )
    setFeedback({ status: 'idle', message: '' })
  }

  const handleCleanForm = () => {
    setEditingId(null)
    setLevel('B1')
    setIsNative(false)
    setOrder(0)
    setTranslations({})
    setFeedback({ status: 'idle', message: '' })
  }

  async function handleSave() {
    startTransition(async () => {
      setFeedback({ status: 'loading', message: 'Saving...' })

      const data = {
        level,
        isNative,
        order,
        translations: languages.map((language) => ({
          locale: language.code,
          name: translations[language.code]?.name || '',
        })),
      }

      const result = editingId
        ? await updateSpokenLanguageAction(editingId, data)
        : await createSpokenLanguageAction(data)

      if (result.success) {
        setFeedback({
          status: 'success',
          message: editingId
            ? 'Spoken language updated successfully!'
            : 'Spoken language created successfully!',
        })
        handleCleanForm()
        router.refresh()
      } else {
        setFeedback({
          status: 'error',
          message: result.error || 'Error saving spoken language.',
        })
      }
    })
  }

  async function handleDelete(id: string) {
    if (!confirm('Are you sure you want to remove this language?')) return

    startTransition(async () => {
      const result = await deleteSpokenLanguageAction(id)
      if (result.success) {
        if (editingId === id) handleCleanForm()
        setFeedback({
          status: 'success',
          message: 'Spoken language removed successfully!',
        })
        router.refresh()
      } else {
        setFeedback({
          status: 'error',
          message: result.error || 'Error removing spoken language.',
        })
      }
    })
  }

  return (
    <div className="flex w-full max-w-2xl flex-col gap-6 rounded-lg bg-zinc-800 p-8 shadow-2xl">
      <div className="border-b border-zinc-700 pb-4">
        <h2 className="text-2xl font-medium text-zinc-100">Spoken Languages</h2>
      </div>

      <AdminFeedback feedback={feedback} className="text-left" />

      <div className="flex flex-col gap-3">
        {initialLanguages.map((language) => {
          const translation =
            language.translations.find((item) => item.locale === 'pt') ||
            language.translations[0]
          return (
            <div
              key={language.id}
              className="flex items-center justify-between rounded border border-zinc-700 bg-zinc-900 p-3"
            >
              <div>
                <p className="font-medium text-zinc-100">
                  {translation?.name || 'Untitled'}
                </p>
                <p className="text-sm text-zinc-400">
                  {getLanguageLevelLabel(
                    language.level,
                    locale,
                    language.isNative,
                  )}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => handleEdit(language)}
                  disabled={isPending}
                  className="rounded px-3 py-1 text-sm text-blue-400 hover:bg-blue-900/30"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(language.id)}
                  disabled={isPending}
                  className="rounded px-3 py-1 text-sm text-red-400 hover:bg-red-900/30"
                >
                  Remove
                </button>
              </div>
            </div>
          )
        })}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-2">
          <label className="text-zinc-300">Level</label>
          <select
            name="level"
            value={level}
            onChange={(event) =>
              setLevel(event.target.value as SpokenLanguageLevel)
            }
            disabled={isPending}
            className="rounded border border-zinc-700 bg-zinc-900 p-3 text-zinc-100 focus:border-emerald-500 focus:outline-none"
          >
            {(Object.keys(LANGUAGE_LEVEL_LABELS) as SpokenLanguageLevel[]).map(
              (item) => (
                <option key={item} value={item}>
                  {getLanguageLevelLabel(item, locale)}
                </option>
              ),
            )}
          </select>
        </div>
        <div className="flex flex-col gap-2">
          <label className="text-zinc-300">Order</label>
          <input
            type="number"
            min={0}
            value={order}
            onChange={(event) => setOrder(Number(event.target.value))}
            disabled={isPending}
            className="rounded border border-zinc-700 bg-zinc-900 p-3 text-zinc-100 focus:border-emerald-500 focus:outline-none"
          />
        </div>
      </div>

      <label className="flex items-center gap-2 text-zinc-300">
        <input
          type="checkbox"
          checked={isNative}
          onChange={(event) => setIsNative(event.target.checked)}
          disabled={isPending}
          className="size-4 accent-emerald-600"
        />
        Native language
      </label>

      <div className="flex gap-2 border-b border-zinc-700 pb-2">
        {languages.map((language) => (
          <button
            key={language.code}
            type="button"
            onClick={() => setActiveTab(language.code)}
            className={`rounded px-4 py-2 ${
              activeTab === language.code
                ? 'bg-emerald-800 text-white'
                : 'bg-zinc-900 text-zinc-400'
            }`}
          >
            {language.name}
          </button>
        ))}
      </div>

      {languages.map((language) => (
        <div
          key={language.code}
          className={`flex flex-col gap-2 ${
            activeTab === language.code ? 'block' : 'hidden'
          }`}
        >
          <label className="text-zinc-300">
            Name ({language.code.toUpperCase()})
          </label>
          <input
            type="text"
            required={language.isDefault}
            value={translations[language.code]?.name || ''}
            onChange={(event) =>
              setTranslations((current) => ({
                ...current,
                [language.code]: { name: event.target.value },
              }))
            }
            disabled={isPending}
            className="rounded border border-zinc-700 bg-zinc-900 p-3 text-zinc-100 focus:border-emerald-500 focus:outline-none"
          />
        </div>
      ))}

      <div className="flex gap-3">
        <button
          type="button"
          onClick={handleSave}
          disabled={isPending}
          className="flex-1 rounded bg-emerald-800 py-3 font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
        >
          {isPending
            ? 'Saving...'
            : editingId
              ? 'Update Language'
              : 'Add Language'}
        </button>
        {editingId && (
          <button
            type="button"
            onClick={handleCleanForm}
            disabled={isPending}
            className="rounded bg-zinc-700 px-4 font-medium text-white"
          >
            Cancel
          </button>
        )}
      </div>
    </div>
  )
}
