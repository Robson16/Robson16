'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { Prisma, ProjectLinkType } from '@prisma/client'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState, useTransition } from 'react'
import { Resolver, useFieldArray, useForm, useWatch } from 'react-hook-form'
import { FaArrowLeft, FaEye, FaStar } from 'react-icons/fa'

import { createProjectAction } from '@/actions/projects/create-project.action'
import { updateProjectAction } from '@/actions/projects/update-project.action'
import { uploadImageAction } from '@/actions/uploads/upload-image.action'
import AdminFeedback, {
  type AdminFeedbackState,
} from '@/components/admin/AdminFeedback'
import SkillsSelector from '@/components/admin/skills/SkillsSelector'
import { FormField } from '@/components/ui/FormField'
import { FormInput } from '@/components/ui/FormInput'
import { FormSelect } from '@/components/ui/FormSelect'
import { FormTextarea } from '@/components/ui/FormTextarea'
import {
  createProjectSchema,
  ProjectLinkTypeValues,
  UpdateProjectInput,
  updateProjectSchema,
} from '@/schemas/project.schema'
import { getDefaultLanguageCode } from '@/utils/get-default-language-code'
import { getProjectLinkLabel } from '@/utils/get-project-link-label'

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

export type ProjectWithRelations = Prisma.ProjectGetPayload<{
  include: {
    translations: true
    gallery: true
    skills: true
    links: true
    experiences: true
  }
}>

interface ProjectFormProps {
  languages: Language[]
  skills: Item[]
  experiences: Item[]
  initialData?: ProjectWithRelations
  initialFeedback?: AdminFeedbackState
}

