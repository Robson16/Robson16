import { Document, Font, Link, Page, Text, View } from '@react-pdf/renderer'

import { getCurriculumData } from '@/app/_actions/get-curriculum-data.action'
import { formatPhone } from '@/app/_utils/format-phone'
import { getLanguageLevelLabel } from '@/app/_utils/get-language-level-label'
import { getPublicSiteUrl } from '@/app/_utils/get-public-site-url'

import { styles } from './styles'

Font.registerHyphenationCallback((word) => [word])

/** Dados tipados que a consulta do currículo retorna do Prisma. */
type CurriculumDataType = Awaited<ReturnType<typeof getCurriculumData>>

/** Registro de experiência profissional incluído no currículo. */
type ResumeExperience = CurriculumDataType['experiences'][number]

/** Experiências consecutivas da mesma empresa exibidas como um único bloco. */
type ResumeExperienceGroup = {
  /** Nome localizado da empresa, usado no bloco e no agrupamento. */
  company: string
  /** Cargos da empresa na ordem recebida da consulta. */
  experiences: ResumeExperience[]
}

/** Propriedades necessárias para renderizar o currículo localizado. */
interface ResumePDFProps {
  /** Locale usado para escolher traduções e formatar datas e idiomas. */
  locale: string
  /** URL pública do portfólio, normalizada antes de ser renderizada. */
  siteUrl: string
  /** Dados do perfil e das entidades selecionadas para o currículo. */
  data: CurriculumDataType
  /** Rótulos e descrições traduzidos para o locale atual. */
  dictionary: {
    objectiveTitle: string
    summaryTitle: string
    experienceTitle: string
    educationTitle: string
    skillsTitle: string
    languagesTitle: string
    projectsTitle: string
    certificationsTitle: string
    previousExperienceTitle: string
    portfolioLabel: string
    workloadHoursSuffix: string
    compactExperienceDescriptions: {
      web_2017_2020: string
      it_2009_2017: string
    }
    skillCategories: {
      frontend: string
      backend: string
      data: string
      devops: string
    }
  }
}

/**
 * Retorna o nome localizado da empresa, recorrendo à tradução padrão se preciso.
 *
 * @param experience - Experiência cuja tradução será consultada.
 * @param locale - Locale preferencial para o nome da empresa.
 * @returns Nome da empresa apropriado para o locale selecionado.
 */
function getCompanyName(experience: ResumeExperience, locale: string) {
  return (
    experience.translations.find((translation) => translation.locale === locale)
      ?.companyName ||
    experience.translations.find((translation) => translation.companyName)
      ?.companyName ||
    ''
  )
}

/**
 * Seleciona a tradução do locale atual, usando a tradução padrão como fallback.
 *
 * @param experience - Experiência cuja tradução será consultada.
 * @param locale - Locale preferencial.
 * @returns Tradução localizada ou primeira tradução disponível.
 */
function getExperienceTranslation(
  experience: ResumeExperience,
  locale: string,
) {
  return (
    experience.translations.find((translation) => translation.locale === locale) ??
    experience.translations[0]
  )
}

/**
 * Formata uma data como mês/ano, respeitando a abreviação do locale.
 *
 * @param date - Data a formatar.
 * @param locale - Locale usado para localizar o mês.
 * @returns Data no formato compacto ou hífen se for inválida.
 */
function formatCompactMonthYear(date: Date, locale: string) {
  if (Number.isNaN(date.getTime())) return '-'

  const rawMonth = new Intl.DateTimeFormat(locale, {
    month: 'short',
  })
    .format(date)
    .replace(/\.$/, '')
  const month = `${rawMonth.charAt(0).toLocaleUpperCase(locale)}${rawMonth.slice(1)}`
  const year = new Intl.DateTimeFormat(locale, { year: 'numeric' }).format(date)

  return `${month}/${year}`
}

