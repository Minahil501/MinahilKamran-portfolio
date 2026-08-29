import enum
import uuid
from datetime import date

from sqlalchemy import Boolean, Column, Date, ForeignKey, Integer, String, Table, Text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base, CMSEntity, UUIDPrimaryKeyMixin


class EmploymentType(str, enum.Enum):
    FULL_TIME = "full_time"
    PART_TIME = "part_time"
    INTERNSHIP = "internship"
    CONTRACT = "contract"
    RESEARCH = "research"
    OTHER = "other"


experience_technologies = Table(
    "experience_technologies",
    Base.metadata,
    Column("experience_id", UUID(as_uuid=True), ForeignKey("experiences.id", ondelete="CASCADE"), primary_key=True),
    Column("technology_id", UUID(as_uuid=True), ForeignKey("technologies.id", ondelete="CASCADE"), primary_key=True),
)

experience_projects = Table(
    "experience_projects",
    Base.metadata,
    Column("experience_id", UUID(as_uuid=True), ForeignKey("experiences.id", ondelete="CASCADE"), primary_key=True),
    Column("project_id", UUID(as_uuid=True), ForeignKey("projects.id", ondelete="CASCADE"), primary_key=True),
)


class Experience(CMSEntity):
    __tablename__ = "experiences"

    slug: Mapped[str] = mapped_column(String(200), unique=True, index=True, nullable=False)
    organization: Mapped[str] = mapped_column(String(255), nullable=False)
    position: Mapped[str] = mapped_column(String(255), nullable=False)
    employment_type: Mapped[EmploymentType] = mapped_column(
        String(20), default=EmploymentType.OTHER, nullable=False
    )
    location: Mapped[str | None] = mapped_column(String(255), nullable=True)
    is_remote: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    start_date: Mapped[date] = mapped_column(Date, nullable=False)
    end_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    is_current: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    description_markdown: Mapped[str] = mapped_column(Text, nullable=False, default="")
    organization_logo_media_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True), ForeignKey("media.id", ondelete="SET NULL"), nullable=True
    )
    external_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    related_timeline_event_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey(
            "timeline_events.id",
            ondelete="SET NULL",
            use_alter=True,
            name="fk_experiences_related_timeline_event_id",
        ),
        nullable=True,
    )

    technologies = relationship("Technology", secondary=experience_technologies, lazy="selectin")
    projects = relationship("Project", secondary=experience_projects, lazy="selectin")
    responsibilities = relationship(
        "ExperienceResponsibility", back_populates="experience", cascade="all, delete-orphan", lazy="selectin"
    )
    achievements = relationship(
        "ExperienceAchievement", back_populates="experience", cascade="all, delete-orphan", lazy="selectin"
    )


class ExperienceResponsibility(UUIDPrimaryKeyMixin, Base):
    __tablename__ = "experience_responsibilities"

    experience_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("experiences.id", ondelete="CASCADE"))
    text: Mapped[str] = mapped_column(String(500), nullable=False)
    display_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

    experience = relationship("Experience", back_populates="responsibilities")


class ExperienceAchievement(UUIDPrimaryKeyMixin, Base):
    __tablename__ = "experience_achievements"

    experience_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("experiences.id", ondelete="CASCADE"))
    text: Mapped[str] = mapped_column(String(500), nullable=False)
    display_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

    experience = relationship("Experience", back_populates="achievements")
