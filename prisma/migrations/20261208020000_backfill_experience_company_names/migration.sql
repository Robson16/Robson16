UPDATE "ExperienceTranslation" AS translation
SET "companyName" = companies."companyName"
FROM (
  VALUES
    ('12f0dc32-fd18-4114-8399-f4dda6033b04', 'Capgemini, GZ Sistemas e outras'),
    ('b3840f79-3780-4c0f-899c-c51bf1bd1456', 'Agência Jundiaí'),
    ('5c88a485-e5c5-4f1c-a001-f1b1685ad531', 'Grupo IV2'),
    ('72a1d8ae-efb4-48dd-a08f-b0b24be0aec5', 'AD-ONE'),
    ('d9efcf4c-a999-4baf-b04f-5026f17ba157', 'Stratesign'),
    ('945fd10e-3f19-49c9-808a-f1c18afb8e71', 'Agência io!'),
    ('2fc14ec3-becc-45da-a01d-5978222fabed', 'Vollup Creative Agency'),
    ('e03324dc-ccc2-4660-8992-d7389eed25f9', 'Agência B&B'),
    ('9aa644ce-4d85-4d34-b3ce-0c7a52227f2e', 'Agência B&B'),
    ('9b76cc38-26d5-4e1e-8640-37929d15885f', 'Atuação Independente'),
    ('752c92b1-89f9-41ef-9621-d2b0d3e7d7c4', 'Siemens Energy')
) AS companies("experienceId", "companyName")
WHERE translation."experienceId" = companies."experienceId"
  AND NULLIF(BTRIM(translation."companyName"), '') IS NULL;
