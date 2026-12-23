export const dynamic = 'force-dynamic'

import { DocumentProps, renderToStream } from '@react-pdf/renderer'
import { NextRequest, NextResponse } from 'next/server'
import { getTranslations } from 'next-intl/server'
import { createElement, ReactElement } from 'react'

import ResumePDF from '@/components/resume/ResumePDF'
import { env } from '@/env'
import { getAdminLanguages } from '@/queries/get-admin-languages.query'
import { getCurriculumData } from '@/queries/get-curriculum-data.query'
import { getDefaultLanguageCode } from '@/utils/get-default-language-code'
import { getPublicSiteUrl } from '@/utils/get-public-site-url'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const requestedLocale = searchParams.get('locale')?.toLowerCase()

    const languages = await getAdminLanguages()

    const fallbackLocale = getDefaultLanguageCode(languages)
    const availableCodes = new Set(languages.map((lang) => lang.code))
    const locale =
      requestedLocale && availableCodes.has(requestedLocale)
        ? requestedLocale
        : fallbackLocale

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

    // Renderiza o componente <ResumePDF /> transformando-o num Stream de dados (Node.js)
    const pdfStream = await renderToStream(
      createElement(ResumePDF, {
        locale,
        siteUrl: getPublicSiteUrl(env.SITE_URL),
        data,
        dictionary,
      }) as unknown as ReactElement<DocumentProps>,
    )

    // Converte o Node.js Stream para um Web ReadableStream
    const webStream = new ReadableStream({
      start(controller) {
        pdfStream.on('data', (chunk) => controller.enqueue(chunk))
        pdfStream.on('end', () => controller.close())
        pdfStream.on('error', (err) => controller.error(err))
      },
    })

    // Devolve a resposta usando o Web Stream correto
    return new NextResponse(webStream, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="Robson-H-Rodrigues-CV-${locale.toUpperCase()}.pdf"`,
        'Cache-Control': 'no-store, max-age=0',
      },
    })
  } catch (error) {
    console.error('Erro ao gerar PDF do currículo:', error)
    return NextResponse.json(
      { error: 'Falha interna ao gerar o currículo.' },
      { status: 500 },
    )
  }
}
