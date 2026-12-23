'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { Prisma, ResumeVisibility } from '@prisma/client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { useForm, useWatch } from 'react-hook-form'

import { createExperienceAction } from '@/actions/experiences/create-experience.action'
import { updateExperienceAction } from '@/actions/experiences/update-experience.action'
import AdminFeedback, {
  type AdminFeedbackState,
} from '@/components/admin/AdminFeedback'
import SkillsSelector from '@/components/admin/skills/SkillsSelector'
import { FormField } from '@/components/ui/FormField'
import { FormInput } from '@/components/ui/FormInput'
import { FormSelect } from '@/components/ui/FormSelect'
import { FormTextarea } from '@/components/ui/FormTextarea'
import { createExperienceSchema } from '@/schemas/experience.schema'
import { getDefaultLanguageCode } from '@/utils/get-default-language-code'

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

export default function ExperienceForm({
  languages,
  experienceSkills,
  initialData,
  initialFeedback = { status: 'idle', message: '' },
}: ExperienceFormProps) {
  const [isPending, startTransition] = useTransition()
  const [feedback, setFeedback] = useState<AdminFeedbackState>(initialFeedback)
  const router = useRouter()
  const [activeTab, setActiveTab] = useState(() =>
    getDefaultLanguageCode(languages),
  )

  const isEditing = !!initialData

  const {
    control,
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(createExperienceSchema),
    defaultValues: {
      startDate: initialData?.startDate
        ? new Date(initialData.startDate).toISOString().split('T')[0]
        : '',
      endDate: initialData?.endDate
        ? new Date(initialData.endDate).toISOString().split('T')[0]
        : '',
      resumeVisibility: initialData?.resumeVisibility ?? ResumeVisibility.FULL,
      resumeGroup:
        initialData?.resumeVisibility === ResumeVisibility.COMPACT
          ? initialData.resumeGroup?.trim() || null
          : null,
      translations: languages.map((language) => {
        const existing = initialData?.translations.find(
          (translation) => translation.locale === language.code,
        )

        return {
          locale: language.code,
          companyName: existing?.companyName ?? '',
          role: existing?.role ?? '',
          description: existing?.description ?? '',
        }
      }),
      skillIds:
        initialData?.experienceSkills.map((skill) => skill.skillId) ?? [],
    },
  })

  const selectedSkillIds =
    useWatch({
      control,
      name: 'skillIds',
      defaultValue: [],
    }) ?? []

  const isBusy = isSubmitting || isPending

  const onSubmit = handleSubmit((data) => {
    startTransition(async () => {
      setFeedback({
        status: 'loading',
        message: isEditing ? 'Updating experience...' : 'Saving experience...',
      })

      const result = isEditing
        ? await updateExperienceAction(initialData.id, data)
        : await createExperienceAction(data)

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
  })

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="flex w-full max-w-3xl flex-col gap-6 rounded-lg bg-zinc-800 p-8 shadow-2xl"
    >
      <header className="flex items-center justify-between border-b border-zinc-700 pb-4">
        <h2 className="text-2xl font-medium text-zinc-100">
          {isEditing ? 'Edit Experience' : 'New Experience'}
        </h2>
        <Link
          href="/admin/experiences"
          className="rounded-full bg-zinc-700 px-4 py-2 text-sm font-medium text-zinc-300 transition-colors hover:bg-zinc-600 hover:text-white"
        >
          ← Back to List
        </Link>
      </header>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <FormField
          label="Start Date"
          htmlFor="startDate"
          error={errors.startDate?.message}
          required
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
          label="ATS Resume Visibility"
          htmlFor="resumeVisibility"
          error={errors.resumeVisibility?.message}
          required
        >
          <FormSelect
            id="resumeVisibility"
            hasError={Boolean(errors.resumeVisibility)}
            {...register('resumeVisibility')}
            disabled={isBusy}
          >
            <option value={ResumeVisibility.FULL}>FULL - Full block</option>
            <option value={ResumeVisibility.COMPACT}>
              COMPACT - Previous experience group
            </option>
            <option value={ResumeVisibility.HIDDEN}>
              HIDDEN - Portfolio only
            </option>
          </FormSelect>
        </FormField>

        <FormField
          label="Resume Group"
          htmlFor="resumeGroup"
          error={errors.resumeGroup?.message}
        >
          <FormInput
            id="resumeGroup"
            placeholder="e.g. web_2017_2020"
            hasError={Boolean(errors.resumeGroup)}
            {...register('resumeGroup')}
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
          const companyNameError =
            errors.translations?.[index]?.companyName?.message
          const roleError = errors.translations?.[index]?.role?.message
          const descriptionError =
            errors.translations?.[index]?.description?.message

          return (
            <div
              key={language.code}
              className={`flex flex-col gap-4 ${activeTab === language.code ? 'block' : 'hidden'}`}
            >
              <FormField
                label={`Company Name (${language.code.toUpperCase()})`}
                htmlFor={`translation-company-${language.code}`}
                error={companyNameError}
                required={language.isDefault}
              >
                <FormInput
                  id={`translation-company-${language.code}`}
                  hasError={Boolean(companyNameError)}
                  {...register(`translations.${index}.companyName`)}
                  disabled={isBusy}
                />
              </FormField>

              <FormField
                label={`Role / Job Title (${language.code.toUpperCase()})`}
                htmlFor={`translation-role-${language.code}`}
                error={roleError}
                required={language.isDefault}
              >
                <FormInput
                  id={`translation-role-${language.code}`}
                  hasError={Boolean(roleError)}
                  {...register(`translations.${index}.role`)}
                  disabled={isBusy}
                />
              </FormField>

              <FormField
                label={`Description & Responsibilities (${language.code.toUpperCase()})`}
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

      <SkillsSelector
        skills={experienceSkills}
        selectedIds={selectedSkillIds}
        onChange={(nextIds) =>
          setValue('skillIds', nextIds, {
            shouldValidate: true,
            shouldDirty: true,
          })
        }
        disabled={isBusy}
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
