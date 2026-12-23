'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { Prisma } from '@prisma/client'
import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { useForm } from 'react-hook-form'

import { createFeatureAction } from '@/actions/features/create-feature.action'
import { deleteFeatureAction } from '@/actions/features/delete-feature.action'
import { updateFeatureAction } from '@/actions/features/update-feature.action'
import AdminFeedback, {
  type AdminFeedbackState,
} from '@/components/admin/AdminFeedback'
import { FormField } from '@/components/ui/FormField'
import { FormInput } from '@/components/ui/FormInput'
import { FormTextarea } from '@/components/ui/FormTextarea'
import { createFeatureSchema } from '@/schemas/feature.schema'
import { getDefaultLanguageCode } from '@/utils/get-default-language-code'

interface Language {
  code: string
  name: string
  isDefault: boolean
}

export type FeatureWithTranslations = Prisma.FeatureGetPayload<{
  include: {
    translations: true
  }
}>

interface FeatureFormProps {
  languages: Language[]
  initialFeatures: FeatureWithTranslations[]
  initialFeedback?: AdminFeedbackState
}

export default function FeatureForm({
  languages,
  initialFeatures,
  initialFeedback = { status: 'idle', message: '' },
}: FeatureFormProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [feedback, setFeedback] = useState<AdminFeedbackState>(initialFeedback)
  const [activeTab, setActiveTab] = useState(() =>
    getDefaultLanguageCode(languages),
  )
  const [editingId, setEditingId] = useState<string | null>(null)

  const defaultLocale = getDefaultLanguageCode(languages)

  const buildDefaultValues = (item?: FeatureWithTranslations) => ({
    icon: item?.icon ?? '',
    order: item?.order ?? 0,
    translations: languages.map((language) => {
      const existing = item?.translations.find(
        (translation) => translation.locale === language.code,
      )

      return {
        locale: language.code,
        title: existing?.title ?? '',
        description: existing?.description ?? '',
      }
    }),
  })

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(createFeatureSchema),
    defaultValues: buildDefaultValues(),
  })

  const isBusy = isSubmitting || isPending

  const handleEdit = (feature: FeatureWithTranslations) => {
    setEditingId(feature.id)
    reset(buildDefaultValues(feature))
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
        icon: data.icon.trim(),
        translations: data.translations.map((translation) => ({
          ...translation,
          title: translation.title.trim(),
          description: translation.description.trim(),
        })),
      }

      const isEditing = Boolean(editingId)
      const result = isEditing
        ? await updateFeatureAction(editingId!, normalizedData)
        : await createFeatureAction(normalizedData)

      if (!result?.success) {
        setFeedback({
          status: 'error',
          message: result?.error || 'Error saving feature.',
        })
        return
      }

      setFeedback({
        status: 'success',
        message: isEditing
          ? 'Feature updated successfully!'
          : 'Feature created successfully!',
      })
      handleCleanForm()
      router.refresh()
    })
  })

  async function handleDelete(id: string) {
    if (!confirm('Are you sure you want to delete this feature?')) return

    startTransition(async () => {
      const result = await deleteFeatureAction(id)

      if (result.success) {
        if (editingId === id) handleCleanForm()
        setFeedback({
          status: 'success',
          message: 'Feature deleted successfully!',
        })
        router.refresh()
      } else {
        setFeedback({
          status: 'error',
          message: result.error || 'Error deleting feature.',
        })
      }
    })
  }

  return (
    <div className="flex w-full max-w-2xl flex-col gap-6 rounded-lg bg-zinc-800 p-8 shadow-2xl">
      <header className="border-b border-zinc-700 pb-4">
        <h2 className="text-2xl font-medium text-zinc-100">
          Features / Services
        </h2>
      </header>

      <AdminFeedback feedback={feedback} className="text-left" />

      <div className="flex flex-col gap-3">
        {initialFeatures.length === 0 ? (
          <p className="text-sm text-zinc-500">No features registered.</p>
        ) : (
          initialFeatures.map((feature) => {
            const currentTranslation =
              feature.translations.find(
                (translation) => translation.locale === defaultLocale,
              ) || feature.translations[0]

            return (
              <div
                key={feature.id}
                className="flex items-center justify-between rounded border border-zinc-700 bg-zinc-900 p-3"
              >
                <div className="flex flex-col">
                  <span className="font-medium text-zinc-100">
                    {currentTranslation?.title || 'Untitled'}
                  </span>
                  <span className="text-sm text-zinc-400">
                    Icon: {feature.icon}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleEdit(feature)}
                    disabled={isBusy}
                    className="cursor-pointer rounded px-3 py-1 text-sm font-medium text-blue-400 transition-colors hover:bg-blue-900/30 hover:text-blue-300 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(feature.id)}
                    disabled={isBusy}
                    className="cursor-pointer rounded px-3 py-1 text-sm font-medium text-red-400 transition-colors hover:bg-red-900/30 hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Remove
                  </button>
                </div>
              </div>
            )
          })
        )}
      </div>

      <form
        onSubmit={onSubmit}
        noValidate
        className="mt-4 flex flex-col gap-4 rounded border border-zinc-700 bg-zinc-900/50 p-4"
      >
        <h3 className="text-lg font-medium text-zinc-300">
          {editingId ? 'Edit Feature' : 'Add New Feature'}
        </h3>

        <div className="flex gap-4">
          <FormField
            label="Icon (ex: 'code', 'database')"
            htmlFor="feature-icon"
            error={errors.icon?.message}
            required
            className="w-full"
          >
            <FormInput
              id="feature-icon"
              hasError={Boolean(errors.icon)}
              {...register('icon')}
              disabled={isBusy}
            />
          </FormField>

          <FormField
            label="Order"
            htmlFor="feature-order"
            error={errors.order?.message}
            className="w-32 shrink-0"
          >
            <FormInput
              id="feature-order"
              type="number"
              min={0}
              hasError={Boolean(errors.order)}
              {...register('order', { valueAsNumber: true })}
              disabled={isBusy}
            />
          </FormField>
        </div>

        <div className="mt-2 flex gap-2 border-b border-zinc-700 pb-2">
          {languages.map((language, index) => {
            const hasTabError = Boolean(errors.translations?.[index])

            return (
              <button
                key={language.code}
                type="button"
                onClick={() => setActiveTab(language.code)}
                className={`flex cursor-pointer items-center gap-2 rounded px-4 py-2 text-sm transition-colors ${
                  activeTab === language.code
                    ? 'bg-emerald-800 text-white'
                    : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'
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
          const titleError = errors.translations?.[index]?.title?.message
          const descriptionError =
            errors.translations?.[index]?.description?.message

          return (
            <div
              key={language.code}
              className={`flex flex-col gap-4 py-2 ${
                activeTab === language.code ? 'block' : 'hidden'
              }`}
            >
              <FormField
                label={`Title (${language.code.toUpperCase()})`}
                htmlFor={`feature-title-${language.code}`}
                error={titleError}
                required={language.isDefault}
              >
                <FormInput
                  id={`feature-title-${language.code}`}
                  hasError={Boolean(titleError)}
                  {...register(`translations.${index}.title`)}
                  disabled={isBusy}
                />
              </FormField>

              <FormField
                label={`Description (${language.code.toUpperCase()})`}
                htmlFor={`feature-description-${language.code}`}
                error={descriptionError}
                required={language.isDefault}
              >
                <FormTextarea
                  id={`feature-description-${language.code}`}
                  rows={3}
                  className="resize-none"
                  hasError={Boolean(descriptionError)}
                  {...register(`translations.${index}.description`)}
                  disabled={isBusy}
                />
              </FormField>
            </div>
          )
        })}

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
                ? 'Update Feature'
                : '+ Add Feature'}
          </button>
        </div>
      </form>
    </div>
  )
}
