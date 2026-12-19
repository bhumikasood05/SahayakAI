"""Centralized environment configuration and startup validation for SahayakAI."""

import os
import secrets
import warnings

from dotenv import load_dotenv

load_dotenv()

APP_ENV = os.getenv("APP_ENV", "development").strip().lower()
IS_PRODUCTION = APP_ENV == "production"

# --- Database ---
_raw_db_url = os.getenv("DATABASE_URL", "").strip()
if not _raw_db_url:
    if IS_PRODUCTION:
        raise RuntimeError(
            "DATABASE_URL environment variable is required when APP_ENV=production."
        )
    DATABASE_URL = "sqlite:///./sahayakai.db"
else:
    if _raw_db_url.startswith("postgres://"):
        DATABASE_URL = "postgresql://" + _raw_db_url[len("postgres://") :]
    else:
        DATABASE_URL = _raw_db_url

# --- JWT Security ---
_raw_secret = os.getenv("SECRET_KEY", "").strip()
if not _raw_secret:
    if IS_PRODUCTION:
        raise RuntimeError(
            "SECRET_KEY environment variable is required when APP_ENV=production."
        )
    SECRET_KEY = secrets.token_urlsafe(32)
    warnings.warn(
        "SECRET_KEY is not set; using an ephemeral key for this session. "
        "Set SECRET_KEY in backend/.env for persistent JWT sessions.",
        RuntimeWarning,
        stacklevel=1,
    )
elif IS_PRODUCTION and len(_raw_secret) < 32:
    raise RuntimeError(
        "SECRET_KEY must be at least 32 characters long when APP_ENV=production."
    )
else:
    SECRET_KEY = _raw_secret

ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "60"))

# --- CORS ---
_raw_cors = os.getenv(
    "CORS_ORIGINS",
    "" if IS_PRODUCTION else "http://localhost:5173,http://127.0.0.1:5173",
)
CORS_ORIGINS = [
    origin.strip().rstrip("/")
    for origin in _raw_cors.split(",")
    if origin.strip()
]
if IS_PRODUCTION and (not CORS_ORIGINS or "*" in CORS_ORIGINS):
    raise RuntimeError(
        "CORS_ORIGINS must list explicit trusted origins (not '*') when APP_ENV=production."
    )
