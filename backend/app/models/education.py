import uuid
from datetime import date

from sqlalchemy import ARRAY, Boolean, Date, ForeignKey, String, Text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base, TimestampMixin, UUIDPrimaryKeyMixin


class Education(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    __tablename__ = "education"

    institution: Mapped[str] = mapped_column(String(300), nullable=False)
    institution_logo_media_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True), ForeignKey("media.id", ondelete="SET NULL"), nullable=True
    )
    degree: Mapped[str] = mapped_column(String(255), nullable=False)
    field_of_study: Mapped[str | None] = mapped_column(String(255), nullable=True)
    start_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    end_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    grade_display: Mapped[str | None] = mapped_column(String(50), nullable=True)
    show_grade: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    description_markdown: Mapped[str | None] = mapped_column(Text, nullable=True)
    relevant_coursework: Mapped[list[str] | None] = mapped_column(ARRAY(String), nullable=True)
    external_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    related_timeline_event_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True), ForeignKey("timeline_events.id", ondelete="SET NULL"), nullable=True
    )
    is_published: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    display_order: Mapped[int] = mapped_column(default=0, nullable=False)
