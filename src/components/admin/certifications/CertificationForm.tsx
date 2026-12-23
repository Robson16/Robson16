'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { CertificationType, Prisma } from '@prisma/client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { useForm, useWatch } from 'react-hook-form'

import { createCertificationAction } from '@/actions/certifications/create-certification.action'
import { updateCertificationAction } from '@/actions/certifications/update-certification.action'
import AdminFeedback, {
  type AdminFeedbackState,
} from '@/components/admin/AdminFeedback'
import SkillsSelector from '@/components/admin/skills/SkillsSelector'
import { FormField } from '@/components/ui/FormField'
import { FormInput } from '@/components/ui/FormInput'
import { FormSelect } from '@/components/ui/FormSelect'
import { FormTextarea } from '@/components/ui/FormTextarea'
import { createCertificationSchema } from '@/schemas/certification.schema'
import { getDefaultLanguageCode } from '@/utils/get-default-language-code'

interface Language {
  code: string
  name: string
  isDefault: boolean
}

interface Item {
  id: string
  name?: string
  title?: string
}

export type CertificationWithRelations = Prisma.CertificationGetPayload<{
  include: {
    translations: true
    skills: true
  }
}>

interface CertificationFormProps {
  languages: Language[]
  skills: Item[]
  parents: Item[]
  initialData?: CertificationWithRelations
  initialFeedback?: AdminFeedbackState
}

