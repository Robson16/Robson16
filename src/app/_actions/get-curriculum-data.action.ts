'use server'

import { db } from '@/app/_lib/prisma'

export async function getCurriculumData(locale: string) {
  const [
    profile,
    features,
    socialLinks,
    experiences,
    educations,
    skills,
    spokenLanguages,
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
    db.feature.findMany({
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
    db.socialLink.findMany({
      orderBy: {
        order: 'asc',
      },
    }),
    db.experience.findMany({
      include: {
        translations: {
          where: {
            locale,
          },
        },
        experienceSkills: {
          where: {
            skill: {
              NOT: {
                category: 'Professional',
              },
            },
          },
          include: {
            skill: {
              include: {
                translations: {
                  where: {
                    locale,
                  },
                },
              },
            },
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
        NOT: {
          category: 'Professional',
        },
      },
      include: {
        translations: {
          where: {
            locale,
          },
        },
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
  ])

  experiences.sort((a, b) => {
    if (!a.endDate && b.endDate) return -1
    if (a.endDate && !b.endDate) return 1
    return new Date(b.startDate).getTime() - new Date(a.startDate).getTime()
  })

  const formattedExperiences = experiences.map((exp) => ({
    ...exp,
    experienceSkills: [...exp.experienceSkills].sort((a, b) => {
      const nameA = a.skill.translations[0]?.name || ''
      const nameB = b.skill.translations[0]?.name || ''
      return nameA.localeCompare(nameB, locale)
    }),
  }))

  const sortedSkills = skills.sort((a, b) => {
    const nameA = a.translations[0]?.name || ''
    const nameB = b.translations[0]?.name || ''
    return nameA.localeCompare(nameB, locale)
  })

  return {
    profile,
    features,
    socialLinks,
    experiences: formattedExperiences,
    educations,
    skills: sortedSkills,
    spokenLanguages,
  }
}
