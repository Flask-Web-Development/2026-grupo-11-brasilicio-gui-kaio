# Arquitetura do frontend

## Estrutura de pastas

```text
frontend/
├── app/
│   ├── page.tsx, LandingPage.tsx       # Página inicial
│   ├── blog/                           # Lista pública e post por slug (blog/[PostId])
│   ├── ouvidoria/                      # Ouvidoria do usuário (lista e conversa)
│   ├── auth/                           # Login, início do OAuth (suap/) e callback/
│   ├── privacidade/                    # Página fixa de privacidade e cookies
│   ├── admin/                          # Login do Admin Master e painel
│   │   └── dashboard/                  # posts, newpost, edit, trash, tags, users, ouvidoria, images
│   ├── api/
│   │   ├── auth/                       # traditional, admin-master, current-user, logout
│   │   └── backend/[...path]/          # Proxy para o backend FastAPI
│   ├── globals.css
│   └── layout.tsx                      # Layout raiz: SiteShell (Header) e CookieConsent
├── components/
│   ├── CookieConsent.tsx               # Aviso de cookies; carrega o GTM só após "Aceitar"
│   ├── Tippytappy.tsx                  # Editor de texto (TipTap)
│   ├── admin/                          # AdminShell (layout do painel) e PostForm
│   ├── auth/                           # Peças das telas de login: AuthLayout, AuthField, PasswordField, AuthButton e AuthError
│   ├── layout/                         # SiteShell (estrutura das páginas) e Header
│   │   └── header/                     # Partes do Header: Brand, NavLinks, AccountActions e MobileMenu
│   └── ui/                             # Peças genéricas: Badge, ChipGroup, ConfirmDialog, Modal, EmptyState, ErrorState e skeletons
├── hooks/                              # useAsyncData, useCurrentUser, useLoginForm e hooks de modal (Esc, rolagem, foco)
├── lib/
│   ├── api/
│   │   ├── client.ts                   # apiFetch, internalFetch e ApiError
│   │   └── endpoints/                  # Uma função por rota, agrupadas por recurso
│   ├── auth/                           # Sessão (cookie) e configuração do SUAP
│   ├── errors.ts                       # errorMessage e isNotFoundError
│   ├── fonts.ts                        # Fontes do Google (display e reading)
│   ├── format.ts                       # Datas, toTimestamp (ordenação) e humanize
│   ├── imageUpload.ts                  # Seletor, validação e upload de imagens
│   ├── labels/                         # Rótulos e cores: ombudsman.ts (tipo e status) e user.ts (papel)
│   ├── nav.ts                          # Links do Header (navLinksFor) e isActive
│   ├── server/backend.ts               # fetch ao backend (somente servidor)
│   ├── slug.ts
│   └── ui.ts                           # Classes do Tailwind compartilhadas (botões, campos, chips)
├── types/                              # Tipos que espelham os schemas do backend
├── proxy.ts                            # Guarda das rotas protegidas
└── public/
```

O `app/layout.tsx` monta o cabeçalho para todas as rotas (via `components/layout/SiteShell.tsx`); cada `page.tsx` só define o `metadata` e renderiza o componente de tela (`*Page.tsx`) ao lado dele.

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

- Rotas ficam em `app/`; componentes usados só por uma rota ficam ao lado dela; compartilhados ficam em `components/`.
- Chamadas ao backend passam por `lib/api/endpoints/`; telas não usam `fetch` direto.
- Código reaproveitado fica em `lib/`: mensagens de erro (`errors.ts`), datas (`format.ts`), fontes (`fonts.ts`), classes do Tailwind (`ui.ts`) e rótulos (`labels/`). Telas e componentes importam de lá em vez de redefinir.
- `lib/` não tem JSX: o que renderiza fica em `components/` ou ao lado da rota.
- Estados de erro, vazio e carregamento, badges, chips e modais usam `components/ui/`; não recrie esses blocos nas telas. Esses componentes não têm `"use client"`: são importados só por telas de cliente (assim as props de função não precisam do sufixo `Action`).
- Telas carregam dados com `useAsyncData(fetcher)`: o `fetcher` precisa ser estável (função do módulo ou `useCallback`), senão a busca entra em loop. Use `retry` no "Tentar novamente" e `await reload()` depois de criar, editar ou apagar.
- Quem está logado vem de `useCurrentUser()`; telas e componentes não chamam `getCurrentUser` direto.
- Tipos em `types/` devem acompanhar os schemas do backend.
- `lib/server/` só pode ser importado por código executado no servidor.
- Segredos nunca em variáveis `NEXT_PUBLIC_*`.
- Conteúdo HTML de posts só é renderizado depois de sanitizado.
- Atualize esta árvore quando criar ou remover módulos.
