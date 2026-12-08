'use client'

import { Prisma } from '@prisma/client'
import { useState, useTransition } from 'react'

import { createFeatureAction } from '@/app/_actions/features/create-feature.action'
import { deleteFeatureAction } from '@/app/_actions/features/delete-feature.action'
import { updateFeatureAction } from '@/app/_actions/features/update-feature.action'
import { useRouter } from '@/app/_i18n/navigation'
import AdminFeedback, {
  type AdminFeedbackState,
} from '@/app/[locale]/admin/_components/AdminFeedback'

interface Language {
  code: string
  name: string
  isDefault: boolean
}

type TranslationData = {
  title: string
  description: string
}

export type FeatureWithTranslations = Prisma.FeatureGetPayload<{
  include: {
    translations: true
  }
}>

interface FeatureFormProps {
  languages: Language[]
  initialFeatures: FeatureWithTranslations[]
}

export default function FeatureForm({
  languages,
  initialFeatures,
}: FeatureFormProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [feedback, setFeedback] = useState<AdminFeedbackState>({
    status: 'idle',
    message: '',
  })
  const [activeTab, setActiveTab] = useState(languages[0]?.code || 'pt')

  const [editingId, setEditingId] = useState<string | null>(null)

  const [icon, setIcon] = useState('')
  const [order, setOrder] = useState<number>(0)
  const [translations, setTranslations] = useState<
    Record<string, TranslationData>
  >({})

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

  const handleEdit = (feature: FeatureWithTranslations) => {
    setEditingId(feature.id)
    setIcon(feature.icon)
    setOrder(feature.order)

    const featureTranslations = feature.translations.reduce(
      (translationsByLocale: Record<string, TranslationData>, translation) => {
        translationsByLocale[translation.locale] = {
          title: translation.title,
          description: translation.description,
        }
        return translationsByLocale
      },
      {},
    )

    setTranslations(featureTranslations)
    setFeedback({ status: 'idle', message: '' })
  }

  const handleCancelEdit = () => {
    setEditingId(null)
    setIcon('')
    setOrder(0)
    setTranslations({})
    setFeedback({ status: 'idle', message: '' })
  }

  async function handleSave() {
    startTransition(async () => {
      setFeedback({ status: 'loading', message: 'Saving...' })

      const formattedTranslations = languages.map((language) => ({
        locale: language.code,
        title: translations[language.code]?.title || '',
        description: translations[language.code]?.description || '',
      }))

      const data = {
        icon,
        order: Number(order),
        translations: formattedTranslations,
      }

      let result
      if (editingId) {
        result = await updateFeatureAction(editingId, data)
      } else {
        result = await createFeatureAction(data)
      }

      if (result?.success) {
        if (
          !editingId &&
          'featureId' in result &&
          typeof result.featureId === 'string'
        ) {
          setEditingId(result.featureId)
          setFeedback({
            status: 'success',
            message: 'Feature created successfully!',
          })
        } else {
          handleCancelEdit()
          setFeedback({
            status: 'success',
            message: 'Feature updated successfully!',
          })
        }
        router.refresh()
      } else {
        setFeedback({
          status: 'error',
          message: result?.error || 'Error saving feature.',
        })
      }
    })
  }

  async function handleDelete(id: string) {
    if (!confirm('Are you sure you want to delete this feature?')) return

    startTransition(async () => {
      const result = await deleteFeatureAction(id)
      if (result.success) {
        if (editingId === id) handleCancelEdit()
        setFeedback({
          status: 'success',
          message: 'Feature deleted successfully!',
        })
        router.refresh()
      } else {
        setFeedback({
          status: 'error',
          message: result.error || 'Error deleting feature.',
        })
      }
    })
  }

  return (
    <div className="flex w-full max-w-2xl flex-col gap-6 rounded-lg bg-zinc-800 p-8 shadow-2xl">
      <div className="border-b border-zinc-700 pb-4">
        <h2 className="text-2xl font-medium text-zinc-100">
          Features / Services
        </h2>
      </div>

      <AdminFeedback feedback={feedback} className="text-left" />

      {/* Lista Existente */}
      <div className="flex flex-col gap-3">
        {initialFeatures.length === 0 ? (
          <p className="text-sm text-zinc-500">No features registered.</p>
        ) : (
          initialFeatures.map((feature) => {
            const currentTranslation =
              feature.translations.find(
                (translation) => translation.locale === 'pt',
              ) || feature.translations[0]

            return (
              <div
                key={feature.id}
                className="flex items-center justify-between rounded border border-zinc-700 bg-zinc-900 p-3"
              >
                <div className="flex flex-col">
                  <span className="font-medium text-zinc-100">
                    {currentTranslation?.title || 'Untitled'}
                  </span>
                  <span className="text-sm text-zinc-400">
                    Icon: {feature.icon}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleEdit(feature)}
                    disabled={isPending}
                    className="rounded px-3 py-1 text-sm font-medium text-blue-400 transition-colors hover:bg-blue-900/30 hover:text-blue-300 disabled:opacity-50"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(feature.id)}
                    disabled={isPending}
                    className="rounded px-3 py-1 text-sm font-medium text-red-400 transition-colors hover:bg-red-900/30 hover:text-red-300 disabled:opacity-50"
                  >
                    Remove
                  </button>
                </div>
              </div>
            )
          })
        )}
      </div>

      {/* Formulário (Adicionar / Editar) */}
      <div className="mt-4 flex flex-col gap-4 rounded border border-zinc-700 bg-zinc-900/50 p-4">
        <h3 className="text-lg font-medium text-zinc-300">
          {editingId ? 'Edit Feature' : 'Add New Feature'}
        </h3>

        <div className="flex gap-4">
          <div className="flex w-full flex-col gap-2">
            <label className="text-sm text-zinc-300">
              Icon (ex: &apos;code&apos;, &apos;database&apos;)
            </label>
            <input
              type="text"
              value={icon}
              onChange={(event) => setIcon(event.target.value)}
              disabled={isPending}
              className="rounded border border-zinc-700 bg-zinc-900 p-3 text-zinc-100 focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <div className="flex w-32 flex-col gap-2">
            <label className="text-sm text-zinc-300">Order</label>
            <input
              type="number"
              value={order}
              onChange={(event) => setOrder(Number(event.target.value))}
              disabled={isPending}
              className="rounded border border-zinc-700 bg-zinc-900 p-3 text-zinc-100 focus:border-emerald-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Abas de Idioma */}
        <div className="mt-2 flex gap-2 border-b border-zinc-700 pb-2">
          {languages.map((language) => (
            <button
              key={language.code}
              type="button"
              onClick={() => setActiveTab(language.code)}
              className={`rounded px-4 py-2 text-sm transition-colors ${
                activeTab === language.code
                  ? 'bg-emerald-800 text-white'
                  : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'
              }`}
            >
              {language.name}
            </button>
          ))}
        </div>

        {languages.map((language) => (
          <div
            key={language.code}
            className={`flex flex-col gap-4 py-2 ${
              activeTab === language.code ? 'block' : 'hidden'
            }`}
          >
            <div className="flex flex-col gap-2">
              <label className="text-sm text-zinc-300">
                Title ({language.code.toUpperCase()})
              </label>
              <input
                type="text"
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
              <label className="text-sm text-zinc-300">
                Description ({language.code.toUpperCase()})
              </label>
              <textarea
                rows={3}
                value={translations[language.code]?.description || ''}
                onChange={(event) =>
                  handleTranslationChange(
                    language.code,
                    'description',
                    event.target.value,
                  )
                }
                disabled={isPending}
                className="resize-none rounded border border-zinc-700 bg-zinc-900 p-3 text-zinc-100 focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>
        ))}

        <div className="mt-2 flex gap-2">
          {editingId && (
            <button
              type="button"
              onClick={handleCancelEdit}
              disabled={isPending}
              className="w-1/3 rounded border border-zinc-600 bg-transparent py-3 font-medium text-zinc-300 transition-colors hover:bg-zinc-800 disabled:opacity-50"
            >
              Cancel
            </button>
          )}
          <button
            type="button"
            onClick={handleSave}
            disabled={isPending || !icon}
            className={`rounded py-3 font-medium text-white transition-colors disabled:opacity-50 ${
              editingId
                ? 'w-2/3 bg-blue-700 hover:bg-blue-600'
                : 'w-full bg-emerald-700 hover:bg-emerald-600'
            }`}
          >
            {editingId ? 'Update Feature' : '+ Add Feature'}
          </button>
        </div>
      </div>
    </div>
  )
}
