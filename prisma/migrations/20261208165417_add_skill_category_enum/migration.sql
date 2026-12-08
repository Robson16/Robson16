CREATE TYPE "SkillCategory" AS ENUM ('FRONTEND', 'BACKEND', 'DATA', 'DEVOPS', 'LEGACY', 'SOFT');

ALTER TABLE "Skill"
  ALTER COLUMN "category" DROP DEFAULT,
  ALTER COLUMN "category" TYPE "SkillCategory" USING (
    CASE LOWER("category")
      WHEN 'frontend' THEN 'FRONTEND'::"SkillCategory"
      WHEN 'backend' THEN 'BACKEND'::"SkillCategory"
      WHEN 'data' THEN 'DATA'::"SkillCategory"
      WHEN 'database' THEN 'DATA'::"SkillCategory"
      WHEN 'devops' THEN 'DEVOPS'::"SkillCategory"
      WHEN 'tools' THEN 'DEVOPS'::"SkillCategory"
      WHEN 'legacy' THEN 'LEGACY'::"SkillCategory"
      WHEN 'soft' THEN 'SOFT'::"SkillCategory"
      WHEN 'professional' THEN 'SOFT'::"SkillCategory"
      ELSE 'FRONTEND'::"SkillCategory"
    END
  ),
  ALTER COLUMN "category" SET DEFAULT 'FRONTEND',
  ALTER COLUMN "category" SET NOT NULL;