'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { Prisma, type SpokenLanguageLevel } from '@prisma/client'
import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { useForm } from 'react-hook-form'

import { createSpokenLanguageAction } from '@/actions/spoken-languages/create-spoken-language.action'
import { deleteSpokenLanguageAction } from '@/actions/spoken-languages/delete-spoken-language.action'
import { updateSpokenLanguageAction } from '@/actions/spoken-languages/update-spoken-language.action'
import AdminFeedback, {
  type AdminFeedbackState,
} from '@/components/admin/AdminFeedback'
import { FormField } from '@/components/ui/FormField'
import { FormInput } from '@/components/ui/FormInput'
import { FormSelect } from '@/components/ui/FormSelect'
import { ADMIN_LOCALE } from '@/i18n/routing'
import { createSpokenLanguageSchema } from '@/schemas/spoken-language.schema'
import { getDefaultLanguageCode } from '@/utils/get-default-language-code'
import {
  getLanguageLevelLabel,
  LANGUAGE_LEVEL_LABELS,
} from '@/utils/get-language-level-label'

interface Language {
  code: string
  name: string
  isDefault: boolean
}

export type SpokenLanguageWithTranslations = Prisma.SpokenLanguageGetPayload<{
  include: { translations: true }
}>

interface SpokenLanguageFormProps {
  languages: Language[]
  initialLanguages: SpokenLanguageWithTranslations[]
  initialFeedback?: AdminFeedbackState
}

