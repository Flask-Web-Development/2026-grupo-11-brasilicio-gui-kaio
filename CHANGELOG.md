# Changelog

## [2.3.0](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/compare/v2.2.0...v2.3.0) (2026-12-13)


### Funcionalidades

* add more ruleset to google analytics data ([f6cc3e0](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/f6cc3e050823dc2ea1eea769a7f8acbe96780327))
* centralize Modal and ConfirmDialog component use ([0ef38ba](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/0ef38ba8be41f6e182ca65aad6d2be06308070c9))
* cover thumbnails in the dashboard and per-post cover framing ([f222cfd](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/f222cfd60c02e00e22f29f1495da5c0e60d2627c))
* **editor:** replace prompt/alert with dialogs ([2bc8711](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/2bc8711912e716c21156cae43a99b1efb35fba69))
* in-memory cache so revisited screens show instantly ([8455bc0](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/8455bc04b0343c2854b0442500639f8e7e421b1a))
* serve posts at /&lt;slug&gt; ([33ea653](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/33ea6539653ee73751503f536a5b5843990ecfc1))


### Correções

* correct ui component usage in modals, chips and error states ([41083ca](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/41083ca9a9e9f7abe09892c8cd3912e8a4db140c))


### Refatorações

* add Badge to componentes ([bec1570](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/bec15701915f32a549914f898fcb3dac33b8f252))
* add ChipGroup to centralize all of lists of unique click button ([c37b3ed](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/c37b3ed3a33a4209cd9acdc2f9571ec52f14f2b3))
* add data, user and modal hooks and use them across screens ([6f479f2](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/6f479f2b96375546261992bbf677f19939dfc3f2))
* add ListSkeleton and DetailSkeleton and centralize it uses ([db7395c](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/db7395c1a22207e0ef6a7061286bb6b65206a9cc))
* add shared layout pieces, helpers and hooks for the large screens ([7c217ff](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/7c217ffecf1443b0c15501325caa26de88024a82))
* add test pool before use it; new error message for it ([a22d00f](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/a22d00f7a204657f19e097001216b3f0cb36a34f))
* centralize all empty messages on EmptyState.tsx ([5391622](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/5391622d4ef1df48a46de6eed85101d3bdcca194))
* centralize all erros state to lib/errors.ts ([8737a08](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/8737a080bee61f43a89f3d8552c6175aa23cd624))
* centralize all formats (dates and times) on lib/format.ts ([5b1d576](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/5b1d5762b1d2a4125046f25f8292305d4f256324))
* centralize all google fonts on lib/fonts.ts ([c5b7d22](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/c5b7d22f2cbb816b3b78ee4e06109f274f1f4513))
* centralize all tailwind ui classes on lib/ui.ts ([9789ace](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/9789ace3c1d07e823d9e3a7384080235083377c5))
* centralize message erros on ErrorState.tsx ([4adbad1](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/4adbad1a68f461d2618addb7c3e1257ca03c5ad9))
* centralize some labels to lib/labels/ ([2bb16f1](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/2bb16f1ca68d8fa19ed988f8032d07bebc081c6f))
* drop "use client" from PostForm ([c91302c](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/c91302cddbb0c6e08d9ac0cb1b01a5dad5b5ed00))
* fix eslint warnings and update architecture docs ([540c50b](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/540c50b70b5198b2c1bc62f9c0acdf5d02d4d348))
* share Header through root layout with SiteShell ([077ac98](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/077ac9847fee242a2b13e355d5d3d14589784ef2))
* split login screens and Header into reusable components ([1b5dc03](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/1b5dc03b9b8c8ca677d75378dc219cb1dee4b908))
* split PostForm into fields and a usePostForm hook ([96203c2](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/96203c2063e66ef206cdb843b1e505c551ae0271))
* split QuestionPage into conversation components ([0fa2540](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/0fa2540df39702edbf7858f59b96725c5c490c7e))
* split the blog list and post page into components ([7c50a51](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/7c50a51232e0b93038c83c1084a006c0cb4b39e7))
* split the image gallery into components ([07ffb4e](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/07ffb4e838f99158d9cf7cb96179ed2a95a26ae1))
* split the posts dashboard into components ([8303091](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/8303091f118436d02a6971b8b62bb4ab0f15080a))
* split the rich text editor into components/editor ([ca700a0](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/ca700a0ad1237dac68795b99d5ab1041e2b9c821))
* split the users screen into components ([1172071](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/11720716527e194244956c120d85495394e943b5))


