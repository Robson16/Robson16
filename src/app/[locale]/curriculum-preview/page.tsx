import { getTranslations } from 'next-intl/server'

import ResumePDFPreview from '@/components/resume/ResumePDF/Preview'
import { env } from '@/env'
import { getCurriculumData } from '@/queries/get-curriculum-data.query'
import { getPublicSiteUrl } from '@/utils/get-public-site-url'

interface PageProps {
  params: Promise<{ locale: string }>
}

export default async function CVPreviewPage({ params }: PageProps) {
  const { locale } = await params

  const data = await getCurriculumData(locale)

  const t = await getTranslations({ locale, namespace: 'Resume' })

  const dictionary = {
    objectiveTitle: t('objectiveTitle'),
    summaryTitle: t('summaryTitle'),
    experienceTitle: t('experienceTitle'),
    technologiesLabel: t('technologiesLabel'),
    educationTitle: t('educationTitle'),
    skillsTitle: t('skillsTitle'),
    languagesTitle: t('languagesTitle'),
    projectsTitle: t('projectsTitle'),
    certificationsTitle: t('certificationsTitle'),
    previousExperienceTitle: t('previousExperienceTitle'),
    portfolioLabel: t('portfolioLabel'),
    workloadHoursSuffix: t('workloadHoursSuffix'),
    presentLabel: t('presentLabel'),
    compactExperienceDescriptions: {
      web_2017_2020: t('compactExperienceDescriptions.web_2017_2020'),
      it_2009_2017: t('compactExperienceDescriptions.it_2009_2017'),
    },
    skillCategories: {
      frontend: t('skillCategories.frontend'),
      backend: t('skillCategories.backend'),
      data: t('skillCategories.data'),
      devops: t('skillCategories.devops'),
    },
  }

  return (
    <ResumePDFPreview
      locale={locale}
      siteUrl={getPublicSiteUrl(env.SITE_URL)}
      data={data}
      dictionary={dictionary}
    />
  )
}
