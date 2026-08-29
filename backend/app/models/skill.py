import enum
import uuid
from decimal import Decimal

from sqlalchemy import ForeignKey, Numeric, String
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base, TimestampMixin, UUIDPrimaryKeyMixin


class SkillCategory(str, enum.Enum):
    LANGUAGES = "languages"
    FRONTEND = "frontend"
    BACKEND_DB = "backend_db"
    DATA_AI_ML = "data_ai_ml"
    DEPLOYMENT_TOOLS = "deployment_tools"
    OTHER = "other"


class ProficiencyLevel(str, enum.Enum):
    FAMILIAR = "familiar"
    PROFICIENT = "proficient"
    ADVANCED = "advanced"
    EXPERT = "expert"


class Skill(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    """Curated display layer for the Skills section. Deliberately separate
    from `technologies` (the lightweight cross-entity tag) — see
    docs/CONTENT_MODEL.md#skills-curated-display-vs-linking-taxonomy.
    No fabricated proficiency percentages, per the product spec."""

    __tablename__ = "skills"

    name: Mapped[str] = mapped_column(String(150), nullable=False)
    slug: Mapped[str] = mapped_column(String(180), unique=True, index=True, nullable=False)
    category: Mapped[SkillCategory] = mapped_column(String(20), default=SkillCategory.OTHER, nullable=False)
    proficiency_level: Mapped[ProficiencyLevel | None] = mapped_column(String(20), nullable=True)
    years_experience: Mapped[Decimal | None] = mapped_column(Numeric(3, 1), nullable=True)
    icon_media_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True), ForeignKey("media.id", ondelete="SET NULL"), nullable=True
    )
    is_featured: Mapped[bool] = mapped_column(default=False, nullable=False)
    display_order: Mapped[int] = mapped_column(default=0, nullable=False)

    projects = relationship("Project", secondary="skill_projects", lazy="selectin")
