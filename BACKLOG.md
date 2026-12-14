# Backlog do Portfólio (Robson16)

## Epic 1: Tooling, Modernização e Arquitetura Inicial

### Story 1.1: Atualização de Dependências e Motores

- [x] Atualizar engine no `package.json` para Node.js >= 24.
- [x] Atualizar todas as dependências (`dependencies` e `devDependencies`) para as versões mais recentes via `npm-check-updates`.
- [x] Configurar pacote de versionamento semântico automático (`commit-and-tag-version`).

### Story 1.2: Linters e Qualidade de Código

- [x] Revisar e validar o ESLint (Flat Config) e Prettier (`@rocketseat/eslint-config`).
- [x] Garantir que o comando `npm run lint` esteja passando sem erros ou avisos (warnings).
- [x] Garantir que o comando `npm run build` conclua com sucesso (sem falhas de tipagem ou exportação).

### Story 1.3: Limpeza de Dependências e Bibliotecas de UI

- [x] Revisar o uso do HeroUI (antigo NextUI) e remover componentes instalados mas não utilizados.
- [x] Analisar a necessidade do `react-slick` / `slick-carousel` vs bibliotecas mais modernas ou CSS puro.
- [x] Remover pacotes órfãos ou redundantes no `package.json`.

### Story 1.4: Padronização de Componentes

- [x] Padronizar a estrutura de pastas entre `components` e `containers`.
- [x] Garantir o uso correto de `'use client'` apenas onde for estritamente necessário (Framer Motion, eventos de clique, estado local).

### Story 1.5: Internacionalização (i18n)

- [x] Revisar a implementação do `next-intl` para o Next.js 15 (App Router).
- [x] Garantir que o roteamento de locale (`[locale]`) esteja devidamente otimizado para SEO e performance.

### Story 1.6: UI, Temas e Acessibilidade

- [x] Validar suporte a temas (Dark/Light mode) usando `next-themes`.
- [x] Revisar animações do `framer-motion` para não impactar o LCP (Largest Contentful Paint).
- [x] Validar acessibilidade e semântica (tags ARIA, navegação por teclado nos componentes interativos).

---

## Epic 2: Reposicionamento e Nova Arquitetura de Dados ("Show, Don't Tell")

### Story 2.1: Reestruturação da Base de Projetos

- [x] Implementar sistema de "Tiers" (níveis de destaque) no JSON.
- [x] Limpar e reorganizar projetos antigos em uma visualização secundária (Grid/Tabela de Arquivo).

### Story 2.2: Refatoração de Habilidades e Experiências

- [x] Remover o sistema de barras de porcentagem/progresso das tecnologias.
- [x] Vincular as tecnologias (Skills) diretamente aos Projetos em que foram utilizadas.

---

## Epic 3: Perfil Dinâmico, Integrações e Estudos de Caso

### Story 3.1: Modelagem e Administração do Perfil (Settings/Profile)

- [x] Criar o model `Profile` no Prisma (nome, email, telefone, localização, bio).
- [x] Criar o model relacional `SocialLink` (GitHub, LinkedIn, GitLab).
- [x] Criar o model `Education` no Prisma (curso, instituição, datas, descrição) com suporte a traduções.
- [x] Criar as tabelas no painel administrativo (`/admin/profile` e `/admin/education`) para gerenciar esses dados sem tocar em JSON.
- [x] Refatorar a `AboutSection`, `ContactSection`, `Header` para consumirem os dados globais do banco de dados.

### Story 3.2: Mosaico de Contribuições (Hero Section)

- [x] Instalar e configurar a biblioteca `react-activity-calendar`.
- [x] Desenvolver serviço de fetch para consumir a API GraphQL do GitHub (`contributionsCollection`).
- [x] Desenvolver serviço de fetch para consumir a API de Eventos do GitLab.
- [x] Criar função utilitária para mesclar e somar as arrays de contribuições (GitHub + GitLab) por data e renderizar no gráfico customizado.

### Story 3.3: Páginas Internas de Detalhes dos Projetos (Estudo de Caso)

