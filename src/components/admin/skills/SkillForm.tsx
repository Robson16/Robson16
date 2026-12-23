'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { Prisma, SkillCategory } from '@prisma/client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { useForm } from 'react-hook-form'

import { createSkillAction } from '@/actions/skills/create-skill.action'
import { updateSkillAction } from '@/actions/skills/update-skill.action'
import AdminFeedback, {
  type AdminFeedbackState,
} from '@/components/admin/AdminFeedback'
import { FormField } from '@/components/ui/FormField'
import { FormInput } from '@/components/ui/FormInput'
import { FormSelect } from '@/components/ui/FormSelect'
import { createSkillSchema } from '@/schemas/skill.schema'
import { getDefaultLanguageCode } from '@/utils/get-default-language-code'
import { getSkillCategoryLabel } from '@/utils/get-skill-category-label'

interface Language {
  code: string
  name: string
  isDefault: boolean
}

export type SkillWithRelations = Prisma.SkillGetPayload<{
  include: {
    translations: true
  }
}>

interface SkillFormProps {
  languages: Language[]
  initialData?: SkillWithRelations
  initialFeedback?: AdminFeedbackState
}

export default function SkillForm({
  languages,
  initialData,
  initialFeedback = { status: 'idle', message: '' },
}: SkillFormProps) {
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
    resolver: zodResolver(createSkillSchema),
    defaultValues: {
      category: initialData?.category ?? ('' as SkillCategory),
      icon: initialData?.icon ?? '',
      showInResume: initialData?.showInResume ?? true,
      translations: languages.map((language) => {
        const existing = initialData?.translations.find(
          (translation) => translation.locale === language.code,
        )

        return {
          locale: language.code,
          name: existing?.name ?? '',
        }
      }),
    },
  })

  const isBusy = isSubmitting || isPending

  const onSubmit = handleSubmit((data) => {
    startTransition(async () => {
      setFeedback({
        status: 'loading',
        message: isEditing ? 'Updating skill...' : 'Saving skill...',
      })

      const normalizedData = {
        ...data,
        icon: data.icon?.trim() || null,
        translations: data.translations.map((translation) => ({
          ...translation,
          name: translation.name.trim(),
        })),
      }

      const result = isEditing
        ? await updateSkillAction(initialData.id, normalizedData)
        : await createSkillAction(normalizedData)

      if (result.success) {
        if (!isEditing && 'skillId' in result) {
          router.push(`/admin/skills/${result.skillId}/edit`)
          return
        }

        setFeedback({
          status: 'success',
          message: isEditing
            ? 'Skill updated successfully!'
            : 'Skill created successfully!',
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
          {isEditing ? 'Edit Skill' : 'New Skill'}
        </h2>
        <Link
          href="/admin/skills"
          className="rounded-full bg-zinc-700 px-4 py-2 text-sm font-medium text-zinc-300 transition-colors hover:bg-zinc-600 hover:text-white"
        >
          ← Back to List
        </Link>
      </header>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <FormField
          label="Category"
          htmlFor="category"
          error={errors.category?.message}
          required
        >
          <FormSelect
            id="category"
            hasError={Boolean(errors.category)}
            {...register('category')}
            disabled={isBusy}
          >
            <option value="" disabled>
              Select a category
            </option>
            {Object.values(SkillCategory).map((category) => (
              <option key={category} value={category}>
                {getSkillCategoryLabel(category)}
              </option>
            ))}
          </FormSelect>
        </FormField>

        <FormField
          label="Icon (SVG or React Icons class)"
          htmlFor="icon"
          error={errors.icon?.message}
        >
          <FormInput
            id="icon"
            placeholder="e.g., SiTypescript"
            hasError={Boolean(errors.icon)}
            {...register('icon')}
            disabled={isBusy}
          />
        </FormField>
      </div>

      <label className="flex cursor-pointer items-center gap-3 rounded border border-zinc-700/60 bg-zinc-900/50 p-3 text-sm text-zinc-200">
        <input
          type="checkbox"
          disabled={isBusy}
          {...register('showInResume')}
          className="size-4 accent-emerald-600"
        />
        <span>Show this skill in the ATS Resume (PDF)</span>
      </label>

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
          const nameError = errors.translations?.[index]?.name?.message

          return (
            <div
              key={language.code}
              className={activeTab === language.code ? 'block' : 'hidden'}
            >
              <FormField
                label={`Skill Name (${language.code.toUpperCase()})`}
                htmlFor={`translation-name-${language.code}`}
                error={nameError}
                required={language.isDefault}
              >
                <FormInput
                  id={`translation-name-${language.code}`}
                  placeholder="e.g., TypeScript"
                  hasError={Boolean(nameError)}
                  {...register(`translations.${index}.name`)}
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
            : 'Register Skill'}
      </button>

      <AdminFeedback feedback={feedback} />
    </form>
  )
}
