"""Runtime configuration, loaded from backend/.env (or environment)."""
from __future__ import annotations

import os
from pathlib import Path

from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")


def _csv(name: str, default: str = "") -> list[str]:
    return [item.strip() for item in os.getenv(name, default).split(",") if item.strip()]


class Settings:
    DB_HOST = os.getenv("DB_HOST", "127.0.0.1")
    DB_PORT = int(os.getenv("DB_PORT", "3307"))
    DB_USER = os.getenv("DB_USER", "wp")
    DB_PASSWORD = os.getenv("DB_PASSWORD", "wp")
    DB_NAME = os.getenv("DB_NAME", "wordpress")
    DB_PREFIX = os.getenv("DB_PREFIX", "f1_")

    # New Python-owned database.
    DATABASE_URL = os.getenv(
        "DATABASE_URL",
        "postgresql+psycopg://mechci:mechci@127.0.0.1:5432/mechci",
    )

    # Admin area protection (HTTP Basic).
    ADMIN_USER = os.getenv("ADMIN_USER", "admin")
    ADMIN_PASSWORD_HASH = os.getenv("ADMIN_PASSWORD_HASH", "")
    SECRET_KEY = os.getenv("SECRET_KEY", "change-me")

    # Public base URL used to rewrite asset URLs stored in WordPress.
    PUBLIC_SITE_URL = os.getenv("PUBLIC_SITE_URL", "http://localhost:8000").rstrip("/")

    CORS_ORIGINS = _csv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173")

    SMTP_HOST = os.getenv("SMTP_HOST", "")
    SMTP_PORT = int(os.getenv("SMTP_PORT", "587"))
    SMTP_USER = os.getenv("SMTP_USER", "")
    SMTP_PASSWORD = os.getenv("SMTP_PASSWORD", "")
    SMTP_USE_TLS = os.getenv("SMTP_USE_TLS", "1") == "1"
    MAIL_TO = os.getenv("MAIL_TO", "info@mechci.com")
    MAIL_FROM = os.getenv("MAIL_FROM", "info@mechci.com")

    UPLOAD_DIR = Path(os.getenv("UPLOAD_DIR", str(BASE_DIR / "data" / "uploads")))
    SUBMISSIONS_LOG = Path(os.getenv("SUBMISSIONS_LOG", str(BASE_DIR / "data" / "submissions.jsonl")))
    MAX_UPLOAD_MB = int(os.getenv("MAX_UPLOAD_MB", "10"))
    ALLOWED_CV_EXTENSIONS = {".pdf", ".doc", ".docx"}


settings = Settings()
