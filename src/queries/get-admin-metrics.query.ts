import { db } from '@/lib/prisma'

export async function getAdminMetrics() {
  const [
    projectsCount,
    resumeProjectsCount,
    projectsWithoutGalleryCount,
    skillsCount,
    languagesCount,
    experiencesCount,
    certificationsCount,
    recentProjects,
  ] = await Promise.all([
    db.project.count(),
    db.project.count({ where: { showInResume: true } }),
    db.project.count({ where: { gallery: { none: {} } } }),
    db.skill.count(),
    db.language.count(),
    db.experience.count(),
    db.certification.count(),
    db.project.findMany({
      take: 5,
      orderBy: { updatedAt: 'desc' },
      select: {
        id: true,
        slug: true,
        tier: true,
        showInResume: true,
        updatedAt: true,
        translations: {
          select: { locale: true, title: true },
        },
      },
    }),
  ])

  return {
    projectsCount,
    resumeProjectsCount,
    projectsWithoutGalleryCount,
    skillsCount,
    languagesCount,
    experiencesCount,
    certificationsCount,
    recentProjects,
  }
}
