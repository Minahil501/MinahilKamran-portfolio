import enum
import uuid
from datetime import date

from sqlalchemy import Column, Date, ForeignKey, String, Table, Text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base, CMSEntity


class TimelineCategory(str, enum.Enum):
    EDUCATION = "education"
    EXPERIENCE = "experience"
    RESEARCH = "research"
    PROJECT = "project"
    LEADERSHIP = "leadership"
    ACHIEVEMENT = "achievement"
    CERTIFICATION = "certification"
    VOLUNTEERING = "volunteering"
    OTHER = "other"


timeline_event_technologies = Table(
    "timeline_event_technologies",
    Base.metadata,
    Column("timeline_event_id", UUID(as_uuid=True), ForeignKey("timeline_events.id", ondelete="CASCADE"), primary_key=True),
    Column("technology_id", UUID(as_uuid=True), ForeignKey("technologies.id", ondelete="CASCADE"), primary_key=True),
)


class TimelineEvent(CMSEntity):
    """A hand-curated narrative layer, not a computed union of every other
    table. See docs/CONTENT_MODEL.md#the-timeline-vs-everything-else."""

    __tablename__ = "timeline_events"

    title: Mapped[str] = mapped_column(String(300), nullable=False)
    organization: Mapped[str | None] = mapped_column(String(255), nullable=True)
    category: Mapped[TimelineCategory] = mapped_column(
        String(20), default=TimelineCategory.OTHER, nullable=False, index=True
    )
    start_date: Mapped[date] = mapped_column(Date, nullable=False)
    end_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    description_markdown: Mapped[str | None] = mapped_column(Text, nullable=True)
    image_media_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True), ForeignKey("media.id", ondelete="SET NULL"), nullable=True
    )
    logo_media_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True), ForeignKey("media.id", ondelete="SET NULL"), nullable=True
    )
    external_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    related_project_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True), ForeignKey("projects.id", ondelete="SET NULL"), nullable=True
    )
    related_experience_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey(
            "experiences.id",
            ondelete="SET NULL",
            use_alter=True,
            name="fk_timeline_events_related_experience_id",
        ),
        nullable=True,
    )
    related_publication_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True), ForeignKey("publications.id", ondelete="SET NULL"), nullable=True
    )

    technologies = relationship("Technology", secondary=timeline_event_technologies, lazy="selectin")
