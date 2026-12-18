import os
from pathlib import Path

from sqlalchemy.orm import DeclarativeBase, sessionmaker
from sqlalchemy.types import TypeDecorator
from sqlalchemy import DateTime, create_engine
from datetime import datetime, timezone

database_url = os.getenv("DATABASE_URL")
if not database_url:
    if os.getenv("VERCEL"):
        database_url = "sqlite:////tmp/ifpar.db"
    else:
        instance_directory = Path(__file__).resolve().parent.parent / "instance"
        instance_directory.mkdir(parents=True, exist_ok=True)
        database_url = f"sqlite:///{instance_directory / 'db.sqlite'}"
if database_url.startswith("postgres://"):
    database_url = database_url.replace("postgres://", "postgresql+psycopg://", 1)
elif database_url.startswith("postgresql://"):
    database_url = database_url.replace(
        "postgresql://", "postgresql+psycopg://", 1
    )

class Base(DeclarativeBase):
    pass

# pool_pre_ping: antes de usar uma conexão guardada no pool, testa se ela ainda está viva e, se o PostgreSQL já a fechou, abre outra.
# pool_recycle: descarta conexões com mais de 5 minutos.
engine = create_engine(database_url, pool_pre_ping=True, pool_recycle=300)
SessionLocal = sessionmaker(bind=engine, autoflush=False)


class UTCDateTime(TypeDecorator[datetime]):
    impl = DateTime
    cache_ok = True

    def load_dialect_impl(self, dialect):
        return dialect.type_descriptor(DateTime(timezone=True))

    def process_bind_param(self, value: datetime | None, dialect):
        if value is None:
            return None
        if value.tzinfo is None or value.utcoffset() is None:
            raise ValueError("UTCDateTime requires a timezone-aware datetime")

        value = value.astimezone(timezone.utc)
        if dialect.name == "sqlite":
            return value.replace(tzinfo=None)
        return value

    def process_result_value(self, value: datetime | None, _):
        if value is None:
            return None
        if value.tzinfo is None or value.utcoffset() is None:
            return value.replace(tzinfo=timezone.utc)
        return value.astimezone(timezone.utc)

def utc_now() -> datetime:
    return datetime.now(timezone.utc)

def create_db():
    Base.metadata.create_all(bind=engine, checkfirst=True)

    with engine.begin() as connection:
        if engine.dialect.name == "sqlite":
            columns = {
                row[1]
                for row in connection.exec_driver_sql('PRAGMA table_info("Image")')
            }
            if "data" not in columns:
                connection.exec_driver_sql('ALTER TABLE "Image" ADD COLUMN data BLOB')
            if "content_type" not in columns:
                connection.exec_driver_sql(
                    'ALTER TABLE "Image" ADD COLUMN content_type VARCHAR(100)'
                )
            # enquadramento e formato da capa (bancos criados antes dessas colunas)
            link_columns = {
                row[1]
                for row in connection.exec_driver_sql(
                    'PRAGMA table_info("Mapping_Post_Image")'
                )
            }
            for column in ("focus_x", "focus_y", "zoom", "aspect"):
                if column not in link_columns:
                    connection.exec_driver_sql(
                        f'ALTER TABLE "Mapping_Post_Image" ADD COLUMN {column} FLOAT'
                    )
            # data de criação do post (bancos criados antes dessa coluna)
            post_columns = {
                row[1] for row in connection.exec_driver_sql('PRAGMA table_info("Post")')
            }
            if "created_at" not in post_columns:
                connection.exec_driver_sql('ALTER TABLE "Post" ADD COLUMN created_at DATETIME')
        elif engine.dialect.name == "postgresql":
            connection.exec_driver_sql(
                'ALTER TABLE "Image" ADD COLUMN IF NOT EXISTS data BYTEA'
            )
            connection.exec_driver_sql(
                'ALTER TABLE "Image" ADD COLUMN IF NOT EXISTS content_type VARCHAR(100)'
            )
            for column in ("focus_x", "focus_y", "zoom", "aspect"):
                connection.exec_driver_sql(
                    f'ALTER TABLE "Mapping_Post_Image" ADD COLUMN IF NOT EXISTS {column} FLOAT'
                )
            connection.exec_driver_sql(
                'ALTER TABLE "Post" ADD COLUMN IF NOT EXISTS created_at TIMESTAMP WITH TIME ZONE'
            )

        # posts antigos não têm data de criação: usa a melhor estimativa (publicação, senão última edição, senão exclusão, senão agora)
        connection.exec_driver_sql(
            'UPDATE "Post" SET created_at = '
            "COALESCE(published_at, updated_at, deleted_at, CURRENT_TIMESTAMP) "
            "WHERE created_at IS NULL"
        )

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()