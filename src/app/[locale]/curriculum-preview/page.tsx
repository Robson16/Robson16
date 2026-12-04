import { getTranslations } from 'next-intl/server'

import { getCurriculumData } from '@/app/_actions/get-curriculum-data.action'
import ResumePDFPreview from '@/app/_components/ResumePDF/Preview'
import { env } from '@/app/env'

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
  }

  return (
    <ResumePDFPreview
      locale={locale}
      siteUrl={env.SITE_URL ?? 'http://localhost:3000'}
      data={data}
      dictionary={dictionary}
    />
  )
}
