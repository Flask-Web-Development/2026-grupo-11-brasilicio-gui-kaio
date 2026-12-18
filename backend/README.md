# Portal de Apoio Estudantil - Backend

API REST em FastAPI com SQLAlchemy, Pydantic e JWT. Responsável por autenticação, usuários, posts, tags, imagens e Ouvidoria.

## Executar localmente

Todos os comandos abaixo são executados **na raiz do repositório** (a pasta que contém `backend/` e `frontend/`).

```bash
python -m venv .venv
```

Ative o ambiente virtual:

```bash
# Windows PowerShell
.\.venv\Scripts\Activate.ps1

# Windows CMD
.venv\Scripts\activate.bat

# Linux/macOS
source .venv/bin/activate
```

Instale as dependências e gere os arquivos `.env` (backend e frontend):

```bash
pip install -r backend/requirements.txt
python backend/create_env.py
```

O `requirements.txt` fixa só as dependências diretas; o pip resolve o resto. Para atualizar uma versão, altere o número no `requirements.txt`, reinstale, teste e gere o lock de novo com `pip freeze > backend/requirements.lock.txt` (arquivo será gerado apenas para validação; apagar ele depois).

O script cria `backend/.env` (a partir de `backend/.env.example`) e também `frontend/.env.local` (a partir de `frontend/.env.example`), já com os segredos preenchidos, sem copiar e colar. Ele vale **só para desenvolvimento**.

- **Backend:** as variáveis marcadas com `generate` (`JWT_SECRET_KEY`, `SUAP_SYNC_SECRET` e `CRON_SECRET`) são **regeneradas a cada execução**. As demais (`DATABASE_URL`, `ADMIN_USERNAME` etc.) são mantidas se o `.env` já existe.
- **Frontend:** o `SUAP_SYNC_SECRET` recebe o mesmo valor do backend a cada execução. O `SESSION_SECRET` só é gerado se ainda estiver com o texto de exemplo. As outras variáveis do `.env.local` são mantidas.
- Ao rodar de novo, reinicie backend e frontend: os tokens e as sessões antigos deixam de valer.

Depois do script, preencha à mão `ADMIN_USERNAME` e `ADMIN_PASSWORD` em `backend/.env` (Admin Master) e `OAUTH2_CLIENT_ID` e `OAUTH2_CLIENT_SECRET` em `frontend/.env.local`.

(Opcional) Dados de teste:

```bash
python -m backend.scripts.db_seed create   # cria
python -m backend.scripts.db_seed remove   # remove
```

Os usuários do seed existem só no banco; para entrar no portal use sua conta SUAP.

Inicie o servidor:

```bash
python -m backend
```

A API fica em `http://127.0.0.1:8000` e a documentação interativa (OpenAPI) em `http://127.0.0.1:8000/docs`.

## Variáveis de ambiente

| Variável | Obrigatória | Descrição |
| -------- | ----------- | --------- |
| `JWT_SECRET_KEY` | sim | Chave do JWT; na Vercel precisa de 32+ caracteres |
| `DATABASE_URL` | produção | `sqlite:///...` para testes; PostgreSQL em produção. Sem ela, localmente usa `instance/db.sqlite` |
| `ADMIN_USERNAME` / `ADMIN_PASSWORD` | para o Admin Master | Credenciais independentes do Admin Master. Sem elas, `/login/master` responde 503 |
| `SUAP_SYNC_SECRET` | sim | Segredo compartilhado com o frontend (`X-SUAP-Sync-Secret`) |
| `SUAP_PUBLIC_API_URL` | não | Padrão `https://suap.ifrn.edu.br` |
| `CORS_ORIGINS` | não | Origens permitidas, separadas por vírgula. Padrão `http://localhost:3000` |
| `CRON_SECRET` | produção | Autoriza o expurgo diário da lixeira |

## Deploy na Vercel

1. Crie um projeto Vercel com `backend` como Root Directory. `vercel.json` e `api/index.py` expõem o FastAPI como função serverless e agendam o cron diário.
2. Configure um banco PostgreSQL persistente em `DATABASE_URL`. Sem ele a aplicação não deve ir para produção: o SQLite em `/tmp` é apagado entre execuções.
3. Configure as demais variáveis da tabela acima. `SUAP_SYNC_SECRET` deve ser idêntico ao do frontend.
4. As tabelas são criadas automaticamente quando o backend sobe (`create_all`). Não rode o `db_seed` em produção: ele cadastra dados de teste.

### Variáveis em produção

O `create_env.py` **não vale para produção**: `.env` e `.env.local` não vão para o Git nem para a Vercel. Em produção as variáveis são cadastradas **à mão** no painel de cada projeto (Settings → Environment Variables).

- Gere valores novos, sem reaproveitar os de desenvolvimento: `python -c "import secrets; print(secrets.token_urlsafe(64))"`.
- Backend: `JWT_SECRET_KEY`, `SUAP_SYNC_SECRET`, `CRON_SECRET`, `DATABASE_URL`, `ADMIN_USERNAME`, `ADMIN_PASSWORD` e `CORS_ORIGINS`.
- Frontend: `SESSION_SECRET`, `SUAP_SYNC_SECRET` (o **mesmo valor** do backend), `BACKEND_API_URL`, `OAUTH2_CLIENT_ID`, `OAUTH2_CLIENT_SECRET` e `OAUTH2_REDIRECT_URI`.

