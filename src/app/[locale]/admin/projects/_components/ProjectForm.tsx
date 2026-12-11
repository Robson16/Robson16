'use client'

import { Prisma, ProjectLinkType } from '@prisma/client'
import Image from 'next/image'
import { useState, useTransition } from 'react'
import { FaArrowLeft, FaEye, FaStar } from 'react-icons/fa'

import { createProjectAction } from '@/app/_actions/projects/create-project.action'
import { updateProjectAction } from '@/app/_actions/projects/update-project.action'
import { uploadImageAction } from '@/app/_actions/uploads/upload-image.action'
import { Link, useRouter } from '@/app/_i18n/navigation'
import { getProjectLinkLabel } from '@/app/_utils/get-project-link-label'
import AdminFeedback, {
  type AdminFeedbackState,
} from '@/app/[locale]/admin/_components/AdminFeedback'
import SkillsSelector from '@/app/[locale]/admin/_components/SkillsSelector'

/** Idioma disponível para as abas e traduções do projeto. */
interface Language {
  /** Código do idioma usado como chave de tradução. */
  code: string
  /** Nome exibido no seletor de idiomas. */
  name: string
  /** Indica se o idioma possui campos obrigatórios. */
  isDefault: boolean
}

/** Item selecionável para relacionar o projeto a uma entidade administrativa. */
interface Item {
  /** Identificador único da entidade. */
  id: string
  /** Nome exibido para skills. */
  name?: string
  /** Nome da empresa exibido para experiências. */
  company?: string
}

/** Projeto completo com traduções, galeria, skills, links e experiências relacionadas. */
export type ProjectWithRelations = Prisma.ProjectGetPayload<{
  include: {
    translations: true
    gallery: true
    skills: true
    links: true
    experiences: true
  }
}>

/** Propriedades recebidas pelo formulário administrativo de projetos. */
interface ProjectFormProps {
  /** Idiomas disponíveis para edição das traduções. */
  languages: Language[]
  /** Lista de skills que podem ser relacionadas ao projeto. */
  skills: Item[]
  /** Lista de experiências que podem ser relacionadas ao projeto. */
  experiences: Item[]
  /** Dados existentes quando o formulário está em modo de edição. */
  initialData?: ProjectWithRelations
  /** Estado inicial exibido pelo componente de feedback. */
  initialFeedback?: AdminFeedbackState
}

/** Conteúdo traduzido editável para cada idioma do projeto. */
type TranslationData = {
  /** Título localizado do projeto. */
  title: string
  /** Descrição breve localizada do projeto. */
  description: string
  /** Resumo opcional usado no currículo em formato ATS. */
  resumeSummary?: string
  /** Descrição opcional do desafio do case study. */
  challenge?: string
  /** Descrição opcional da solução implementada. */
  solution?: string
  /** Descrição opcional dos resultados alcançados. */
  impact?: string
}

/**
 * Formulário administrativo para criação e edição de projetos.
 *
 * Gerencia traduções por idioma, galeria, skills, experiência relacionada,
 * destaque no currículo, links externos e envio das alterações.
 *
 * @param props - Dados de configuração e conteúdo inicial do formulário.
 * @returns Formulário de projeto com os estados e ações administrativos.
 */
