import enum
import uuid

from sqlalchemy import ForeignKey, Integer, String
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base, TimestampMixin, UUIDPrimaryKeyMixin


class MediaResourceType(str, enum.Enum):
    IMAGE = "image"
    PDF = "pdf"
    VIDEO = "video"


class Media(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    """Central asset registry. Every *_media_id FK across the schema points
    here. Binaries live in Cloudinary; this table stores metadata + URL only.
    See docs/ARCHITECTURE.md#media storage architecture."""

    __tablename__ = "media"

    cloudinary_public_id: Mapped[str] = mapped_column(String(500), nullable=False)
    cloudinary_url: Mapped[str] = mapped_column(String(1000), nullable=False)
    resource_type: Mapped[MediaResourceType] = mapped_column(
        String(20), default=MediaResourceType.IMAGE, nullable=False
    )
    width: Mapped[int | None] = mapped_column(Integer, nullable=True)
    height: Mapped[int | None] = mapped_column(Integer, nullable=True)
    alt_text: Mapped[str | None] = mapped_column(String(500), nullable=True)
    file_size_bytes: Mapped[int | None] = mapped_column(Integer, nullable=True)
    uploaded_by_admin_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True), ForeignKey("admin_users.id", ondelete="SET NULL"), nullable=True
    )
    associated_entity_type: Mapped[str | None] = mapped_column(String(100), nullable=True)
    associated_entity_id: Mapped[uuid.UUID | None] = mapped_column(UUID(as_uuid=True), nullable=True)
