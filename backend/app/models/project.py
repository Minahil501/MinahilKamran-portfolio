"""Projects — the largest/most connected entity. See docs/DATABASE.md#projects
and docs/CONTENT_MODEL.md#projects-the-trickiest-case-resolved for how
project_type/tier drive the three public entry points (Featured, All Projects,
Course Projects) from this single table.
"""
import enum
import uuid

from sqlalchemy import ForeignKey, Integer, String, Table, Text, Column
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base, CMSEntity, TimestampMixin, UUIDPrimaryKeyMixin


class ProjectDomain(str, enum.Enum):
    AI_ML = "ai_ml"
    GENAI_LLM_RAG = "genai_llm_rag"
    COMPUTER_VISION = "computer_vision"
    DATA_SCIENCE = "data_science"
    CLOUD_AI = "cloud_ai"
    FULL_STACK = "full_stack"
    OTHER = "other"


class ProjectType(str, enum.Enum):
    PROFESSIONAL = "professional"
    COURSE = "course"
    EXPERIMENT = "experiment"


class ProjectTier(str, enum.Enum):
    FEATURED = "featured"
    SUPPORTING = "supporting"
    ARCHIVE = "archive"


# --- many-to-many junction tables -------------------------------------------------

project_technologies = Table(
    "project_technologies",
    Base.metadata,
    Column("project_id", UUID(as_uuid=True), ForeignKey("projects.id", ondelete="CASCADE"), primary_key=True),
    Column("technology_id", UUID(as_uuid=True), ForeignKey("technologies.id", ondelete="CASCADE"), primary_key=True),
)

project_tags = Table(
    "project_tags",
    Base.metadata,
    Column("project_id", UUID(as_uuid=True), ForeignKey("projects.id", ondelete="CASCADE"), primary_key=True),
    Column("tag_id", UUID(as_uuid=True), ForeignKey("tags.id", ondelete="CASCADE"), primary_key=True),
)

project_related_research = Table(
    "project_related_research",
    Base.metadata,
    Column("project_id", UUID(as_uuid=True), ForeignKey("projects.id", ondelete="CASCADE"), primary_key=True),
    Column("publication_id", UUID(as_uuid=True), ForeignKey("publications.id", ondelete="CASCADE"), primary_key=True),
)

project_related_experience = Table(
    "project_related_experience",
    Base.metadata,
    Column("project_id", UUID(as_uuid=True), ForeignKey("projects.id", ondelete="CASCADE"), primary_key=True),
    Column("experience_id", UUID(as_uuid=True), ForeignKey("experiences.id", ondelete="CASCADE"), primary_key=True),
)

skill_projects = Table(
    "skill_projects",
    Base.metadata,
    Column("skill_id", UUID(as_uuid=True), ForeignKey("skills.id", ondelete="CASCADE"), primary_key=True),
    Column("project_id", UUID(as_uuid=True), ForeignKey("projects.id", ondelete="CASCADE"), primary_key=True),
)


class Project(CMSEntity):
    __tablename__ = "projects"

    slug: Mapped[str] = mapped_column(String(200), unique=True, index=True, nullable=False)
    name: Mapped[str] = mapped_column(String(200), nullable=False)
    tagline: Mapped[str] = mapped_column(String(300), nullable=False, default="")
    description_markdown: Mapped[str] = mapped_column(Text, nullable=False, default="")
    problem_statement: Mapped[str | None] = mapped_column(Text, nullable=True)
    solution: Mapped[str | None] = mapped_column(Text, nullable=True)

    category_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True), ForeignKey("project_categories.id", ondelete="SET NULL"), nullable=True
    )
    domain: Mapped[ProjectDomain] = mapped_column(String(30), default=ProjectDomain.OTHER, nullable=False)
    project_type: Mapped[ProjectType] = mapped_column(
        String(20), default=ProjectType.PROFESSIONAL, nullable=False, index=True
    )
    course_name: Mapped[str | None] = mapped_column(String(255), nullable=True)
    semester_year: Mapped[str | None] = mapped_column(String(50), nullable=True)

    year_start: Mapped[int | None] = mapped_column(Integer, nullable=True)
    year_end: Mapped[int | None] = mapped_column(Integer, nullable=True)

    github_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    live_demo_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    documentation_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    video_url: Mapped[str | None] = mapped_column(String(500), nullable=True)

    cover_image_media_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True), ForeignKey("media.id", ondelete="SET NULL"), nullable=True
    )

    is_domain_project: Mapped[bool] = mapped_column(default=False, nullable=False)
    tier: Mapped[ProjectTier] = mapped_column(String(20), default=ProjectTier.SUPPORTING, nullable=False, index=True)

    technologies = relationship("Technology", secondary=project_technologies, lazy="selectin")
    tags = relationship("Tag", secondary=project_tags, lazy="selectin")
    related_research = relationship("Publication", secondary=project_related_research, lazy="selectin")
    related_experience = relationship("Experience", secondary=project_related_experience, lazy="selectin")
    # Read-only expansion of cover_image_media_id so the API can return a
    # usable Media object (with cloudinary_url) instead of a bare UUID the
    # frontend couldn't render an <img> from. viewonly because writes go
    # through cover_image_media_id directly (see schemas/project.py).
    cover_image = relationship("Media", foreign_keys=[cover_image_media_id], viewonly=True, lazy="selectin")
    gallery = relationship("ProjectGalleryImage", back_populates="project", cascade="all, delete-orphan", lazy="selectin")
    features = relationship("ProjectFeature", back_populates="project", cascade="all, delete-orphan", lazy="selectin")
    results = relationship("ProjectResult", back_populates="project", cascade="all, delete-orphan", lazy="selectin")
    team_members = relationship("ProjectTeamMember", back_populates="project", cascade="all, delete-orphan", lazy="selectin")


class ProjectGalleryImage(UUIDPrimaryKeyMixin, Base):
    __tablename__ = "project_gallery"

    project_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("projects.id", ondelete="CASCADE"))
    media_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("media.id", ondelete="CASCADE"))
    caption: Mapped[str | None] = mapped_column(String(300), nullable=True)
    display_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

    project = relationship("Project", back_populates="gallery")
    media = relationship("Media", lazy="selectin")


class ProjectFeature(UUIDPrimaryKeyMixin, Base):
    __tablename__ = "project_features"

    project_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("projects.id", ondelete="CASCADE"))
    text: Mapped[str] = mapped_column(String(500), nullable=False)
    display_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

    project = relationship("Project", back_populates="features")


class ProjectResult(UUIDPrimaryKeyMixin, Base):
    __tablename__ = "project_results"

    project_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("projects.id", ondelete="CASCADE"))
    label: Mapped[str] = mapped_column(String(200), nullable=False)
    value: Mapped[str] = mapped_column(String(200), nullable=False)
    display_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

    project = relationship("Project", back_populates="results")


class ProjectTeamMember(UUIDPrimaryKeyMixin, Base):
    __tablename__ = "project_team_members"

    project_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("projects.id", ondelete="CASCADE"))
    name: Mapped[str] = mapped_column(String(200), nullable=False)
    role: Mapped[str | None] = mapped_column(String(200), nullable=True)
    profile_url: Mapped[str | None] = mapped_column(String(500), nullable=True)

    project = relationship("Project", back_populates="team_members")