- [x] Criar a rota dinâmica de visualização de projeto (`src/app/[locale]/portfolio/[projectId]/page.tsx`).
- [x] Desenvolver o layout focado em "Estudo de Caso", exibindo o Desafio, a Solução Arquitetural e as Métricas de Impacto (buscados do Prisma).
- [x] Renderizar a galeria completa de imagens do projeto.
- [x] Configurar os links externos para repositórios e deploys com ícones corretos.

### Story 3.4: Timeline de Histórico de Commits (API Externa)

- [x] Criar o componente `<CommitTimeline repoUrl="..." />`.
- [x] Configurar consumo dinâmico da API REST do GitHub (`/repos/{owner}/{repo}/commits`).
- [x] Configurar consumo dinâmico da API REST do GitLab (`/projects/{id}/repository/commits`).
- [x] Renderizar na página de detalhes de cada projeto os últimos commits, provando aderência ao padrão _Conventional Commits_.

---

## Epic 4: Migração de Dados para PostgreSQL (Vercel Postgres)

### Story 4.1: Configuração do Prisma e Banco de Dados

- [x] Instalar o Prisma CLI (`devDependencies`) e o Prisma Client (`dependencies`).
- [x] Inicializar o Prisma (`npx prisma init`) e configurar as variáveis `DATABASE_URL` nos arquivos `.env` e `.env.local`.
- [x] Adicionar os scripts de geração e migração de banco no `package.json` (ex: `"postinstall": "prisma generate"`).

### Story 4.2: Modelagem Relacional ("Show, Don't Tell")

- [x] Modelar a tabela `Project` incluindo os novos campos de Case Study (`tier`, `challenge`, `solution`, `impact`, `githubUrl`, `liveUrl`).
- [x] Modelar a tabela `Experience` (cargos, empresas, datas, descrição).
- [x] Modelar a tabela `Skill` (apenas nome e ícone/categoria, removendo porcentagens).
- [x] Criar as tabelas pivô (N:M) para os relacionamentos:
  - `ProjectSkill`: Para vincular quais tecnologias foram usadas em cada projeto.
  - `ExperienceProject`: Para vincular quais projetos foram desenvolvidos/entregues durante a sua passagem por uma empresa específica.

### Story 4.3: Seeding e Migração dos JSONs

- [x] Criar o arquivo de popular o banco (`prisma/seed.ts`).
- [x] Escrever o script que lê os arquivos `projects.json`, `experiences.json` e `skills.json` atuais e insere os registros no banco de dados, estabelecendo os relacionamentos.
- [x] Rodar a primeira migração (`npx prisma migrate dev`) e o seed para ter a base local pronta com o histórico atual.

### Story 4.4: Refatoração do Consumo de Dados no Next.js

- [x] Criar o arquivo de instância Singleton do Prisma Client (ex: `src/_utils/prisma.ts`) para evitar vazamento de conexões no modo dev.
- [x] Refatorar as actions para validação com zod.

---

## Epic 5: SEO, Roteamento Amigável e Limpeza Final

### Story 5.1: Modelagem e Geração de Slugs

- [x] Adicionar o campo `slug` (@unique) no schema do `Project` e criar a migration.
- [x] Criar um script rápido para gerar e preencher os slugs dos projetos que já existem no banco de dados.

### Story 5.2: Refatoração das Actions e Roteamento

- [x] Atualizar `create-project.action.ts` e `update-project.action.ts` para gerarem o slug automaticamente a partir do título.
- [x] Renomear a pasta de rota pública de `[projectId]` para `[slug]`.
- [x] Atualizar todos os links do portfólio (grids, cards) para apontarem para o `slug` em vez do `id`.

### Story 5.3: Metadados Dinâmicos e SEO

- [x] Implementar a função `generateMetadata` na página de detalhes do projeto para injetar `<title>` e `<meta name="description">` dinamicamente.
- [x] Configurar o OpenGraph (OG) para utilizar a primeira imagem da galeria (capa) como miniatura ao compartilhar o link do projeto.

