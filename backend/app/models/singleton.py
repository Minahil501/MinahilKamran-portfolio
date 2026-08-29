"""Singleton-ish tables (one conceptual row) + social links.
See docs/DATABASE.md#about_profile-singleton and #site_settings-singleton.
"""
import enum
import uuid
from datetime import datetime

from sqlalchemy import Boolean, DateTime, ForeignKey, Integer, String, Text, func
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base, TimestampMixin, UUIDPrimaryKeyMixin


class AboutProfile(UUIDPrimaryKeyMixin, Base):
    __tablename__ = "about_profile"

    full_name: Mapped[str] = mapped_column(String(255), nullable=False, default="")
    headline: Mapped[str] = mapped_column(String(255), nullable=False, default="")
    short_intro: Mapped[str] = mapped_column(Text, nullable=False, default="")
    bio_markdown: Mapped[str] = mapped_column(Text, nullable=False, default="")
    profile_image_media_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True), ForeignKey("media.id", ondelete="SET NULL"), nullable=True
    )
    location: Mapped[str | None] = mapped_column(String(255), nullable=True)
    years_experience_override: Mapped[int | None] = mapped_column(Integer, nullable=True)
    career_direction: Mapped[str | None] = mapped_column(String(500), nullable=True)
    resume_media_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True), ForeignKey("media.id", ondelete="SET NULL"), nullable=True
    )
    resume_external_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    meta_title: Mapped[str | None] = mapped_column(String(255), nullable=True)
    meta_description: Mapped[str | None] = mapped_column(String(500), nullable=True)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False
    )


class SocialPlatform(str, enum.Enum):
    LINKEDIN = "linkedin"
    GITHUB = "github"
    TWITTER = "twitter"
    EMAIL = "email"
    OTHER = "other"


class SocialLink(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    __tablename__ = "social_links"

    platform: Mapped[SocialPlatform] = mapped_column(
        String(20), default=SocialPlatform.OTHER, nullable=False
    )
    url: Mapped[str] = mapped_column(String(500), nullable=False)
    label: Mapped[str | None] = mapped_column(String(120), nullable=True)
    display_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_visible: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)


class SiteSettings(UUIDPrimaryKeyMixin, Base):
    __tablename__ = "site_settings"

    contact_email: Mapped[str | None] = mapped_column(String(255), nullable=True)
    contact_form_enabled: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    maintenance_mode: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    analytics_id: Mapped[str | None] = mapped_column(String(120), nullable=True)
    og_image_media_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True), ForeignKey("media.id", ondelete="SET NULL"), nullable=True
    )
    theme_default: Mapped[str] = mapped_column(String(20), default="dark", nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False
    )
