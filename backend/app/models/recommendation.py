import uuid
from datetime import date

from sqlalchemy import Date, ForeignKey, String, Text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import CMSEntity


class Recommendation(CMSEntity):
    """Only shown publicly once is_published=true, i.e. explicitly approved by
    the owner. See docs/DATABASE.md#recommendations."""

    __tablename__ = "recommendations"

    person_name: Mapped[str] = mapped_column(String(255), nullable=False)
    person_position: Mapped[str | None] = mapped_column(String(255), nullable=True)
    person_organization: Mapped[str | None] = mapped_column(String(255), nullable=True)
    person_image_media_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True), ForeignKey("media.id", ondelete="SET NULL"), nullable=True
    )
    recommendation_text: Mapped[str] = mapped_column(Text, nullable=False)
    linkedin_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    date_received: Mapped[date | None] = mapped_column(Date, nullable=True)
    relationship_context: Mapped[str | None] = mapped_column(String(500), nullable=True)
