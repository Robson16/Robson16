# Changelog

All notable changes to this project will be documented in this file. See [commit-and-tag-version](https://github.com/absolute-version/commit-and-tag-version) for commit guidelines.

## [3.1.0](https://github.com/Robson16/Robson16/compare/v2.10.0...v3.1.0) (2026-12-21)

### Features

- **admin:** add form wrappers and migrate LanguageForm to React Hook Form ([8ee5f94](https://github.com/Robson16/Robson16/commit/8ee5f9417a1751664c9a79a5d515ab03959e8e05))
- **admin:** enhance dashboard metrics and navigation ([6ac2603](https://github.com/Robson16/Robson16/commit/6ac2603f3dccdab882aa69c199ccff4a967a8e11))
- **admin:** migrate CertificationForm to React Hook Form and controlled SkillsSelector ([836eded](https://github.com/Robson16/Robson16/commit/836eded949539d7bc9129d5daa32cb5630ad354e))
- **admin:** migrate FeatureForm and enforce default translation validation ([ec532fe](https://github.com/Robson16/Robson16/commit/ec532fe07a8b139566f559dbc16bcadc2a609516))
- **admin:** migrate ProfileForm and SocialLinkForm to React Hook Form ([e2f7ea7](https://github.com/Robson16/Robson16/commit/e2f7ea7b608eb1ad5ec8196b3f8dd9dd21f865d5))
- **admin:** migrate SkillForm and EducationForm to React Hook Form ([3a056c5](https://github.com/Robson16/Robson16/commit/3a056c5d30911a6df3812e6c9a7bbd8158a5b307))
- **admin:** migrate SpokenLanguageForm to React Hook Form ([8f41c50](https://github.com/Robson16/Robson16/commit/8f41c509ccea0c862c8ac96014393841b0ad34fe))
- **admin:** standardize admin tables with TanStack Table DataTable ([a8a2ae0](https://github.com/Robson16/Robson16/commit/a8a2ae0ce1a8392066068f3cbb83fd94aca31193))
- **portfolio:** implement rotating project gallery lightbox ([a3b9fd0](https://github.com/Robson16/Robson16/commit/a3b9fd0790950e596e007d224da150eca02b789b))

### Bug Fixes

- **seed:** increase transaction timeout for remote database seeding ([edd19f7](https://github.com/Robson16/Robson16/commit/edd19f74f00a118dd487ba695db9171a591215fc))

## [3.0.0](https://github.com/Robson16/Robson16/compare/v2.10.0...v3.0.0) (2026-12-18)

### Features

- **admin:** add form wrappers and migrate LanguageForm to React Hook Form ([8ee5f94](https://github.com/Robson16/Robson16/commit/8ee5f9417a1751664c9a79a5d515ab03959e8e05))
- **admin:** migrate CertificationForm to React Hook Form and controlled SkillsSelector ([836eded](https://github.com/Robson16/Robson16/commit/836eded949539d7bc9129d5daa32cb5630ad354e))
- **admin:** migrate FeatureForm and enforce default translation validation ([ec532fe](https://github.com/Robson16/Robson16/commit/ec532fe07a8b139566f559dbc16bcadc2a609516))
- **admin:** migrate ProfileForm and SocialLinkForm to React Hook Form ([e2f7ea7](https://github.com/Robson16/Robson16/commit/e2f7ea7b608eb1ad5ec8196b3f8dd9dd21f865d5))
- **admin:** migrate SkillForm and EducationForm to React Hook Form ([3a056c5](https://github.com/Robson16/Robson16/commit/3a056c5d30911a6df3812e6c9a7bbd8158a5b307))
- **admin:** migrate SpokenLanguageForm to React Hook Form ([8f41c50](https://github.com/Robson16/Robson16/commit/8f41c509ccea0c862c8ac96014393841b0ad34fe))
- **admin:** standardize admin tables with TanStack Table DataTable ([a8a2ae0](https://github.com/Robson16/Robson16/commit/a8a2ae0ce1a8392066068f3cbb83fd94aca31193))

### Bug Fixes

- **seed:** increase transaction timeout for remote database seeding ([edd19f7](https://github.com/Robson16/Robson16/commit/edd19f74f00a118dd487ba695db9171a591215fc))

## [2.10.0](https://github.com/Robson16/Robson16/compare/v2.9.0...v2.10.0) (2026-12-11)

### Features

- **admin,certifications:** add certifications and courses management ([cad8b64](https://github.com/Robson16/Robson16/commit/cad8b642f66ba847fb8e5fc3ba34a9f129f917c2))
- **admin,experiences:** add ATS resume visibility and grouping controls ([021400e](https://github.com/Robson16/Robson16/commit/021400e4dd3228bd544ae4e6e2d1d135c0bb7cbd))
- **admin,projects:** add ATS resume visibility, ordering, and summary controls ([ac3b93c](https://github.com/Robson16/Robson16/commit/ac3b93c48fd859fc4c8f6cfe2cd488badb48960b))
- **admin,resume:** link skills to experiences and refine PDF and admin UX ([3ee87ec](https://github.com/Robson16/Robson16/commit/3ee87ec9627e9de1e831c0ec861d4025a99efca4))
- **admin,skills:** add SkillCategory enum and resume visibility controls ([9984be6](https://github.com/Robson16/Robson16/commit/9984be60aa17cea2c0895edb098cd446b3861c7c))
- generate ATS-friendly bilingual curriculum ([4dc6a8e](https://github.com/Robson16/Robson16/commit/4dc6a8e8e936f9eaa102f4d7e88dca381242b2e5))
- improve curriculum PDF details ([7faf0e7](https://github.com/Robson16/Robson16/commit/7faf0e7ccbc709e0496c61cc1aa576bc0c139943))
- manage translated experience company names ([1a2241e](https://github.com/Robson16/Robson16/commit/1a2241e7cfd3d237f34498153cf0b085371217a5))
- persist native language flag ([1bd3f7a](https://github.com/Robson16/Robson16/commit/1bd3f7a20a63109a66866fdf46678e91a8e00e3b))
- **profile:** add spoken languages to admin and resume ([b0ccade](https://github.com/Robson16/Robson16/commit/b0ccade486fafebebe5c9c88e3e41d4028680ffd))

### Bug Fixes

- **auth:** restore GitHub OAuth callback ([5ccf914](https://github.com/Robson16/Robson16/commit/5ccf914293ebe552cc0ea58d46faa967df1f3162))

## [2.9.0](https://github.com/Robson16/Robson16/compare/v2.8.1...v2.9.0) (2026-12-02)

### Features

- **admin:** add clear experience save feedback ([2ec8835](https://github.com/Robson16/Robson16/commit/2ec8835212e383a3c77f250471041e497b29e8ef))
- **admin:** standardize profile education and project feedback ([924f042](https://github.com/Robson16/Robson16/commit/924f04233f44b7ac1038b2b93a7aa8cb45245ee7))
- **curriculum:** enrich PDF resume with features, technical skills, and ATS formatting ([10deab0](https://github.com/Robson16/Robson16/commit/10deab0e82d0721aae42584e4292cba6488d40a7))
- resume download visual feedback ([e8fe440](https://github.com/Robson16/Robson16/commit/e8fe4406920f09ce389482ed4cac64e923c20e2a))

### Bug Fixes

- **auth:** protect admin routes and mutations ([cc99a60](https://github.com/Robson16/Robson16/commit/cc99a6025ee7bf44e1c62cfb416a9726caae92d0))

## [2.8.1](https://github.com/Robson16/Robson16/compare/v2.8.0...v2.8.1) (2026-12-01)

### Bug Fixes

- **gitlab:** fall back to public API requests when token returns 401 ([5f9f100](https://github.com/Robson16/Robson16/commit/5f9f100cc5c27962e40964a714de66ba4208701d))
- **portfolio:** update project placeholder image fallback ([852c343](https://github.com/Robson16/Robson16/commit/852c3434314ffa72d4b531ee686868f4c6da826d))

## [2.8.0](https://github.com/Robson16/Robson16/compare/v2.6.0...v2.8.0) (2026-11-23)

### Features

- **curriculum:** implements a dynamic ATS-friendly PDF generator and real-time preview. ([98be7d8](https://github.com/Robson16/Robson16/commit/98be7d84c04be09a9d155bb9a010e72363f87608))
- **portfolio:** load projects on demand with pagination ([31c61fe](https://github.com/Robson16/Robson16/commit/31c61fee479ed8de02beaa687d261c273fe2dc74))
- **ssg:** enable static generation for public pages and fix next-intl headers ([3e2d8fc](https://github.com/Robson16/Robson16/commit/3e2d8fc6d132fedcd5cee392c3832c7e9c8199a3))

## [2.7.0](https://github.com/Robson16/Robson16/compare/v2.6.0...v2.7.0) (2026-10-16)

### Features

- **portfolio:** load projects on demand with pagination ([31c61fe](https://github.com/Robson16/Robson16/commit/31c61fee479ed8de02beaa687d261c273fe2dc74))

## [2.6.0](https://github.com/Robson16/Robson16/compare/v2.5.0...v2.6.0) (2026-10-14)

### Features

- add project timeline section ([d97864e](https://github.com/Robson16/Robson16/commit/d97864ef754f21e98bf625ed531930634f7f743f))
- add slug field for the project schema ([c267583](https://github.com/Robson16/Robson16/commit/c2675834af6c0e32305eeb8a04d677a4d479b71d))
- **admin:** add logout and home navigation ([f1ceb1c](https://github.com/Robson16/Robson16/commit/f1ceb1c3e359d4cdeddea39f359b1693b71d8ea5))
- **admin:** add recording of project development dates ([7888577](https://github.com/Robson16/Robson16/commit/7888577ce77fa58d1470d13f1634ab47dcebebbb))
- **admin:** redirecting to editing after registration ([aef172d](https://github.com/Robson16/Robson16/commit/aef172d24be8d82853b06b3be7a0dae9a56b696e))
- **analytics:** implement GA4 tracking and exclude admin routes ([0a11795](https://github.com/Robson16/Robson16/commit/0a11795d8c8dc3188c2547e47d88c3c6f2a1713a))
- enrich project details and portfolio cards ([06597c6](https://github.com/Robson16/Robson16/commit/06597c6fe5c57e9f1e8b501dfcb2c46e30f40af1))
- ordening projects by develope date ([9c951d0](https://github.com/Robson16/Robson16/commit/9c951d0dcb52e0f3642fa092318e92e8b265a5e7))
- **portfolio:** use project slugs in public routes ([5c74e45](https://github.com/Robson16/Robson16/commit/5c74e45e388f057b881777f0faea641c896cb402))
- **projects:** display development date on project pages ([84fede7](https://github.com/Robson16/Robson16/commit/84fede75ea0d398ee857668a8551d9e7a2572a89))
- **seo:** add dynamic project metadata and Open Graph ([1d1d41d](https://github.com/Robson16/Robson16/commit/1d1d41d238a6a14d4fbbde00c818d695bf5556a3))
- **ui:** replace portfolio modal with direct case study link and add development date badge ([be6ed70](https://github.com/Robson16/Robson16/commit/be6ed70b912b94c3931218816332c85a835e0cb4))

### Bug Fixes

- **admin:** resolve TypeScript type mismatch for developedAt date field ([36568db](https://github.com/Robson16/Robson16/commit/36568db568fb84f34d2a5f590c1d0f75c43ca47a))
- **projects:** corrects the default value of the link type ([dcbe3b7](https://github.com/Robson16/Robson16/commit/dcbe3b7f6cd0807b9f5d76b3ad8dce349ba20711))
- **projects:** generate slug from default-language title ([50f0092](https://github.com/Robson16/Robson16/commit/50f00921293c25e34424968356469a06a6033306))

## [2.5.0](https://github.com/Robson16/Robson16/compare/v2.4.0...v2.5.0) (2026-10-03)

### Features

- **admin:** display current image thumbnails in project edit form ([588a7a2](https://github.com/Robson16/Robson16/commit/588a7a2a820006f44be1bddeba89ffdc149fa4d8))
- **projects:** complete case study detail pages ([34c87c7](https://github.com/Robson16/Robson16/commit/34c87c71a7929b50d31634969006ab08c50a0b02))
- validate server action inputs with Zod ([8851ee8](https://github.com/Robson16/Robson16/commit/8851ee8880e870c2c715426d199182252f682730))

## [2.4.0](https://github.com/Robson16/Robson16/compare/v2.3.0...v2.4.0) (2026-09-30)

### Features

- **epic-3:** setup project details page and refine navigation ([fbdfab6](https://github.com/Robson16/Robson16/commit/fbdfab693943a6a44acd2de150f13a7a2b48a225))
- limit and randomizing featured project ([20a5e49](https://github.com/Robson16/Robson16/commit/20a5e49dd8d2f80b899b69ee4628d881dfb227ef))
- reusable platform icon component ([1ec6731](https://github.com/Robson16/Robson16/commit/1ec6731faf0e5b5c791827add77ae45f4afed259))

### Bug Fixes

- **actions:** implement Zod validation for project creation and update ([fca164d](https://github.com/Robson16/Robson16/commit/fca164d4a4bf91c3ddf39a822f22367d4dd74a5e))
- event type for GitLab events. ([10a4b19](https://github.com/Robson16/Robson16/commit/10a4b196af2d11a143df17529a8fe5f1c0cfb741))
- **projects:** project image sizes and proportions ([4bc3074](https://github.com/Robson16/Robson16/commit/4bc307452a15daea39999daf1333566dd65c5510))

## [2.3.0](https://github.com/Robson16/Robson16/compare/v2.2.0...v2.3.0) (2026-09-28)

### Features

- **epic-3:** implement combined contributions calendar ([f9ba3ee](https://github.com/Robson16/Robson16/commit/f9ba3eec1bddb349305e578eac201d25f1778098))
- **i18n:** add translations for contributions calendar ([fbfe76a](https://github.com/Robson16/Robson16/commit/fbfe76a86b40e893381095270d8946c248b8b115))

## [2.2.0](https://github.com/Robson16/Robson16/compare/v2.1.0...v2.2.0) (2026-09-28)

### Features

- **admin:** add social link icon and make editable ([831e2c1](https://github.com/Robson16/Robson16/commit/831e2c14826540e4060c25b67f193d90ef791673))
- **admin:** create feature management form in profile settings ([d7f857d](https://github.com/Robson16/Robson16/commit/d7f857d94870b34842719cca178277972db0da7c))
- **admin:** create server actions for educations CRUD ([29796fc](https://github.com/Robson16/Robson16/commit/29796fc5e221d7891bd5c728c5b7c7e9acedd42f))
- **admin:** create server actions for features CRUD ([129c43f](https://github.com/Robson16/Robson16/commit/129c43f01b4bc451ebc5f1e25621fc664ec593d8))
- **admin:** implement dynamic profile and social links management ([810ea01](https://github.com/Robson16/Robson16/commit/810ea014d4f70b7dc399e91f60812ef9a941da2b))
- **admin:** implement education CRUD module ([8fff19e](https://github.com/Robson16/Robson16/commit/8fff19e2a963615ff14b3799e601c276e91c14b9))

## 2.1.0 (2026-09-25)

### ⚠ BREAKING CHANGES

- upgrade to HeroUI v3, Tailwind v4 and restructure application architecture

- upgrade to HeroUI v3, Tailwind v4 and restructure application architecture ([ba07d2c](https://github.com/Robson16/Robson16/commit/ba07d2cfd162451fd6eae8ad39aa4f0a58980506))

### Features

- 404 page ([a6d328b](https://github.com/Robson16/Robson16/commit/a6d328b4b4d311998afe6f5557ff3abeb5c75060))
- about api route ([9e5bcec](https://github.com/Robson16/Robson16/commit/9e5bcecbb0ca824157baf9791d110f48ce398b7a))
- about section refactored to simplife and use the new data source ([e573cb2](https://github.com/Robson16/Robson16/commit/e573cb2a5833f63dbf15ef7bd72ccba20f8e9080))
- about section with curriculum file ([65a9b4f](https://github.com/Robson16/Robson16/commit/65a9b4f2cc929256c6421b7cb466996ae3953ed2))
- about section with data from route api ([46f5a35](https://github.com/Robson16/Robson16/commit/46f5a351ef77aecd1bf9b674f9d5166e7e93e6d4))
- add google tag mananer ([50b9121](https://github.com/Robson16/Robson16/commit/50b91214a425e05c72a755fd3696f885c882184a))
- adjustments for mobile devices such as tablets ([f69e77e](https://github.com/Robson16/Robson16/commit/f69e77e1e6864ea35cc33f8b4235ace961782d37))
- **admin:** add back navigation links to entity forms ([351c108](https://github.com/Robson16/Robson16/commit/351c108b208ee4b5a6a8b7c13a363d95e09b32a3))
- **admin:** add project listing table with URL sorting and refactor form for dynamic languages ([1df8b83](https://github.com/Robson16/Robson16/commit/1df8b83b1395d7b0adc8e6b11f88fd9981171881))
- **admin:** implement complete project deletion flow ([b038886](https://github.com/Robson16/Robson16/commit/b038886547e590c4bddb0e5d5fdf255935c6b63a))
- **admin:** implement dynamic external links for projects ([f40dca2](https://github.com/Robson16/Robson16/commit/f40dca29281b1394e8d866dbd3cc277504aece53))
- **admin:** implement experiences CRUD and date formatting utility ([6ce4370](https://github.com/Robson16/Robson16/commit/6ce4370d37c2ab64a33c52132fd9d445d82a6e84))
- **admin:** implement languages CRUD with cascade safeguards ([18bb2dd](https://github.com/Robson16/Robson16/commit/18bb2dd27762f573a89c9826ca2814b472aeab0b))
- **admin:** implement project creation form with R2 image upload and Prisma integration ([0b2da22](https://github.com/Robson16/Robson16/commit/0b2da2202fd4665580ef7c079bac3ef2a6a79562))
- **admin:** implement project edit flow with R2 image cleanup ([e6474a5](https://github.com/Robson16/Robson16/commit/e6474a5244c8195331fb3bb2ad23c9a5b27558fe))
- **admin:** implement skills CRUD ([5de628f](https://github.com/Robson16/Robson16/commit/5de628fd16bfa5c946101cd3bb3513eb38bb624b))
- anchor tags as button components ([6ff5ed2](https://github.com/Robson16/Robson16/commit/6ff5ed22ef31f0fc7db281964a069e1bf5eb1d28))
- **auth:** configure Prisma adapter and NextAuth v4 with GitHub provider ([c07681e](https://github.com/Robson16/Robson16/commit/c07681e0ee87209e6b73aad38aec9f2a586d12f3))
- basic configuration for multilanguage using next-intl ([9ba3da7](https://github.com/Robson16/Robson16/commit/9ba3da783d912ca5950e83407efd4a08442e5f6f))
- browserlist in a file ([ef42a21](https://github.com/Robson16/Robson16/commit/ef42a21b5ac6a8e5a40cfcea5dacb0df53dfe204))
- change background color to better highlight elements ([4a14a89](https://github.com/Robson16/Robson16/commit/4a14a8908f8a8ecf540c306811d9313137734cdf))
- change base font-family ([bef974b](https://github.com/Robson16/Robson16/commit/bef974bd4000176e19c7304cea53f5d8149a8acf))
- change projects data structured and add some new items ([bb19f77](https://github.com/Robson16/Robson16/commit/bb19f77e3c680a4cbe902ec14db9365bb806b24d))
- changed the Swiper JS in React Slick ([4ac99fc](https://github.com/Robson16/Robson16/commit/4ac99fcb8c6b0fd3ebddaa4583dfb7961c1dfcb2))
- componentized sections for better organization and server side render ([60842bc](https://github.com/Robson16/Robson16/commit/60842bc82d0c37661edc0545b07c7f1632952a72))
- config following the documentations of the package ([cda4445](https://github.com/Robson16/Robson16/commit/cda4445813a268c81ca3359a44b047227e143c96))
- config to compile to older browsers ([5785348](https://github.com/Robson16/Robson16/commit/5785348071e1b7bdb85b46e34724b6cea9cbbe27))
- contact section ([f9cf6d5](https://github.com/Robson16/Robson16/commit/f9cf6d53415847d03ddd99dfdb4bd8fef66d4643))
- contact section with dynamic data ([42ac3ee](https://github.com/Robson16/Robson16/commit/42ac3eea4510149ed671cd300d24aba937663967))
- data source update ([c80f897](https://github.com/Robson16/Robson16/commit/c80f897cedfab48ff465aff8aad21a99d44bfcf9))
- **db:** implement relational models and i18n translation tables for portfolio domain ([3ed3c63](https://github.com/Robson16/Robson16/commit/3ed3c630bbde05b24d7f10a76bdb78bac564bea3))
- dynamic description data ([8ad461d](https://github.com/Robson16/Robson16/commit/8ad461d8386bbe583d60147ac31452cf6efbbbb4))
- dynamic icon component ([bc29921](https://github.com/Robson16/Robson16/commit/bc29921cf3b757bb9e6870887739bab496492279))
- experience section ([ab69dae](https://github.com/Robson16/Robson16/commit/ab69daeba79257f2041e0587744a2e42283c352b))
- experience section refactored to multilinguee ([835b84b](https://github.com/Robson16/Robson16/commit/835b84b11ec0f3e379276c799b2238edc00f43c5))
- experience section with api data ([bb6ae66](https://github.com/Robson16/Robson16/commit/bb6ae6628ad82133adde30a359b87b1bcca901ac))
- featured projects carousel ([d5309a4](https://github.com/Robson16/Robson16/commit/d5309a40086dc05d508640f2956a9b59f2fa8da1))
- featured projects in they on section component and multilingual data ([10b5abc](https://github.com/Robson16/Robson16/commit/10b5abccc5b81a5a35b6d82aea8d490c95f2ae91))
- globals css on styles folder ([e8bb9d6](https://github.com/Robson16/Robson16/commit/e8bb9d608ef117e9f6084f18de10be40319be880))
- header translation ([a3717a2](https://github.com/Robson16/Robson16/commit/a3717a2f3050dd072db9e1e93e4a1304a1502a7c))
- hero section with dynamic data ([f136c1b](https://github.com/Robson16/Robson16/commit/f136c1b40c89cc444ed2c3cbdb479f2c02ca8116))
- HeroUi independent component installation ([29ab512](https://github.com/Robson16/Robson16/commit/29ab5121857b7a7cc233c4c68b54cedd6b15b024))
- home page above the fold ([d3dd96d](https://github.com/Robson16/Robson16/commit/d3dd96dd91d9cf0c670f452172f755dab52590a8))
- home portfolio section, item thumbnail and masonry hook ([1e6faa9](https://github.com/Robson16/Robson16/commit/1e6faa98da4f6a89265cce8740968e7fe743d554))
- home section mobile tweaks ([251d1a9](https://github.com/Robson16/Robson16/commit/251d1a9487f25d64d65da7fbf9929f7653151fa5))
- import for AI icons ([5edecd8](https://github.com/Robson16/Robson16/commit/5edecd8d87052fe05aa3320d8add53044c9d5b2f))
- improved accessibility and seo ([a616039](https://github.com/Robson16/Robson16/commit/a616039f1af384090b77a2722b8efcb70dfdd6f6))
- improving button accessibility ([6ac50f9](https://github.com/Robson16/Robson16/commit/6ac50f96ead3d8914810b07df2f91b7d63415aeb))
- improving mobile responsivity ([d5588e0](https://github.com/Robson16/Robson16/commit/d5588e097d6b307884a077c0ddb8cc491ac82522))
- install NextUI lib ([f07a8cb](https://github.com/Robson16/Robson16/commit/f07a8cbb7ca93848040a6cb433bda7332abddad7))
- language switcher on the header ([a774e81](https://github.com/Robson16/Robson16/commit/a774e81a0f6d32791afc6c9dd3effcb0e8d110b4))
- languages option in data.ts for easer configuration ([669e8e3](https://github.com/Robson16/Robson16/commit/669e8e3144566f7a40b0779278d03e25dbdd2a37))
- load more button ([a20860c](https://github.com/Robson16/Robson16/commit/a20860ce83bb2be2d06f4a49f6b549e0a443cc0d))
- messages restructured ([0e0e57d](https://github.com/Robson16/Robson16/commit/0e0e57d0f075bd3534a9d7a4019c1a6d79050379))
- metadata multilingue ([0c29b87](https://github.com/Robson16/Robson16/commit/0c29b873cd8d022684c9419735c60daa798e5af1))
- metadata multilingue ([ad2576b](https://github.com/Robson16/Robson16/commit/ad2576ba0bca2dede6d89f121a5f00388bb638b6))
- misc of adjustments ([0107325](https://github.com/Robson16/Robson16/commit/01073255cb7e2385d39aadb3e291a5d0d0861da9))
- modal with details about the project ([5b05b92](https://github.com/Robson16/Robson16/commit/5b05b9237c0a1ea9815a91f6aa9e0b7bc657223d))
- more projets data ([9162ee4](https://github.com/Robson16/Robson16/commit/9162ee4f63004de97dd2e8dfe6766a9dc1bc5384))
- new favicon ([82b1478](https://github.com/Robson16/Robson16/commit/82b1478c98721b955f7b856bd940489044740db5))
- new features section ([eef1704](https://github.com/Robson16/Robson16/commit/eef1704960d5ebfc80aa1d1b6fe91eb38d67ce02))
- new header ([0bcc15e](https://github.com/Robson16/Robson16/commit/0bcc15e0b46b6832156489d3f3b2508ef2479193))
- new project item ([9e002ee](https://github.com/Robson16/Robson16/commit/9e002ee1f296e0ca6ca921ca0e31f1f63d0b3460))
- not-found page with heroui link component ([89fb99c](https://github.com/Robson16/Robson16/commit/89fb99cc90ab745b5d09052239d0170e1d528285))
- only exact packages versions ([3f3be11](https://github.com/Robson16/Robson16/commit/3f3be11808e82598d3bff0c103806870c7045ce8))
- portfolio section refactored to multilingue ([d3c9381](https://github.com/Robson16/Robson16/commit/d3c93811ca8edf02c41f55c923d983f9f7f8da62))
- projects repositories links ([7a7a22b](https://github.com/Robson16/Robson16/commit/7a7a22b544203164baeb4c13cc6bdba4ce1a9c9c))
- reusable fetch data function ([74b5c85](https://github.com/Robson16/Robson16/commit/74b5c851684d6115b3f2832d1fe472f61f099a58))
- reusables types ([42620af](https://github.com/Robson16/Robson16/commit/42620af82f048bf84633365b98f0e63d65c4aa7c))
- section what i do ([6502810](https://github.com/Robson16/Robson16/commit/650281016cb07072e0a0a9e51a908a0b5b9c32cc))
- sections separated in components ([1cc962a](https://github.com/Robson16/Robson16/commit/1cc962a7caaef74fc8e63990cb43cfee96971f20))
- sections updated to use the new restructured datasource ([0c72400](https://github.com/Robson16/Robson16/commit/0c724007951fb6fb69f57eb1c4debcaf58cb8d2f))
- skill section with components from NextUi ([5ba3342](https://github.com/Robson16/Robson16/commit/5ba33429924183df18c49cc42efa3c2796fcecea))
- skills api routes ([b95f457](https://github.com/Robson16/Robson16/commit/b95f45723b90cf05e6a02175b45cb7925fec949c))
- skills section using the new data source ([4e46444](https://github.com/Robson16/Robson16/commit/4e46444c383f312cfc66978f21dfcbe7a8ddbba2))
- **storage:** integrate MinIO/R2 storage service and create upload server action ([ef7951c](https://github.com/Robson16/Robson16/commit/ef7951c0a3d3bf0eafd4d80e7940646dd55095c1))
- swc removed ([a6342ae](https://github.com/Robson16/Robson16/commit/a6342ae172d9a0f55e61d23feb3244b97aa7458d))
- title and description ([dcd1ce0](https://github.com/Robson16/Robson16/commit/dcd1ce09c18d563a2588ec25a33b5181953a3e4c))
- using HeroUi button and link and icons ([42deb34](https://github.com/Robson16/Robson16/commit/42deb345da5433436cbb35fba2e1840ea46e3d85))
- using link component when is needed ([21b5f97](https://github.com/Robson16/Robson16/commit/21b5f97ad8a620c681f0e8b281fa0cb0b313745c))

### Bug Fixes

- **admin:** pass missing currentLocale prop to ProjectsTable ([5fb95b9](https://github.com/Robson16/Robson16/commit/5fb95b9fcd07d51edf07bf2eecf8de7d15665431))
- alignments and proportions for tablets ([fb82ba5](https://github.com/Robson16/Robson16/commit/fb82ba5f5115adc016646b6add7dcdaf701df116))
- better error message ([018e6cc](https://github.com/Robson16/Robson16/commit/018e6cc94891f42f8b9fcbaa5afb27d31b7114f6))
- changes to apply styles to not found page ([5f904aa](https://github.com/Robson16/Robson16/commit/5f904aa13ee9ab577b67df7741ba5b579c70d4f7))
- colors and others accessibility problems ([1554a11](https://github.com/Robson16/Robson16/commit/1554a11f7dca6d1916c5d41b23b8b5d7fe055b3f))
- cols quantity ([2ece348](https://github.com/Robson16/Robson16/commit/2ece348f9ecbdd3c5eebcbbd8d031c2521e63f82))
- columns quantity ([4fe37bb](https://github.com/Robson16/Robson16/commit/4fe37bb90dd1d4cbe96dd9549d60e6bfb7fb377d))
- **core:** resolve NextAuth env warnings and add missing image sizes ([b46d1a2](https://github.com/Robson16/Robson16/commit/b46d1a28db608264fd06e4f782fa5e6425105741))
- **core:** resolve React 19 hydration issues and update proxy matcher for i18n ([913f846](https://github.com/Robson16/Robson16/commit/913f846496681c4f9a7014fe298d98afa18887a0))
- dark theme mode for older browsers ([2ab9632](https://github.com/Robson16/Robson16/commit/2ab9632d6cd965d13773e73b3478c24f75ef6bfe))
- default-exporting module message from json files ([15c5359](https://github.com/Robson16/Robson16/commit/15c53599ba9392189b58b8d7b38dd93af030cb6d))
- eslint, prettier and tailwindcss configuration ([dc9560d](https://github.com/Robson16/Robson16/commit/dc9560de733e76ae27eca42828c02101990e3448))
- for mobiles ([89757a3](https://github.com/Robson16/Robson16/commit/89757a3b0ea852bca9209914ef9828fe10f2b066))
- lint code ([c5c992f](https://github.com/Robson16/Robson16/commit/c5c992f6a440bad2391b493c2862bf80aafea9b6))
- metadata multlingue ([1f123fe](https://github.com/Robson16/Robson16/commit/1f123fe491ae2fdd811a0d014a2294a66bb7e4db))
- node min version ([82747a8](https://github.com/Robson16/Robson16/commit/82747a80d8b80002c7b1aed3f3bbff073fe7bf2b))
- Skills Section as Client-Side Rendering to be able to access API Routes of the app ([2e8dd00](https://github.com/Robson16/Robson16/commit/2e8dd008bbf9519ec62f4287480313566b5a790e))
- skills section container size ([d7ddef7](https://github.com/Robson16/Robson16/commit/d7ddef780ff7165c017c9dc4250b34db1855681f))
- to use vercel preview url for the api url ([8f2b87b](https://github.com/Robson16/Robson16/commit/8f2b87bd2c069f6677309f6056dda44fc0fa45d4))

## 2.0.0 (2026-09-24)

### ⚠ BREAKING CHANGES

- upgrade to HeroUI v3, Tailwind v4 and restructure application architecture

- upgrade to HeroUI v3, Tailwind v4 and restructure application architecture ([ba07d2c](https://github.com/Robson16/Robson16/commit/ba07d2cfd162451fd6eae8ad39aa4f0a58980506))

### Features

- 404 page ([a6d328b](https://github.com/Robson16/Robson16/commit/a6d328b4b4d311998afe6f5557ff3abeb5c75060))
- about api route ([9e5bcec](https://github.com/Robson16/Robson16/commit/9e5bcecbb0ca824157baf9791d110f48ce398b7a))
- about section refactored to simplife and use the new data source ([e573cb2](https://github.com/Robson16/Robson16/commit/e573cb2a5833f63dbf15ef7bd72ccba20f8e9080))
- about section with curriculum file ([65a9b4f](https://github.com/Robson16/Robson16/commit/65a9b4f2cc929256c6421b7cb466996ae3953ed2))
- about section with data from route api ([46f5a35](https://github.com/Robson16/Robson16/commit/46f5a351ef77aecd1bf9b674f9d5166e7e93e6d4))
- add google tag mananer ([50b9121](https://github.com/Robson16/Robson16/commit/50b91214a425e05c72a755fd3696f885c882184a))
- adjustments for mobile devices such as tablets ([f69e77e](https://github.com/Robson16/Robson16/commit/f69e77e1e6864ea35cc33f8b4235ace961782d37))
- **admin:** add project listing table with URL sorting and refactor form for dynamic languages ([1df8b83](https://github.com/Robson16/Robson16/commit/1df8b83b1395d7b0adc8e6b11f88fd9981171881))
- **admin:** implement complete project deletion flow ([b038886](https://github.com/Robson16/Robson16/commit/b038886547e590c4bddb0e5d5fdf255935c6b63a))
- **admin:** implement dynamic external links for projects ([f40dca2](https://github.com/Robson16/Robson16/commit/f40dca29281b1394e8d866dbd3cc277504aece53))
- **admin:** implement experiences CRUD and date formatting utility ([6ce4370](https://github.com/Robson16/Robson16/commit/6ce4370d37c2ab64a33c52132fd9d445d82a6e84))
- **admin:** implement languages CRUD with cascade safeguards ([18bb2dd](https://github.com/Robson16/Robson16/commit/18bb2dd27762f573a89c9826ca2814b472aeab0b))
- **admin:** implement project creation form with R2 image upload and Prisma integration ([0b2da22](https://github.com/Robson16/Robson16/commit/0b2da2202fd4665580ef7c079bac3ef2a6a79562))
- **admin:** implement project edit flow with R2 image cleanup ([e6474a5](https://github.com/Robson16/Robson16/commit/e6474a5244c8195331fb3bb2ad23c9a5b27558fe))
- **admin:** implement skills CRUD ([5de628f](https://github.com/Robson16/Robson16/commit/5de628fd16bfa5c946101cd3bb3513eb38bb624b))
- anchor tags as button components ([6ff5ed2](https://github.com/Robson16/Robson16/commit/6ff5ed22ef31f0fc7db281964a069e1bf5eb1d28))
- **auth:** configure Prisma adapter and NextAuth v4 with GitHub provider ([c07681e](https://github.com/Robson16/Robson16/commit/c07681e0ee87209e6b73aad38aec9f2a586d12f3))
- basic configuration for multilanguage using next-intl ([9ba3da7](https://github.com/Robson16/Robson16/commit/9ba3da783d912ca5950e83407efd4a08442e5f6f))
- browserlist in a file ([ef42a21](https://github.com/Robson16/Robson16/commit/ef42a21b5ac6a8e5a40cfcea5dacb0df53dfe204))
- change background color to better highlight elements ([4a14a89](https://github.com/Robson16/Robson16/commit/4a14a8908f8a8ecf540c306811d9313137734cdf))
- change base font-family ([bef974b](https://github.com/Robson16/Robson16/commit/bef974bd4000176e19c7304cea53f5d8149a8acf))
- change projects data structured and add some new items ([bb19f77](https://github.com/Robson16/Robson16/commit/bb19f77e3c680a4cbe902ec14db9365bb806b24d))
- changed the Swiper JS in React Slick ([4ac99fc](https://github.com/Robson16/Robson16/commit/4ac99fcb8c6b0fd3ebddaa4583dfb7961c1dfcb2))
- componentized sections for better organization and server side render ([60842bc](https://github.com/Robson16/Robson16/commit/60842bc82d0c37661edc0545b07c7f1632952a72))
- config following the documentations of the package ([cda4445](https://github.com/Robson16/Robson16/commit/cda4445813a268c81ca3359a44b047227e143c96))
- config to compile to older browsers ([5785348](https://github.com/Robson16/Robson16/commit/5785348071e1b7bdb85b46e34724b6cea9cbbe27))
- contact section ([f9cf6d5](https://github.com/Robson16/Robson16/commit/f9cf6d53415847d03ddd99dfdb4bd8fef66d4643))
- contact section with dynamic data ([42ac3ee](https://github.com/Robson16/Robson16/commit/42ac3eea4510149ed671cd300d24aba937663967))
- data source update ([c80f897](https://github.com/Robson16/Robson16/commit/c80f897cedfab48ff465aff8aad21a99d44bfcf9))
- **db:** implement relational models and i18n translation tables for portfolio domain ([3ed3c63](https://github.com/Robson16/Robson16/commit/3ed3c630bbde05b24d7f10a76bdb78bac564bea3))
- dynamic description data ([8ad461d](https://github.com/Robson16/Robson16/commit/8ad461d8386bbe583d60147ac31452cf6efbbbb4))
- dynamic icon component ([bc29921](https://github.com/Robson16/Robson16/commit/bc29921cf3b757bb9e6870887739bab496492279))
- experience section ([ab69dae](https://github.com/Robson16/Robson16/commit/ab69daeba79257f2041e0587744a2e42283c352b))
- experience section refactored to multilinguee ([835b84b](https://github.com/Robson16/Robson16/commit/835b84b11ec0f3e379276c799b2238edc00f43c5))
- experience section with api data ([bb6ae66](https://github.com/Robson16/Robson16/commit/bb6ae6628ad82133adde30a359b87b1bcca901ac))
- featured projects carousel ([d5309a4](https://github.com/Robson16/Robson16/commit/d5309a40086dc05d508640f2956a9b59f2fa8da1))
- featured projects in they on section component and multilingual data ([10b5abc](https://github.com/Robson16/Robson16/commit/10b5abccc5b81a5a35b6d82aea8d490c95f2ae91))
- globals css on styles folder ([e8bb9d6](https://github.com/Robson16/Robson16/commit/e8bb9d608ef117e9f6084f18de10be40319be880))
- header translation ([a3717a2](https://github.com/Robson16/Robson16/commit/a3717a2f3050dd072db9e1e93e4a1304a1502a7c))
- hero section with dynamic data ([f136c1b](https://github.com/Robson16/Robson16/commit/f136c1b40c89cc444ed2c3cbdb479f2c02ca8116))
- HeroUi independent component installation ([29ab512](https://github.com/Robson16/Robson16/commit/29ab5121857b7a7cc233c4c68b54cedd6b15b024))
- home page above the fold ([d3dd96d](https://github.com/Robson16/Robson16/commit/d3dd96dd91d9cf0c670f452172f755dab52590a8))
- home portfolio section, item thumbnail and masonry hook ([1e6faa9](https://github.com/Robson16/Robson16/commit/1e6faa98da4f6a89265cce8740968e7fe743d554))
- home section mobile tweaks ([251d1a9](https://github.com/Robson16/Robson16/commit/251d1a9487f25d64d65da7fbf9929f7653151fa5))
- import for AI icons ([5edecd8](https://github.com/Robson16/Robson16/commit/5edecd8d87052fe05aa3320d8add53044c9d5b2f))
- improved accessibility and seo ([a616039](https://github.com/Robson16/Robson16/commit/a616039f1af384090b77a2722b8efcb70dfdd6f6))
- improving button accessibility ([6ac50f9](https://github.com/Robson16/Robson16/commit/6ac50f96ead3d8914810b07df2f91b7d63415aeb))
- improving mobile responsivity ([d5588e0](https://github.com/Robson16/Robson16/commit/d5588e097d6b307884a077c0ddb8cc491ac82522))
- install NextUI lib ([f07a8cb](https://github.com/Robson16/Robson16/commit/f07a8cbb7ca93848040a6cb433bda7332abddad7))
- language switcher on the header ([a774e81](https://github.com/Robson16/Robson16/commit/a774e81a0f6d32791afc6c9dd3effcb0e8d110b4))
- languages option in data.ts for easer configuration ([669e8e3](https://github.com/Robson16/Robson16/commit/669e8e3144566f7a40b0779278d03e25dbdd2a37))
- load more button ([a20860c](https://github.com/Robson16/Robson16/commit/a20860ce83bb2be2d06f4a49f6b549e0a443cc0d))
- messages restructured ([0e0e57d](https://github.com/Robson16/Robson16/commit/0e0e57d0f075bd3534a9d7a4019c1a6d79050379))
- metadata multilingue ([0c29b87](https://github.com/Robson16/Robson16/commit/0c29b873cd8d022684c9419735c60daa798e5af1))
- metadata multilingue ([ad2576b](https://github.com/Robson16/Robson16/commit/ad2576ba0bca2dede6d89f121a5f00388bb638b6))
- misc of adjustments ([0107325](https://github.com/Robson16/Robson16/commit/01073255cb7e2385d39aadb3e291a5d0d0861da9))
- modal with details about the project ([5b05b92](https://github.com/Robson16/Robson16/commit/5b05b9237c0a1ea9815a91f6aa9e0b7bc657223d))
- more projets data ([9162ee4](https://github.com/Robson16/Robson16/commit/9162ee4f63004de97dd2e8dfe6766a9dc1bc5384))
- new favicon ([82b1478](https://github.com/Robson16/Robson16/commit/82b1478c98721b955f7b856bd940489044740db5))
- new features section ([eef1704](https://github.com/Robson16/Robson16/commit/eef1704960d5ebfc80aa1d1b6fe91eb38d67ce02))
- new header ([0bcc15e](https://github.com/Robson16/Robson16/commit/0bcc15e0b46b6832156489d3f3b2508ef2479193))
- new project item ([9e002ee](https://github.com/Robson16/Robson16/commit/9e002ee1f296e0ca6ca921ca0e31f1f63d0b3460))
- not-found page with heroui link component ([89fb99c](https://github.com/Robson16/Robson16/commit/89fb99cc90ab745b5d09052239d0170e1d528285))
- only exact packages versions ([3f3be11](https://github.com/Robson16/Robson16/commit/3f3be11808e82598d3bff0c103806870c7045ce8))
- portfolio section refactored to multilingue ([d3c9381](https://github.com/Robson16/Robson16/commit/d3c93811ca8edf02c41f55c923d983f9f7f8da62))
- projects repositories links ([7a7a22b](https://github.com/Robson16/Robson16/commit/7a7a22b544203164baeb4c13cc6bdba4ce1a9c9c))
- reusable fetch data function ([74b5c85](https://github.com/Robson16/Robson16/commit/74b5c851684d6115b3f2832d1fe472f61f099a58))
- reusables types ([42620af](https://github.com/Robson16/Robson16/commit/42620af82f048bf84633365b98f0e63d65c4aa7c))
- section what i do ([6502810](https://github.com/Robson16/Robson16/commit/650281016cb07072e0a0a9e51a908a0b5b9c32cc))
- sections separated in components ([1cc962a](https://github.com/Robson16/Robson16/commit/1cc962a7caaef74fc8e63990cb43cfee96971f20))
- sections updated to use the new restructured datasource ([0c72400](https://github.com/Robson16/Robson16/commit/0c724007951fb6fb69f57eb1c4debcaf58cb8d2f))
- skill section with components from NextUi ([5ba3342](https://github.com/Robson16/Robson16/commit/5ba33429924183df18c49cc42efa3c2796fcecea))
- skills api routes ([b95f457](https://github.com/Robson16/Robson16/commit/b95f45723b90cf05e6a02175b45cb7925fec949c))
- skills section using the new data source ([4e46444](https://github.com/Robson16/Robson16/commit/4e46444c383f312cfc66978f21dfcbe7a8ddbba2))
- **storage:** integrate MinIO/R2 storage service and create upload server action ([ef7951c](https://github.com/Robson16/Robson16/commit/ef7951c0a3d3bf0eafd4d80e7940646dd55095c1))
- swc removed ([a6342ae](https://github.com/Robson16/Robson16/commit/a6342ae172d9a0f55e61d23feb3244b97aa7458d))
- title and description ([dcd1ce0](https://github.com/Robson16/Robson16/commit/dcd1ce09c18d563a2588ec25a33b5181953a3e4c))
- using HeroUi button and link and icons ([42deb34](https://github.com/Robson16/Robson16/commit/42deb345da5433436cbb35fba2e1840ea46e3d85))
- using link component when is needed ([21b5f97](https://github.com/Robson16/Robson16/commit/21b5f97ad8a620c681f0e8b281fa0cb0b313745c))

### Bug Fixes

- **admin:** pass missing currentLocale prop to ProjectsTable ([5fb95b9](https://github.com/Robson16/Robson16/commit/5fb95b9fcd07d51edf07bf2eecf8de7d15665431))
- alignments and proportions for tablets ([fb82ba5](https://github.com/Robson16/Robson16/commit/fb82ba5f5115adc016646b6add7dcdaf701df116))
- better error message ([018e6cc](https://github.com/Robson16/Robson16/commit/018e6cc94891f42f8b9fcbaa5afb27d31b7114f6))
- changes to apply styles to not found page ([5f904aa](https://github.com/Robson16/Robson16/commit/5f904aa13ee9ab577b67df7741ba5b579c70d4f7))
- colors and others accessibility problems ([1554a11](https://github.com/Robson16/Robson16/commit/1554a11f7dca6d1916c5d41b23b8b5d7fe055b3f))
- cols quantity ([2ece348](https://github.com/Robson16/Robson16/commit/2ece348f9ecbdd3c5eebcbbd8d031c2521e63f82))
- columns quantity ([4fe37bb](https://github.com/Robson16/Robson16/commit/4fe37bb90dd1d4cbe96dd9549d60e6bfb7fb377d))
- **core:** resolve NextAuth env warnings and add missing image sizes ([b46d1a2](https://github.com/Robson16/Robson16/commit/b46d1a28db608264fd06e4f782fa5e6425105741))
- **core:** resolve React 19 hydration issues and update proxy matcher for i18n ([913f846](https://github.com/Robson16/Robson16/commit/913f846496681c4f9a7014fe298d98afa18887a0))
- dark theme mode for older browsers ([2ab9632](https://github.com/Robson16/Robson16/commit/2ab9632d6cd965d13773e73b3478c24f75ef6bfe))
- default-exporting module message from json files ([15c5359](https://github.com/Robson16/Robson16/commit/15c53599ba9392189b58b8d7b38dd93af030cb6d))
- eslint, prettier and tailwindcss configuration ([dc9560d](https://github.com/Robson16/Robson16/commit/dc9560de733e76ae27eca42828c02101990e3448))
- for mobiles ([89757a3](https://github.com/Robson16/Robson16/commit/89757a3b0ea852bca9209914ef9828fe10f2b066))
- lint code ([c5c992f](https://github.com/Robson16/Robson16/commit/c5c992f6a440bad2391b493c2862bf80aafea9b6))
- metadata multlingue ([1f123fe](https://github.com/Robson16/Robson16/commit/1f123fe491ae2fdd811a0d014a2294a66bb7e4db))
- node min version ([82747a8](https://github.com/Robson16/Robson16/commit/82747a80d8b80002c7b1aed3f3bbff073fe7bf2b))
- Skills Section as Client-Side Rendering to be able to access API Routes of the app ([2e8dd00](https://github.com/Robson16/Robson16/commit/2e8dd008bbf9519ec62f4287480313566b5a790e))
- skills section container size ([d7ddef7](https://github.com/Robson16/Robson16/commit/d7ddef780ff7165c017c9dc4250b34db1855681f))
- to use vercel preview url for the api url ([8f2b87b](https://github.com/Robson16/Robson16/commit/8f2b87bd2c069f6677309f6056dda44fc0fa45d4))
