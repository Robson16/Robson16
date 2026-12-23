'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { Prisma } from '@prisma/client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { useForm } from 'react-hook-form'

import { createEducationAction } from '@/actions/educations/create-education.action'
import { updateEducationAction } from '@/actions/educations/update-education.action'
import AdminFeedback, {
  type AdminFeedbackState,
} from '@/components/admin/AdminFeedback'
import { FormField } from '@/components/ui/FormField'
import { FormInput } from '@/components/ui/FormInput'
import { FormTextarea } from '@/components/ui/FormTextarea'
import { createEducationSchema } from '@/schemas/education.schema'
import { getDefaultLanguageCode } from '@/utils/get-default-language-code'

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
  const [activeTab, setActiveTab] = useState(() =>
    getDefaultLanguageCode(languages),
  )

  const isEditing = !!initialData

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(createEducationSchema),
    defaultValues: {
      startDate: initialData?.startDate
        ? new Date(initialData.startDate).toISOString().split('T')[0]
        : '',
      endDate: initialData?.endDate
        ? new Date(initialData.endDate).toISOString().split('T')[0]
        : '',
      order: initialData?.order ?? 0,
      translations: languages.map((language) => {
        const existing = initialData?.translations.find(
          (translation) => translation.locale === language.code,
        )

        return {
          locale: language.code,
          title: existing?.title ?? '',
          institution: existing?.institution ?? '',
          description: existing?.description ?? '',
        }
      }),
    },
  })

  const isBusy = isSubmitting || isPending

  const onSubmit = handleSubmit((data) => {
    startTransition(async () => {
      setFeedback({
        status: 'loading',
        message: isEditing ? 'Updating education...' : 'Saving education...',
      })

      const normalizedData = {
        ...data,
        endDate: data.endDate || null,
        translations: data.translations.map((translation) => ({
          ...translation,
          title: translation.title.trim(),
          institution: translation.institution.trim(),
          description: translation.description?.trim() ?? '',
        })),
      }

      const result = isEditing
        ? await updateEducationAction(initialData.id, normalizedData)
        : await createEducationAction(normalizedData)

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
        router.refresh()
      } else {
        setFeedback({
          status: 'error',
          message: result.error || 'An error occurred.',
        })
      }
    })
  })

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="flex w-full max-w-3xl flex-col gap-6 rounded-lg bg-zinc-800 p-8 shadow-2xl"
    >
      <header className="flex items-center justify-between border-b border-zinc-700 pb-4">
        <h2 className="text-2xl font-medium text-zinc-100">
          {isEditing ? 'Edit Education' : 'New Education'}
        </h2>
        <Link
          href="/admin/education"
          className="rounded-full bg-zinc-700 px-4 py-2 text-sm font-medium text-zinc-300 transition-colors hover:bg-zinc-600 hover:text-white"
        >
          ← Back to List
        </Link>
      </header>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-5">
        <FormField
          label="Start Date"
          htmlFor="startDate"
          error={errors.startDate?.message}
          required
          className="md:col-span-2"
        >
          <FormInput
            id="startDate"
            type="date"
            hasError={Boolean(errors.startDate)}
            {...register('startDate')}
            disabled={isBusy}
          />
        </FormField>

        <FormField
          label="End Date (Leave blank if current)"
          htmlFor="endDate"
          error={errors.endDate?.message}
          className="md:col-span-2"
        >
          <FormInput
            id="endDate"
            type="date"
            className="scheme-dark"
            hasError={Boolean(errors.endDate)}
            {...register('endDate', {
              setValueAs: (value: string) => value || null,
            })}
            disabled={isBusy}
          />
        </FormField>

        <FormField
          label="Order"
          htmlFor="order"
          error={errors.order?.message}
          required
          className="md:col-span-1"
        >
          <FormInput
            id="order"
            type="number"
            min={0}
            hasError={Boolean(errors.order)}
            {...register('order', {
              valueAsNumber: true,
            })}
            disabled={isBusy}
          />
        </FormField>
      </div>

      <div className="mt-4 flex flex-col gap-4">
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
          const titleError = errors.translations?.[index]?.title?.message
          const institutionError =
            errors.translations?.[index]?.institution?.message
          const descriptionError =
            errors.translations?.[index]?.description?.message

          return (
            <div
              key={language.code}
              className={`flex flex-col gap-4 ${activeTab === language.code ? 'block' : 'hidden'}`}
            >
              <FormField
                label={`Institution Name (${language.code.toUpperCase()})`}
                htmlFor={`translation-institution-${language.code}`}
                error={institutionError}
                required={language.isDefault}
              >
                <FormInput
                  id={`translation-institution-${language.code}`}
                  hasError={Boolean(institutionError)}
                  {...register(`translations.${index}.institution`)}
                  disabled={isBusy}
                />
              </FormField>

              <FormField
                label={`Title / Degree (${language.code.toUpperCase()})`}
                htmlFor={`translation-title-${language.code}`}
                error={titleError}
                required={language.isDefault}
              >
                <FormInput
                  id={`translation-title-${language.code}`}
                  hasError={Boolean(titleError)}
                  {...register(`translations.${index}.title`)}
                  disabled={isBusy}
                />
              </FormField>

              <FormField
                label={`Description (${language.code.toUpperCase()})`}
                htmlFor={`translation-description-${language.code}`}
                error={descriptionError}
              >
                <FormTextarea
                  id={`translation-description-${language.code}`}
                  rows={4}
                  className="resize-none"
                  hasError={Boolean(descriptionError)}
                  {...register(`translations.${index}.description`)}
                  disabled={isBusy}
                />
              </FormField>
            </div>
          )
        })}
      </div>

      <button
        type="submit"
        disabled={isBusy}
        className="mt-4 w-full cursor-pointer rounded-full bg-emerald-800 py-4 font-bold text-white transition-all hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isBusy
          ? 'Processing...'
          : isEditing
            ? 'Save Changes'
            : 'Register Education'}
      </button>

      <AdminFeedback feedback={feedback} />
    </form>
  )
}