export default function ProjectForm({
  languages,
  skills,
  experiences,
  initialData,
  initialFeedback = { status: 'idle', message: '' },
}: ProjectFormProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [feedback, setFeedback] = useState<AdminFeedbackState>(initialFeedback)
  const [activeTab, setActiveTab] = useState(() =>
    getDefaultLanguageCode(languages),
  )
  const [fileInputKey, setFileInputKey] = useState(0)

  const isEditing = !!initialData

  const [existingImages, setExistingImages] = useState(
    () => initialData?.gallery?.slice().sort((a, b) => a.order - b.order) ?? [],
  )
  const [newFiles, setNewFiles] = useState<
    { file: File; previewUrl: string }[]
  >([])

  const defaultDate =
    isEditing && initialData?.developedAt
      ? new Date(initialData.developedAt).toISOString().split('T')[0]
      : new Date().toISOString().split('T')[0]

  const {
    control,
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<UpdateProjectInput>({
    resolver: zodResolver(
      isEditing ? updateProjectSchema : createProjectSchema,
    ) as Resolver<UpdateProjectInput>,
    defaultValues: {
      tier: initialData?.tier ?? 3,
      showInResume: initialData?.showInResume ?? false,
      resumeOrder: initialData?.resumeOrder ?? null,
      developedAt: new Date(defaultDate),
      gallery: undefined,
      experienceId: initialData?.experiences?.[0]?.experienceId ?? '',
      skillIds: initialData?.skills.map((skill) => skill.skillId) ?? [],
      links:
        initialData?.links?.map((link) => ({
          type: link.type as ProjectLinkType,
          url: link.url,
        })) ?? [],
      translations: languages.map((language) => {
        const existing = initialData?.translations.find(
          (translation) => translation.locale === language.code,
        )

        return {
          locale: language.code,
          title: existing?.title ?? '',
          description: existing?.description ?? '',
          resumeSummary: existing?.resumeSummary ?? '',
          challenge: existing?.challenge ?? '',
          solution: existing?.solution ?? '',
          impact: existing?.impact ?? '',
        }
      }),
    },
  })

  const {
    fields: linkFields,
    append: appendLink,
    remove: removeLink,
  } = useFieldArray({
    control,
    name: 'links',
  })

  const selectedSkillIds =
    useWatch({
      control,
      name: 'skillIds',
      defaultValue: [],
    }) ?? []

  const showInResume =
    useWatch({
      control,
      name: 'showInResume',
      defaultValue: initialData?.showInResume ?? false,
    }) ?? false

  const isBusy = isSubmitting || isPending

  useEffect(() => {
    return () => {
      for (const item of newFiles) {
        URL.revokeObjectURL(item.previewUrl)
      }
    }
  }, [newFiles])

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    for (const item of newFiles) {
      URL.revokeObjectURL(item.previewUrl)
    }

    if (event.target.files?.length) {
      const filesArray = Array.from(event.target.files).map((file) => ({
        file,
        previewUrl: URL.createObjectURL(file),
      }))
      setNewFiles(filesArray)
    } else {
      setNewFiles([])
    }
  }

  const handleClearNewFiles = () => {
    for (const item of newFiles) {
      URL.revokeObjectURL(item.previewUrl)
    }
    setNewFiles([])
    setFileInputKey((prev) => prev + 1)
  }

  const makeExistingFeatured = (index: number) => {
    setExistingImages((prev) => {
      const updated = [...prev]
      const [item] = updated.splice(index, 1)
      updated.unshift(item)
      return updated
    })
  }

  const makeNewFileFeatured = (index: number) => {
    setNewFiles((prev) => {
      const updated = [...prev]
      const [item] = updated.splice(index, 1)
      updated.unshift(item)
      return updated
    })
  }

  const onSubmit = handleSubmit((data) => {
    startTransition(async () => {
      const hasNewFiles = newFiles.length > 0

      setFeedback({
        status: 'loading',
        message: hasNewFiles ? 'Uploading images...' : 'Saving project...',
      })

      const uploadedUrls: string[] = []

      if (hasNewFiles) {
        for (const item of newFiles) {
          const fileData = new FormData()
          fileData.append('file', item.file)

          const uploadResult = await uploadImageAction(fileData)

          if (uploadResult.success && uploadResult.url) {
            uploadedUrls.push(uploadResult.url)
          } else {
            setFeedback({
              status: 'error',
              message: `Error uploading ${item.file.name}: ${uploadResult.error || 'Unknown error'}`,
            })
            return
          }
        }
      }

      setFeedback({
        status: 'loading',
        message: 'Saving to the database...',
      })

      const formattedTranslations = data.translations.map((translation) => ({
        locale: translation.locale,
        title: translation.title.trim(),
        description: translation.description.trim(),
        resumeSummary: translation.resumeSummary?.trim() || undefined,
        challenge: translation.challenge?.trim() || undefined,
        solution: translation.solution?.trim() || undefined,
        impact: translation.impact?.trim() || undefined,
      }))

      const normalizedLinks = data.links?.map((link) => ({
        type: link.type,
        url: link.url.trim(),
      }))

      const payload = {
        ...data,
        tier: Number(data.tier),
        resumeOrder: data.showInResume ? (data.resumeOrder ?? null) : null,
        developedAt:
          data.developedAt instanceof Date
            ? data.developedAt
            : new Date(data.developedAt),
        gallery: hasNewFiles ? uploadedUrls : [],
        existingGalleryOrder:
          isEditing && !hasNewFiles
            ? existingImages.map((image) => image.id)
            : undefined,
        experienceId: data.experienceId?.trim() || undefined,
        links: normalizedLinks,
        translations: formattedTranslations,
      }

      const dbResult = isEditing
        ? await updateProjectAction(initialData.id, payload)
        : await createProjectAction(payload)

      if (dbResult.success) {
        if (!isEditing && 'projectId' in dbResult) {
          router.push(
            `/admin/projects/${dbResult.projectId}/edit?feedback=created`,
          )
          return
        }

        handleClearNewFiles()
        setFeedback({
          status: 'success',
          message: 'Project successfully updated!',
        })
        router.refresh()
      } else {
        setFeedback({
          status: 'error',
          message: dbResult.error || 'Error saving project',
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
      <header className="flex flex-col gap-4 border-b border-zinc-700 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-2xl font-medium text-zinc-100">
          {isEditing ? 'Edit Project' : 'New Project'}
        </h2>
        <div className="flex flex-wrap items-center gap-2">
          {isEditing && (
            <Link
              href={`/projects/${initialData?.slug}`}
              className="flex items-center gap-2 rounded-full bg-zinc-700 px-4 py-2 text-sm font-medium text-zinc-300 transition-colors hover:bg-zinc-600 hover:text-white"
            >
              <FaEye aria-hidden="true" />
              See project
            </Link>
          )}
          <Link
            href="/admin/projects"
            className="flex items-center gap-2 rounded-full bg-zinc-700 px-4 py-2 text-sm font-medium text-zinc-300 transition-colors hover:bg-zinc-600 hover:text-white"
          >
            <FaArrowLeft aria-hidden="true" />
            Back to List
          </Link>
        </div>
      </header>

      <div className="flex flex-col gap-4 rounded border border-zinc-700/50 bg-zinc-900/50 p-4">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="project-gallery-files"
            className="font-medium text-zinc-300"
          >
            Gallery Images{' '}
            {isEditing
              ? '(Optional — upload new files to overwrite current)'
              : '(Optional — leave empty for APIs/backends)'}
          </label>
          {newFiles.length > 0 && (
            <button
              type="button"
              onClick={handleClearNewFiles}
              disabled={isBusy}
              className="cursor-pointer text-xs font-medium text-zinc-400 hover:text-zinc-200 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Clear new files
            </button>
          )}
        </div>

        <input
          key={fileInputKey}
          id="project-gallery-files"
          type="file"
          name="files"
          accept="image/*"
          multiple
          onChange={handleFileChange}
          disabled={isBusy}
          className="w-full cursor-pointer rounded border border-zinc-700 bg-zinc-900 px-4 py-2 text-zinc-300 file:mr-4 file:rounded file:border-0 file:bg-emerald-800 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-emerald-700 focus:ring-2 focus:ring-emerald-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
        />

        {newFiles.length > 0 && (
          <div className="mt-2">
            <p className="mb-3 text-sm font-medium text-emerald-400">
              New files (Click ⭐ on an image to set it as Cover):
            </p>
            <div className="flex flex-wrap gap-4">
              {newFiles.map((item, index) => (
                <div
                  key={item.previewUrl}
                  className={`group relative size-24 overflow-hidden rounded-md border-2 transition-colors ${
                    index === 0
                      ? 'border-yellow-500 shadow-[0_0_10px_rgba(234,179,8,0.3)]'
                      : 'border-zinc-700 hover:border-emerald-500'
                  }`}
                >
                  <Image
                    src={item.previewUrl}
                    alt="Preview"
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 transition-opacity group-hover:opacity-100">
                    <button
                      type="button"
                      onClick={() => makeNewFileFeatured(index)}
                      className="cursor-pointer p-2 text-white transition-colors hover:text-yellow-400"
                      title="Set as Featured"
                    >
                      <FaStar
                        size={20}
                        className={index === 0 ? 'text-yellow-400' : ''}
                      />
                    </button>
                  </div>
                  {index === 0 && (
                    <span className="absolute top-1 left-1 rounded bg-yellow-500 px-1.5 py-0.5 text-[10px] font-bold text-black">
                      COVER
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {isEditing && existingImages.length > 0 && newFiles.length === 0 && (
          <div className="mt-2">
            <p className="mb-3 text-sm text-zinc-400">
              Current Gallery (Click ⭐ to change the Cover):
            </p>
            <div className="flex flex-wrap gap-4">
              {existingImages.map((image, index) => (
                <div
                  key={image.id}
                  className={`group relative size-24 overflow-hidden rounded-md border-2 transition-colors ${
                    index === 0
                      ? 'border-yellow-500 shadow-[0_0_10px_rgba(234,179,8,0.3)]'
                      : 'border-zinc-700 hover:border-emerald-500'
                  }`}
                >
                  <Image
                    src={image.url}
                    alt="Gallery image"
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 transition-opacity group-hover:opacity-100">
                    <button
                      type="button"
                      onClick={() => makeExistingFeatured(index)}
                      className="cursor-pointer p-2 text-white transition-colors hover:text-yellow-400"
                      title="Set as Featured"
                    >
                      <FaStar
                        size={20}
                        className={index === 0 ? 'text-yellow-400' : ''}
                      />
                    </button>
                  </div>
                  {index === 0 && (
                    <span className="absolute top-1 left-1 rounded bg-yellow-500 px-1.5 py-0.5 text-[10px] font-bold text-black">
                      COVER
                    </span>
                  )}
                </div>
              ))}
            </div>
            <p className="mt-4 text-xs text-zinc-500 italic">
              * Uploading new images above will permanently overwrite this
              current gallery.
            </p>
          </div>
        )}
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
          const translationErrors = errors.translations?.[index]

          return (
            <div
              key={language.code}
              className={`flex-col gap-6 ${activeTab === language.code ? 'flex' : 'hidden'}`}
            >
              <FormField
                label={`Title (${language.code.toUpperCase()})`}
                htmlFor={`project-title-${language.code}`}
                error={translationErrors?.title?.message}
                required={language.isDefault}
              >
                <FormInput
                  id={`project-title-${language.code}`}
                  hasError={Boolean(translationErrors?.title)}
                  {...register(`translations.${index}.title`)}
                  disabled={isBusy}
                />
              </FormField>

              <FormField
                label={`Brief Description (${language.code.toUpperCase()})`}
                htmlFor={`project-description-${language.code}`}
                error={translationErrors?.description?.message}
                required={language.isDefault}
              >
                <FormTextarea
                  id={`project-description-${language.code}`}
                  rows={3}
                  className="resize-y"
                  hasError={Boolean(translationErrors?.description)}
                  {...register(`translations.${index}.description`)}
                  disabled={isBusy}
                />
              </FormField>

              <FormField
                label={`ATS Resume Summary (${language.code.toUpperCase()}) — Optional`}
                htmlFor={`project-resume-summary-${language.code}`}
                error={translationErrors?.resumeSummary?.message}
              >
                <FormTextarea
                  id={`project-resume-summary-${language.code}`}
                  rows={3}
                  className="resize-y"
                  placeholder="Concise bullet points for the PDF resume (one per line). Leave blank to use the Brief Description."
                  hasError={Boolean(translationErrors?.resumeSummary)}
                  {...register(`translations.${index}.resumeSummary`)}
                  disabled={isBusy}
                />
              </FormField>

              <div className="rounded border border-emerald-900/50 bg-emerald-900/10 p-4">
                <h4 className="mb-4 text-sm font-semibold text-emerald-500 uppercase">
                  Case Study Content
                </h4>
                <div className="flex flex-col gap-4">
                  <FormField
                    label={`The Challenge (${language.code.toUpperCase()})`}
                    htmlFor={`project-challenge-${language.code}`}
                    error={translationErrors?.challenge?.message}
                  >
                    <FormTextarea
                      id={`project-challenge-${language.code}`}
                      rows={4}
                      className="resize-y"
                      hasError={Boolean(translationErrors?.challenge)}
                      {...register(`translations.${index}.challenge`)}
                      disabled={isBusy}
                    />
                  </FormField>

                  <FormField
                    label={`The Solution (${language.code.toUpperCase()})`}
                    htmlFor={`project-solution-${language.code}`}
                    error={translationErrors?.solution?.message}
                  >
                    <FormTextarea
                      id={`project-solution-${language.code}`}
                      rows={4}
                      className="resize-y"
                      hasError={Boolean(translationErrors?.solution)}
                      {...register(`translations.${index}.solution`)}
                      disabled={isBusy}
                    />
                  </FormField>

                  <FormField
                    label={`Impact / Results (${language.code.toUpperCase()})`}
                    htmlFor={`project-impact-${language.code}`}
                    error={translationErrors?.impact?.message}
                  >
                    <FormTextarea
                      id={`project-impact-${language.code}`}
                      rows={3}
                      className="resize-y"
                      hasError={Boolean(translationErrors?.impact)}
                      {...register(`translations.${index}.impact`)}
                      disabled={isBusy}
                    />
                  </FormField>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <FormField
          label="Related Experience"
          htmlFor="experienceId"
          error={errors.experienceId?.message}
        >
          <FormSelect
            id="experienceId"
            hasError={Boolean(errors.experienceId)}
            {...register('experienceId')}
            disabled={isBusy}
          >
            <option value="">Personal / Freelance (None)</option>
            {experiences.map((experience) => (
              <option key={experience.id} value={experience.id}>
                {experience.company}
              </option>
            ))}
          </FormSelect>
        </FormField>

        <FormField
          label="Level of Distinction (Tier)"
          htmlFor="tier"
          error={errors.tier?.message}
        >
          <FormSelect
            id="tier"
            hasError={Boolean(errors.tier)}
            {...register('tier', { valueAsNumber: true })}
            disabled={isBusy}
          >
            <option value={1}>1 - Top Highlight</option>
            <option value={2}>2 - Normal Highlight</option>
            <option value={3}>3 - Archive</option>
          </FormSelect>
        </FormField>

        <FormField
          label="Development Date"
          htmlFor="developedAt"
          error={errors.developedAt?.message}
          required
        >
          <FormInput
            id="developedAt"
            type="date"
            className="scheme-dark"
            hasError={Boolean(errors.developedAt)}
            {...register('developedAt')}
            disabled={isBusy}
          />
        </FormField>
      </div>

      <div className="flex flex-col gap-4 rounded border border-zinc-700/50 bg-zinc-900/50 p-4 sm:flex-row sm:items-center sm:justify-between">
        <label className="flex cursor-pointer items-center gap-3 text-sm text-zinc-200">
          <input
            type="checkbox"
            {...register('showInResume')}
            disabled={isBusy}
            className="size-4 accent-emerald-600"
          />
          <span>Highlight this project in the ATS Resume (PDF)</span>
        </label>

        <FormField
          label="Resume Order"
          htmlFor="resumeOrder"
          error={errors.resumeOrder?.message}
          className="flex-row items-center gap-3 space-y-0"
        >
          <FormInput
            id="resumeOrder"
            type="number"
            min={1}
            placeholder="e.g., 1"
            className="w-24"
            hasError={Boolean(errors.resumeOrder)}
            {...register('resumeOrder', {
              setValueAs: (value) =>
                value === '' || value === null || Number.isNaN(Number(value))
                  ? null
                  : Number(value),
            })}
            disabled={isBusy || !showInResume}
          />
        </FormField>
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

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="text-zinc-300">External Links</span>
          <button
            type="button"
            onClick={() =>
              appendLink({ type: ProjectLinkTypeValues[0], url: '' })
            }
            disabled={isBusy}
            className="cursor-pointer text-sm font-medium text-emerald-500 hover:text-emerald-400 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
          >
            + Add Link
          </button>
        </div>

        {linkFields.length === 0 && (
          <p className="text-sm text-zinc-500 italic">
            No external links added.
          </p>
        )}

        {linkFields.map((field, index) => {
          const linkError = errors.links?.[index]

          return (
            <div
              key={field.id}
              className="flex flex-col items-start gap-2 rounded border border-zinc-700/50 bg-zinc-900/50 p-3 sm:flex-row sm:items-start"
            >
              <FormSelect
                aria-label="Link type"
                hasError={Boolean(linkError?.type)}
                {...register(`links.${index}.type`)}
                disabled={isBusy}
                className="sm:w-1/3"
              >
                {Object.values(ProjectLinkType).map((type) => (
                  <option key={type} value={type}>
                    {getProjectLinkLabel(type)}
                  </option>
                ))}
              </FormSelect>

              <div className="flex w-full flex-col gap-1 sm:w-2/3">
                <FormInput
                  type="url"
                  placeholder="https://..."
                  hasError={Boolean(linkError?.url)}
                  {...register(`links.${index}.url`)}
                  disabled={isBusy}
                />
                {linkError?.url?.message && (
                  <span className="text-xs text-red-400">
                    {linkError.url.message}
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={() => removeLink(index)}
                disabled={isBusy}
                className="cursor-pointer p-2 text-red-500 hover:text-red-400 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                title="Remove link"
              >
                ✕
              </button>
            </div>
          )
        })}
      </div>

      <button
        type="submit"
        disabled={isBusy}
        className="mt-8 w-full cursor-pointer rounded-full bg-emerald-800 py-4 font-bold text-white transition-all hover:bg-emerald-700 focus:ring-2 focus:ring-emerald-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isBusy
          ? 'Processing...'
          : isEditing
            ? 'Save Changes'
            : 'Register Project'}
      </button>

      <AdminFeedback feedback={feedback} className="mt-2" />
    </form>
  )
}
