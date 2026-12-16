import type { Metadata } from 'next'

import FeatureForm from '@/components/admin/profile/FeatureForm'
import ProfileForm from '@/components/admin/profile/ProfileForm'
import SocialLinkForm from '@/components/admin/profile/SocialLinkForm'
import SpokenLanguageForm from '@/components/admin/profile/SpokenLanguageForm'
import { db } from '@/lib/prisma'

export const metadata: Metadata = {
  title: 'Profile',
}

export default async function AdminProfilePage() {
  const languages = await db.language.findMany({
    orderBy: {
      isDefault: 'desc',
    },
  })

  const profile = await db.profile.findFirst({
    include: {
      translations: true,
    },
  })

  const features = await db.feature.findMany({
    include: { translations: true },
    orderBy: { order: 'asc' },
  })

  const socialLinks = await db.socialLink.findMany({
    orderBy: {
      order: 'asc',
    },
  })

  const spokenLanguages = await db.spokenLanguage.findMany({
    include: { translations: true },
    orderBy: { order: 'asc' },
  })

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold text-zinc-100">Profile</h2>
      </div>

      <div className="flex flex-col items-center gap-8">
        <ProfileForm languages={languages} initialData={profile} />
        <FeatureForm languages={languages} initialFeatures={features} />
        <SpokenLanguageForm
          languages={languages}
          initialLanguages={spokenLanguages}
        />
        <SocialLinkForm initialSocialLinks={socialLinks} />
      </div>
    </div>
  )
}
