import os
from collections.abc import AsyncGenerator
from typing import Annotated, Any
from urllib.parse import parse_qs, urlencode, urlparse, urlunparse

from fastapi import Depends
from sqlalchemy.ext.asyncio import (
    AsyncEngine,
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.pool import NullPool

from app.core.config import get_settings


class Base(DeclarativeBase):
    pass


def normalize_async_db_url(database_url: str) -> tuple[str, dict[str, Any]]:
    """Normalize PostgreSQL URLs (including Supabase Session/Transaction poolers)."""
    connect_args: dict[str, Any] = {}
    if database_url.startswith("sqlite"):
        return database_url, {"check_same_thread": False}

    # Allow users to paste standard postgresql:// or postgres:// from Supabase
    if database_url.startswith("postgres://"):
        database_url = database_url.replace("postgres://", "postgresql+asyncpg://", 1)
    elif database_url.startswith("postgresql://"):
        database_url = database_url.replace("postgresql://", "postgresql+asyncpg://", 1)

    parsed = urlparse(database_url)
    query = parse_qs(parsed.query)
    if "sslmode" in query:
        ssl_val = query.pop("sslmode")[0]
        if ssl_val in {"require", "verify-ca", "verify-full"}:
            connect_args["ssl"] = "require"
    if "ssl" in query:
        ssl_val = query.pop("ssl")[0]
        if ssl_val in {"require", "true", "1"}:
            connect_args["ssl"] = "require"

    if parsed.port == 6543:
        connect_args["statement_cache_size"] = 0

    clean_query = urlencode(query, doseq=True)
    clean_url = urlunparse(parsed._replace(query=clean_query))
    return clean_url, connect_args


def create_engine_from_url(database_url: str) -> AsyncEngine:
    clean_url, connect_args = normalize_async_db_url(database_url)
    kwargs: dict[str, Any] = {
        "echo": False,
        "pool_pre_ping": True,
        "connect_args": connect_args,
    }
    if os.getenv("VERCEL") == "1" and not clean_url.startswith("sqlite"):
        kwargs["poolclass"] = NullPool
    return create_async_engine(clean_url, **kwargs)


_settings = get_settings()
engine: AsyncEngine = create_engine_from_url(_settings.DATABASE_URL)
AsyncSessionLocal = async_sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autoflush=False,
)


async def get_db() -> AsyncGenerator[AsyncSession, None]:
    async with AsyncSessionLocal() as session:
        try:
            yield session
        except Exception:
            await session.rollback()
            raise


DbSession = Annotated[AsyncSession, Depends(get_db)]
