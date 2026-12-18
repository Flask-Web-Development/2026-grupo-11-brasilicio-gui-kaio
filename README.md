# Portal de Apoio Estudantil - IFPAR

Plataforma web que centraliza as informações do IFRN Campus Parnamirim em um só lugar: avisos, tutoriais, FAQ, calendário, eventos e a Ouvidoria estudantil. O foco é a experiência em celulares (mobile first).

## Funcionalidades

### Área pública

- Página inicial e blog com posts recentes e posts fixados no topo.
- Busca por título, subtítulo, conteúdo e filtro por tag, com paginação.
- Página de cada post, acessada pelo slug (`/<slug>`; o endereço antigo `/blog/<slug>` redireciona), com tags, autor e datas.

### Usuários autenticados (SUAP)

- Login pelo OAuth do SUAP ou por matrícula e senha (validadas na API do SUAP).
- Ouvidoria: enviar sugestões, reclamações, dúvidas e denúncias, acompanhar o status e conversar com a administração.

### Área administrativa (`/admin/dashboard`)

- Indicadores: total de posts, publicados, rascunhos e posts recentes.
- CRUD de posts com editor de texto formatado (TipTap), tags, fixação e rascunho/publicado.
- Lixeira com restauração (posts removidos são apagados definitivamente após 60 dias).
- Gerenciamento de tags.
- Galeria de imagens: enviar imagens, copiar o endereço para usar no editor ou na capa e apagar (mostra em quantos posts a imagem é usada).
- Atendimento da Ouvidoria (responder e encerrar).
- Gerenciamento de usuários e promoção a administrador.

### Perfis

| Perfil | Como entra | O que pode |
| ------ | ---------- | ---------- |
| Estudante (`STUDENT`) | SUAP | Ler o portal e usar a Ouvidoria |
| Administrador (`ADMIN`) | SUAP, promovido por outro admin | Tudo da área administrativa |
| Admin Master | `/admin` com usuário e senha do `.env` | Somente gerenciar usuários e a administração; não publica posts nem usa a Ouvidoria, pois não tem registro de usuário |

O primeiro administrador é criado assim: entre uma vez com a conta SUAP, depois entre como Admin Master em `/admin` e promova essa conta em Usuários.

## Como funciona

```text
Navegador ──> Next.js (frontend) ──/api/backend/*──> FastAPI (backend) ──> Banco
                │                                         │
                └── sessão em cookie HttpOnly             └── JWT (8 h) + SQLAlchemy
                    (guarda o JWT, nunca vai ao navegador)
```

O navegador nunca recebe o JWT: o frontend guarda o token em um cookie de sessão criptografado e o proxy `/api/backend/*` o adiciona a cada chamada ao backend.

## Estrutura do repositório

```text
.
├── backend/    # API FastAPI (SQLAlchemy, Pydantic, JWT)
├── frontend/   # Next.js (App Router, React, TypeScript, Tailwind)
└── README.md
```

- Backend: [backend/README.md](backend/README.md) e [backend/ARCHITECTURE.md](backend/ARCHITECTURE.md)
- Frontend: [frontend/README.md](frontend/README.md) e [frontend/ARCHITECTURE.md](frontend/ARCHITECTURE.md)

## Início rápido (desenvolvimento)

Pré-requisitos: Python 3.11+, Node.js 20+ e uma aplicação OAuth cadastrada no SUAP.

```bash
git clone https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio
cd 2026-grupo-11-brasilicio-gui-kaio
```

1. Backend (na raiz do repositório): siga o passo a passo de [backend/README.md](backend/README.md). Ele sobe em `http://127.0.0.1:8000`.
2. O `python backend/create_env.py` já preenche o `backend/.env` e o `frontend/.env.local`, incluindo o `SUAP_SYNC_SECRET` compartilhado. Falta só informar `ADMIN_USERNAME`/`ADMIN_PASSWORD` (backend) e `OAUTH2_CLIENT_ID`/`OAUTH2_CLIENT_SECRET` (frontend).
3. Frontend: siga [frontend/README.md](frontend/README.md). Ele sobe em `http://localhost:3000`.

