ALTER TABLE "SpokenLanguage"
ADD COLUMN "isNative" BOOLEAN NOT NULL DEFAULT false;

UPDATE "SpokenLanguage" AS spoken_language
SET "isNative" = true
WHERE EXISTS (
  SELECT 1
  FROM "SpokenLanguageTranslation" AS translation
  WHERE translation."spokenLanguageId" = spoken_language."id"
    AND translation."locale" = 'pt'
    AND translation."name" = 'Português'
);
