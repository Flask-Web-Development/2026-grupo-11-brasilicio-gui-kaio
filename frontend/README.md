# Portal de Apoio Estudantil - Frontend

Interface do portal em Next.js (App Router), React, TypeScript e Tailwind CSS. Fala com o backend FastAPI por um proxy no próprio Next.js.

## Rodar localmente

Pré-requisitos: Node.js 20+ e o backend rodando (veja [../backend/README.md](../backend/README.md)).

```bash
cd frontend
npm install
```

As variáveis ficam em `frontend/.env.local`. Quem cria esse arquivo é o `python backend/create_env.py` (veja o [README do backend](../backend/README.md)): ele já preenche o `SUAP_SYNC_SECRET` (igual ao do backend) e o `SESSION_SECRET`. Rode-o antes de subir o frontend. Depois edite o `.env.local`:

- `OAUTH2_CLIENT_ID` e `OAUTH2_CLIENT_SECRET`: credenciais da sua aplicação no SUAP.
- `BACKEND_API_URL`: `http://127.0.0.1:8000` em desenvolvimento.

```bash
npm run dev
```

O frontend fica em `http://localhost:3000`. Para validar antes de enviar código:

```bash
npm run lint
npm run build
```

## Variáveis de ambiente

| Variável | Descrição |
| -------- | --------- |
| `BACKEND_API_URL` | URL do backend (`http://127.0.0.1:8000` local; URL do projeto Vercel do backend em produção) |
| `OAUTH2_CLIENT_ID` / `OAUTH2_CLIENT_SECRET` | Credenciais OAuth do SUAP |
| `OAUTH2_REDIRECT_URI` | `http://localhost:3000/auth/callback` local; em produção, a URL pública do frontend + `/auth/callback`, idêntica à cadastrada no SUAP (protocolo, domínio, caminho e barra final) |
| `SESSION_SECRET` | Segredo com 32+ caracteres que criptografa o cookie de sessão |
| `SUAP_SYNC_SECRET` | Mesmo valor do backend |

Todas são lidas apenas no servidor.

## Google Analytics

O Google Tag Manager está carregado globalmente pelo layout, usando o contêiner `GTM-5NFMWD4N`. Para registrar acessos no Google Analytics, configure uma tag do Google/GA4 com o ID de medição `G-...` nesse contêiner e publique as alterações no Google Tag Manager. O ID `GTM-...` identifica o contêiner; sozinho, ele não configura uma propriedade do Analytics.

## Login

- **SUAP (OAuth):** `/auth` → "Entrar com SUAP" → `/auth/suap` → SUAP → `/auth/callback`. O callback troca o código por token, lê o perfil, sincroniza o usuário no backend, obtém o JWT e cria a sessão.
- **Matrícula e senha:** o formulário de `/auth` envia para `/api/auth/traditional`, que valida no SUAP via backend. Só aceita matrícula (e-mail não).
- **Admin Master:** `/admin`, com usuário e senha definidos em `backend/.env`.
- **Sair:** botão "Sair" no cabeçalho (`POST /api/auth/logout`).

A sessão é um cookie `HttpOnly` criptografado (AES-256-GCM, 8 horas) que guarda o JWT do backend. O JWT nunca chega ao navegador nem ao `localStorage`. A autenticação pelo SUAP não dá acesso administrativo: todo usuário entra como estudante e é promovido por um administrador.

O escopo OAuth pedido ao SUAP é `identificacao email`.

## Como o frontend fala com o backend

1. Componentes chamam funções de `lib/api/endpoints/*`.
2. Essas funções usam `apiFetch`, que envia para `/api/backend/<rota>`.
3. `app/api/backend/[...path]/route.ts` adiciona o JWT da sessão e repassa ao backend. Sem sessão, só deixa passar GET de tags e de posts públicos; o resto responde 401.
4. Erros chegam como `ApiError` com mensagem pronta para exibir.

## Rotas

| Rota | Quem acessa |
| ---- | ----------- |
| `/` | público |
| `/blog`, `/<slug>` (post; `/blog/<slug>` redireciona) | público |
| `/auth` | público |
| `/admin` | público (login do Admin Master) |
| `/ouvidoria`, `/ouvidoria/<id>` | usuário logado |
| `/admin/dashboard/**` | administrador (`proxy.ts` redireciona os demais para `/auth`) |

## Conteúdo dos posts

O editor (TipTap, `components/editor/`) grava HTML. Ao exibir, o HTML é sanitizado (`lib/sanitize.ts`) antes de ser renderizado; nunca use `dangerouslySetInnerHTML` com conteúdo sem sanitizar. Imagens (por URL ou upload) e vídeos do YouTube entram pelo editor e ficam dentro do HTML do post. A capa (thumbnail) é um campo separado do formulário (`thumbnail_url` e `thumbnail_alt`), também por URL ou upload: aparece no card do blog, no topo do post e na lista do painel, e sem capa o card mostra só o texto. No formulário dá para arrastar a capa e dar zoom para escolher o enquadramento (`lib/cover.ts`): só o ponto de foco e o zoom são salvos no post, então a imagem original continua inteira no corpo do post e na galeria. Upload e validação dos arquivos ficam em `lib/imageUpload.ts`; a Galeria de imagens fica em `/admin/dashboard/images`. O proxy libera `GET /images/{id}/content` sem login, para visitantes verem as imagens.

## Deploy

1. Crie um projeto Vercel com `frontend` como Root Directory.
2. Configure as variáveis da tabela acima **à mão** no painel da Vercel (Settings → Environment Variables). O `create_env.py` só vale para desenvolvimento. Use valores novos; `SUAP_SYNC_SECRET` deve ser idêntico ao do backend.
3. Cadastre no SUAP a mesma `OAUTH2_REDIRECT_URI`.
4. Confirme que `CORS_ORIGINS` e `SUAP_SYNC_SECRET` do backend correspondem a este projeto.

Mais detalhes da estrutura em [ARCHITECTURE.md](ARCHITECTURE.md).