## Epic 6: Melhorias de Administração e Galeria

### Story 6.1: Redirecionamento após Cadastro

- [x] Redirecionar para a página de edição do registro após salvar um novo registro com sucesso.

### Story 6.2: Paginação das Listas

- [x] Implementar paginação nas listas de registros do painel administrativo.

### Story 6.3: Galeria de Imagens Rotativa

- [ ] Exibir as imagens da galeria em um carrossel rotativo.

### Story 6.4: Métricas do Dashboard Administrativo

- [ ] Substituir os valores provisórios do dashboard por contagens reais de projetos, skills e idiomas.
- [ ] Adicionar atalhos para as principais áreas de gerenciamento do painel.

---

## Epic 7: Analytics e Rastreamento de Eventos (GA4/GTM)

### Story 7.1: Validar Visualizações de Página no Site

- [x] Conferir no Google Tag Manager se a tag do GA4 dispara nas páginas públicas e se o fluxo de dados correto está configurado.
- [x] Habilitar no GA4 a medição de mudanças de página baseadas no histórico do navegador e validar navegações client-side do App Router, incluindo páginas de detalhes dos projetos.
- [x] Testar acessos diretos, navegação entre páginas e troca de idioma (`/pt` e `/en`) com Tag Assistant e DebugView.
- [x] Se o teste mostrar falhas, implementar o envio de `page_view` nas mudanças de rota; manter apenas uma origem de pageviews para evitar eventos duplicados.

### Story 7.2: Excluir Painel Administrativo do GA4

- [x] No Google Tag Manager, impedir que as tags do GA4 disparem nas rotas `/pt/admin/**` e `/en/admin/**`.
- [x] Decidir se a página de login (`/pt/login` e `/en/login`) também deve ser excluída e configurar a mesma regra caso não deva ser rastreada.
- [x] Publicar a versão do container e validar no Tag Assistant que páginas administrativas e de login não enviam eventos ao GA4.

### Story 7.3: Instrumentar Eventos de Interesse no Código

- [x] Definir uma convenção de nomes e parâmetros para eventos personalizados enviados à `dataLayer`, sem incluir dados pessoais.
- [x] Enviar evento ao abrir um estudo de caso, incluindo o slug do projeto.
- [x] Enviar eventos ao clicar em links externos de projeto e em formas de contato, incluindo o tipo de link ou canal utilizado.
- [x] Instrumentar downloads de documentos do portfólio, se aplicável, sem duplicar os eventos já coletados pela medição otimizada do GA4.

### Story 7.4: Configurar e Validar Eventos no GTM/GA4

- [x] Criar no Google Tag Manager os acionadores e tags GA4 para os eventos personalizados definidos na Story 7.3.
- [x] Testar os eventos no modo Preview do GTM e no DebugView do GA4, conferindo nomes, parâmetros e ausência de duplicidade.
- [x] Publicar o container e confirmar que os eventos aparecem nos relatórios do GA4 após o processamento dos dados.

---

## Epic 8: Performance de SSR e Acesso ao Banco de Dados

### Story 8.1: Reduzir Consultas Repetidas na Página Inicial

- [x] Buscar os dados do perfil uma única vez na página inicial e reutilizá-los nas seções Hero, About e Contact.
- [x] Buscar os links sociais uma única vez na página inicial e reutilizá-los nas seções Hero e Contact.
- [x] Reutilizar os projetos já carregados para o portfólio ao selecionar o projeto em destaque, removendo a consulta aleatória e a busca adicional no banco.

### Story 8.2: Carregar Projetos do Portfólio Sob Demanda

- [x] Limitar a consulta inicial do portfólio aos primeiros projetos exibidos.
- [x] Implementar carregamento paginado dos projetos restantes ao solicitar mais itens, evitando enviar todos os projetos e suas relações no SSR inicial.

### Story 8.3: Evitar Busca Duplicada na Página de Projeto

- [x] Compartilhar a leitura do projeto entre a página de detalhes e `generateMetadata` com memoização por requisição, avaliando o custo de carregar relações que os metadados não utilizam.
- [x] Validar a redução de consultas e o impacto no tempo de SSR após as otimizações.