export default function ProjectForm({
  languages,
  skills,
  experiences,
  initialData,
  initialFeedback = { status: 'idle', message: '' },
}: ProjectFormProps) {
  const [isPending, startTransition] = useTransition()
  const [feedback, setFeedback] = useState<AdminFeedbackState>(initialFeedback)
  const router = useRouter()
  const [activeTab, setActiveTab] = useState(languages[0]?.code || 'pt')
  const [showInResume, setShowInResume] = useState(
    initialData?.showInResume ?? false,
  )

  const [existingImages, setExistingImages] = useState(
    initialData?.gallery?.sort((a, b) => a.order - b.order) || [],
  )
  const [newFiles, setNewFiles] = useState<
    { file: File; previewUrl: string }[]
  >([])

  const [links, setLinks] = useState<{ type: string; url: string }[]>(
    initialData?.links?.map((link) => ({ type: link.type, url: link.url })) ||
      [],
  )

  /**
   * Adiciona um novo link externo com o tipo GitHub como padrão.
   *
   * @returns Nenhum valor.
   */
  const handleAddLink = () => {
    setLinks([...links, { type: 'GITHUB', url: '' }])
  }

  /**
   * Remove um link externo pelo índice informado.
   *
   * @param index - Índice do link a ser removido.
   * @returns Nenhum valor.
   */
  const handleRemoveLink = (index: number) => {
    setLinks(links.filter((_, linkIndex) => linkIndex !== index))
  }

  /**
   * Atualiza o tipo ou a URL de um link externo.
   *
   * @param index - Índice do link a ser alterado.
   * @param field - Campo do link que será atualizado.
   * @param value - Novo tipo ou URL informado pelo usuário.
   * @returns Nenhum valor.
   */
  const handleLinkChange = (
    index: number,
    field: 'type' | 'url',
    value: string,
  ) => {
    const newLinks = [...links]
    newLinks[index][field] = value
    setLinks(newLinks)
  }

  /**
   * Converte os arquivos selecionados em prévias locais para a galeria.
   *
   * @param event - Evento de alteração do campo de seleção de arquivos.
   * @returns Nenhum valor.
   */
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      const filesArray = Array.from(event.target.files).map((file) => ({
        file,
        previewUrl: URL.createObjectURL(file),
      }))
      setNewFiles(filesArray)
    }
  }

  /**
   * Define uma imagem já salva como capa da galeria.
   *
   * @param index - Índice da imagem existente no estado da galeria.
   * @returns Nenhum valor.
   */
  const makeExistingFeatured = (index: number) => {
    const updated = [...existingImages]
    const [item] = updated.splice(index, 1)
    updated.unshift(item)
    setExistingImages(updated)
  }

  /**
   * Define um novo arquivo selecionado como capa da galeria.
   *
   * @param index - Índice do arquivo no estado de novos uploads.
   * @returns Nenhum valor.
   */
  const makeNewFileFeatured = (index: number) => {
    const updated = [...newFiles]
    const [item] = updated.splice(index, 1)
    updated.unshift(item)
    setNewFiles(updated)
  }

  const initialTranslations =
    initialData?.translations?.reduce(
      (translationsByLocale: Record<string, TranslationData>, translation) => {
        translationsByLocale[translation.locale] = {
          title: translation.title,
          description: translation.description,
          resumeSummary: translation.resumeSummary || '',
          challenge: translation.challenge || '',
          solution: translation.solution || '',
          impact: translation.impact || '',
        }
        return translationsByLocale
      },
      {},
    ) || {}

  const [translations, setTranslations] =
    useState<Record<string, TranslationData>>(initialTranslations)

  const isEditing = !!initialData

  const defaultDate =
    isEditing && initialData?.developedAt
      ? new Date(initialData.developedAt).toISOString().split('T')[0]
      : new Date().toISOString().split('T')[0]

  /**
   * Atualiza um campo traduzido do projeto para o idioma informado.
   *
   * @param locale - Código do idioma cuja tradução será alterada.
   * @param field - Campo localizado que receberá o novo valor.
   * @param value - Texto informado pelo usuário.
   * @returns Nenhum valor.
   */
  const handleTranslationChange = (
    locale: string,
    field:
      | 'title'
      | 'description'
      | 'resumeSummary'
      | 'challenge'
      | 'solution'
      | 'impact',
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

  /**
   * Envia o formulário, faz upload da nova galeria e cria ou atualiza o projeto.
   *
   * Exibe o feedback de progresso e resultado e redireciona para a página de
   * edição quando um novo projeto é criado.
   *
   * @param formData - Dados nativos submetidos pelo elemento de formulário.
   * @returns Uma promessa concluída após o envio e o processamento da resposta.
   */
  async function handleFormSubmit(formData: FormData) {
    startTransition(async () => {
      setFeedback({
        status: 'loading',
        message: isEditing ? 'Updating project...' : 'Uploading images...',
      })

      const imageUrls: string[] = []
      const hasNewFiles = newFiles.length > 0

      if (hasNewFiles) {
        for (const item of newFiles) {
          const fileData = new FormData()
          fileData.append('file', item.file)

          const uploadResult = await uploadImageAction(fileData)

          if (uploadResult.success && uploadResult.url) {
            imageUrls.push(uploadResult.url)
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

      const formattedTranslations = languages.map((language) => ({
        locale: language.code,
        title: translations[language.code]?.title?.trim() || '',
        description: translations[language.code]?.description?.trim() || '',
        resumeSummary:
          translations[language.code]?.resumeSummary?.trim() || undefined,
        challenge: translations[language.code]?.challenge?.trim() || undefined,
        solution: translations[language.code]?.solution?.trim() || undefined,
        impact: translations[language.code]?.impact?.trim() || undefined,
      }))

      const rawResumeOrder = (formData.get('resumeOrder') as string)?.trim()

      const data = {
        tier: Number(formData.get('tier')),
        showInResume,
        resumeOrder:
          showInResume && rawResumeOrder ? Number(rawResumeOrder) : null,
        developedAt: new Date(formData.get('developedAt') as string),
        gallery: hasNewFiles ? imageUrls : undefined,
        existingGalleryOrder: !hasNewFiles
          ? existingImages.map((image) => image.id)
          : undefined,
        translations: formattedTranslations,
        skillIds: formData.getAll('skills') as string[],
        experienceId: (formData.get('experience') as string) || undefined,
        links,
      }

      const dbResult = isEditing
        ? await updateProjectAction(initialData.id, data)
        : await createProjectAction(data)

      if (dbResult.success) {
        if (!isEditing && 'projectId' in dbResult) {
          router.push(
            `/admin/projects/${dbResult.projectId}/edit?feedback=created`,
          )
          return
        }

        setFeedback({
          status: 'success',
          message: isEditing
            ? 'Project successfully updated!'
            : 'Project successfully created!',
        })
      } else {
        setFeedback({
          status: 'error',
          message: dbResult.error || 'Error saving project',
        })
      }
    })
  }

  return (
    <form
      action={handleFormSubmit}
      className="flex w-full max-w-3xl flex-col gap-6 rounded-lg bg-zinc-800 p-8 shadow-2xl"
    >
      <div className="flex flex-col gap-4 border-b border-zinc-700 pb-4 sm:flex-row sm:items-center sm:justify-between">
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
      </div>

      <div className="flex flex-col gap-4 rounded border border-zinc-700/50 bg-zinc-900/50 p-4">
        <label className="font-medium text-zinc-300">
          Gallery Images{' '}
          {isEditing && '(Upload new files to overwrite current)'}
        </label>

        <input
          type="file"
          name="files"
          accept="image/*"
          multiple
          onChange={handleFileChange}
          required={!isEditing && newFiles.length === 0}
          disabled={isPending}
          className="w-full cursor-pointer rounded border border-zinc-700 bg-zinc-900 px-4 py-2 text-zinc-300 file:mr-4 file:rounded file:border-0 file:bg-emerald-800 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-emerald-700 focus:ring-2 focus:ring-emerald-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
        />

        {/* Previews das NOVAS imagens selecionadas */}
        {newFiles.length > 0 && (
          <div className="mt-2">
            <p className="mb-3 text-sm font-medium text-emerald-400">
              New files (Click ⭐ on an image to set it as Cover):
            </p>
            <div className="flex flex-wrap gap-4">
              {newFiles.map((item, index) => (
                <div
                  key={item.previewUrl}
                  className={`group relative size-24 overflow-hidden rounded-md border-2 transition-colors ${index === 0 ? 'border-yellow-500 shadow-[0_0_10px_rgba(234,179,8,0.3)]' : 'border-zinc-700 hover:border-emerald-500'}`}
                >
                  <Image
                    src={item.previewUrl}
                    alt="Preview"
                    fill
                    className="object-cover"
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 transition-opacity group-hover:opacity-100">
                    <button
                      type="button"
                      onClick={() => makeNewFileFeatured(index)}
                      className="p-2 text-white transition-colors hover:text-yellow-400"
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

        {/* Previews das IMAGENS EXISTENTES (Exibe apenas se não houver novos uploads) */}
        {isEditing && existingImages.length > 0 && newFiles.length === 0 && (
          <div className="mt-2">
            <p className="mb-3 text-sm text-zinc-400">
              Current Gallery (Click ⭐ to change the Cover):
            </p>
            <div className="flex flex-wrap gap-4">
              {existingImages.map((image, index) => (
                <div
                  key={image.id}
                  className={`group relative size-24 overflow-hidden rounded-md border-2 transition-colors ${index === 0 ? 'border-yellow-500 shadow-[0_0_10px_rgba(234,179,8,0.3)]' : 'border-zinc-700 hover:border-emerald-500'}`}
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
                      className="p-2 text-white transition-colors hover:text-yellow-400"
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

      {/* TABS DE IDIOMAS */}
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
            className={`flex flex-col gap-6 ${
              activeTab === language.code ? 'block' : 'hidden'
            }`}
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
                className="w-full rounded border border-zinc-700 bg-zinc-900 p-3 text-zinc-100 transition-colors focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-zinc-300">
                Brief Description ({language.code.toUpperCase()})
              </label>
              <textarea
                required={language.isDefault}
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
                className="w-full resize-y rounded border border-zinc-700 bg-zinc-900 p-3 text-zinc-100 transition-colors focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-zinc-300">
                ATS Resume Summary ({language.code.toUpperCase()}) — Optional
              </label>
              <textarea
                rows={3}
                value={translations[language.code]?.resumeSummary || ''}
                onChange={(event) =>
                  handleTranslationChange(
                    language.code,
                    'resumeSummary',
                    event.target.value,
                  )
                }
                disabled={isPending}
                placeholder="Concise bullet points for the PDF resume (one per line). Leave blank to use the Brief Description."
                className="w-full resize-y rounded border border-zinc-700 bg-zinc-900 p-3 text-zinc-100 transition-colors focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
              />
            </div>

            <div className="rounded border border-emerald-900/50 bg-emerald-900/10 p-4">
              <h4 className="mb-4 text-sm font-semibold text-emerald-500 uppercase">
                Case Study Content
              </h4>
              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-2">
                  <label className="text-zinc-300">
                    The Challenge ({language.code.toUpperCase()})
                  </label>
                  <textarea
                    rows={4}
                    value={translations[language.code]?.challenge || ''}
                    onChange={(event) =>
                      handleTranslationChange(
                        language.code,
                        'challenge',
                        event.target.value,
                      )
                    }
                    disabled={isPending}
                    className="w-full resize-y rounded border border-zinc-700 bg-zinc-900 p-3 text-zinc-100 transition-colors focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-zinc-300">
                    The Solution ({language.code.toUpperCase()})
                  </label>
                  <textarea
                    rows={4}
                    value={translations[language.code]?.solution || ''}
                    onChange={(event) =>
                      handleTranslationChange(
                        language.code,
                        'solution',
                        event.target.value,
                      )
                    }
                    disabled={isPending}
                    className="w-full resize-y rounded border border-zinc-700 bg-zinc-900 p-3 text-zinc-100 transition-colors focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-zinc-300">
                    Impact / Results ({language.code.toUpperCase()})
                  </label>
                  <textarea
                    rows={3}
                    value={translations[language.code]?.impact || ''}
                    onChange={(event) =>
                      handleTranslationChange(
                        language.code,
                        'impact',
                        event.target.value,
                      )
                    }
                    disabled={isPending}
                    className="w-full resize-y rounded border border-zinc-700 bg-zinc-900 p-3 text-zinc-100 transition-colors focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                  />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <div className="flex flex-col gap-2">
          <label className="text-zinc-300">Related Experience</label>
          <select
            name="experience"
            defaultValue={initialData?.experiences?.[0]?.experienceId || ''}
            disabled={isPending}
            className="w-full rounded border border-zinc-700 bg-zinc-900 p-3 text-zinc-100 transition-colors focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
          >
            <option value="">Personal / Freelance (None)</option>
            {experiences.map((experience) => (
              <option key={experience.id} value={experience.id}>
                {experience.company}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-zinc-300">Level of Distinction (Tier)</label>
          <select
            name="tier"
            defaultValue={initialData?.tier || '3'}
            disabled={isPending}
            className="w-full rounded border border-zinc-700 bg-zinc-900 p-3 text-zinc-100 transition-colors focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
          >
            <option value="1">1 - Top Highlight</option>
            <option value="2">2 - Normal Highlight</option>
            <option value="3">3 - Archive</option>
          </select>
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-zinc-300">Development Date</label>
          <input
            type="date"
            name="developedAt"
            defaultValue={defaultDate}
            required
            disabled={isPending}
            className="w-full rounded border border-zinc-700 bg-zinc-900 p-3 text-zinc-100 transition-colors focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
          />
        </div>
      </div>

      <div className="flex flex-col gap-4 rounded border border-zinc-700/50 bg-zinc-900/50 p-4 sm:flex-row sm:items-center sm:justify-between">
        <label className="flex cursor-pointer items-center gap-3 text-sm text-zinc-200">
          <input
            type="checkbox"
            name="showInResume"
            checked={showInResume}
            onChange={(event) => setShowInResume(event.target.checked)}
            disabled={isPending}
            className="size-4 accent-emerald-600"
          />
          <span>Highlight this project in the ATS Resume (PDF)</span>
        </label>

        <div className="flex items-center gap-3">
          <label htmlFor="resumeOrder" className="text-sm text-zinc-300">
            Resume Order
          </label>
          <input
            id="resumeOrder"
            type="number"
            name="resumeOrder"
            min={1}
            defaultValue={initialData?.resumeOrder ?? ''}
            disabled={isPending || !showInResume}
            placeholder="e.g., 1"
            className="w-24 rounded border border-zinc-700 bg-zinc-900 p-2 text-sm text-zinc-100 transition-colors focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
          />
        </div>
      </div>

      <SkillsSelector
        skills={skills}
        defaultSelectedIds={
          initialData?.skills.map((skill) => skill.skillId) ?? []
        }
        disabled={isPending}
      />

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <label className="text-zinc-300">External Links</label>
          <button
            type="button"
            onClick={handleAddLink}
            disabled={isPending}
            className="text-sm font-medium text-emerald-500 hover:text-emerald-400 focus:outline-none"
          >
            + Add Link
          </button>
        </div>

        {links.length === 0 && (
          <p className="text-sm text-zinc-500 italic">
            No external links added.
          </p>
        )}

        {links.map((link, index) => (
          <div
            key={index}
            className="flex flex-col items-start gap-2 rounded border border-zinc-700/50 bg-zinc-900/50 p-3 sm:flex-row sm:items-center"
          >
            <select
              value={link.type}
              onChange={(event) =>
                handleLinkChange(
                  index,
                  'type',
                  event.target.value as ProjectLinkType,
                )
              }
              disabled={isPending}
              className="w-full rounded border border-zinc-700 bg-zinc-900 p-2 text-sm text-zinc-100 transition-colors focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 sm:w-1/3"
            >
              {Object.values(ProjectLinkType).map((type) => (
                <option key={type} value={type}>
                  {getProjectLinkLabel(type)}
                </option>
              ))}
            </select>

            <input
              type="url"
              placeholder="https://..."
              value={link.url}
              onChange={(event) =>
                handleLinkChange(index, 'url', event.target.value)
              }
              disabled={isPending}
              required
              className="w-full rounded border border-zinc-700 bg-zinc-900 p-2 text-sm text-zinc-100 transition-colors focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 sm:w-2/3"
            />

            <button
              type="button"
              onClick={() => handleRemoveLink(index)}
              disabled={isPending}
              className="p-2 text-red-500 hover:text-red-400 focus:outline-none disabled:opacity-50"
              title="Remove link"
            >
              ✕
            </button>
          </div>
        ))}
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="mt-8 w-full rounded-full bg-emerald-800 py-4 font-bold text-white transition-all hover:bg-emerald-700 focus:ring-2 focus:ring-emerald-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isPending
          ? 'Processing...'
          : isEditing
            ? 'Save Changes'
            : 'Register Project'}
      </button>

      <AdminFeedback feedback={feedback} className="mt-2" />
    </form>
  )
}