### Documentação

* document auth components, header parts and useLoginForm ([c388d04](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/c388d04884dc1c345b0665a6c5f97befc66f6e06))
* document components/ui and fix architecture tree ([bd81e02](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/bd81e02c2256bdd47398a92e2182f2ae24aa4b2f))
* document hooks/ and data loading conventions ([4c7295f](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/4c7295fa3ef6cca9db9c5f8734e09161dd3316b4))
* update architecture.md ([da42ede](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/da42edec505f7439a1128a6608ea533348f237b3))
* update ARCHITECTURE.md for the split screens ([96533cb](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/96533cb5676ac2fe027d46d3654a36f175aac254))

## [2.2.0](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/compare/v2.1.0...v2.2.0) (2026-12-11)


### Funcionalidades

* add Google Analytics config ([7bc3ece](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/7bc3ecee8bd8a789a08f6586273d4dce2bfdfac1))
* add favicon ([d8e2e09](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/d8e2e092c457dc33a8bfd3a61a47afac7571618d))
* add update ombudsman_question status function and it UI. Implement ombudsman_question delete logic ([ea2c073](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/ea2c07316f0ca98cb2c1bd71159e1eb23a9d3287))
* create list tag by use function and route; implement it ([2d14dd5](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/2d14dd5002c6958be9b173c4d4998827835e8291))
* add cookie consentment page and ask to get google analytic data ([29e9ccb](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/29e9ccb000a7b7dd9ebf6b3face788ba16a59f1b))
* add title to internal pages ([7a22e3b](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/7a22e3b8e2c404ca80520688dab5a444463f477a))

### Correções

* put a z-index in ever Header element father. Put Header in front of all of others elements ([97bee5f](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/97bee5f65005afc4bb46ced48ef5dfda87a6504c))

### Refatorações

* sort posts correctly ([cb00dbc](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/cb00dbcada7832c7c0453958a7eb9ddb29625e3e))
* only get google analytics data on production url ([8682cbb](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/8682cbbc854eb0f071bb90bb8b993a6d1c9b38e2))
* add GMT id value do public .env variable ([cd034fd](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/cd034fdf493efa8017236e898479e6d6f0e99034))


## [2.1.0](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/compare/v2.0.0...v2.1.0) (2026-12-06)


### Funcionalidades

* add some stuffs ([48f5b17](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/48f5b17a508872b8cc6d9e7b2f35f0d0a68a4808))
* upload and get images ([c117b11](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/c117b11dcc7d9021aa24d2ae36f76c9bfc2c118e))
* added slug sanitizer ([3b0228c](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/3b0228c48f8bca8320c6566df4aa18f685f24fcb))
* include new endpoints for image upload and use it. new layout to show all images in use ([20024ea](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/20024ea190752fc83450a461b3020ea1a90d8886))
* added images gallery ([18ea7fb](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/18ea7fb9481a4d2149f25ca50fd40d68862d7f29))

### Correções

* use pydantic classes instead of Request ([18364c9](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/18364c98f297c973b7c71996a5120fbbbd60ab62))
* same thing but for all other routes ([f78824e](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/f78824e0f7549fd85c88df5654d61dca1b16b12d))

### Refatorações