/**
 * Calcula o período consolidado de uma ou mais experiências.
 *
 * O início é a data mais antiga; se algum cargo estiver em andamento, o fim
 * será "Presente" ou "Present". Caso contrário, usa a data final mais recente.
 *
 * @param experiences - Experiências que compõem o período.
 * @param locale - Locale usado para formatar datas e o texto de período atual.
 * @returns Intervalo compacto de mês/ano.
 */
function getDateRange(experiences: ResumeExperience[], locale: string) {
  const startDate = new Date(
    Math.min(
      ...experiences.map((experience) => experience.startDate.getTime()),
    ),
  )
  const hasCurrentRole = experiences.some(
    (experience) => experience.endDate === null,
  )
  const endTimes = experiences.flatMap((experience) =>
    experience.endDate ? [experience.endDate.getTime()] : [],
  )
  const endDate =
    !hasCurrentRole && endTimes.length > 0
      ? new Date(Math.max(...endTimes))
      : null
  const present = locale === 'pt' ? 'Presente' : 'Present'

  return `${formatCompactMonthYear(startDate, locale)} – ${
    endDate ? formatCompactMonthYear(endDate, locale) : present
  }`
}

/**
 * Agrupa experiências FULL consecutivas da mesma empresa.
 *
 * Registros COMPACT interrompem a sequência para preservar a ordem recebida.
 *
 * @param experiences - Experiências ordenadas pela consulta do currículo.
 * @returns Grupos de experiências FULL na ordem original.
 */
function getFullExperienceGroups(
  experiences: ResumeExperience[],
  locale: string,
) {
  const groups: ResumeExperienceGroup[] = []
  let currentGroup: ResumeExperienceGroup | undefined

  for (const experience of experiences) {
    if (experience.resumeVisibility !== 'FULL') {
      currentGroup = undefined
      continue
    }

    const company = getCompanyName(experience, locale)
    if (company && currentGroup?.company === company) {
      currentGroup.experiences.push(experience)
      continue
    }

    currentGroup = {
      company,
      experiences: [experience],
    }
    groups.push(currentGroup)
  }

  return groups
}

/**
 * Agrupa experiências COMPACT por `resumeGroup`.
 *
 * Experiências sem grupo usam o próprio ID e permanecem em grupos individuais.
 *
 * @param experiences - Experiências retornadas para o currículo.
 * @returns Grupos compactos na ordem da primeira ocorrência de cada grupo.
 */
function getCompactExperienceGroups(experiences: ResumeExperience[]) {
  const groups = new Map<string, ResumeExperience[]>()

  for (const experience of experiences) {
    if (experience.resumeVisibility !== 'COMPACT') continue

    const groupKey = experience.resumeGroup ?? experience.id
    const group = groups.get(groupKey) ?? []
    group.push(experience)
    groups.set(groupKey, group)
  }

  return [...groups.values()]
}

/**
 * Divide descrições em linhas e remove marcadores já existentes.
 *
 * @param description - Texto da descrição localizado.
 * @returns Linhas não vazias sem prefixos de bullet duplicados.
 */
function getDescriptionLines(description: string) {
  return description
    .split(/\r?\n/)
    .map((line) => line.trim().replace(/^[-•]\s*/, ''))
    .filter(Boolean)
}

/**
 * Remove protocolo, `www.` e barras finais para exibir uma URL curta.
 *
 * @param url - URL original do link.
 * @returns Endereço legível para o cabeçalho ou os projetos.
 */