export default function CertificationForm({
  languages,
  skills,
  parents,
  initialData,
  initialFeedback = { status: 'idle', message: '' },
}: CertificationFormProps) {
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
    resolver: zodResolver(createCertificationSchema),
    defaultValues: {
      issuer: initialData?.issuer ?? '',
      type: initialData?.type ?? CertificationType.COURSE,
      issuedAt: initialData?.issuedAt
        ? new Date(initialData.issuedAt).toISOString().split('T')[0]
        : new Date().toISOString().split('T')[0],
      workloadHours: initialData?.workloadHours ?? null,
      credentialId: initialData?.credentialId ?? '',
      credentialUrl: initialData?.credentialUrl ?? '',
      showInResume: initialData?.showInResume ?? false,
      order: initialData?.order ?? 0,
      parentId: initialData?.parentId ?? '',
      translations: languages.map((language) => {
        const existing = initialData?.translations.find(
          (translation) => translation.locale === language.code,
        )

        return {
          locale: language.code,
          title: existing?.title ?? '',
          description: existing?.description ?? '',
        }
      }),
      skillIds: initialData?.skills.map((skill) => skill.skillId) ?? [],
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
        message: isEditing
          ? 'Updating certification...'
          : 'Saving certification...',
      })

      const normalizedData = {
        ...data,
        issuer: data.issuer.trim(),
        credentialId: data.credentialId?.trim() || null,
        credentialUrl: data.credentialUrl?.trim() || null,
        parentId: data.parentId?.trim() || null,
        translations: data.translations.map((translation) => ({
          ...translation,
          title: translation.title.trim(),
          description: translation.description?.trim() || null,
        })),
      }

      const result = isEditing
        ? await updateCertificationAction(initialData.id, normalizedData)
        : await createCertificationAction(normalizedData)

      if (result.success) {
        if (!isEditing && 'certificationId' in result) {
          router.push(
            `/admin/certifications/${result.certificationId}/edit?feedback=created`,
          )
          return
        }

        setFeedback({
          status: 'success',
          message: isEditing
            ? 'Certification updated successfully!'
            : 'Certification created successfully!',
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
          {isEditing ? 'Edit Certification' : 'New Certification'}
        </h2>
        <Link
          href="/admin/certifications"
          className="rounded-full bg-zinc-700 px-4 py-2 text-sm font-medium text-zinc-300 transition-colors hover:bg-zinc-600 hover:text-white"
        >
          ← Back to List
        </Link>
      </header>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <FormField
          label="Issuer"
          htmlFor="issuer"
          error={errors.issuer?.message}
          required
        >
          <FormInput
            id="issuer"
            placeholder="e.g., RocketSeat"
            hasError={Boolean(errors.issuer)}
            {...register('issuer')}
            disabled={isBusy}
          />
        </FormField>

        <FormField
          label="Type"
          htmlFor="type"
          error={errors.type?.message}
          required
        >
          <FormSelect
            id="type"
            hasError={Boolean(errors.type)}
            {...register('type')}
            disabled={isBusy}
          >
            {Object.values(CertificationType).map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </FormSelect>
        </FormField>

        <FormField
          label="Issued At"
          htmlFor="issuedAt"
          error={errors.issuedAt?.message}
          required
        >
          <FormInput
            id="issuedAt"
            type="date"
            hasError={Boolean(errors.issuedAt)}
            {...register('issuedAt')}
            disabled={isBusy}
          />
        </FormField>

        <FormField
          label="Workload (hours)"
          htmlFor="workloadHours"
          error={errors.workloadHours?.message}
        >
          <FormInput
            id="workloadHours"
            type="number"
            min={1}
            hasError={Boolean(errors.workloadHours)}
            {...register('workloadHours', {
              setValueAs: (value) =>
                value === '' || Number.isNaN(Number(value))
                  ? null
                  : Number(value),
            })}
            disabled={isBusy}
          />
        </FormField>

        <FormField
          label="Credential ID"
          htmlFor="credentialId"
          error={errors.credentialId?.message}
        >
          <FormInput
            id="credentialId"
            hasError={Boolean(errors.credentialId)}
            {...register('credentialId')}
            disabled={isBusy}
          />
        </FormField>

        <FormField
          label="Credential URL"
          htmlFor="credentialUrl"
          error={errors.credentialUrl?.message}
        >
          <FormInput
            id="credentialUrl"
            type="url"
            placeholder="https://..."
            hasError={Boolean(errors.credentialUrl)}
            {...register('credentialUrl')}
            disabled={isBusy}
          />
        </FormField>

        <FormField label="Order" htmlFor="order" error={errors.order?.message}>
          <FormInput
            id="order"
            type="number"
            min={0}
            hasError={Boolean(errors.order)}
            {...register('order', { valueAsNumber: true })}
            disabled={isBusy}
          />
        </FormField>

        <FormField
          label="Parent Certification"
          htmlFor="parentId"
          error={errors.parentId?.message}
        >
          <FormSelect
            id="parentId"
            hasError={Boolean(errors.parentId)}
            {...register('parentId')}
            disabled={isBusy}
          >
            <option value="">None</option>
            {parents
              .filter((parent) => parent.id !== initialData?.id)
              .map((parent) => (
                <option key={parent.id} value={parent.id}>
                  {parent.title}
                </option>
              ))}
          </FormSelect>
        </FormField>
      </div>

      <label className="flex cursor-pointer items-center gap-3 rounded border border-zinc-700/60 bg-zinc-900/50 p-3 text-sm text-zinc-200">
        <input
          type="checkbox"
          {...register('showInResume')}
          disabled={isBusy}
          className="size-4 accent-emerald-600"
        />
        <span>Show this certification in the ATS Resume (PDF)</span>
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
          const titleError = errors.translations?.[index]?.title?.message
          const descriptionError =
            errors.translations?.[index]?.description?.message

          return (
            <div
              key={language.code}
              className={`flex flex-col gap-4 ${activeTab === language.code ? 'block' : 'hidden'}`}
            >
              <FormField
                label={`Title (${language.code.toUpperCase()})`}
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

      <SkillsSelector
        skills={skills}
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
        disabled={isBusy}
        className="mt-4 w-full cursor-pointer rounded-full bg-emerald-800 py-4 font-bold text-white transition-all hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isBusy
          ? 'Processing...'
          : isEditing
            ? 'Save Changes'
            : 'Register Certification'}
      </button>

      <AdminFeedback feedback={feedback} />
    </form>
  )
}
