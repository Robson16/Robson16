import { setRequestLocale } from 'next-intl/server'

import AboutSection from '@/components/portfolio/AboutSection'
import ContactSection from '@/components/portfolio/ContactSection'
import FeaturedProjectsSection from '@/components/portfolio/FeaturedProjectsSection'
import FeaturesSection from '@/components/portfolio/FeaturesSection'
import Header from '@/components/portfolio/Header'
import HeroSection from '@/components/portfolio/HeroSection'
import PortfolioSection from '@/components/portfolio/PortfolioSection'
import { routing } from '@/i18n/routing'
import { db } from '@/lib/prisma'
import { getHomeData } from '@/queries/get-home-data.query'

interface PageProps {
  params: Promise<{ locale: string }>
}

export const revalidate = 86400

export async function generateStaticParams() {
  try {
    const languages = await db.language.findMany({
      select: { code: true },
    })

    if (languages.length > 0) {
      return languages.map(({ code }) => ({ locale: code }))
    }
  } catch {
    return routing.locales.map((locale) => ({ locale }))
  }

  return routing.locales.map((locale) => ({ locale }))
}

export default async function Home({ params }: PageProps) {
  const { locale } = await params
  setRequestLocale(locale)

  const {
    profileData,
    socialData,
    skillsData,
    featuresData,
    featuredProjects,
    initialPortfolioProjects,
  } = await getHomeData(locale)

  const topSkills = skillsData.map((skill) => ({
    id: skill.id,
    name: skill.translations[0]?.name || 'Unknown',
  }))

  return (
    <>
      <Header />
      <main>
        <HeroSection
          locale={locale}
          profileData={profileData}
          socialData={socialData}
        />
        <AboutSection
          locale={locale}
          profileData={profileData}
          topSkills={topSkills}
        />
        <FeaturesSection locale={locale} featuresData={featuresData} />
        <FeaturedProjectsSection
          locale={locale}
          featuredProjects={featuredProjects}
        />
        <PortfolioSection
          locale={locale}
          initialProjects={initialPortfolioProjects}
        />
        <ContactSection
          locale={locale}
          profileData={profileData}
          socialData={socialData}
        />
      </main>
    </>
  )
}
