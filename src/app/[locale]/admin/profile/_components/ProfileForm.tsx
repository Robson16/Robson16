'use client'

import { Prisma } from '@prisma/client'
import Image from 'next/image'
import { useRef, useState, useTransition } from 'react'

import { updateProfileAction } from '@/app/_actions/profile/update-profile.action'
import { uploadImageAction } from '@/app/_actions/uploads/upload-image.action'
import { useRouter } from '@/app/_i18n/navigation'
import AdminFeedback, {
  type AdminFeedbackState,
} from '@/app/[locale]/admin/_components/AdminFeedback'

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
}

export default function ProfileForm({
  languages,
  initialData,
}: ProfileFormProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [feedback, setFeedback] = useState<AdminFeedbackState>({
    status: 'idle',
    message: '',
  })
  const [activeTab, setActiveTab] = useState(languages[0]?.code || 'pt')

  const fileInputRef = useRef<HTMLInputElement>(null)
  const [avatarPreview, setAvatarPreview] = useState<string | null>(
    initialData?.avatarUrl || null,
  )

  const initialTranslations =
    initialData?.translations?.reduce(
      (
        translationsByLocale: Record<
          string,
          {
            title: string
            locationName: string
            bio: string
            objective: string
          }
        >,
        translation,
      ) => {
        translationsByLocale[translation.locale] = {
          title: translation.title || '',
          locationName: translation.locationName,
          bio: translation.bio || '',
          objective: translation.objective || '',
        }
        return translationsByLocale
      },
      {},
    ) || {}

  const [translations, setTranslations] =
    useState<
      Record<
        string,
        { title: string; locationName: string; bio: string; objective: string }
      >
    >(initialTranslations)

  const handleTranslationChange = (
    locale: string,
    field: 'title' | 'locationName' | 'bio' | 'objective',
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

  const handleAvatarChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      setAvatarPreview(URL.createObjectURL(file))
    }
  }

  async function handleProfileSubmit(formData: FormData) {
    startTransition(async () => {
      setFeedback({ status: 'loading', message: 'Saving...' })

      const avatarFile = formData.get('avatarFile') as File
      let finalAvatarUrl = initialData?.avatarUrl || ''

      if (avatarFile && avatarFile.size > 0) {
        const uploadData = new FormData()
        uploadData.append('file', avatarFile)

        const uploadResult = await uploadImageAction(uploadData)
        if (uploadResult.success && uploadResult.url) {
          finalAvatarUrl = uploadResult.url
        } else {
          setFeedback({
            status: 'error',
            message: uploadResult.error || 'Error uploading image.',
          })
          return
        }
      }

      const profileId = initialData?.id || ''

      const formattedTranslations = languages.map((language) => ({
        locale: language.code,
        title: translations[language.code]?.title || '',
        locationName: translations[language.code]?.locationName || '',
        bio: translations[language.code]?.bio || '',
        objective: translations[language.code]?.objective || '',
      }))

      const data = {
        name: formData.get('name') as string,
        email: formData.get('email') as string,
        phone: formData.get('phone') as string,
        locationUrl: formData.get('locationUrl') as string,
        avatarUrl: finalAvatarUrl,
        translations: formattedTranslations,
      }

      const result = await updateProfileAction(profileId, data)

      if (result.success) {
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
  }

  return (
    <form
      action={handleProfileSubmit}
      className="flex w-full max-w-2xl flex-col gap-6 rounded-lg bg-zinc-800 p-8 shadow-2xl"
    >
      <div className="border-b border-zinc-700 pb-4">
        <h2 className="text-2xl font-medium text-zinc-100">Global Settings</h2>
      </div>

      <div className="flex flex-col gap-8 md:flex-row">
        {/* Avatar Area */}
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
            type="file"
            name="avatarFile"
            accept="image/*"
            className="hidden"
            ref={fileInputRef}
            onChange={handleAvatarChange}
          />
          <button
            type="button"
            disabled={isPending}
            onClick={() => fileInputRef.current?.click()}
            className="rounded bg-zinc-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-600 disabled:opacity-50"
          >
            Change Photo
          </button>
        </div>

        {/* Dados Básicos */}
        <div className="flex flex-1 flex-col gap-4">
          <div className="flex flex-col gap-2">
            <label className="text-zinc-300">Name</label>
            <input
              type="text"
              name="name"
              required
              defaultValue={initialData?.name || ''}
              disabled={isPending}
              className="rounded border border-zinc-700 bg-zinc-900 p-3 text-zinc-100 focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-zinc-300">Contact Email</label>
            <input
              type="email"
              name="email"
              required
              defaultValue={initialData?.email || ''}
              disabled={isPending}
              className="rounded border border-zinc-700 bg-zinc-900 p-3 text-zinc-100 focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <label className="text-zinc-300">Phone</label>
              <input
                type="text"
                name="phone"
                required
                defaultValue={initialData?.phone || ''}
                disabled={isPending}
                className="rounded border border-zinc-700 bg-zinc-900 p-3 text-zinc-100 focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-zinc-300">Google Maps URL</label>
              <input
                type="url"
                name="locationUrl"
                required
                defaultValue={initialData?.locationUrl || ''}
                disabled={isPending}
                className="rounded border border-zinc-700 bg-zinc-900 p-3 text-zinc-100 focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Traduções (Title, Localização e Bio) */}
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
                type="text"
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
                Location ({language.code.toUpperCase()})
              </label>
              <input
                type="text"
                required={language.isDefault}
                value={translations[language.code]?.locationName || ''}
                onChange={(event) =>
                  handleTranslationChange(
                    language.code,
                    'locationName',
                    event.target.value,
                  )
                }
                disabled={isPending}
                className="rounded border border-zinc-700 bg-zinc-900 p-3 text-zinc-100 focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-zinc-300">
                Bio ({language.code.toUpperCase()})
              </label>
              <textarea
                rows={4}
                value={translations[language.code]?.bio || ''}
                onChange={(event) =>
                  handleTranslationChange(
                    language.code,
                    'bio',
                    event.target.value,
                  )
                }
                disabled={isPending}
                className="resize-none rounded border border-zinc-700 bg-zinc-900 p-3 text-zinc-100 focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-zinc-300">
                Objective ({language.code.toUpperCase()})
              </label>
              <textarea
                rows={3}
                value={translations[language.code]?.objective || ''}
                onChange={(event) =>
                  handleTranslationChange(
                    language.code,
                    'objective',
                    event.target.value,
                  )
                }
                disabled={isPending}
                className="resize-none rounded border border-zinc-700 bg-zinc-900 p-3 text-zinc-100 focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>
        ))}
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="mt-4 w-full rounded bg-emerald-800 py-4 font-bold text-white transition-all hover:bg-emerald-700 disabled:opacity-50"
      >
        {isPending ? 'Saving...' : 'Save Changes'}
      </button>

      <AdminFeedback feedback={feedback} />
    </form>
  )
}
