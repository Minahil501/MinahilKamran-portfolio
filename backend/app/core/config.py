"""Central application configuration, loaded from environment variables.

All secrets/config live here and only here — nothing below should ever be
hard-coded elsewhere in the app. See docs/SECURITY.md and docs/DEPLOYMENT.md.
"""
from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    # App
    environment: str = "development"
    project_name: str = "Portfolio CMS API"
    api_v1_prefix: str = "/api/v1"

    # Database
    database_url: str = "postgresql+asyncpg://portfolio:portfolio@localhost:5432/portfolio"

    # Auth
    jwt_secret_key: str = "insecure-dev-secret-change-me"
    jwt_algorithm: str = "HS256"
    jwt_access_token_expire_minutes: int = 30
    jwt_refresh_token_expire_days: int = 400  # browsers hard-cap cookie lifetime at 400 days

    # Cloudinary
    cloudinary_cloud_name: str = ""
    cloudinary_api_key: str = ""
    cloudinary_api_secret: str = ""

    # CORS - comma separated origins
    cors_origins: str = "http://localhost:3000"

    # Contact form
    contact_form_recipient_email: str = ""

    # One-time admin seed
    admin_email: str = ""
    admin_password: str = ""
    admin_full_name: str = "Admin"

    # RAG (Resume Tailor) — Hugging Face Inference for embeddings (free tier,
    # same pattern as StudyMate/SkillBridge); Groq for the generation step
    # since HF's free tier no longer serves any chat/instruct model directly
    # (their free hf-inference provider is embeddings/classification/etc.
    # only now — every chat model requires a paid third-party provider).
    # See app/rag/.
    hf_token: str = ""
    hf_embedding_model: str = "sentence-transformers/all-MiniLM-L6-v2"
    groq_api_key: str = ""
    groq_chat_model: str = "qwen/qwen3.6-27b"

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]

    @property
    def is_production(self) -> bool:
        return self.environment.lower() == "production"


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
