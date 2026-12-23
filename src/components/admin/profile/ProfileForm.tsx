'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { Prisma } from '@prisma/client'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState, useTransition } from 'react'
import { useForm } from 'react-hook-form'

import { updateProfileAction } from '@/actions/profile/update-profile.action'
import { uploadImageAction } from '@/actions/uploads/upload-image.action'
import AdminFeedback, {
  type AdminFeedbackState,
} from '@/components/admin/AdminFeedback'
import { FormField } from '@/components/ui/FormField'
import { FormInput } from '@/components/ui/FormInput'
import { FormTextarea } from '@/components/ui/FormTextarea'
import { updateProfileSchema } from '@/schemas/profile.schema'
import { getDefaultLanguageCode } from '@/utils/get-default-language-code'

interface Language {
  code: string
  name: string
  isDefault: boolean
}

export type ProfileWithRelations = Prisma.ProfileGetPayload<{
  include: {
    translations: true
  }
}>

interface ProfileFormProps {
  languages: Language[]
  initialData: ProfileWithRelations | null
  initialFeedback?: AdminFeedbackState
}

export default function ProfileForm({
  languages,
  initialData,
  initialFeedback = { status: 'idle', message: '' },
}: ProfileFormProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [feedback, setFeedback] = useState<AdminFeedbackState>(initialFeedback)
  const [activeTab, setActiveTab] = useState(() =>
    getDefaultLanguageCode(languages),
  )

  const fileInputRef = useRef<HTMLInputElement>(null)
  const [fileInputKey, setFileInputKey] = useState(0)
  const [avatarFile, setAvatarFile] = useState<File | null>(null)
  const [avatarPreview, setAvatarPreview] = useState<string | null>(
    initialData?.avatarUrl || null,
  )

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: {
      name: initialData?.name ?? '',
      email: initialData?.email ?? '',
      phone: initialData?.phone ?? '',
      locationUrl: initialData?.locationUrl ?? '',
      avatarUrl: initialData?.avatarUrl ?? '',
      translations: languages.map((language) => {
        const existing = initialData?.translations.find(
          (translation) => translation.locale === language.code,
        )

        return {
          locale: language.code,
          title: existing?.title ?? '',
          locationName: existing?.locationName ?? '',
          bio: existing?.bio ?? '',
          objective: existing?.objective ?? '',
        }
      }),
    },
  })

  const isBusy = isSubmitting || isPending

  useEffect(() => {
    return () => {
      if (avatarPreview?.startsWith('blob:')) {
        URL.revokeObjectURL(avatarPreview)
      }
    }
  }, [avatarPreview])

  const handleOpenFilePicker = () => {
    fileInputRef.current?.click()
  }

  const handleAvatarChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null
    setAvatarFile(file)

    if (file) {
      const objectUrl = URL.createObjectURL(file)
      setAvatarPreview(objectUrl)
    } else {
      setAvatarPreview(initialData?.avatarUrl || null)
    }
  }

  const onSubmit = handleSubmit((data) => {
    startTransition(async () => {
      setFeedback({ status: 'loading', message: 'Saving...' })

      let finalAvatarUrl = initialData?.avatarUrl || data.avatarUrl || ''

      if (avatarFile && avatarFile.size > 0) {
        const uploadData = new FormData()
        uploadData.append('file', avatarFile)

        const uploadResult = await uploadImageAction(uploadData)
        if (uploadResult.success && uploadResult.url) {
          finalAvatarUrl = uploadResult.url
          setAvatarPreview(uploadResult.url)
          setValue('avatarUrl', uploadResult.url, {
            shouldDirty: true,
            shouldValidate: true,
          })
        } else {
          setFeedback({
            status: 'error',
            message: uploadResult.error || 'Error uploading image.',
          })
          return
        }
      }

      const normalizedData = {
        ...data,
        name: data.name.trim(),
        email: data.email.trim(),
        phone: data.phone.trim(),
        locationUrl: data.locationUrl.trim(),
        avatarUrl: finalAvatarUrl.trim(),
        translations: data.translations.map((translation) => ({
          ...translation,
          title: translation.title.trim(),
          locationName: translation.locationName.trim(),
          bio: translation.bio?.trim() ?? '',
          objective: translation.objective?.trim() ?? '',
        })),
      }

      const profileId = initialData?.id || ''
      const result = await updateProfileAction(profileId, normalizedData)

      if (result.success) {
        setAvatarFile(null)
        setFileInputKey((prev) => prev + 1)
        setFeedback({
          status: 'success',
          message: 'Profile updated successfully!',
        })
        router.refresh()
      } else {
        setFeedback({
          status: 'error',
          message: result.error || 'Error updating profile.',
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
      <header className="border-b border-zinc-700 pb-4">
        <h2 className="text-2xl font-medium text-zinc-100">Global Settings</h2>
      </header>

      <div className="flex flex-col gap-8 md:flex-row">
        <div className="flex flex-col items-center gap-4">
          <div className="relative size-32 overflow-hidden rounded-full border-4 border-zinc-700 bg-zinc-900">
            {avatarPreview ? (
              <Image
                src={avatarPreview}
                alt="Avatar"
                fill
                sizes="128px"
                className="object-cover"
              />
            ) : (
              <div className="flex size-full items-center justify-center text-zinc-500">
                No Image
              </div>
            )}
          </div>
          <input
            key={fileInputKey}
            type="file"
            name="avatarFile"
            accept="image/*"
            disabled={isBusy}
            className="hidden"
            ref={fileInputRef}
            onChange={handleAvatarChange}
          />
          <button
            type="button"
            disabled={isBusy}
            onClick={handleOpenFilePicker}
            className="cursor-pointer rounded bg-zinc-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Change Photo
          </button>
        </div>

        <div className="flex flex-1 flex-col gap-4">
          <FormField
            label="Name"
            htmlFor="profile-name"
            error={errors.name?.message}
            required
          >
            <FormInput
              id="profile-name"
              hasError={Boolean(errors.name)}
              {...register('name')}
              disabled={isBusy}
            />
          </FormField>

          <FormField
            label="Contact Email"
            htmlFor="profile-email"
            error={errors.email?.message}
            required
          >
            <FormInput
              id="profile-email"
              type="email"
              hasError={Boolean(errors.email)}
              {...register('email')}
              disabled={isBusy}
            />
          </FormField>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField
              label="Phone"
              htmlFor="profile-phone"
              error={errors.phone?.message}
              required
            >
              <FormInput
                id="profile-phone"
                hasError={Boolean(errors.phone)}
                {...register('phone')}
                disabled={isBusy}
              />
            </FormField>

            <FormField
              label="Google Maps URL"
              htmlFor="profile-location-url"
              error={errors.locationUrl?.message}
              required
            >
              <FormInput
                id="profile-location-url"
                type="url"
                hasError={Boolean(errors.locationUrl)}
                {...register('locationUrl')}
                disabled={isBusy}
              />
            </FormField>
          </div>
        </div>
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
          const locationNameError =
            errors.translations?.[index]?.locationName?.message
          const bioError = errors.translations?.[index]?.bio?.message
          const objectiveError =
            errors.translations?.[index]?.objective?.message

          return (
            <div
              key={language.code}
              className={`flex-col gap-4 ${activeTab === language.code ? 'flex' : 'hidden'}`}
            >
              <FormField
                label={`Title (${language.code.toUpperCase()})`}
                htmlFor={`profile-title-${language.code}`}
                error={titleError}
                required={language.isDefault}
              >
                <FormInput
                  id={`profile-title-${language.code}`}
                  hasError={Boolean(titleError)}
                  {...register(`translations.${index}.title`)}
                  disabled={isBusy}
                />
              </FormField>

              <FormField
                label={`Location (${language.code.toUpperCase()})`}
                htmlFor={`profile-location-name-${language.code}`}
                error={locationNameError}
                required={language.isDefault}
              >
                <FormInput
                  id={`profile-location-name-${language.code}`}
                  hasError={Boolean(locationNameError)}
                  {...register(`translations.${index}.locationName`)}
                  disabled={isBusy}
                />
              </FormField>

              <FormField
                label={`Bio (${language.code.toUpperCase()})`}
                htmlFor={`profile-bio-${language.code}`}
                error={bioError}
              >
                <FormTextarea
                  id={`profile-bio-${language.code}`}
                  rows={4}
                  className="resize-none"
                  hasError={Boolean(bioError)}
                  {...register(`translations.${index}.bio`)}
                  disabled={isBusy}
                />
              </FormField>

              <FormField
                label={`Objective (${language.code.toUpperCase()})`}
                htmlFor={`profile-objective-${language.code}`}
                error={objectiveError}
              >
                <FormTextarea
                  id={`profile-objective-${language.code}`}
                  rows={3}
                  className="resize-none"
                  hasError={Boolean(objectiveError)}
                  {...register(`translations.${index}.objective`)}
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
        className="mt-4 w-full cursor-pointer rounded bg-emerald-800 py-4 font-bold text-white transition-all hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isBusy ? 'Processing...' : 'Save Changes'}
      </button>

      <AdminFeedback feedback={feedback} />
    </form>
  )
}
