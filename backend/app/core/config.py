from functools import lru_cache
from typing import Annotated, Literal

from pydantic import Field, field_validator, model_validator
from pydantic_settings import BaseSettings, NoDecode, SettingsConfigDict

DEFAULT_DEV_SECRET_KEY = "dev-secret-key-change-in-production-32bytes"


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    APP_NAME: str = "Frame The Fit"
    APP_ENV: str = "development"
    DEBUG: bool = False
    API_V1_PREFIX: str = "/api/v1"
    SECRET_KEY: str = DEFAULT_DEV_SECRET_KEY
    TIMEZONE: str = "Asia/Kolkata"

    DATABASE_URL: str = "postgresql+asyncpg://postgres:postgres@localhost:5432/photobooth_brand"

    CORS_ORIGINS: Annotated[list[str], NoDecode] = Field(
        default_factory=lambda: ["http://localhost:5173", "http://127.0.0.1:5173"]
    )

    SESSION_COOKIE_NAME: str = "pb_admin_session"
    CSRF_COOKIE_NAME: str = "pb_csrf_token"
    SESSION_TTL_HOURS: int = 24
    COOKIE_SECURE: bool = False
    COOKIE_SAMESITE: Literal["lax", "strict", "none"] = "lax"

    NOTIFICATIONS_ENABLED: bool = False
    SMTP_HOST: str = ""
    SMTP_PORT: int = 587
    SMTP_USER: str = ""
    SMTP_PASSWORD: str = ""
    SMTP_FROM_EMAIL: str = "no-reply@framethefit.in"
    ADMIN_NOTIFICATION_EMAIL: str = ""

    BRAND_NAME: str = "Frame The Fit"
    BRAND_TAGLINE: str = "Photo Booth Hardware, Software & Event Experiences"
    CONTACT_EMAIL: str = "hello@framethefit.in"
    CONTACT_PHONE: str = "+91 98200 00000"
    BUSINESS_LOCATION: str = "Mumbai & Bengaluru, India"

    @field_validator("CORS_ORIGINS", mode="before")
    @classmethod
    def parse_cors_origins(cls, value: str | list[str]) -> list[str]:
        if isinstance(value, str):
            return [item.strip() for item in value.split(",") if item.strip()]
        return value

    @model_validator(mode="after")
    def validate_production_security(self) -> "Settings":
        if self.APP_ENV.lower() == "production" and (
            self.SECRET_KEY == DEFAULT_DEV_SECRET_KEY
            or "change-me" in self.SECRET_KEY.lower()
            or len(self.SECRET_KEY) < 32
        ):
            raise ValueError(
                "SECRET_KEY must be overridden with a 32+ character secret in production"
            )
        return self


@lru_cache
def get_settings() -> Settings:
    return Settings()


SettingsDep = Annotated[Settings, get_settings]
