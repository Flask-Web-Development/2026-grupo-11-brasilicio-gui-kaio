# Arquitetura do frontend

## Estrutura de pastas

```text
frontend/
├── app/
│   ├── page.tsx, LandingPage.tsx       # Página inicial
│   ├── blog/                           # Lista pública com busca, filtro por tag e scroll infinito (useInfinitePosts)
│   │   ├── _components/                # BlogSidebar, PostCard e FeedStatus
│   │   └── [PostId]/                   # Endereço antigo (/blog/<slug>): redireciona para /<slug>
│   ├── [slug]/                         # Post público em /<slug> (slugs com nome de rota são proibidos: lib/slug)
│   │   └── _components/                # PostHero, PostMeta, PostCover, PostContent e PostFooter
│   ├── ouvidoria/                      # Ouvidoria do usuário (lista e nova solicitação)
│   │   └── [QuestionId]/               # Conversa de uma solicitação (aluno e admin)
│   │       └── _components/            # QuestionHero, QuestionInfo, QuestionActions, MessageThread, MessageItem e ReplyForm
│   ├── auth/                           # Login, início do OAuth (suap/) e callback/
│   ├── privacidade/                    # Página fixa de privacidade e cookies
│   ├── admin/                          # Login do Admin Master e painel
│   │   └── dashboard/                  # Posts e as seções newpost, edit, trash, tags, users, ouvidoria e images
│   │       ├── _components/            # Lista de posts: StatsTiles, PostFilters, AdminPostItem (StatusToggle, PinToggle), ChangeStatusDialog e DeletePostDialog
│   │       ├── images/_components/     # Galeria: UploadPanel, ImageCard, ImageThumb, ImageGridSkeleton e DeleteImageDialog
│   │       └── users/_components/      # Usuários: UserFilters e UserItem
│   ├── api/
│   │   ├── auth/                       # traditional, admin-master, current-user, logout
│   │   └── backend/[...path]/          # Proxy para o backend FastAPI
│   ├── globals.css
│   └── layout.tsx                      # Layout raiz: SiteShell (Header) e CookieConsent
├── components/
│   ├── CookieConsent.tsx               # Aviso de cookies; carrega o GTM só após "Aceitar"
│   ├── admin/                          # AdminShell (menu e cabeçalho das seções do painel)
│   │   └── post-form/                  # PostForm (criar e editar post): usePostForm, campos e values
│   ├── auth/                           # Peças das telas de login: AuthLayout, AuthField, PasswordField, AuthButton e AuthError
│   ├── editor/                         # Editor de texto (TipTap): RichTextEditor, Toolbar, botões, extensões, estilos e dialogs/ (janelas de link, imagem e vídeo)
│   ├── layout/                         # SiteShell, Header, PageShell, PageHero e DetailLayout
│   │   └── header/                     # Partes do Header: Brand, NavLinks, AccountActions e MobileMenu
│   └── ui/                             # Peças genéricas (veja a tabela abaixo)
├── hooks/                              # Hooks reutilizáveis (veja a tabela abaixo)
├── lib/
│   ├── api/
│   │   ├── client.ts                   # apiFetch, internalFetch e ApiError
│   │   └── endpoints/                  # Uma função por rota, agrupadas por recurso
│   ├── auth/                           # Sessão (cookie) e configuração do SUAP
│   ├── errors.ts                       # errorMessage e isNotFoundError
│   ├── fonts.ts                        # Fontes do Google (display e reading)
│   ├── format.ts                       # Datas, toTimestamp (ordenação) e humanize
│   ├── imageUpload.ts                  # Seletor e validação de imagens; parseImageSrc
│   ├── cover.ts                        # Formato (16:9, 4:3, 1:1, 4:5, original) e enquadramento (foco + zoom) da capa
│   ├── images.ts                       # Nome do arquivo e filtro das imagens enviadas (galeria)
│   ├── labels/                         # Rótulos e cores: ombudsman.ts (tipo e status) e user.ts (papel)
│   ├── nav.ts                          # Links do Header (navLinksFor) e isActive
│   ├── ombudsman.ts                    # Permissões na solicitação e autor de cada mensagem
│   ├── posts.ts                        # isPublished, postHref, autor, linhas de publicação e filtro do painel
│   ├── sanitize.ts                     # sanitizePostHtml (DOMPurify; só deixa iframes do YouTube)
│   ├── server/backend.ts               # fetch ao backend (somente servidor)
│   ├── slug.ts                         # slugify e regras do campo de slug
│   ├── ui.ts                           # Classes do Tailwind compartilhadas (botões, campos, chips, cores; variantes douradas p/ fundo escuro)
│   ├── urls.ts                         # Links e vídeos do YouTube digitados no editor
│   ├── users.ts                        # isStudent, displayName e filtro/ordem da lista de usuários
│   └── version.ts                      # APP_VERSION (do package.json, atualizado pelo Release Please) e link das notas
├── types/                              # Tipos que espelham os schemas do backend
├── proxy.ts                            # Guarda das rotas protegidas
└── public/
```

