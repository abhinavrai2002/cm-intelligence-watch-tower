"""
Database Initialization & Health Verification Script
Usage:
    python scripts/init_db.py [--check-only] [--create-tables]
"""

import sys
import os
import asyncio
import argparse

# Ensure backend root is on sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.core.config import settings
from app.db.session import engine, check_db_connection, Base
import app.models  # Ensure all 118 models are imported


async def main():
    parser = argparse.ArgumentParser(description="CM Intelligence Watchtower Database Initializer")
    parser.add_argument("--check-only", action="store_true", help="Test connection only without schema modification")
    parser.add_argument("--create-tables", action="store_true", help="Create tables directly using metadata")
    args = parser.parse_args()

    print(f"=== CM Intelligence Watchtower — Database Verification ===")
    print(f"Environment: {settings.ENVIRONMENT}")
    print(f"Database URL: {settings.DATABASE_URL.split('@')[-1] if '@' in settings.DATABASE_URL else settings.DATABASE_URL}")
    print(f"Data Source Mode: {settings.DATA_SOURCE_MODE}")
    print(f"Registered Models Table Count: {len(Base.metadata.tables)}")

    is_connected, msg, latency = await check_db_connection(timeout_seconds=3.0)
    print(f"Connection Status: {'SUCCESS' if is_connected else 'OFFLINE'} ({msg}, latency={latency}ms)")

    if args.check_only:
        sys.exit(0 if is_connected else 1)

    if args.create_tables:
        if not is_connected:
            print("Cannot create tables: Database server is offline.")
            sys.exit(1)
        print("Creating all metadata tables...")
        async with engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)
        print("All tables successfully initialized!")


if __name__ == "__main__":
    asyncio.run(main())