---

## Epic 9: Geração de Currículo, Feedback Visual e Experiências

### Story 9.1: Feedback Visual e de Ações na Administração

- [x] Adicionar indicador de carregamento (feedback visual) no botão de download do currículo, informando o usuário durante o processo de geração do PDF.
- [x] Implementar mensagens e alertas de feedback claro ao salvar uma nova experiência profissional no painel administrativo.
- [x] Revisar e padronizar o comportamento de feedback de sucesso/erro ao adicionar e editar registros nos demais recursos do painel (Perfil, Educação, Projetos).

### Story 9.2: Aprimoramento da Descrição de Experiência

- [x] Ajustar o campo de texto/editor da descrição de experiências profissionais para suportar marcações ou blocos que reflitam fielmente quebras de linha e listas com marcadores, aproximando a visualização em tela do formato renderizado no PDF.

### Story 9.3: Otimização do Resumo Profissional e Bio

- [x] Estudar a viabilidade técnica e arquitetural de mesclar os campos de competências do perfil com a descrição da `bio` para alimentar automaticamente o resumo profissional consolidado do PDF e do site.

### Story 9.4: Competências Técnicas e Idiomas no Perfil e PDF

- [x] Modelar e implementar a gestão de Idiomas conhecidos no banco de dados e adicioná-los à tela de perfil no Admin.
- [x] Estabelecer o relacionamento entre as tecnologias (Skills) e as Experiências Profissionais no painel administrativo.
- [x] Integrar os dados de Idiomas no gerador de currículo (@react-pdf/renderer).
- [x] Exibir no currículo as Skills relacionadas a cada Experiência.

### Story 9.5: Tradução Opcional de Empresa nas Experiências

- [x] Adicionar o campo opcional `companyName` no schema da tabela de tradução de Experiências (ex: `ExperienceTranslation`) no Prisma e aplicar a migration.
- [x] Atualizar o formulário de Experiências no painel administrativo para incluir o campo de nome da empresa por idioma (com fallback visual para o idioma padrão).
- [x] Ajustar a geração do PDF e a listagem no site para renderizarem o nome da empresa traduzido, usando o idioma padrão caso a tradução esteja vazia.

### Story 9.6: Administração de Skills para Currículo ATS

- [x] Atualizar os formulários de criação e edição de skills para permitir definir categoria (`frontend`, `backend`, `data`, `devops`, `legacy` ou `soft`) e visibilidade no currículo.
- [x] Validar e persistir esses campos nas actions, mantendo valores padrão claros para novos registros.
- [x] Exibir categoria e visibilidade nas listas administrativas e permitir identificar rapidamente skills incluídas no currículo.

### Story 9.7: Administração de Projetos em Destaque no Currículo

- [x] Atualizar os formulários de projetos para controlar `showInResume` e `resumeOrder`.
- [x] Adicionar o resumo ATS `resumeSummary` por idioma, mantendo-o opcional e com fallback para a descrição do projeto.
- [x] Atualizar as actions e a lista administrativa para salvar, ordenar e identificar os projetos selecionados para o currículo.

### Story 9.8: Controles ATS nas Experiências Profissionais

- [x] Atualizar o formulário de experiências para administrar `resumeVisibility` (`FULL`, `COMPACT` ou `HIDDEN`) e `resumeGroup`.
- [x] Validar e persistir os controles nas actions de criação e edição, incluindo valores padrão para novas experiências.
- [x] Exibir visibilidade e agrupamento na lista administrativa para facilitar a revisão do conteúdo do currículo.

### Story 9.9: Administração de Certificações e Cursos

- [x] Criar uma área administrativa com listagem, criação, edição e exclusão de certificações e cursos.
- [x] Administrar emissor, tipo, data, carga horária, credenciais, ordem e visibilidade no currículo.
- [x] Gerenciar traduções por idioma, skills relacionadas e hierarquia opcional entre formações e módulos.
- [x] Validar os dados nas actions e apresentar feedback de sucesso e erro no painel.

