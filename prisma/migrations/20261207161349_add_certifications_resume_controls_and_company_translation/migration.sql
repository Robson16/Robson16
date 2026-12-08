-- CreateEnum
CREATE TYPE "ResumeVisibility" AS ENUM ('FULL', 'COMPACT', 'HIDDEN');

-- CreateEnum
CREATE TYPE "CertificationType" AS ENUM ('CERTIFICATION', 'TRACK', 'COURSE', 'MODULE', 'EVENT');

-- AlterTable
ALTER TABLE "Experience" ADD COLUMN     "resumeGroup" TEXT,
ADD COLUMN     "resumeVisibility" "ResumeVisibility" NOT NULL DEFAULT 'FULL';

-- AlterTable
ALTER TABLE "ExperienceTranslation" ADD COLUMN     "companyName" TEXT;

-- AlterTable
ALTER TABLE "Project" ADD COLUMN     "resumeOrder" INTEGER,
ADD COLUMN     "showInResume" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "ProjectTranslation" ADD COLUMN     "resumeSummary" TEXT;

-- AlterTable
ALTER TABLE "Skill" ADD COLUMN     "showInResume" BOOLEAN NOT NULL DEFAULT true;

-- CreateTable
CREATE TABLE "Certification" (
    "id" TEXT NOT NULL,
    "issuer" TEXT NOT NULL,
    "type" "CertificationType" NOT NULL DEFAULT 'COURSE',
    "issuedAt" TIMESTAMP(3) NOT NULL,
    "workloadHours" INTEGER,
    "credentialId" TEXT,
    "credentialUrl" TEXT,
    "showInResume" BOOLEAN NOT NULL DEFAULT false,
    "order" INTEGER NOT NULL DEFAULT 0,
    "parentId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Certification_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CertificationTranslation" (
    "id" TEXT NOT NULL,
    "certificationId" TEXT NOT NULL,
    "locale" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,

    CONSTRAINT "CertificationTranslation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CertificationSkill" (
    "certificationId" TEXT NOT NULL,
    "skillId" TEXT NOT NULL,

    CONSTRAINT "CertificationSkill_pkey" PRIMARY KEY ("certificationId","skillId")
);

-- CreateIndex
CREATE INDEX "Certification_parentId_idx" ON "Certification"("parentId");

-- CreateIndex
CREATE INDEX "Certification_showInResume_order_idx" ON "Certification"("showInResume", "order");

-- CreateIndex
CREATE UNIQUE INDEX "CertificationTranslation_certificationId_locale_key" ON "CertificationTranslation"("certificationId", "locale");

-- CreateIndex
CREATE INDEX "Project_showInResume_resumeOrder_idx" ON "Project"("showInResume", "resumeOrder");

-- AddForeignKey
ALTER TABLE "Certification" ADD CONSTRAINT "Certification_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "Certification"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CertificationTranslation" ADD CONSTRAINT "CertificationTranslation_locale_fkey" FOREIGN KEY ("locale") REFERENCES "Language"("code") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CertificationTranslation" ADD CONSTRAINT "CertificationTranslation_certificationId_fkey" FOREIGN KEY ("certificationId") REFERENCES "Certification"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CertificationSkill" ADD CONSTRAINT "CertificationSkill_certificationId_fkey" FOREIGN KEY ("certificationId") REFERENCES "Certification"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CertificationSkill" ADD CONSTRAINT "CertificationSkill_skillId_fkey" FOREIGN KEY ("skillId") REFERENCES "Skill"("id") ON DELETE CASCADE ON UPDATE CASCADE;
