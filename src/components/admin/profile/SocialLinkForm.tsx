'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { SocialLink } from '@prisma/client'
import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { useForm } from 'react-hook-form'

import { createSocialLinkAction } from '@/actions/socials/create-social-link.action'
import { deleteSocialLinkAction } from '@/actions/socials/delete-social-link.action'
import { updateSocialLinkAction } from '@/actions/socials/update-social-link.action'
import AdminFeedback, {
  type AdminFeedbackState,
} from '@/components/admin/AdminFeedback'
import { FormField } from '@/components/ui/FormField'
import { FormInput } from '@/components/ui/FormInput'
import { createSocialLinkSchema } from '@/schemas/social.schema'

interface SocialLinkFormProps {
  initialSocialLinks: SocialLink[]
  initialFeedback?: AdminFeedbackState
}

type SocialLinkEntry = Pick<
  SocialLink,
  'id' | 'icon' | 'name' | 'url' | 'order'
>

export default function SocialLinkForm({
  initialSocialLinks,
  initialFeedback = { status: 'idle', message: '' },
}: SocialLinkFormProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [feedback, setFeedback] = useState<AdminFeedbackState>(initialFeedback)

  const [socialLinks, setSocialLinks] =
    useState<SocialLinkEntry[]>(initialSocialLinks)
  const [editingId, setEditingId] = useState<string | null>(null)

  const buildDefaultValues = (item?: SocialLinkEntry) => ({
    icon: item?.icon ?? '',
    name: item?.name ?? '',
    url: item?.url ?? '',
  })

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(createSocialLinkSchema),
    defaultValues: buildDefaultValues(),
  })

  const isBusy = isSubmitting || isPending

  const handleEdit = (link: SocialLinkEntry) => {
    setEditingId(link.id)
    reset(buildDefaultValues(link))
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

      const isEditing = Boolean(editingId)
      const resolvedIcon = data.icon?.trim() || 'link'
      const normalizedName = data.name.trim()
      const normalizedUrl = data.url.trim()

      let result
      if (isEditing) {
        const updatedLinks = socialLinks.map((link) =>
          link.id === editingId
            ? {
                ...link,
                icon: resolvedIcon,
                name: normalizedName,
                url: normalizedUrl,
              }
            : link,
        )

        result = await updateSocialLinkAction(updatedLinks)
      } else {
        result = await createSocialLinkAction({
          icon: resolvedIcon,
          name: normalizedName,
          url: normalizedUrl,
        })
      }

      if (!result.success) {
        setFeedback({
          status: 'error',
          message: result.error || 'Error saving social network.',
        })
        return
      }

      if (
        !isEditing &&
        'socialLinkId' in result &&
        typeof result.socialLinkId === 'string' &&
        'order' in result &&
        typeof result.order === 'number'
      ) {
        setSocialLinks((currentLinks) => [
          ...currentLinks,
          {
            id: result.socialLinkId,
            icon: resolvedIcon,
            name: normalizedName,
            url: normalizedUrl,
            order: result.order,
          },
        ])
      } else if ('socialLinks' in result && Array.isArray(result.socialLinks)) {
        setSocialLinks(
          result.socialLinks.map((link) => ({
            id: link.id,
            icon: link.icon,
            name: link.name,
            url: link.url,
            order: link.order,
          })),
        )
      }

      handleCleanForm()
      setFeedback({
        status: 'success',
        message: isEditing
          ? 'Social link updated successfully!'
          : 'Social link created successfully!',
      })
      router.refresh()
    })
  })

  async function handleDeleteSocial(id: string) {
    if (!confirm('Are you sure you want to delete this link?')) return

    startTransition(async () => {
      const result = await deleteSocialLinkAction(id)
      if (result.success) {
        setSocialLinks((currentLinks) =>
          currentLinks.filter((link) => link.id !== id),
        )
        if (editingId === id) handleCleanForm()
        setFeedback({
          status: 'success',
          message: 'Social link deleted successfully!',
        })
        router.refresh()
      } else {
        setFeedback({
          status: 'error',
          message: result.error || 'Error deleting social media account.',
        })
      }
    })
  }

  return (
    <div className="flex w-full max-w-2xl flex-col gap-6 rounded-lg bg-zinc-800 p-8 shadow-2xl">
      <header className="border-b border-zinc-700 pb-4">
        <h2 className="text-2xl font-medium text-zinc-100">Social media</h2>
      </header>

      <AdminFeedback feedback={feedback} className="text-left" />

      <div className="flex flex-col gap-3">
        {socialLinks.length === 0 ? (
          <p className="text-sm text-zinc-500">
            No social networks registered.
          </p>
        ) : (
          socialLinks.map((link) => (
            <div
              key={link.id}
              className="flex items-center justify-between rounded border border-zinc-700 bg-zinc-900 p-3"
            >
              <div className="flex flex-col">
                <span className="font-medium text-zinc-100">{link.name}</span>
                <a
                  href={link.url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm text-zinc-400 hover:text-emerald-400"
                >
                  {link.url}
                </a>
                <span className="text-sm text-zinc-400">Icon: {link.icon}</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleEdit(link)}
                  disabled={isBusy}
                  className="cursor-pointer rounded px-3 py-1 text-sm font-medium text-blue-400 transition-colors hover:bg-blue-900/30 hover:text-blue-300 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteSocial(link.id)}
                  disabled={isBusy}
                  className="cursor-pointer rounded px-3 py-1 text-sm font-medium text-red-400 transition-colors hover:bg-red-900/30 hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Remove
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <form
        onSubmit={onSubmit}
        noValidate
        className="mt-4 flex flex-col gap-4 rounded border border-zinc-700 bg-zinc-900/50 p-4"
      >
        <h3 className="text-lg font-medium text-zinc-300">
          {editingId ? 'Edit Link' : 'Add New Link'}
        </h3>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <FormField
            label="Icon"
            htmlFor="social-icon"
            error={errors.icon?.message}
          >
            <FormInput
              id="social-icon"
              placeholder="Icon (Ex: github, linkedin)"
              hasError={Boolean(errors.icon)}
              {...register('icon')}
              disabled={isBusy}
            />
          </FormField>

          <FormField
            label="Name"
            htmlFor="social-name"
            error={errors.name?.message}
            required
          >
            <FormInput
              id="social-name"
              placeholder="Ex: GitHub"
              hasError={Boolean(errors.name)}
              {...register('name')}
              disabled={isBusy}
            />
          </FormField>

          <FormField
            label="Url"
            htmlFor="social-url"
            error={errors.url?.message}
            required
            className="md:col-span-2"
          >
            <FormInput
              id="social-url"
              type="url"
              placeholder="https://..."
              hasError={Boolean(errors.url)}
              {...register('url')}
              disabled={isBusy}
            />
          </FormField>
        </div>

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
                ? 'Update Network'
                : '+ Add Network'}
          </button>
        </div>
      </form>
    </div>
  )
}