---

## Epic 10: Importação e Exportação de Dados (Backup/Migração)

### Story 10.1: Exportação de Backup (Download)

- [ ] Desenvolver um endpoint administrativo protegido para buscar todas as entidades do banco (Perfil, Projetos, Experiências, Educação, Skills).
- [ ] Implementar a funcionalidade no painel Admin para baixar esse consolidado completo em formato `.json`.
- [ ] Estudar a viabilidade e implementar conversores para baixar relatórios isolados em `.csv` (ex: apenas a lista de projetos ou experiências) para leitura em planilhas.

### Story 10.2: Importação e Restauração de Dados (Upload)

- [ ] Criar uma interface no painel administrativo com suporte a _drag and drop_ para envio de arquivos de backup (`.json` e/ou `.csv`).
- [ ] Desenvolver a lógica de _parser_ e validação estrutural (Zod) para garantir que o arquivo enviado tem o formato correto antes de processar.
- [ ] Implementar o script de inserção/atualização via Prisma (`upsert`), restaurando os registros no banco de dados sem quebrar os relacionamentos e evitando duplicações.

## Epic 11: Arquitetura v3.0, Schemas Compartilhados e Padronização de UI

### Story 11.1: Reestruturação de Diretórios (`src/`) e Remoção de Prefixos `_`

- [x] Mover `actions`, `components`, `data`, `hooks`, `i18n`, `lib`, `queries`, `services`, `types` e `utils` de `src/app/` para a raiz de `src/`, mantendo em `src/app/` apenas rotas, layouts e Route Handlers.
- [x] Reorganizar `src/components/` por contexto de uso (`admin/`, `portfolio/`, `resume/` e `ui/`).
- [x] Atualizar todos os imports absolutos (`@/...`) e scripts auxiliares (`scripts/`, `prisma/`, `next.config.mjs`).
- [x] Validar integridade da aplicação com `npm run typecheck`, `npm run lint` e `npm run build`.

### Story 11.2: Centralização de Schemas de Validação (`src/schemas/`)

- [x] Extrair os schemas Zod de dentro das Server Actions para arquivos dedicados por domínio em `src/schemas/` (`project.schema.ts`, `experience.schema.ts`, `certification.schema.ts`, `skill.schema.ts`, `education.schema.ts`, `profile.schema.ts` e `language.schema.ts`).
- [x] Exportar os tipos inferidos (`z.infer`) para reutilização entre formulários, Server Actions e a futura importação de backup (Epic 10).

### Story 11.3: Padronização de Tabelas Administrativas com TanStack Table

- [x] Instalar `@tanstack/react-table` e criar o componente genérico reutilizável `src/components/ui/DataTable.tsx` com ordenação, busca e paginação integradas (atendendo também aos requisitos da Story 6.2).
- [x] Migrar as listagens administrativas (`ProjectsTable`, `ExperiencesTable`, `CertificationsTable`, `SkillsTable`, `EducationTable` e `LanguagesTable`) para definições declarativas de colunas (`ColumnDef`).

### Story 11.4: Migração de Formulários Administrativos para React Hook Form

- [ ] Instalar `react-hook-form` e `@hookform/resolvers` (compatível com Zod v4).
- [ ] Criar wrappers/componentes base de campo com exibição padronizada de erros de validação inline.
- [ ] Migrar os formulários simples (`SkillForm`, `LanguageForm`, `EducationForm` e formulários de Perfil) para `useForm` com `zodResolver`.
- [ ] Migrar os formulários complexos com arrays dinâmicos (`ExperienceForm`, `CertificationForm` e `ProjectForm`) utilizando `useFieldArray` e validando os dados antes de disparar uploads para o Cloudflare R2.

### Story 11.5: Documentação e Release v3.0.0

- [ ] Atualizar o `README.md` com o posicionamento de perfil GitHub e a documentação da nova arquitetura do portfólio.
- [ ] Executar a suite completa de verificação (`typecheck`, `lint`, `format:check` e `build`) e publicar a release `v3.0.0`.