O `app/layout.tsx` monta o cabeçalho para todas as rotas (via `components/layout/SiteShell.tsx`); cada `page.tsx` só define o `metadata` e renderiza o componente de tela (`*Page.tsx`) ao lado dele.

## Como uma tela é organizada

- **`*Page.tsx`**: busca os dados (`useAsyncData`, `useCurrentUser` ou um hook próprio), guarda o estado da tela e faz as ações (criar, salvar, apagar). Quase não tem marcação: monta as peças.
- **`_components/`** (ao lado da rota): as peças de interface usadas só por aquela tela. Pastas que começam com `_` não viram rota no App Router.
- **`lib/`**: regras sem interface que dá para testar sozinhas, como filtros, permissões, textos derivados e validações (ex.: `filterPosts`, `getQuestionPermissions`, `isValidSlug`).
- **Hook de uma tela só**: fica ao lado dela (`app/blog/useInfinitePosts.ts`, `components/admin/post-form/usePostForm.ts`). Hooks usados em mais de um lugar ficam em `hooks/`.

As páginas de detalhe (post, solicitação e editor de post) seguem o mesmo esqueleto: `PageShell` > `PageHero` (faixa verde com `BackLink`) > `DetailLayout` (conteúdo + barra lateral). Enquanto carregam, mostram `DetailSkeleton`; se falharem, `DetailError`.

### Peças genéricas

| Onde | Peça | Para que serve |
|---|---|---|
| `components/layout/` | `PageShell` | Fundo e fonte da página, ocupando a altura abaixo do Header |
| | `PageHero` | Faixa verde do topo das páginas de detalhe |
| | `DetailLayout` | Conteúdo + barra lateral fixa (em telas grandes) |
| `components/ui/` | `ErrorState`, `EmptyState` | Erro de carregamento (com "Tentar novamente") e lista vazia |
| | `ListSkeleton`, `DetailSkeleton`, `DetailError` | Carregamento de listas e páginas de detalhe; erro de página de detalhe |
| | `Alert` | Aviso em caixa: erro de uma ação, sucesso ou informação |
| | `Badge`, `TagList` | Selos de status/tipo/papel e tags de um post |
| | `CoverImage` | Capa de post no formato salvo, recortada pelo enquadramento (blog, post e painel) |
| | `ChipGroup`, `SearchInput` | Filtros de escolha única e busca com lupa |
| | `Modal`, `ConfirmDialog`, `InlineConfirm` | Modal, confirmação em modal e confirmação no próprio lugar |
| | `BackLink`, `MetaList`, `MetaItem` | "Voltar para..." e as informações da barra lateral |
| `hooks/` | `useAsyncData` | Carrega dados com `loading`, `error`, `retry` e `reload`; com uma chave, guarda em cache (`lib/cache.ts`) |
| | `useCurrentUser` | Quem está logado (atualiza a cada troca de página) |
| | `useLoginForm` | Estado e envio dos formulários de login |
| | `useImageUpload` | Envio de imagem com validação, "enviando" e erro |
| | `useCopyToClipboard` | Copiar texto e mostrar "Copiado" por alguns segundos |
| | `useDebouncedSearch` | Busca enquanto digita (aplica depois de uma pausa) |
| | `useEscapeKey`, `useLockBodyScroll`, `useRestoreFocus` | Comportamento de modal e do menu do celular |

## Fluxo de dados

