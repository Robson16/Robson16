-- CreateEnum
CREATE TYPE "SpokenLanguageLevel" AS ENUM ('A1', 'A2', 'B1', 'B2', 'C1', 'C2');

-- CreateTable
CREATE TABLE "SpokenLanguage" (
    "id" TEXT NOT NULL,
    "level" "SpokenLanguageLevel" NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SpokenLanguage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SpokenLanguageTranslation" (
    "id" TEXT NOT NULL,
    "spokenLanguageId" TEXT NOT NULL,
    "locale" TEXT NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "SpokenLanguageTranslation_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "SpokenLanguageTranslation_spokenLanguageId_locale_key" ON "SpokenLanguageTranslation"("spokenLanguageId", "locale");

-- AddForeignKey
ALTER TABLE "SpokenLanguageTranslation" ADD CONSTRAINT "SpokenLanguageTranslation_locale_fkey" FOREIGN KEY ("locale") REFERENCES "Language"("code") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SpokenLanguageTranslation" ADD CONSTRAINT "SpokenLanguageTranslation_spokenLanguageId_fkey" FOREIGN KEY ("spokenLanguageId") REFERENCES "SpokenLanguage"("id") ON DELETE CASCADE ON UPDATE CASCADE;
