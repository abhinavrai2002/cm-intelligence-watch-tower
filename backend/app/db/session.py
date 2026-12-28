"""
Database configuration and session management for CM Intelligence Watchtower.
Supports SQLAlchemy 2.0 with async engine and robust connection pooling.
"""

import time
import asyncio
from typing import AsyncGenerator, Optional, Tuple
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy import text
from app.core.config import settings


class Base(DeclarativeBase):
    """Base declarative class for all SQLAlchemy 2.0 models."""
    pass


# Configurable database engine
is_sqlite = settings.DATABASE_URL.startswith("sqlite")

engine_kwargs = {"echo": settings.DATABASE_ECHO}
if not is_sqlite:
    engine_kwargs.update({
        "pool_size": settings.DB_POOL_SIZE,
        "max_overflow": settings.DB_MAX_OVERFLOW,
        "pool_timeout": settings.DB_POOL_TIMEOUT,
        "pool_recycle": settings.DB_POOL_RECYCLE,
        "pool_pre_ping": True,
    })

async_session_factory = None
engine = None

try:
    from sqlalchemy.ext.asyncio import (
        AsyncSession,
        async_sessionmaker,
        create_async_engine
    )
    engine = create_async_engine(settings.DATABASE_URL, **engine_kwargs)
    async_session_factory = async_sessionmaker(
        bind=engine,
        class_=AsyncSession,
        expire_on_commit=False,
        autocommit=False,
        autoflush=False,
    )
except (ImportError, Exception):
    AsyncSession = None
    async_sessionmaker = None
    engine = None


async def get_db() -> AsyncGenerator[AsyncSession, None]:
    """Dependency for obtaining an async database session."""
    if async_session_factory is None:
        raise RuntimeError("Database engine is not initialized. Running in Repository Demo Data mode.")
    async with async_session_factory() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()


async def check_db_connection(timeout_seconds: float = 3.0) -> Tuple[bool, str, float]:
    """
    Safely ping the database to verify active connectivity and measure query latency.
    Returns: (is_healthy: bool, status_message: str, latency_ms: float)
    """
    if engine is None or async_session_factory is None:
        return False, "Database engine uninitialized (Repository Demo Mode)", 0.0

    start_time = time.perf_counter()
    try:
        async with asyncio.timeout(timeout_seconds):
            async with async_session_factory() as session:
                res = await session.execute(text("SELECT 1"))
                _ = res.scalar()
                latency_ms = round((time.perf_counter() - start_time) * 1000, 2)
                return True, "Database connection operational", latency_ms
    except asyncio.TimeoutError:
        latency_ms = round((time.perf_counter() - start_time) * 1000, 2)
        return False, f"Database ping timed out after {timeout_seconds}s", latency_ms
    except Exception as exc:
        latency_ms = round((time.perf_counter() - start_time) * 1000, 2)
        return False, f"Database connection unavailable: {str(exc)}", latency_ms