* update database seed ([5a83e6e](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/5a83e6e3e2a31e53bea7979fe1b5f7054291aebe))
* update database seeds in backend ([f127a7b](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/f127a7b44f0a13e28d342fab9a625edde897d266))
* update some images endpoints, services, schemas and modal configs ([a2a01fd](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/a2a01fda00cafce52fd2e6e8f7164d80a4dc9f15))
* add alt text to content's image and thumbnail's image ([fe4fef9](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/fe4fef9b7366132e35d8a14d2a0fc500c51ca421))


## [2.0.0](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/compare/v1.0.0...v2.0.0) (2026-12-03)


### ⚠ BREAKING CHANGES

* backend reescrito em FastAPI no lugar do Flask; rotas e formato da API mudaram (por exemplo, rotas da ouvidoria no plural) e o frontend foi refeito para a nova API

### Funcionalidades

* ombudsman and images routes and services ([c3832d0](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/c3832d01a27d71506ec112b371a2a63df4c78f3d))
* added mockdata ([87eaa22](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/87eaa2284bc7b1003eb4ec1ebf01ee4681ece747))
* include default server values to some attributes. increment some services tasks to route and service ([38dd473](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/38dd473d03e90de4952cc255e7113be87dd828df))
* add script to generate env secrets ([5b3defa](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/5b3defac1d184d7cb5583a43d9bca1fbfbb98cce))
* Updated Mockdata to follow BD Schema ([b4ea6fe](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/b4ea6fe79658f5020120f750a75f80cf0e2ea9b0))
* update backend calls ([09d47e1](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/09d47e1d4d58364ae3bc12f435f5e5ba1b9b8b5e))
* prepared posts and data structures for data refactor and add of the frontend CRUD for posts ([c84610a](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/c84610a85be9f7bc9ddd3c3fe70316441de29d99))
* added crud to posts ([075be20](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/075be20522673855304a3a6278a0619b60199392))
* added debug admin access into header as the WIP bard and updated Header, from HTML link to Next <Link> ([766b8e1](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/766b8e1580a7eeedede198125265b750eac933bc))
* new script to add or remove a seed into database ([a115acb](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/a115acb64b5b781e453ad069ad250654e7650b41))
* add posts' author name when he publish, update or delete a post ([66d5da7](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/66d5da752c63c1f0d7c8efcbc2acc559fd1506f7))
* implement whole backend endpoints; using simplify components ([c3ffc19](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/c3ffc19bbc61b2391d60891dd970ea35a1d855a4))
* mixed blog with api integration, moving to blogpage. ([5e67392](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/5e67392c4ed721b7124b71c73535999c9b05f3d6))
* remade postpage to fit the api integration code ([0b2ca89](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/0b2ca8985531a4ab9a6770348c2935c0d18dc7cc))
* add new dependencies ([65e34ae](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/65e34aedee98ae183cd3b35513b08b4ef9f985bf))
* main.app fastapi app and database refactor ([541da52](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/541da52d205a3e91feab51f10780aab3e289f7ac))
* load dotenv ([0b22e19](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/0b22e192cdb683081baddac0e6ae6e1a039ce2ef))
* setup CORS ([7e4e3da](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/7e4e3da24d9dd5fed69ac3705877a08d7729cbfc))
* added ombudsman, yet, it doesnt work for admin side ([dc4eda9](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/dc4eda96f83f800121a7d90755529770432caa12))
* add create_env script in frontend and configure others values ([cdb9bb2](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/cdb9bb287dd96023d5c5cd8104d5c70b014c7e05))
* readd auth ([54910ba](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/54910ba9a549605b4dcb7bbc66df21050b08b860))
* added new header to new frontend ([408ec4f](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/408ec4ff60cbb0091ea39b01b2a9f7c0dc8c9ee7))
* added tiptap npm dependencies and page. working on implementing. ([e6166f0](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/e6166f07b7f293f7a95e37461d4e2a192a574ea1))
* added basic tip tap ([895e2ef](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/895e2ef5a98df34c79530e620007f32b5ae26b2c))
* finished tip tap edition and news creation ([2e7320b](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/2e7320bc24608c461e8dbff306ebff6a4d8ab5e5))
* integrate frontend auth, proxy, header and sanitized post content with new backend ([a4a319f](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/a4a319f0dbceaa1816eda1e23211f74e468b5b5b))

