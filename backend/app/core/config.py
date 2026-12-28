import os
from typing import List, Union, Optional
from pydantic import AnyHttpUrl, field_validator, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    PROJECT_NAME: str = "CM Intelligence Watchtower"
    PROJECT_DESCRIPTION: str = (
        "Bihar Governance Intelligence & Decision-Support Command Platform — Production Ready"
    )
    VERSION: str = "1.0.0-phase17"
    API_V1_STR: str = "/api/v1"
    ENVIRONMENT: str = "development"  # development, staging, production, test
    DEBUG: bool = True

    # Security
    SECRET_KEY: str = "change-this-in-production-super-secret-governance-key-2026"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 days
    ALGORITHM: str = "HS256"

    # Host Validation
    ALLOWED_HOSTS: List[str] = ["*"]

    # CORS
    BACKEND_CORS_ORIGINS: Union[List[str], str] = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:8000",
        "http://127.0.0.1:8000",
    ]

    @field_validator("BACKEND_CORS_ORIGINS", mode="after")
    @classmethod
    def assemble_cors_origins(cls, v: Union[str, List[str]]) -> List[str]:
        if isinstance(v, str):
            if v.startswith("[") and v.endswith("]"):
                import json
                try:
                    return json.loads(v)
                except Exception:
                    pass
            return [i.strip() for i in v.split(",") if i.strip()]
        return v

    # Rate Limiting (requests per minute per IP)
    RATE_LIMIT_ENABLED: bool = True
    RATE_LIMIT_PER_MINUTE: int = 180
    RATE_LIMIT_AUTH_PER_MINUTE: int = 20

    # Database (PostgreSQL / SQLite fallback for development)
    DATABASE_URL: str = "postgresql+asyncpg://postgres:postgres@localhost:5432/cm_watchtower_db"
    DATABASE_ECHO: bool = False
    DB_POOL_SIZE: int = 20
    DB_MAX_OVERFLOW: int = 10
    DB_POOL_TIMEOUT: int = 30
    DB_POOL_RECYCLE: int = 1800

    # Logging & Telemetry
    LOG_LEVEL: str = "INFO"
    LOG_FORMAT: str = "json"  # json in production, text in development

    # Storage & Backups
    STORAGE_PATH: str = "storage"
    BACKUP_DIR: str = "backups"

    # Platform State Metadata
    PLATFORM_NAME: str = "CM INTELLIGENCE WATCHTOWER"
    STATE_FOCUS: str = "Bihar"
    DATA_SOURCE_MODE: str = "DEMO_MODE"
    DEMO_DATA_NOTICE: str = (
        "DEMO DATA NOTICE: All metrics, department statistics, district data, and alerts "
        "are simulated demonstrative structures for architecture verification and do not represent actual government records."
    )

    @model_validator(mode="after")
    def validate_production_security(self) -> "Settings":
        """Strict validation when running in production environment."""
        if self.ENVIRONMENT.lower() == "production":
            # Force DEBUG to False in production
            self.DEBUG = False
            # Ensure insecure default secret key is never used in production
            if "change-this-in-production" in self.SECRET_KEY:
                raise ValueError(
                    "CRITICAL SECURITY CONFIGURATION ERROR: "
                    "Insecure default SECRET_KEY detected in production environment! "
                    "Set a secure 64-character SECRET_KEY in your production environment variables."
                )
        return self

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore"
    )


settings = Settings()
