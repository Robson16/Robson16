import { readFile } from 'node:fs/promises'

import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3'
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '@prisma/client'
import pg from 'pg'

const connectionString = process.env.DATABASE_URL
const pool = new pg.Pool({ connectionString })
const adapter = new PrismaPg(pool)
const prisma = new PrismaClient({ adapter })
const storage = new S3Client({
  region: 'us-east-1',
  endpoint: process.env.CLOUDFLARE_ENDPOINT,
  credentials: {
    accessKeyId: process.env.CLOUDFLARE_ACCESS_KEY_ID,
    secretAccessKey: process.env.CLOUDFLARE_SECRET_ACCESS_KEY,
  },
  forcePathStyle: true,
})

const dateFields = new Set([
  'createdAt',
  'developedAt',
  'endDate',
  'issuedAt',
  'startDate',
  'updatedAt',
])

function withDateValues(rows) {
  return rows.map((row) =>
    Object.fromEntries(
      Object.entries(row).map(([field, value]) => [
        field,
        dateFields.has(field) && value !== null ? new Date(value) : value,
      ]),
    ),
  )
}

async function createMany(delegate, rows) {
  if (rows.length > 0) {
    await delegate.createMany({ data: withDateValues(rows) })
  }
}

async function uploadSeedAssets(assets) {
  const assetUrls = new Map()
  const publicUrl = new URL(process.env.CLOUDFLARE_PUBLIC_URL)

  for (const asset of assets) {
    if (
      !/^[a-f0-9]{20}\.(png|jpeg)$/.test(asset.file) ||
      asset.key !== `seed-images/${asset.file}`
    ) {
      throw new Error('Invalid image asset metadata in seed-data.json')
    }

    const body = await readFile(
      new URL(`./seed-assets/${asset.file}`, import.meta.url),
    )

    await storage.send(
      new PutObjectCommand({
        Bucket: process.env.CLOUDFLARE_BUCKET_NAME,
        Key: asset.key,
        Body: body,
        ContentType: asset.contentType,
      }),
    )

    const url = new URL(publicUrl)
    url.pathname = `${url.pathname.replace(/\/+$/, '')}/${asset.key}`
    url.search = ''
    url.hash = ''
    assetUrls.set(asset.sourceUrl, url.toString())
  }

  return assetUrls
}

async function main() {
  const fixture = JSON.parse(
    await readFile(new URL('./seed-data.json', import.meta.url), 'utf8'),
  )
  console.log(`📷 Enviando ${fixture.imageAssets.length} imagens do seed...`)
  const assetUrls = await uploadSeedAssets(fixture.imageAssets)
  const profiles = fixture.profiles.map((profile) => {
    if (!profile.avatarUrl) return profile

    const avatarUrl = assetUrls.get(profile.avatarUrl)
    if (!avatarUrl) {
      throw new Error('Missing local seed asset for the profile avatar')
    }

    return { ...profile, avatarUrl }
  })
  const projectImages = fixture.projectImages.map((image) => {
    const url = assetUrls.get(image.url)
    if (!url) {
      throw new Error('Missing local seed asset for a project image')
    }
    return { ...image, url }
  })

  console.log('🌱 Iniciando o seeding dos dados do portfólio...')

  await prisma.$transaction(async (tx) => {
    await tx.experienceProject.deleteMany()
    await tx.projectSkill.deleteMany()
    await tx.experienceSkill.deleteMany()
    await tx.projectLink.deleteMany()
    await tx.projectImage.deleteMany()
    await tx.projectTranslation.deleteMany()
    await tx.experienceTranslation.deleteMany()
    await tx.skillTranslation.deleteMany()
    await tx.educationTranslation.deleteMany()
    await tx.featureTranslation.deleteMany()
    await tx.profileTranslation.deleteMany()
    await tx.spokenLanguageTranslation.deleteMany()
    await tx.certificationSkill.deleteMany()
    await tx.certificationTranslation.deleteMany()

    await tx.project.deleteMany()
    await tx.experience.deleteMany()
    await tx.certification.deleteMany()
    await tx.skill.deleteMany()
    await tx.education.deleteMany()
    await tx.feature.deleteMany()
    await tx.socialLink.deleteMany()
    await tx.profile.deleteMany()
    await tx.language.deleteMany()
    await tx.spokenLanguage.deleteMany()

    await createMany(tx.language, fixture.languages)
    await createMany(tx.profile, profiles)
    await createMany(tx.spokenLanguage, fixture.spokenLanguages)
    await createMany(
      tx.spokenLanguageTranslation,
      fixture.spokenLanguageTranslations,
    )
    await createMany(tx.socialLink, fixture.socialLinks)
    await createMany(tx.education, fixture.educations)
    await createMany(tx.feature, fixture.features)
    await createMany(tx.skill, fixture.skills)
    await createMany(tx.experience, fixture.experiences)
    await createMany(tx.project, fixture.projects)
    await createMany(tx.certification, fixture.certifications)

    await createMany(tx.profileTranslation, fixture.profileTranslations)
    await createMany(tx.educationTranslation, fixture.educationTranslations)
    await createMany(tx.featureTranslation, fixture.featureTranslations)
    await createMany(tx.skillTranslation, fixture.skillTranslations)
    await createMany(tx.experienceTranslation, fixture.experienceTranslations)
    await createMany(tx.projectTranslation, fixture.projectTranslations)
    await createMany(tx.projectImage, projectImages)
    await createMany(tx.projectLink, fixture.projectLinks)
    await createMany(tx.projectSkill, fixture.projectSkills)
    await createMany(tx.experienceSkill, fixture.experienceSkills)
    await createMany(tx.experienceProject, fixture.experienceProjects)
    await createMany(
      tx.certificationTranslation,
      fixture.certificationTranslations,
    )
    await createMany(tx.certificationSkill, fixture.certificationSkills)
  })

  console.log('✅ Seeding dos dados do portfólio concluído.')
}

main()
  .catch((error) => {
    console.error('❌ Erro no seeding:', error)
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
    await pool.end()
    storage.destroy()
  })
