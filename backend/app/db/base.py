"""Declarative base + shared mixins used by (almost) every model.

Common CMS fields (id/timestamps/publish state/ordering) live here so they
are defined once, per docs/DATABASE.md's "common fields" convention.
"""
import uuid
from datetime import datetime

from sqlalchemy import Boolean, DateTime, Integer, func
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column


class Base(DeclarativeBase):
    pass


class UUIDPrimaryKeyMixin:
    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )


class TimestampMixin:
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False
    )


class PublishableMixin:
    """Applied to every visitor-facing content entity.

    is_published gates public visibility (see docs/SECURITY.md — enforced at
    the repository query layer, never only in the frontend).
    """

    is_published: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    is_featured: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    display_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)


class CMSEntity(UUIDPrimaryKeyMixin, TimestampMixin, PublishableMixin, Base):
    """Convenience abstract base for the common case. Entities with different
    publish/feature semantics (e.g. singleton tables) compose the mixins
    directly instead of using this."""

    __abstract__ = True