### Correções

* change typos ([7d3d49d](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/7d3d49d742d5dbb4a343a3ddff6f337a46b16061))
* problems due to changed schema ([bfd80e3](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/bfd80e3cfcaf6d03d890fba3ec37eb1081e84a4b))
* dont compare role with 'Admin'. Dont exists this string, just upper string ([add05fa](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/add05fac5a7d8dad3915337bc4b0456f33fa1164))
* only generate secrets with "generate" in the default value ([c200f2c](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/c200f2c7a2cda90880587d59573b93e1d3161c62))
* add standard fastapi extra dependecy ([3d2f281](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/3d2f28176ef4252bf1e2fd6b60f42adc3315b229))
* move db.sqlite to the instance folder ([a7abddd](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/a7abddd1997b995bc55762d37166ff136016e197))

### Refatorações

* update all models to current database logic model DDL ([a17a094](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/a17a094cb0c96470c4008cd010b481a0eeb58a07))
* change the schemas nomenclature and definitiion ([a0aad43](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/a0aad43076bf93ac79f5b4ba24984501fa549d5a))
* update variables types and names ([75850a3](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/75850a3891781c840c33cfb1db00601c1322dde8))
* use timezone '+00:00' in backend's times. create UTCTime Class ([ed2d9be](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/ed2d9be82f60408429861a0baee550ba17f3947f))
* update routes and services using new models and schemas ([3e33576](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/3e33576bc0c7153d962da78c9c3cb84a7c24f44c))
* new resources to backend calls; improvement endpoints and add admin-master value in session ([6a5d26b](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/6a5d26bcf7a562387fea4ddbf833baee26a085d4))
* upgrade npm dependecies ([d72f77b](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/d72f77b3f358df5b5e09eb5cb261a0c6fa5227c9))
* remade entire frontend to a more modern setting and integrate it to the API ([83e51d4](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/83e51d4e84b95f70bbf9020e8182dd6659fc8e44))
* remade entire ombudsman system, so admins know when they are admins or users ([b90ec2c](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/b90ec2cd43f289d3f1b024038bd9e0fd2c2954f4))
* tag routes and services ([c184f25](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/c184f250c48570dfc62e63f4be8ded345c2d1703))
* move remaining routes to fastapi ([0b15fdf](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/0b15fdfc8b755d53b6801c0826284ee52d168ae0))
* fix async login, plural ombudsman routes, post summaries and env setup script ([f347e15](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/f347e158a7e69a25473cfdb61e9efd31e95e43d4))

### Documentação

* add usage to backend readme ([c059da4](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/c059da4002aca5de94f4d9112788eff9592c5340))
* update docs with new structure project ([7d4afcb](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/7d4afcbe5a90d66925dc4fa699a74c5f7afdd29d))


## 1.0.0 (2026-10-27)


### Funcionalidades

