import { Document, Font, Link, Page, Text, View } from '@react-pdf/renderer'

import { getCurriculumData } from '@/app/_actions/get-curriculum-data.action'
import { formatMonthYear } from '@/app/_utils/format-date'
import { formatPhone } from '@/app/_utils/format-phone'
import { getLanguageLevelLabel } from '@/app/_utils/get-language-level-label'

import { styles } from './styles'

Font.registerHyphenationCallback((word) => [word])

type CurriculumDataType = Awaited<ReturnType<typeof getCurriculumData>>

interface ResumePDFProps {
  locale: string
  siteUrl: string
  data: CurriculumDataType
  dictionary: {
    objectiveTitle: string
    summaryTitle: string
    experienceTitle: string
    technologiesLabel: string
    educationTitle: string
    skillsTitle: string
    languagesTitle: string
  }
}

const companyTranslations: Record<string, string> = {
  'Atuação Autônoma / Projetos': 'Independent Contractor / Freelance Projects',
  'Capgemini, GZ Sistemas, MEQSO Group e outras':
    'Capgemini, GZ Sistemas, MEQSO Group, and others',
}

export default function ResumePDF({
  locale,
  siteUrl,
  data,
  dictionary,
}: ResumePDFProps) {
  const {
    profile,
    features,
    socialLinks,
    experiences,
    educations,
    skills,
    spokenLanguages,
  } = data
  const profileTranslation = profile.translations[0]

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* CABEÇALHO */}
        <View style={styles.header}>
          <Text style={styles.name}>{profile.name}</Text>
          <Text style={styles.title}>{profileTranslation.title}</Text>
          <View style={styles.contactRow}>
            <Text>{profileTranslation.locationName} |</Text>
            <Link
              src={`mailto:${profile.email}`}
              style={{ color: '#111827', textDecoration: 'none' }}
            >
              <Text>{profile.email} |</Text>
            </Link>
            <Link
              src={siteUrl}
              style={{ color: '#111827', textDecoration: 'none' }}
            >
              <Text>{siteUrl.replace(/^https?:\/\//, '')} |</Text>
            </Link>
            <Text>{formatPhone(profile.phone)} |</Text>
            {socialLinks.map((link, index) => (
              <Link
                key={link.id}
                src={link.url}
                style={{ color: '#111827', textDecoration: 'none' }}
              >
                <Text>
                  {link.url.replace('https://', '')}{' '}
                  {index < socialLinks.length - 1 ? '|' : ''}
                </Text>
              </Link>
            ))}
          </View>
        </View>

        {/* OBJETIVO */}
        <View style={styles.section} wrap={false}>
          <Text style={styles.sectionTitle}>{dictionary.objectiveTitle}</Text>
          <Text style={styles.text}>{profileTranslation.objective}</Text>
        </View>

        {/* RESUMO PROFISSIONAL */}
        <View style={styles.section} wrap={false}>
          <Text style={styles.sectionTitle}>{dictionary.summaryTitle}</Text>
          <Text style={styles.text}>{profileTranslation.bio}</Text>

          {features.length > 0 && (
            <View style={styles.summaryList}>
              {features.map((feature) => {
                const featureTrans = feature.translations[0]
                if (!featureTrans) return null

                return (
                  <View key={feature.id} style={styles.bulletPoint}>
                    <Text style={styles.bullet}>•</Text>
                    <Text style={styles.bulletText}>
                      <Text style={styles.bulletTitle}>
                        {featureTrans.title}:{' '}
                      </Text>
                      {featureTrans.description}
                    </Text>
                  </View>
                )
              })}
            </View>
          )}
        </View>

        {skills.length > 0 && (
          <View style={styles.section} wrap={false}>
            <Text style={styles.sectionTitle}>{dictionary.skillsTitle}</Text>
            <Text style={styles.text}>
              {skills
                .map((skill) => skill.translations[0]?.name)
                .filter(Boolean)
                .join(' • ')}
            </Text>
          </View>
        )}

        {spokenLanguages.length > 0 && (
          <View style={styles.section} wrap={false}>
            <Text style={styles.sectionTitle}>{dictionary.languagesTitle}</Text>
            <Text style={styles.text}>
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

        {/* EXPERIÊNCIA PROFISSIONAL */}
        <View style={styles.section}>
          {experiences.length === 0 && (
            <Text style={styles.sectionTitle}>
              {dictionary.experienceTitle}
            </Text>
          )}
          {experiences.map((exp, index) => {
            const expTrans = exp.translations[0]
            const endDate = exp.endDate
              ? formatMonthYear(exp.endDate, locale)
              : locale === 'pt'
                ? 'Presente'
                : 'Present'
            const dateRange = `${formatMonthYear(exp.startDate, locale)} - ${endDate}`
            return (
              <View key={exp.id} style={styles.itemBlock} wrap={false}>
                {index === 0 && (
                  <Text style={styles.sectionTitle}>
                    {dictionary.experienceTitle}
                  </Text>
                )}
                <View style={styles.itemHeader}>
                  <View style={styles.itemTitleContainer}>
                    <Text style={styles.roleTitle}>{expTrans.role}</Text>
                    <Text style={styles.companyTitle}>
                      {locale === 'en'
                        ? (companyTranslations[exp.company] ?? exp.company)
                        : exp.company}
                    </Text>
                  </View>
                  <Text style={styles.itemDate}>{dateRange}</Text>
                </View>
                {expTrans.description
                  .split('\n')
                  .filter((line: string) => line.trim())
                  .map((line: string, i: number) => (
                    <View key={i} style={styles.bulletPoint}>
                      <Text style={styles.bullet}>•</Text>
                      <Text style={styles.bulletText}>
                        {line.replace(/^[-•]\s*/, '')}
                      </Text>
                    </View>
                  ))}
                {exp.experienceSkills.length > 0 && (
                  <Text style={styles.expTechLine}>
                    <Text style={styles.expTechLabel}>
                      {dictionary.technologiesLabel}:{' '}
                    </Text>
                    {exp.experienceSkills
                      .map((expSkill) => expSkill.skill.translations[0].name)
                      .filter(Boolean)
                      .join(', ')}
                  </Text>
                )}
              </View>
            )
          })}
        </View>

        {/* FORMAÇÃO E CURSOS */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{dictionary.educationTitle}</Text>
          {educations.map((edu) => {
            const eduTrans = edu.translations[0]
            const endDate = edu.endDate
              ? formatMonthYear(edu.endDate, locale)
              : locale === 'pt'
                ? 'Presente'
                : 'Present'
            const dateRange = `${formatMonthYear(edu.startDate, locale)} - ${endDate}`
            return (
              <View key={edu.id} style={styles.itemBlock} wrap={false}>
                <View style={styles.itemHeader}>
                  <View style={styles.itemTitleContainer}>
                    <Text style={styles.roleTitle}>{eduTrans.title}</Text>
                    <Text style={styles.companyTitle}>
                      {eduTrans.institution}
                    </Text>
                  </View>

                  <Text style={styles.itemDate}>{dateRange}</Text>
                </View>
                {eduTrans.description && (
                  <Text style={styles.text}>{eduTrans.description}</Text>
                )}
              </View>
            )
          })}
        </View>
      </Page>
    </Document>
  )
}