```text
Tela (*Page.tsx)
   │  useAsyncData(fetcher) ou ação do usuário
   ▼
lib/api/endpoints/*  ──>  apiFetch (client.ts)
                              │  fetch /api/backend/<rota>
                              ▼
                  app/api/backend/[...path]/route.ts
                     │  lê a sessão (lib/auth/session.ts)
                     │  adiciona Authorization: Bearer <JWT>
                     ▼
                  lib/server/backend.ts  ──>  Backend FastAPI
```

## Autenticação e sessão

- `lib/auth/session.ts` cria, lê e apaga o cookie `ifpar_session` (HttpOnly, AES-256-GCM, 8 horas) com o JWT do backend, o papel e o nome.
- `lib/auth/suap.ts` guarda as URLs e o escopo do OAuth do SUAP.
- `app/auth/suap` inicia o OAuth (state em cookie) e `app/auth/callback` conclui: troca o código, lê o perfil, chama `POST /users/suap` e `POST /login/oauth` no backend e cria a sessão.
- Se o login pelo SUAP falha, o callback redireciona para `/auth?erro=suap`; o `app/auth/page.tsx` lê esse parâmetro no servidor e passa `suapError` para a tela, que mostra o aviso e limpa a URL.
- As duas telas de login (`/auth` e `/admin`) usam os componentes de `components/auth/` e o hook `useLoginForm` (estado, envio e redirecionamento para `/`).
- `app/api/auth/traditional` e `app/api/auth/admin-master` criam a sessão pelos outros dois logins.
- `app/api/auth/current-user` (GET) informa à interface quem está logado, sem expor o token; `app/api/auth/logout` (POST) apaga a sessão.
- `proxy.ts` redireciona para `/auth` quem não tem sessão nas rotas protegidas e quem não é admin em `/admin/dashboard/**`. A autorização real é sempre do backend.

## Convenções

- Rotas ficam em `app/`; componentes usados só por uma rota ficam em `_components/` ao lado dela; compartilhados ficam em `components/`.
- Um componente por arquivo. A tela (`*Page.tsx`) cuida de dados e ações; as peças recebem tudo por props.
- Chamadas ao backend passam por `lib/api/endpoints/`; telas não usam `fetch` direto.
- Código reaproveitado fica em `lib/`: mensagens de erro (`errors.ts`), datas (`format.ts`), fontes (`fonts.ts`), classes do Tailwind (`ui.ts`), rótulos (`labels/`) e as regras de cada assunto (`posts.ts`, `users.ts`, `ombudsman.ts`, `images.ts`). Telas e componentes importam de lá em vez de redefinir.
- `lib/` não tem JSX: o que renderiza fica em `components/` ou ao lado da rota.
- Estados de erro, vazio e carregamento, avisos, badges, chips, buscas, confirmações e modais usam `components/ui/`; não recrie esses blocos nas telas.
- Só os componentes de tela abertos por um `page.tsx` (e os que precisam ser de cliente por conta própria, como o `Header`) têm `"use client"`. As peças importadas por eles não têm: assim as props de função não precisam do sufixo `Action`.
- Telas carregam dados com `useAsyncData(fetcher)`: o `fetcher` precisa ser estável (função do módulo ou `useCallback`), senão a busca entra em loop. Use `retry` no "Tentar novamente" e `await reload()` depois de criar, editar ou apagar.
- Para a tela abrir na hora quando a pessoa volta a ela, passe uma chave: `useAsyncData(fetcher, "posts:dashboard")`. Os dados ficam em memória na aba (`lib/cache.ts`): aparecem na hora e são atualizados por trás. A chave muda junto com o fetcher (`posts:public:${slug}`). Qualquer POST/PUT/DELETE (e login/logout) limpa o cache inteiro, então não é preciso invalidar à mão. Telas de edição de formulário (ex.: editar post) não usam cache, para não abrir com valores velhos.
- Quem está logado vem de `useCurrentUser()`; telas e componentes não chamam `getCurrentUser` direto.
- Tipos em `types/` devem acompanhar os schemas do backend.
- `lib/server/` só pode ser importado por código executado no servidor.
- Segredos nunca em variáveis `NEXT_PUBLIC_*`.
- Conteúdo HTML de posts só é renderizado depois de sanitizado (`lib/sanitize.ts`).
- Atualize esta árvore quando criar ou remover módulos.
