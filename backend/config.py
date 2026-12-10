"""Application configuration. Every secret is read from the environment (.env locally), never hardcoded."""
import os
import secrets

from dotenv import load_dotenv

load_dotenv()


def _bool(name: str, default: bool = False) -> bool:
    return os.getenv(name, str(default)).strip().lower() in {"1", "true", "yes", "on"}


class Config:
    # Flask / sessions
    SECRET_KEY = os.getenv("FLASK_SECRET_KEY") or secrets.token_hex(32)
    SESSION_COOKIE_HTTPONLY = True
    SESSION_COOKIE_SAMESITE = "Lax"
    SESSION_COOKIE_SECURE = _bool("SESSION_COOKIE_SECURE", False)  # set True behind HTTPS
    PERMANENT_SESSION_LIFETIME = 60 * 60 * 2  # admin session expires after 2 hours
    MAX_CONTENT_LENGTH = 8 * 1024 * 1024  # 8 MB certificate upload cap

    # CSRF (Flask-WTF)
    WTF_CSRF_TIME_LIMIT = 60 * 60 * 2

    # MySQL
    DB_HOST = os.getenv("DB_HOST", "127.0.0.1")
    DB_PORT = int(os.getenv("DB_PORT", "3306"))
    DB_USER = os.getenv("DB_USER", "")
    DB_PASSWORD = os.getenv("DB_PASSWORD", "")
    DB_NAME = os.getenv("DB_NAME", "susaadhana")

    # Security / alerts
    LOGIN_LIMIT = os.getenv("LOGIN_LIMIT", "5 per minute; 20 per hour")
    ALERT_EMAIL_TO = os.getenv("ALERT_EMAIL_TO", "")
    SMTP_HOST = os.getenv("SMTP_HOST", "")
    SMTP_PORT = int(os.getenv("SMTP_PORT", "587"))
    SMTP_USER = os.getenv("SMTP_USER", "")
    SMTP_PASSWORD = os.getenv("SMTP_PASSWORD", "")
    SMTP_FROM = os.getenv("SMTP_FROM", "")
    CONTACT_NOTIFY_EMAIL = os.getenv("CONTACT_NOTIFY_EMAIL", "")

    # CORS (only used if the frontend is served from a different origin)
    CORS_ORIGINS = [o.strip() for o in os.getenv("CORS_ORIGINS", "http://localhost:5173").split(",") if o.strip()]
