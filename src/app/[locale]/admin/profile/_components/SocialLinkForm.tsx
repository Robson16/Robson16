'use client'

import { SocialLink } from '@prisma/client'
import { useState, useTransition } from 'react'

import { createSocialLinkAction } from '@/app/_actions/socials/create-social-link.action'
import { deleteSocialLinkAction } from '@/app/_actions/socials/delete-social-link.action'
import { updateSocialLinkAction } from '@/app/_actions/socials/update-social-link.action'
import { useRouter } from '@/app/_i18n/navigation'
import AdminFeedback, {
  type AdminFeedbackState,
} from '@/app/[locale]/admin/_components/AdminFeedback'

interface SocialLinkFormProps {
  initialSocialLinks: SocialLink[]
}

type SocialLinkEntry = Pick<
  SocialLink,
  'id' | 'icon' | 'name' | 'url' | 'order'
>

export default function SocialLinkForm({
  initialSocialLinks,
}: SocialLinkFormProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [feedback, setFeedback] = useState<AdminFeedbackState>({
    status: 'idle',
    message: '',
  })

  const [socialLinks, setSocialLinks] =
    useState<SocialLinkEntry[]>(initialSocialLinks)
  const [editingId, setEditingId] = useState<string | null>(null)

  const [newSocialName, setNewSocialName] = useState('')
  const [newSocialUrl, setNewSocialUrl] = useState('')
  const [newSocialIcon, setNewSocialIcon] = useState('')

  const handleEdit = (link: SocialLinkEntry) => {
    setEditingId(link.id)
    setNewSocialName(link.name)
    setNewSocialUrl(link.url)
    setNewSocialIcon(link.icon)
    setFeedback({ status: 'idle', message: '' })
  }

  const handleCleanForm = () => {
    setEditingId(null)
    setNewSocialName('')
    setNewSocialUrl('')
    setNewSocialIcon('')
    setFeedback({ status: 'idle', message: '' })
  }

  async function handleSaveSocial() {
    if (!newSocialName || !newSocialUrl) return

    startTransition(async () => {
      setFeedback({ status: 'loading', message: 'Saving...' })
      let result

      if (editingId) {
        const updatedLinks = socialLinks.map((link) => {
          if (link.id === editingId) {
            return {
              id: link.id,
              icon: newSocialIcon || 'link',
              name: newSocialName,
              url: newSocialUrl,
              order: link.order,
            }
          }
          return link
        })

        result = await updateSocialLinkAction(updatedLinks)
      } else {
        result = await createSocialLinkAction({
          icon: newSocialIcon,
          name: newSocialName,
          url: newSocialUrl,
        })
      }

      if (result.success) {
        if (
          !editingId &&
          'socialLinkId' in result &&
          typeof result.socialLinkId === 'string' &&
          'order' in result &&
          typeof result.order === 'number'
        ) {
          const createdLink = {
            id: result.socialLinkId,
            icon: newSocialIcon || 'link',
            name: newSocialName,
            url: newSocialUrl,
            order: result.order,
          }

          setSocialLinks((currentLinks) => [...currentLinks, createdLink])
          setEditingId(createdLink.id)
          setFeedback({
            status: 'success',
            message: 'Social link created successfully!',
          })
        } else {
          if ('socialLinks' in result && Array.isArray(result.socialLinks)) {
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
            message: 'Social link updated successfully!',
          })
        }
        router.refresh()
      } else {
        setFeedback({
          status: 'error',
          message: result.error || 'Error saving social network.',
        })
      }
    })
  }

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
      <div className="border-b border-zinc-700 pb-4">
        <h2 className="text-2xl font-medium text-zinc-100">Social media</h2>
      </div>

      <AdminFeedback feedback={feedback} className="text-left" />

      {/* Lista Existente */}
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
                  disabled={isPending}
                  className="rounded px-3 py-1 text-sm font-medium text-blue-400 transition-colors hover:bg-blue-900/30 hover:text-blue-300 disabled:opacity-50"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteSocial(link.id)}
                  disabled={isPending}
                  className="rounded px-3 py-1 text-sm font-medium text-red-400 transition-colors hover:bg-red-900/30 hover:text-red-300 disabled:opacity-50"
                >
                  Remove
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Formulário (Adicionar / Editar) */}
      <div className="mt-4 flex flex-col gap-4 rounded border border-zinc-700 bg-zinc-900/50 p-4">
        <h3 className="text-lg font-medium text-zinc-300">
          {editingId ? 'Edit Link' : 'Add New Link'}
        </h3>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="flex flex-col gap-2">
            <label className="text-sm text-zinc-300">Icon</label>
            <input
              type="text"
              placeholder="Icon (Ex: github, linkedin)"
              value={newSocialIcon}
              onChange={(event) => setNewSocialIcon(event.target.value)}
              disabled={isPending}
              className="rounded border border-zinc-700 bg-zinc-900 p-3 text-zinc-100 focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-sm text-zinc-300">Name</label>
            <input
              type="text"
              placeholder="Ex: GitHub"
              value={newSocialName}
              onChange={(event) => setNewSocialName(event.target.value)}
              disabled={isPending}
              className="rounded border border-zinc-700 bg-zinc-900 p-3 text-zinc-100 focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <div className="flex flex-col gap-2 md:col-span-2">
            <label className="text-sm text-zinc-300">Url</label>
            <input
              type="url"
              placeholder="https://..."
              value={newSocialUrl}
              onChange={(event) => setNewSocialUrl(event.target.value)}
              disabled={isPending}
              className="rounded border border-zinc-700 bg-zinc-900 p-3 text-zinc-100 focus:border-emerald-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-2 flex gap-2">
          {editingId && (
            <button
              type="button"
              onClick={handleCleanForm}
              disabled={isPending}
              className="w-1/3 rounded border border-zinc-600 bg-transparent py-3 font-medium text-zinc-300 transition-colors hover:bg-zinc-800 disabled:opacity-50"
            >
              Cancel
            </button>
          )}
          <button
            type="button"
            onClick={handleSaveSocial}
            disabled={isPending || !newSocialName || !newSocialUrl}
            className={`rounded py-3 font-medium text-white transition-colors disabled:opacity-50 ${
              editingId
                ? 'w-2/3 bg-blue-700 hover:bg-blue-600'
                : 'w-full bg-emerald-700 hover:bg-emerald-600'
            }`}
          >
            {editingId ? 'Update Network' : '+ Add Network'}
          </button>
        </div>
      </div>
    </div>
  )
}