## Deploy

Backend e frontend são dois projetos separados na Vercel (Root Directory `backend` e `frontend`). As variáveis de cada um estão nos respectivos READMEs e são cadastradas à mão no painel da Vercel; o `create_env.py` é só para desenvolvimento. Em produção o backend exige um banco PostgreSQL.

A produção só é atualizada quando uma Release é publicada (veja abaixo): o push na `main` não gera deploy de produção (`git.deploymentEnabled.main: false` nos `vercel.json`). Pushes nas outras branches continuam gerando deployments de preview.

## Versionamento e releases

O projeto segue o [Semantic Versioning](https://semver.org/lang/pt-BR/) (`MAJOR.MINOR.PATCH`), com versões e notas em [CHANGELOG.md](CHANGELOG.md). O [Release Please](https://github.com/googleapis/release-please) calcula a próxima versão a partir das mensagens de commit, no padrão [Conventional Commits](https://www.conventionalcommits.org/pt-br/):

| Commit | Exemplo | Efeito na versão | No CHANGELOG |
| ------ | ------- | ---------------- | ------------ |
| `feat` | `feat: filtro por tag no blog` | MINOR (2.2.0 → 2.3.0) | Funcionalidades |
| `fix` | `fix: corrige login pelo SUAP` | PATCH (2.2.0 → 2.2.1) | Correções |
| `!` ou rodapé `BREAKING CHANGE:` | `feat!: reformula a autenticação` | MAJOR (2.2.0 → 3.0.0) | BREAKING CHANGES |
| `refactor`, `perf`, `docs` | `refactor: divide o PostForm` | PATCH, se não houver `feat` | Refatorações, Desempenho, Documentação |
| `chore`, `style`, `test`, `ci`, `misc` | `chore: atualiza dependências` | nenhum | não aparecem |

Fluxo:

1. As funcionalidades entram na `dev` por PR, como sempre.
2. A `dev` vai para a `main` por PR (merge commit). Isso **não** publica a produção.
3. O GitHub Actions ([release-please.yml](.github/workflows/release-please.yml)) cria ou atualiza a PR de release `chore(main): release X.Y.Z`, com a nova versão e o CHANGELOG.
4. A equipe revisa e mescla a PR de release. A automação cria a tag `vX.Y.Z`, publica a Release no GitHub, faz o deploy de produção na Vercel (backend e depois frontend, conferindo se a versão nova está no ar) e abre a PR `main` → `dev` para sincronizar.

Para republicar uma versão (por exemplo, voltar para a anterior) ou testar o pipeline num preview: Actions → **Deploy na Vercel** → Run workflow, informando a tag e o ambiente.

## Decisões de projeto

- Conteúdo dos posts: HTML gerado pelo TipTap, sanitizado antes de ser exibido.
- Imagens: por URL externa ou por upload (JPEG, PNG, WebP ou GIF, até 4 MB), no meio do post (editor) e na capa. Os arquivos enviados ficam no próprio banco (tabela `Image`) e são servidos em `/api/backend/images/<id>/content`. A Galeria de imagens lista só os uploads.
- Texto alternativo: a capa tem um campo de descrição; as imagens do editor pedem a descrição ao inserir e podem ser editadas depois. Vazio significa imagem decorativa (`alt=""`).
- Autoria: o post mostra o nome de quem publicou e, se foi editado, de quem editou.
- Datas do post: `created_at` é gravado na criação e nunca muda (rascunhos também têm data). `published_at` marca a primeira publicação: continua guardado se o post voltar a rascunho e é reaproveitado se ele for republicado. `updated_at` só muda quando o conteúdo muda (título, subtítulo, slug, texto, tags, imagens ou capa); publicar, despublicar, fixar, apagar e restaurar não contam como edição.
- Slug: editável no formulário; mudar o slug quebra os links antigos.
- Identidade: o SUAP é a fonte dos dados do usuário (nome, e-mail, foto, curso e campus são atualizados a cada login).

## Pendências conhecidas

- Migrações de banco (Alembic): hoje as tabelas são criadas com `create_all`.
- Testes automatizados e CI.
