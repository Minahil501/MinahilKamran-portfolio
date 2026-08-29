"""Shared taxonomy used across content types: technologies, tags, project categories.
See docs/DATABASE.md#technologies-shared-taxonomy and docs/CONTENT_MODEL.md#category-taxonomies.
"""
import enum
import uuid

from sqlalchemy import ForeignKey, String, Text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base, TimestampMixin, UUIDPrimaryKeyMixin


class TechnologyCategory(str, enum.Enum):
    AI_ML = "ai_ml"
    GENAI = "genai"
    DEV = "dev"
    DATA = "data"
    CLOUD = "cloud"
    PROGRAMMING = "programming"
    OTHER = "other"


class Technology(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    __tablename__ = "technologies"

    name: Mapped[str] = mapped_column(String(100), unique=True, nullable=False)
    slug: Mapped[str] = mapped_column(String(120), unique=True, index=True, nullable=False)
    category: Mapped[TechnologyCategory] = mapped_column(
        String(20), default=TechnologyCategory.OTHER, nullable=False
    )
    icon_media_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True), ForeignKey("media.id", ondelete="SET NULL"), nullable=True
    )
    website_url: Mapped[str | None] = mapped_column(String(500), nullable=True)


class Tag(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    __tablename__ = "tags"

    name: Mapped[str] = mapped_column(String(100), unique=True, nullable=False)
    slug: Mapped[str] = mapped_column(String(120), unique=True, index=True, nullable=False)


class ProjectCategory(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    __tablename__ = "project_categories"

    name: Mapped[str] = mapped_column(String(100), unique=True, nullable=False)
    slug: Mapped[str] = mapped_column(String(120), unique=True, index=True, nullable=False)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
