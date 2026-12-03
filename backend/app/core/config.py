import os
from pathlib import Path
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parents[2]
load_dotenv(BASE_DIR / ".env")


def _normalizar_database_url(url: str) -> str:
    """Garante compatibilidade automática com URLs do Neon, Supabase e Render usando psycopg v3."""
    url = url.strip()
    if url.startswith("postgres://"):
        return "postgresql+psycopg://" + url[len("postgres://"):]
    if url.startswith("postgresql://") and "+psycopg" not in url:
        return "postgresql+psycopg://" + url[len("postgresql://"):]
    return url


class Settings:
    PROJECT_NAME: str = "QualiHub API"
    VERSION: str = "2.0.0"
    DATABASE_URL: str = _normalizar_database_url(
        os.getenv(
            "DATABASE_URL",
            "postgresql+psycopg://qualihub:qualihub123@localhost:5432/qualihub",
        )
    )
    JWT_SECRET: str = os.getenv("JWT_SECRET", "qualihub-dev-secret-troque-em-producao")
    JWT_EXPIRE_HOURS: int = int(os.getenv("JWT_EXPIRE_HOURS", "12"))
    CORS_ORIGINS: list[str] = [
        o.strip()
        for o in os.getenv("CORS_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000").split(",")
        if o.strip()
    ]


settings = Settings()