function getShortUrl(url: string) {
  return url
    .replace(/^https?:\/\//i, '')
    .replace(/^www\./i, '')
    .replace(/\/+$/, '')
}

/**
 * Seleciona no máximo um repositório e um link de demonstração/API.
 *
 * @param links - Links associados ao projeto.
 * @returns Links principais na ordem repositório e demonstração.
 */
function getPrimaryProjectLinks(
  links: CurriculumDataType['projects'][number]['links'],
) {
  const repository = links.find(
    (link) => link.type === 'GITHUB' || link.type === 'GITLAB',
  )
  const live = links.find(
    (link) => link.type === 'WEBSITE' || link.type === 'OTHER',
  )

  return [repository, live].filter((link) => link !== undefined)
}

/**
 * Renderiza o currículo ATS em PDF com conteúdo localizado e layout compacto.
 *
 * @param locale - Locale ativo (`pt` ou `en`).
 * @param siteUrl - URL base do portfólio, com fallback público aplicado.
 * @param data - Dados buscados para o currículo.
 * @param dictionary - Rótulos e descrições traduzidos.
 * @returns Documento PDF renderizável pelo `@react-pdf/renderer`.
 */
export default function ResumePDF({
  locale,
  siteUrl,
  data,
  dictionary,
}: ResumePDFProps) {
  const {
    profile,
    socialLinks,
    experiences,
    educations,
    skillGroups,
    spokenLanguages,
    projects,
    certifications,
  } = data
  const profileTranslation = profile.translations[0]
  const publicSiteUrl = getPublicSiteUrl(siteUrl)
  const fullExperienceGroups = getFullExperienceGroups(experiences, locale)
  const compactExperienceGroups = getCompactExperienceGroups(experiences)
  const resumeSocialLinks = socialLinks.filter((link) =>
    ['github', 'linkedin'].includes(link.name.toLowerCase()),
  )

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <Text style={styles.name}>{profile.name}</Text>
          <Text style={styles.title}>{profileTranslation.title}</Text>
          <View style={styles.contactRow}>
            <Text>{profileTranslation.locationName}</Text>
            <Text style={styles.separator}>|</Text>
            <Text>{formatPhone(profile.phone)}</Text>
            <Text style={styles.separator}>|</Text>
            <Link src={`mailto:${profile.email}`} style={styles.link}>
              {profile.email}
            </Link>
          </View>
          <View style={styles.contactRow}>
            <Link src={publicSiteUrl} style={styles.link}>
              {dictionary.portfolioLabel}: {getShortUrl(publicSiteUrl)}
            </Link>
            {resumeSocialLinks.map((link) => (
              <Link key={link.id} src={link.url} style={styles.link}>
                {link.name}: {getShortUrl(link.url)}
              </Link>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{dictionary.summaryTitle}</Text>
          {profileTranslation.bio && (
            <Text style={styles.paragraph}>{profileTranslation.bio}</Text>
          )}
          {profileTranslation.objective && (
            <Text style={styles.objective}>
              <Text style={styles.label}>{dictionary.objectiveTitle}: </Text>
              {profileTranslation.objective}
            </Text>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{dictionary.skillsTitle}</Text>
          {skillGroups.map(({ category, skills }) => (
            <View key={category} style={styles.skillRow}>
              <Text style={styles.skillLine}>
                <Text style={styles.skillCategory}>
                  {dictionary.skillCategories[category]}:{' '}
                </Text>
                {skills
                  .map((skill) => skill.translations[0]?.name)
                  .filter(Boolean)
                  .join(', ')}
              </Text>
            </View>
          ))}
        </View>

        {projects.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{dictionary.projectsTitle}</Text>
            {projects.map((project) => {
              const translation = project.translations[0]
              if (!translation) return null

              const summary =
                translation.resumeSummary || translation.description
              const primaryLinks = getPrimaryProjectLinks(project.links)

              return (
                <View key={project.id} style={styles.projectBlock} wrap={false}>
                  <Text style={styles.itemTitle}>{translation.title}</Text>
                  {getDescriptionLines(summary).map((line, index) => (
                    <View key={index} style={styles.bulletPoint}>
                      <Text style={styles.bullet}>•</Text>
                      <Text style={styles.bulletText}>{line}</Text>
                    </View>
                  ))}
                  {primaryLinks.length > 0 && (
                    <Text style={styles.projectLinks}>
                      {primaryLinks.map((link, index) => (
                        <Link key={link.id} src={link.url} style={styles.link}>
                          {getShortUrl(link.url)}
                          {index < primaryLinks.length - 1 ? ' | ' : ''}
                        </Link>
                      ))}
                    </Text>
                  )}
                </View>
              )
            })}
          </View>
        )}

        {experiences.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              {dictionary.experienceTitle}
            </Text>
            {fullExperienceGroups.map((group) => (
              <View
                key={group.experiences[0].id}
                style={styles.experienceGroup}
              >
                <View style={styles.itemHeader}>
                  <Text style={styles.companyTitle}>
                    {group.company}
                  </Text>
                </View>
                {group.experiences.map((experience) => {
                  const translation = getExperienceTranslation(
                    experience,
                    locale,
                  )
                  if (!translation) return null

                  return (
                    <View key={experience.id} style={styles.roleBlock}>
                      <View style={styles.roleHeader}>
                        <Text style={styles.roleTitle}>{translation.role}</Text>
                        <Text style={styles.roleDate}>
                          {getDateRange([experience], locale)}
                        </Text>
                      </View>
                      {getDescriptionLines(translation.description).map(
                        (line, index) => (
                          <View key={index} style={styles.bulletPoint}>
                            <Text style={styles.bullet}>•</Text>
                            <Text style={styles.bulletText}>{line}</Text>
                          </View>
                        ),
                      )}
                    </View>
                  )
                })}
              </View>
            ))}
            {compactExperienceGroups.length > 0 && (
              <View style={styles.compactExperience}>
                <Text style={styles.itemTitle}>
                  {dictionary.previousExperienceTitle}
                </Text>
                {compactExperienceGroups.map((group) => {
                  const companies = [
                    ...new Set(
                      group
                        .map((experience) => getCompanyName(experience, locale))
                        .filter(Boolean),
                    ),
                  ].join(', ')
                  const groupKey = group[0].resumeGroup
                  const description =
                    groupKey === 'web_2017_2020' || groupKey === 'it_2009_2017'
                      ? dictionary.compactExperienceDescriptions[groupKey]
                      : null

                  return (
                    <View
                      key={group[0].resumeGroup ?? group[0].id}
                      style={styles.bulletPoint}
                    >
                      <Text style={styles.bullet}>•</Text>
                      <Text style={styles.bulletText}>
                        {companies} — {getDateRange(group, locale)}
                        {description ? `. ${description}` : ''}
                      </Text>
                    </View>
                  )
                })}
              </View>
            )}
          </View>
        )}

        {educations.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{dictionary.educationTitle}</Text>
            {educations.map((education) => {
              const translation = education.translations[0]
              if (!translation) return null

              const endDate = education.endDate
                ? formatCompactMonthYear(education.endDate, locale)
                : locale === 'pt'
                  ? 'Presente'
                  : 'Present'

              return (
                <View
                  key={education.id}
                  style={styles.educationBlock}
                  wrap={false}
                >
                  <Text style={styles.itemTitle}>{translation.title}</Text>
                  <Text style={styles.metadata}>
                    {translation.institution} |{' '}
                    {formatCompactMonthYear(education.startDate, locale)} –{' '}
                    {endDate}
                  </Text>
                </View>
              )
            })}
          </View>
        )}

        {certifications.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              {dictionary.certificationsTitle}
            </Text>
            {certifications.map((certification) => {
              const translation = certification.translations[0]
              if (!translation) return null

              return (
                <View key={certification.id} style={styles.certificationBlock}>
                  <Text style={styles.itemTitle}>{translation.title}</Text>
                  <Text style={styles.metadata}>
                    {certification.issuer} •{' '}
                    {formatCompactMonthYear(certification.issuedAt, locale)}
                    {certification.workloadHours
                      ? ` • ${certification.workloadHours} ${dictionary.workloadHoursSuffix}`
                      : ''}
                  </Text>
                </View>
              )
            })}
          </View>
        )}

        {spokenLanguages.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{dictionary.languagesTitle}</Text>
            <Text style={styles.paragraph}>
              {spokenLanguages
                .map((language) => {
                  const name = language.translations[0]?.name
                  if (!name) return null

                  const levelLabel = getLanguageLevelLabel(
                    language.level,
                    locale,
                    language.isNative,
                  )
                  return `${name} (${levelLabel})`
                })
                .filter(Boolean)
                .join(' • ')}
            </Text>
          </View>
        )}
      </Page>
    </Document>
  )
}
