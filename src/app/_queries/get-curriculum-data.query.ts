import { SkillCategory } from '@prisma/client'

import { db } from '@/app/_lib/prisma'

const skillCategoryOrder = ['frontend', 'backend', 'data', 'devops'] as const

export async function getCurriculumData(locale: string) {
  const [
    profile,
    socialLinks,
    experiences,
    educations,
    skills,
    spokenLanguages,
    projects,
    certifications,
  ] = await Promise.all([
    db.profile.findFirstOrThrow({
      include: {
        translations: {
          where: {
            locale,
          },
        },
      },
    }),
    db.socialLink.findMany({
      orderBy: {
        order: 'asc',
      },
    }),
    db.experience.findMany({
      where: {
        resumeVisibility: {
          in: ['FULL', 'COMPACT'],
        },
      },
      orderBy: [
        {
          endDate: {
            sort: 'desc',
            nulls: 'first',
          },
        },
        { startDate: 'desc' },
      ],
      include: {
        translations: {
          where: {
            OR: [{ locale }, { language: { isDefault: true } }],
          },
        },
      },
    }),
    db.education.findMany({
      include: {
        translations: {
          where: {
            locale,
          },
        },
      },
      orderBy: {
        startDate: 'desc',
      },
    }),
    db.skill.findMany({
      where: {
        showInResume: true,
        category: {
          in: [
            SkillCategory.FRONTEND,
            SkillCategory.BACKEND,
            SkillCategory.DATA,
            SkillCategory.DEVOPS,
          ],
        },
      },
      include: {
        translations: {
          where: {
            locale,
          },
        },
      },
      orderBy: {
        category: 'asc',
      },
    }),
    db.spokenLanguage.findMany({
      include: {
        translations: {
          where: {
            locale,
          },
        },
      },
      orderBy: {
        order: 'asc',
      },
    }),
    db.project.findMany({
      where: {
        showInResume: true,
      },
      orderBy: {
        resumeOrder: 'asc',
      },
      include: {
        translations: {
          where: {
            locale,
          },
        },
        links: true,
      },
    }),
    db.certification.findMany({
      where: {
        showInResume: true,
      },
      orderBy: {
        order: 'asc',
      },
      include: {
        translations: {
          where: {
            locale,
          },
        },
      },
    }),
  ])

  const skillGroups = skillCategoryOrder.map((category) => ({
    category,
    skills: skills
      .filter((skill) => skill.category.toLowerCase() === category)
      .sort((a, b) =>
        (a.translations[0]?.name || '').localeCompare(
          b.translations[0]?.name || '',
          locale,
        ),
      ),
  }))

  return {
    profile,
    socialLinks,
    experiences,
    educations,
    skillGroups,
    spokenLanguages,
    projects,
    certifications,
  }
}