## API

Documentação completa e sempre atualizada: `/docs`. Resumo:

**Autenticação**

| Rota | Descrição |
| ---- | --------- |
| `POST /login` | Matrícula e senha validadas no SUAP; devolve `access_token` |
| `POST /login/oauth` | Troca a identidade já sincronizada pelo callback OAuth por um JWT. Exige `X-SUAP-Sync-Secret` |
| `POST /login/master` | Admin Master (`ADMIN_USERNAME`/`ADMIN_PASSWORD`) |
| `POST /users/suap` | Sincroniza o perfil SUAP. Exige `X-SUAP-Sync-Secret` |

O JWT expira em 8 horas e é enviado como `Authorization: Bearer <token>`. O frontend o guarda em cookie de sessão HttpOnly e o repassa pelo proxy `/api/backend/*`.

**Recursos**

| Rota | Acesso |
| ---- | ------ |
| `GET /tags`, `GET /tags/{id}` | público |
| `POST/PUT/DELETE /tags` | admin |
| `GET /posts/public` (`page`, `per_page`, `q`, `tag_id`), `GET /posts/public/{slug}` | público |
| `GET/POST /posts`, `GET/PUT/DELETE /posts/{id}`, `GET /posts/dashboard`, `GET /posts/trash`, `POST /posts/{id}/restore` | admin |
| `GET /users`, `PUT /users/{id}/role` | admin |
| `GET /users/{id}` | o próprio usuário ou admin |
| `GET/POST /ombudsman/questions`, `GET/PUT/DELETE /ombudsman/questions/{id}` | logado (aluno vê só as suas; admin vê todas) |
| `GET/POST /ombudsman/questions/{id}/messages`, `GET/PUT/DELETE /ombudsman/messages/{id}` | dono da pergunta ou admin |
| `GET/POST /images`, `POST /images/upload`, `GET/PUT/DELETE /images/{id}` | admin |
| `GET /images/{id}/content` | público (serve o arquivo enviado por upload) |
| `GET /maintenance/purge-expired-posts` | cron da Vercel, com `CRON_SECRET` |

## Regras importantes

- Respostas são JSON sem envelope. Erros vêm como `{"error": "..."}` ou `{"errors": [{"msg": "..."}]}`; alguns 403 vêm sem corpo.
- Listagem pública: `page` começa em 1 e a resposta traz `items`, `page`, `per_page`, `total` e `has_next`. Posts fixados vêm primeiro. Os itens são resumos: não trazem `content`, trazem `excerpt` (até 160 caracteres, sem HTML). O `content` completo só vem em `GET /posts/public/{slug}`.
- Só post `PUBLICADO` pode ser fixado. Voltar para rascunho apaga a data de publicação.
- `DELETE /posts/{id}` envia o post para a lixeira (`deleted_at`). `restore` o devolve como rascunho. Posts na lixeira há mais de 60 dias são apagados pelo cron.
- `PUT /posts/{id}` troca tags e imagens inteiras quando elas são enviadas.
- Capa do post: `POST`/`PUT /posts` aceitam `thumbnail_url` (URL http/https ou o path de uma imagem enviada, `/api/backend/images/<id>/content`) e `thumbnail_alt` (texto alternativo, até 500 caracteres). A API cria ou reaproveita a `Image` com esse `path` e a liga ao post como `THUMBNAIL`. No `PUT`, mandar `null` ou `""` remove a capa (ou o texto alternativo) e omitir o campo mantém o atual. Todas as respostas de post trazem `thumbnail_url` e `thumbnail_alt` (ou `null`).
- Enquadramento da capa: `thumbnail_focus_x` e `thumbnail_focus_y` (ponto de foco, 0 a 100, em % da imagem) e `thumbnail_zoom` (1 a 3), mais o formato `thumbnail_aspect` (largura / altura, 0,5 a 2; vazio = 16:9). Ficam no vínculo `THUMBNAIL` (`Mapping_Post_Image.focus_x`, `focus_y`, `zoom`, `aspect`), não na `Image`: a mesma imagem continua inteira no corpo do post, na galeria e em outros posts. `null` = padrão (centro, sem zoom); no `PUT`, omitir mantém o atual. As colunas são criadas no startup em bancos antigos (`create_db`).
- Upload: `POST /images/upload` (multipart, campo `file`) aceita JPEG, PNG, WebP ou GIF de até 4 MB (a Vercel recusa corpos acima de 4,5 MB) e confere a assinatura do arquivo.
- `DELETE /images/{id}` sem `?confirm=true` não apaga: responde 409 com `usage_count` (posts que usam a imagem como capa ou no conteúdo). Com `confirm=true`, apaga a imagem e os vínculos dela em `Mapping_Post_Image`; o HTML dos posts não é alterado.
- `DELETE` em uma pergunta da Ouvidoria: admin encerra (`FECHADO`); aluno oculta.
- O Admin Master tem papel `ADMIN` mas não tem linha em `User`: não pode publicar nem usar a Ouvidoria.
- Datas em UTC (ISO 8601).

Veja [ARCHITECTURE.md](ARCHITECTURE.md) para a estrutura do código.
