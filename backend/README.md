# Portal de Apoio ao Estudante - Backend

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

Instale as dependências e gere o `backend/.env`:

```bash
pip install -r backend/requirements.txt
python backend/create_env.py
```

O script cria `backend/.env` a partir de `backend/.env.example` e gera valores aleatórios para as variáveis marcadas com `generate`. Se o `.env` já existe, os segredos existentes são mantidos; para trocá-los, apague a variável do `.env` e rode o script de novo.

Edite o `backend/.env` e preencha `ADMIN_USERNAME` e `ADMIN_PASSWORD` (Admin Master). Depois copie o valor de `SUAP_SYNC_SECRET` para `frontend/.env.local`.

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
4. Crie as tabelas rodando uma vez `python -m backend.scripts.db_seed create` (ou apenas a criação das tabelas) apontando para o banco de produção.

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
| `/images` | admin (sem upload por enquanto) |
| `GET /maintenance/purge-expired-posts` | cron da Vercel, com `CRON_SECRET` |

## Regras importantes

- Respostas são JSON sem envelope. Erros vêm como `{"error": "..."}` ou `{"errors": [{"msg": "..."}]}`; alguns 403 vêm sem corpo.
- Listagem pública: `page` começa em 1 e a resposta traz `items`, `page`, `per_page`, `total` e `has_next`. Posts fixados vêm primeiro.
- Só post `PUBLICADO` pode ser fixado. Voltar para rascunho apaga a data de publicação.
- `DELETE /posts/{id}` envia o post para a lixeira (`deleted_at`). `restore` o devolve como rascunho. Posts na lixeira há mais de 60 dias são apagados pelo cron.
- `PUT /posts/{id}` troca tags e imagens inteiras quando elas são enviadas.
- `DELETE` em uma pergunta da Ouvidoria: admin encerra (`FECHADO`); aluno oculta.
- O Admin Master tem papel `ADMIN` mas não tem linha em `User`: não pode publicar nem usar a Ouvidoria.
- Datas em UTC (ISO 8601).

Veja [ARCHITECTURE.md](ARCHITECTURE.md) para a estrutura do código.