export default function SpokenLanguageForm({
  languages,
  initialLanguages,
  initialFeedback = { status: 'idle', message: '' },
}: SpokenLanguageFormProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [feedback, setFeedback] = useState<AdminFeedbackState>(initialFeedback)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState(() =>
    getDefaultLanguageCode(languages),
  )

  const defaultLocale = getDefaultLanguageCode(languages)

  const buildDefaultValues = (item?: SpokenLanguageWithTranslations) => ({
    level: item?.level ?? ('B1' as SpokenLanguageLevel),
    isNative: item?.isNative ?? false,
    order: item?.order ?? 0,
    translations: languages.map((language) => {
      const existing = item?.translations.find(
        (translation) => translation.locale === language.code,
      )

      return {
        locale: language.code,
        name: existing?.name ?? '',
      }
    }),
  })

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(createSpokenLanguageSchema),
    defaultValues: buildDefaultValues(),
  })

  const isBusy = isSubmitting || isPending

  const handleEdit = (language: SpokenLanguageWithTranslations) => {
    setEditingId(language.id)
    reset(buildDefaultValues(language))
    setFeedback({ status: 'idle', message: '' })
  }

  const handleCleanForm = () => {
    setEditingId(null)
    reset(buildDefaultValues())
    setFeedback({ status: 'idle', message: '' })
  }

  const onSubmit = handleSubmit((data) => {
    startTransition(async () => {
      setFeedback({ status: 'loading', message: 'Saving...' })

      const normalizedData = {
        ...data,
        translations: data.translations.map((translation) => ({
          ...translation,
          name: translation.name.trim(),
        })),
      }

      const result = editingId
        ? await updateSpokenLanguageAction(editingId, normalizedData)
        : await createSpokenLanguageAction(normalizedData)

      if (!result?.success) {
        setFeedback({
          status: 'error',
          message: result.error || 'Error saving spoken language.',
        })

        return
      }

      setFeedback({
        status: 'success',
        message: editingId
          ? 'Spoken language updated successfully!'
          : 'Spoken language created successfully!',
      })
      handleCleanForm()
      router.refresh()
    })
  })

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
    <div className="flex w-full max-w-2xl flex-col gap-6 rounded-lg border border-zinc-700 bg-zinc-800 p-8 shadow-2xl">
      <header className="border-b border-zinc-700 pb-4">
        <h2 className="text-2xl font-medium text-zinc-100">Spoken Languages</h2>
      </header>

      <AdminFeedback feedback={feedback} className="text-left" />

      <div className="flex flex-col gap-3">
        {initialLanguages.map((language) => {
          const translation =
            language.translations.find(
              (item) => item.locale === defaultLocale,
            ) || language.translations[0]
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
                    ADMIN_LOCALE,
                    language.isNative,
                  )}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => handleEdit(language)}
                  disabled={isBusy}
                  className="cursor-pointer rounded px-3 py-1 text-sm font-medium text-blue-400 transition-colors hover:bg-blue-900/30 hover:text-blue-300 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(language.id)}
                  disabled={isBusy}
                  className="cursor-pointer rounded px-3 py-1 text-sm font-medium text-red-400 transition-colors hover:bg-red-900/30 hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Remove
                </button>
              </div>
            </div>
          )
        })}
      </div>

      <form
        onSubmit={onSubmit}
        noValidate
        className="flex flex-col gap-6 rounded border border-zinc-700 bg-zinc-900/50 p-4"
      >
        <h3 className="text-lg font-medium text-zinc-300">
          {editingId ? 'Edit Language' : 'Add New Language'}
        </h3>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <FormField
            label="Level"
            htmlFor="level"
            error={errors.level?.message}
          >
            <FormSelect
              id="level"
              hasError={Boolean(errors.level)}
              {...register('level')}
              disabled={isBusy}
            >
              <option value="" disabled>
                Select a level
              </option>
              {(
                Object.keys(LANGUAGE_LEVEL_LABELS) as SpokenLanguageLevel[]
              ).map((item) => (
                <option key={item} value={item}>
                  {getLanguageLevelLabel(item, ADMIN_LOCALE)}
                </option>
              ))}
            </FormSelect>
          </FormField>

          <FormField
            label="Order"
            htmlFor="order"
            error={errors.order?.message}
          >
            <FormInput
              id="order"
              type="number"
              min={0}
              hasError={Boolean(errors.order)}
              {...register('order', { valueAsNumber: true })}
              disabled={isBusy}
            />
          </FormField>
        </div>

        <label className="flex cursor-pointer items-center gap-3 rounded border border-zinc-700/60 bg-zinc-900/50 p-3 text-sm text-zinc-200">
          <input
            type="checkbox"
            disabled={isBusy}
            {...register('isNative')}
            className="size-4 accent-emerald-600"
          />
          Native language
        </label>

        <div className="flex flex-col gap-4">
          <div className="flex gap-2 border-b border-zinc-700 pb-2">
            {languages.map((language, index) => {
              const hasTabError = Boolean(errors.translations?.[index])

              return (
                <button
                  key={language.code}
                  type="button"
                  onClick={() => setActiveTab(language.code)}
                  className={`flex cursor-pointer items-center gap-2 rounded px-4 py-2 transition-colors ${
                    activeTab === language.code
                      ? 'bg-emerald-800 text-white'
                      : 'bg-zinc-900 text-zinc-400 hover:bg-zinc-700'
                  }`}
                >
                  <span>{language.name}</span>
                  {hasTabError && (
                    <span
                      aria-label="Translation has errors"
                      className="size-2 rounded-full bg-red-400"
                    />
                  )}
                </button>
              )
            })}
          </div>

          {languages.map((language, index) => {
            const nameError = errors.translations?.[index]?.name?.message

            return (
              <div
                key={language.code}
                className={activeTab === language.code ? 'block' : 'hidden'}
              >
                <FormField
                  label={`Name (${language.code.toUpperCase()})`}
                  htmlFor={`translation-name-${language.code}`}
                  error={nameError}
                  required={language.isDefault}
                >
                  <FormInput
                    id={`translation-name-${language.code}`}
                    placeholder="e.g., Inglês"
                    hasError={Boolean(nameError)}
                    {...register(`translations.${index}.name`)}
                    disabled={isBusy}
                  />
                </FormField>
              </div>
            )
          })}
        </div>

        <div className="mt-2 flex gap-2">
          {editingId && (
            <button
              type="button"
              onClick={handleCleanForm}
              disabled={isBusy}
              className="w-1/3 cursor-pointer rounded border border-zinc-600 bg-transparent py-3 font-medium text-zinc-300 transition-colors hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            disabled={isBusy}
            className={`cursor-pointer rounded bg-emerald-800 py-3 font-bold text-white transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50 ${
              editingId ? 'w-2/3' : 'w-full'
            }`}
          >
            {isBusy
              ? 'Processing...'
              : editingId
                ? 'Update Language'
                : '+ Add Language'}
          </button>
        </div>
      </form>
    </div>
  )
}