* basic folder structure and make app generator in __init__.py ([2f20b99](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/2f20b993cbe65c8219129f531c6048ca87f23aa9))
* added basic wireframe ([fca174f](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/fca174f141852a98a2eb2d0c16550297d895834e))
* start to implement sqlalchemy ([7a4478e](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/7a4478e40ccbdc500e7d86703583cb19d6a229cb))
* remade topbar and tabbar into a more professional and aproachable design ([7976f3e](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/7976f3ea8c90d9757227c166ecc83e8fb85acd7c))
* added basis for blof function, included cards and test data ([3465431](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/3465431636b0daeafc180b887f1f9b33fba080e3))
* added basic pagination to posts ([530e439](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/530e439d865b103e93db0f438f6cc73e3f845efa))
* added pagination via url, not working yet ([56f2d28](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/56f2d28fb7fe82bbf3cb6a6a11d5b8f0e816266a))
* user model ([bc2f2ba](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/bc2f2ba5d3777eab7c0cf1ac45d070a6f2031473))
* change post model to match schema ([a7e4c74](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/a7e4c74043b86da06f4ac8b7c5d04a58781245a2))
* add importance to tag ([6551b56](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/6551b5679bea753ff863e48e995e5398d818c81f))
* added infinite scroll to pages in blog. ([fb3cc6c](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/fb3cc6c5c0519766fe4fbc17cbf9aad56145d35c))
* added blog pages ([c6ec798](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/c6ec7981cd82954efa46c34596bcfe2b9137eed7))
* add remaining sqlalchemy models and relations ([23577a9](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/23577a99c78fa868fcf1ddf66d8623f1631e5b00))
* tag schema ([3dbd45e](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/3dbd45e86ac2bf39bb1c7bfc058b2e5b3a45972e))
* user schema ([843efbb](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/843efbb2560d6c79a813ab2867f8724238e9e5c6))
* image schema ([8da9bc2](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/8da9bc2544f350afc001ef659cb91a7c6bbe00fc))
* post schema ([6ba6e1b](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/6ba6e1b75b30843326dc2de246fca50fc3a1fcbb))
* added and finished post page ([af8f64b](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/af8f64bea5381af1dfeb950b23c935ce86616760))
* auth via jwt ([89d7e23](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/89d7e232a86f113d38dd68903dd6ba41e9d87e55))
* remade posts from scratch ([5f40715](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/5f407158694495672181bef2a84f547a4ff92653))
* include optional atributes, use uuid instead incremental id ([5c255e2](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/5c255e2d7bad585daad6286ecce6417d76545820))
* include user crud with it service and route (#2) ([a5b9c6d](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/a5b9c6d74b7e209b6f8978647e96e75283e221fb))
* add login schema ([027358e](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/027358e6c5c339cbe91f70de708d75fa0e7a2a98))
* check jwt on user routes ([4dd0bd0](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/4dd0bd0d9c851e5e111219cc917b1ab36bc575dc))
* add tag CRUD using models and schemas. include it routes and services ([97c4366](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/97c43660300977f200af397328b6f420aba590ae))
* post routes ([d696969](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/d696969be25b83c759c3a821bbfac814e932481d))
* added react icons + admin login page ([b3f96a5](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/b3f96a57bf61610e568a59a9bae69f52d17c5c15))
* load application variables from env ([5673cd9](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/5673cd9bae28e942cf967f14e4d719f9355aba19))
* add API client and application types ([84e870a](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/84e870a9cddbad66f2b63c6f3729f608a78e8813))
* new endpoint (login) to user login and implement admin login ([7ec781c](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/7ec781c9cf29488a853e388ade52dbadad3196d7))
* added dashboard with little search engine based with query, also changed card to components folder ([096eda6](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/096eda621e6b8c5602a81345e014987a229b1712))
* added common user auth screen ([b5d3a87](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/b5d3a8777621a9598802a864f0c5f0290bcc9256))
* add SUAP authentication and user synchronization ([65f4a02](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/65f4a0203c7901bd6c7f51f7bd8a93fe4ed941c3))
* add Passport OAuth login and authentication flow ([f432ba7](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/f432ba7a51975098f170512ee830ccc8dccb3aab))

### Correções

* remove the spawn of evil ([6c5d76f](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/6c5d76f6218fd16046e0f66d3743fb8bd27fb771))
* fixing image logo compressing ([85cc4a4](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/85cc4a4695fc2fd81ade166e0a2c8b15a70b5808))
* added ifrn portal link to logo image ([f8eb8cd](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/f8eb8cd5116e73a764f0d1839ebc310326e6a997))
* add table name to Post model ([b138294](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/b138294b29d8a4055a62bcf21db1f578782febba))
* fixed header for commonality ([ff47cb5](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/ff47cb56b1074d9d77301a3b801fded63e1bce70))
* misspelled admin enum value ([0785834](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/0785834d14f5fea1c5ccf388f35e2a0f93ddc86c))
* fixed pagination via url ([40e285e](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/40e285e10e32c92eac0842fab2610f7b93af6f08))
* datetime now i guess i dont know anymore ([eb1d2c4](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/eb1d2c49a9ba4756e7f1146f5a5b86266d391c99))
* removed unused import ([4cc4324](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/4cc4324eb7daab58ee06fd187f214d851ad9bcbb))
* removal of wrong package-lock.json ([ed9e701](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/ed9e7014bf420f3295e390b37fd382bf3089908b))
* removed unesed component TabBar ([32e3a70](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/32e3a701680039c43cd0fc4b97a33cc07f64a02f))
* remove test user from init ([71e3093](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/71e3093f21293eadd70b24fc1d31968af3fdbe28))
* store enum values instead of keys ([09ce928](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/09ce9286c5b76105fd8ee5ae1173575c47d376f3))
* store role at UserBase instead of descendants ([ba66cc0](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/ba66cc05032e024f9aeb37960892977dafd8c24b))
* add id to UserResponse ([c691a56](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/c691a56d297d52843e56b94d44508f351aa7545e))
* add password to UserCreate ([a4205cd](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/a4205cdac349f47258c1e62c2b8361ad09a86ee6))
* uncomment decorators to use it before the functions call ([7db0913](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/7db091395e7d44b06ed385b1aa23fc8c94d42ef2))
* fixed testdata before it turns into a big mess ([44ee99e](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/44ee99e28af5b544c8510c2369bf564a3b2bf483))
* image imports stopped working?? ([e6c8e9f](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/e6c8e9f03aaf08f700913609c75637309cdc34f5))
* rename tag to post in post route ([c0ee5ab](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/c0ee5ab26afd64af284acfe85b24a28b200ccee0))
* set updated post fields to be optional ([78b40d1](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/78b40d15bd29c37f029e8c91692a7d0127523348))
* typo and create_tag -> create_post ([cf95ed7](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/cf95ed779d10cc7326dc0d7a35daa8c43e07ef9d))
* correct tag validation and model creation ([be8b48f](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/be8b48f8a09c961e68382604aee177905c018a36))
* typo Mapped(...) -> Mapped[...] ([007eb1d](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/007eb1d8ae80ee008a27721c728974be669df2fe))
* use the param data in User constructor ([0de0519](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/0de0519efd4261e87f10960b95711818aee2d9c9))
* fixing backend runs and login admin ([ea46b8d](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/ea46b8dc96a5ad9c5c80710a70e0829b14dd2aaf))
* add CORS to flask ([95e5115](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/95e5115daee7e803a37eef954fd4725912b2139f))
* fix and updte system to deploy ([38c9b98](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/38c9b9800b208e919007cc73cf3b6a17e0619007))
* changing database vercel rule to deploy ([4d37043](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/4d370437ca9a977e3c517fd8a82177ce5f26e5c2))

### Refatorações

* remade File System, added a landing page ([a807ac0](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/a807ac08fe1cead40487b4df283ac1e8a76fe87e))
* move auth logic to auth.py ([0b56bcd](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/0b56bcdd652295f4c563387f2a9a65249d355e0b))
* new admin suport, include post image relationships and migrate entity identifiers to integer ids instead uuid ([fbfca53](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/fbfca5360c6fde42355bfbcc8e80f6566d8686aa))
* add comments to explain what is which attribute; add 'ADMIN_PASSWORD' ([53725e7](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/53725e79a4e02b27e4dac6342d0e3c47bf971fe9))
* move init to app for some reason ([e4e22f3](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/e4e22f37e56f228ef04b898bc6454579f936873d))

### Documentação

* updated readme ([e02040b](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/e02040b5a47e49e77851816d9243e3930e455ef4))
* updated main docs with project specifications ([a358959](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/a358959c622298839be41340bc2388dbe69c904d))
* add individual README.md and ARCHITECTURE.md in front and back ([fa3cd08](https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/commit/fa3cd08901d51d77ea1ddf3428d93f98b357e610))
