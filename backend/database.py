import os
from pathlib import Path

from flask_sqlalchemy import SQLAlchemy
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

engine = create_engine(database_url)
SessionLocal = sessionmaker(bind=engine, autoflush=False)

db = SQLAlchemy(model_class=Base)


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
    #TODO: get it to put this in the instance folder
    Base.metadata.create_all(bind=engine, checkfirst=True)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()