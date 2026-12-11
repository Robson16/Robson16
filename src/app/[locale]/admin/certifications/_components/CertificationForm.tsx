'use client'

import { CertificationType, Prisma } from '@prisma/client'
import { useState, useTransition } from 'react'

import { createCertificationAction } from '@/app/_actions/certifications/create-certification.action'
import { updateCertificationAction } from '@/app/_actions/certifications/update-certification.action'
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

type TranslationData = {
  title: string
  description: string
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
  const [activeTab, setActiveTab] = useState(languages[0]?.code || 'pt')

  const initialTranslations =
    initialData?.translations.reduce(
      (translationsByLocale: Record<string, TranslationData>, translation) => {
        translationsByLocale[translation.locale] = {
          title: translation.title,
          description: translation.description || '',
        }
        return translationsByLocale
      },
      {},
    ) || {}

  const [translations, setTranslations] =
    useState<Record<string, TranslationData>>(initialTranslations)

  const handleTranslationChange = (
    locale: string,
    field: 'title' | 'description',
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
        message: isEditing
          ? 'Updating certification...'
          : 'Saving certification...',
      })

      const formattedTranslations = languages.map((language) => ({
        locale: language.code,
        title: translations[language.code]?.title?.trim() || '',
        description: translations[language.code]?.description?.trim() || null,
      }))

      const rawWorkload = (formData.get('workloadHours') as string)?.trim()
      const rawCredentialUrl = (formData.get('credentialUrl') as string)?.trim()
      const rawCredentialId = (formData.get('credentialId') as string)?.trim()
      const rawParentId = (formData.get('parentId') as string)?.trim()

      const data = {
        issuer: (formData.get('issuer') as string)?.trim() || '',
        type: formData.get('type') as CertificationType,
        issuedAt: formData.get('issuedAt') as string,
        workloadHours: rawWorkload ? Number(rawWorkload) : null,
        credentialId: rawCredentialId || null,
        credentialUrl: rawCredentialUrl || null,
        showInResume: formData.get('showInResume') === 'on',
        order: Number(formData.get('order')) || 0,
        parentId: rawParentId || null,
        translations: formattedTranslations,
        skillIds: formData.getAll('skills') as string[],
      }

      const result = isEditing
        ? await updateCertificationAction(initialData.id, data)
        : await createCertificationAction(data)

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
      } else {
        setFeedback({
          status: 'error',
          message: result.error || 'An error occurred.',
        })
      }
    })
  }

  const issuedAt = initialData?.issuedAt
    ? new Date(initialData.issuedAt).toISOString().split('T')[0]
    : new Date().toISOString().split('T')[0]

  return (
    <form
      action={handleFormSubmit}
      className="flex w-full max-w-3xl flex-col gap-6 rounded-lg bg-zinc-800 p-8 shadow-2xl"
    >
      <div className="flex items-center justify-between border-b border-zinc-700 pb-4">
        <h2 className="text-2xl font-medium text-zinc-100">
          {isEditing ? 'Edit Certification' : 'New Certification'}
        </h2>
        <Link
          href="/admin/certifications"
          className="rounded-full bg-zinc-700 px-4 py-2 text-sm font-medium text-zinc-300 transition-colors hover:bg-zinc-600 hover:text-white"
        >
          ← Back to List
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-2">
          <label htmlFor="issuer" className="text-zinc-300">
            Issuer
          </label>
          <input
            id="issuer"
            name="issuer"
            required
            defaultValue={initialData?.issuer || ''}
            disabled={isPending}
            placeholder="e.g., Rocketseat"
            className="rounded border border-zinc-700 bg-zinc-900 p-3 text-zinc-100 focus:border-emerald-500 focus:outline-none"
          />
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="type" className="text-zinc-300">
            Type
          </label>
          <select
            id="type"
            name="type"
            required
            defaultValue={initialData?.type || CertificationType.COURSE}
            disabled={isPending}
            className="rounded border border-zinc-700 bg-zinc-900 p-3 text-zinc-100 focus:border-emerald-500 focus:outline-none"
          >
            {Object.values(CertificationType).map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="issuedAt" className="text-zinc-300">
            Issued At
          </label>
          <input
            id="issuedAt"
            type="date"
            name="issuedAt"
            required
            defaultValue={issuedAt}
            disabled={isPending}
            className="rounded border border-zinc-700 bg-zinc-900 p-3 text-zinc-100 focus:border-emerald-500 focus:outline-none"
          />
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="workloadHours" className="text-zinc-300">
            Workload (hours)
          </label>
          <input
            id="workloadHours"
            type="number"
            name="workloadHours"
            min={1}
            defaultValue={initialData?.workloadHours ?? ''}
            disabled={isPending}
            className="rounded border border-zinc-700 bg-zinc-900 p-3 text-zinc-100 focus:border-emerald-500 focus:outline-none"
          />
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="credentialId" className="text-zinc-300">
            Credential ID
          </label>
          <input
            id="credentialId"
            name="credentialId"
            defaultValue={initialData?.credentialId || ''}
            disabled={isPending}
            className="rounded border border-zinc-700 bg-zinc-900 p-3 text-zinc-100 focus:border-emerald-500 focus:outline-none"
          />
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="credentialUrl" className="text-zinc-300">
            Credential URL
          </label>
          <input
            id="credentialUrl"
            type="url"
            name="credentialUrl"
            defaultValue={initialData?.credentialUrl || ''}
            disabled={isPending}
            placeholder="https://..."
            className="rounded border border-zinc-700 bg-zinc-900 p-3 text-zinc-100 focus:border-emerald-500 focus:outline-none"
          />
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="order" className="text-zinc-300">
            Order
          </label>
          <input
            id="order"
            type="number"
            name="order"
            min={0}
            defaultValue={initialData?.order ?? 0}
            disabled={isPending}
            className="rounded border border-zinc-700 bg-zinc-900 p-3 text-zinc-100 focus:border-emerald-500 focus:outline-none"
          />
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="parentId" className="text-zinc-300">
            Parent Certification
          </label>
          <select
            id="parentId"
            name="parentId"
            defaultValue={initialData?.parentId || ''}
            disabled={isPending}
            className="rounded border border-zinc-700 bg-zinc-900 p-3 text-zinc-100 focus:border-emerald-500 focus:outline-none"
          >
            <option value="">None</option>
            {parents
              .filter((parent) => parent.id !== initialData?.id)
              .map((parent) => (
                <option key={parent.id} value={parent.id}>
                  {parent.title}
                </option>
              ))}
          </select>
        </div>
      </div>

      <label className="flex cursor-pointer items-center gap-3 rounded border border-zinc-700/60 bg-zinc-900/50 p-3 text-sm text-zinc-200">
        <input
          type="checkbox"
          name="showInResume"
          defaultChecked={initialData?.showInResume ?? false}
          disabled={isPending}
          className="size-4 accent-emerald-600"
        />
        <span>Show this certification in the ATS Resume (PDF)</span>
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
            className={`flex flex-col gap-4 ${activeTab === language.code ? 'block' : 'hidden'}`}
          >
            <div className="flex flex-col gap-2">
              <label className="text-zinc-300">
                Title ({language.code.toUpperCase()})
              </label>
              <input
                required={language.isDefault}
                value={translations[language.code]?.title || ''}
                onChange={(event) =>
                  handleTranslationChange(
                    language.code,
                    'title',
                    event.target.value,
                  )
                }
                disabled={isPending}
                className="rounded border border-zinc-700 bg-zinc-900 p-3 text-zinc-100 focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-zinc-300">
                Description ({language.code.toUpperCase()})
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
                className="resize-y rounded border border-zinc-700 bg-zinc-900 p-3 text-zinc-100 focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>
        ))}
      </div>

      <SkillsSelector
        skills={skills}
        defaultSelectedIds={
          initialData?.skills.map((certificationSkill) => {
            return certificationSkill.skillId
          }) ?? []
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
            : 'Register Certification'}
      </button>

      <AdminFeedback feedback={feedback} />
    </form>
  )
}
