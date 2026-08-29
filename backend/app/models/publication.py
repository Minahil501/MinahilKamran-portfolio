import enum
import uuid
from datetime import date

from sqlalchemy import ARRAY, Column, Date, ForeignKey, Integer, String, Table, Text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base, CMSEntity, UUIDPrimaryKeyMixin


class VenueType(str, enum.Enum):
    CONFERENCE = "conference"
    JOURNAL = "journal"
    WORKSHOP = "workshop"
    PREPRINT = "preprint"
    OTHER = "other"


publication_technologies = Table(
    "publication_technologies",
    Base.metadata,
    Column("publication_id", UUID(as_uuid=True), ForeignKey("publications.id", ondelete="CASCADE"), primary_key=True),
    Column("technology_id", UUID(as_uuid=True), ForeignKey("technologies.id", ondelete="CASCADE"), primary_key=True),
)


class Publication(CMSEntity):
    __tablename__ = "publications"

    slug: Mapped[str] = mapped_column(String(200), unique=True, index=True, nullable=False)
    title: Mapped[str] = mapped_column(String(500), nullable=False)
    venue: Mapped[str | None] = mapped_column(String(300), nullable=True)
    venue_type: Mapped[VenueType] = mapped_column(String(20), default=VenueType.OTHER, nullable=False)
    publication_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    abstract: Mapped[str | None] = mapped_column(Text, nullable=True)
    keywords: Mapped[list[str] | None] = mapped_column(ARRAY(String), nullable=True)
    my_contribution: Mapped[str | None] = mapped_column(Text, nullable=True)
    research_area: Mapped[str | None] = mapped_column(String(255), nullable=True)
    doi: Mapped[str | None] = mapped_column(String(255), nullable=True)
    paper_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    pdf_media_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True), ForeignKey("media.id", ondelete="SET NULL"), nullable=True
    )
    repository_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    related_project_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True), ForeignKey("projects.id", ondelete="SET NULL"), nullable=True
    )
    cover_image_media_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True), ForeignKey("media.id", ondelete="SET NULL"), nullable=True
    )

    # Read-only expansion of cover_image_media_id so the API can return a
    # full Media object, mirroring Project (see models/project.py). Writes
    # still go through cover_image_media_id directly (see schemas/publication.py).
    cover_image = relationship("Media", foreign_keys=[cover_image_media_id], viewonly=True, lazy="selectin")

    technologies = relationship("Technology", secondary=publication_technologies, lazy="selectin")
    authors = relationship(
        "PublicationAuthor", back_populates="publication", cascade="all, delete-orphan",
        lazy="selectin", order_by="PublicationAuthor.display_order",
    )


class PublicationAuthor(UUIDPrimaryKeyMixin, Base):
    __tablename__ = "publication_authors"

    publication_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("publications.id", ondelete="CASCADE"))
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    is_owner: Mapped[bool] = mapped_column(default=False, nullable=False)
    display_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

    publication = relationship("Publication", back_populates="authors")
