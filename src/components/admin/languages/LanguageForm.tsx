'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { Prisma } from '@prisma/client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { useForm } from 'react-hook-form'

import { createLanguageAction } from '@/actions/languages/create-language.action'
import { updateLanguageAction } from '@/actions/languages/update-language.action'
import AdminFeedback, {
  type AdminFeedbackState,
} from '@/components/admin/AdminFeedback'
import { FormField } from '@/components/ui/FormField'
import { FormInput } from '@/components/ui/FormInput'
import { createLanguageSchema } from '@/schemas/language.schema'

interface LanguageFormProps {
  initialData?: Prisma.LanguageGetPayload<{}>
  initialFeedback?: AdminFeedbackState
}

export default function LanguageForm({
  initialData,
  initialFeedback = { status: 'idle', message: '' },
}: LanguageFormProps) {
  const [isPending, startTransition] = useTransition()
  const [feedback, setFeedback] = useState<AdminFeedbackState>(initialFeedback)
  const router = useRouter()

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(createLanguageSchema),
    defaultValues: {
      code: initialData?.code ?? '',
      name: initialData?.name ?? '',
      isDefault: initialData?.isDefault ?? false,
    },
  })

  const isBusy = isSubmitting || isPending
  const isEditing = !!initialData

  const onSubmit = handleSubmit((data) => {
    startTransition(async () => {
      setFeedback({
        status: 'loading',
        message: isEditing ? 'Updating language...' : 'Saving language...',
      })

      const normalizedName = data.name.trim()
      const normalizedCode = data.code.trim().toLowerCase()

      const result = isEditing
        ? await updateLanguageAction(initialData.code, {
            name: normalizedName,
            isDefault: data.isDefault,
          })
        : await createLanguageAction({
            ...data,
            code: normalizedCode,
            name: normalizedName,
          })

      if (result.success) {
        if (
          !isEditing &&
          'languageCode' in result &&
          typeof result.languageCode === 'string'
        ) {
          router.push(
            `/admin/languages/${encodeURIComponent(result.languageCode)}/edit`,
          )
          return
        }

        setFeedback({
          status: 'success',
          message: isEditing
            ? 'Language updated successfully!'
            : 'Language created successfully!',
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
      className="flex w-full max-w-2xl flex-col gap-6 rounded-lg bg-zinc-800 p-8 shadow-2xl"
    >
      <header className="flex items-center justify-between border-b border-zinc-700 pb-4">
        <h2 className="text-2xl font-medium text-zinc-100">
          {isEditing ? 'Edit Language' : 'New Language'}
        </h2>
        <Link
          href="/admin/languages"
          className="rounded-full bg-zinc-700 px-4 py-2 text-sm font-medium text-zinc-300 transition-colors hover:bg-zinc-600 hover:text-white"
        >
          ← Back to List
        </Link>
      </header>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <FormField
          label="Language Code"
          htmlFor="code"
          error={errors.code?.message}
          required
        >
          <FormInput
            id="code"
            placeholder="e.g., it, es, fr"
            maxLength={5}
            hasError={Boolean(errors.code)}
            {...register('code')}
            disabled={isBusy || isEditing}
          />
        </FormField>

        <FormField
          label="Display Name"
          htmlFor="name"
          error={errors.name?.message}
          required
        >
          <FormInput
            id="name"
            placeholder="e.g., Italiano"
            hasError={Boolean(errors.name)}
            {...register('name')}
            disabled={isBusy}
          />
        </FormField>
      </div>

      <div className="flex items-center gap-3 rounded border border-zinc-700 bg-zinc-900/50 p-4">
        <input
          type="checkbox"
          id="isDefault"
          disabled={isBusy}
          {...register('isDefault')}
          className="size-5 rounded border-zinc-700 bg-zinc-900 text-emerald-500 focus:ring-emerald-500 focus:ring-offset-zinc-800"
        />
        <div className="flex flex-col">
          <label htmlFor="isDefault" className="font-medium text-zinc-100">
            Set as default language
          </label>
          <span className="text-sm text-zinc-400">
            This will remove the default status from the current primary
            language.
          </span>
        </div>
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
            : 'Register Language'}
      </button>

      <AdminFeedback feedback={feedback} />
    </form>
  )
}
