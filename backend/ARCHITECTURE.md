# Arquitetura do backend

## Estrutura de pastas

```text
backend/
├── api/
│   └── index.py          # Entrada serverless da Vercel (expõe `app`)
├── models/               # Entidades SQLAlchemy e relacionamentos
├── routes/               # Routers FastAPI, um por recurso
├── schemas/              # Modelos Pydantic de entrada e saída
├── scripts/
│   └── db_seed.py        # Dados de teste (create/remove)
├── services/             # Regras de negócio e acesso ao banco
├── __main__.py           # `python -m backend` (uvicorn com reload)
├── auth.py               # JWT, usuário atual e verificações de permissão
├── create_env.py         # Gera backend/.env e frontend/.env.local (só desenvolvimento)
├── database.py           # Engine, sessão, tipo de data UTC, create_db
├── main.py               # Aplicação, CORS, login e rotina de manutenção
├── requirements.txt
├── vercel.json           # Build, rotas e cron
└── .env.example
```

## Camadas

| Camada | Responsabilidade |
| ------ | ---------------- |
| `routes/` | Lê a requisição, aplica autorização, valida com `schemas/`, chama `services/` e monta a resposta JSON |
| `schemas/` | Formato dos dados que entram e saem da API (Pydantic) |
| `services/` | Regras de negócio e transações; é a única camada que consulta ou altera o banco |
| `models/` | Tabelas e relacionamentos |
| `auth.py` | `get_current_user`, `require_admin`, `require_suap_sync_secret` e `is_authorized` |
| `database.py` | `get_db` (uma sessão por requisição) e `create_db` |

## Fluxo de uma requisição

```text
HTTP ──> routes/ ──> auth.py        (JWT e papel)
            │
            ├──> schemas/           (validação)
            ├──> services/ ──> models/ ──> banco
            │
            └──> JSON
```

## Autenticação

- `POST /login` (matrícula e senha via SUAP), `POST /login/oauth` (identidade já sincronizada pelo frontend) e `POST /login/master` (Admin Master) devolvem um JWT HS256 de 8 horas.
- O papel é sempre lido do banco, nunca do token.
- Admin Master: o token tem `sub = "admin-master"`; é representado por `AdminMasterPrincipal` (papel `ADMIN`, `user_id = None`). Por isso não pode publicar nem usar a Ouvidoria.
- Rotas internas (`/users/suap`, `/login/oauth`) exigem o cabeçalho `X-SUAP-Sync-Secret`; o cron exige `Authorization: Bearer <CRON_SECRET>`.

## Banco de dados

- SQLite local (`instance/db.sqlite`) ou PostgreSQL via `DATABASE_URL`.
- Tabelas criadas com `create_all`. Não há migrações; mudar uma coluna exige recriar a tabela.
- Datas usam `UTCDateTime`, que exige data com fuso e sempre devolve UTC.
- Posts usam exclusão lógica (`deleted_at`/`deleted_by`) e são apagados definitivamente após 60 dias por `purge_expired_posts`.
- Perguntas da Ouvidoria também usam `deleted_at` (oculta) e só podem ser ocultadas se estiverem `FECHADO`.
- Constraints de PostgreSQL (`CHECK` de matrícula e de post fixado) não existem no SQLite; as mesmas regras são validadas nos services.

## Convenções

- Endpoint novo: adicione ao router do recurso em `routes/` e registre-o em `main.py` se for um recurso novo.
- Validação de payload em `schemas/`; regra de negócio e consultas em `services/`.
- Endpoints que lêem o corpo usam `async def` + `await request.json()`. Chamadas bloqueantes (como as ao SUAP) vão dentro de `await run_in_threadpool(...)`. Endpoints sem corpo podem ser `def` simples.
- Listagens devem ter `order_by` explícito.
- Mensagens de erro em inglês, no formato `{"error": "..."}`.
- Novas entidades ficam em `models/` e precisam ser importadas antes de `create_db()`.
- Datas expostas em UTC (ISO 8601).
