import enum
import uuid
from datetime import date as date_type

from sqlalchemy import Date, ForeignKey, Integer, String, Text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import CMSEntity, UUIDPrimaryKeyMixin, Base


class AchievementCategory(str, enum.Enum):
    AWARD = "award"
    FUNDING = "funding"
    COMPETITION = "competition"
    PUBLICATION_MILESTONE = "publication_milestone"
    MENTORING_MILESTONE = "mentoring_milestone"
    CLOUD_BADGE_MILESTONE = "cloud_badge_milestone"
    OTHER = "other"


class Achievement(CMSEntity):
    __tablename__ = "achievements"

    slug: Mapped[str] = mapped_column(String(200), unique=True, index=True, nullable=False)
    title: Mapped[str] = mapped_column(String(300), nullable=False)
    # NOTE: annotated as `date_type` (not `date`) to avoid a Python gotcha
    # where a class attribute named the same as its own type annotation
    # (`date: date | None`) fails at class-definition time — the assignment
    # target shadows the imported type before the annotation is evaluated.
    date: Mapped[date_type | None] = mapped_column(Date, nullable=True)
    organization: Mapped[str | None] = mapped_column(String(255), nullable=True)
    description_markdown: Mapped[str | None] = mapped_column(Text, nullable=True)
    image_media_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True), ForeignKey("media.id", ondelete="SET NULL"), nullable=True
    )
    proof_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    category: Mapped[AchievementCategory] = mapped_column(
        String(30), default=AchievementCategory.OTHER, nullable=False
    )

    metrics = relationship("AchievementMetric", back_populates="achievement", cascade="all, delete-orphan", lazy="selectin")


class AchievementMetric(UUIDPrimaryKeyMixin, Base):
    __tablename__ = "achievement_metrics"

    achievement_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("achievements.id", ondelete="CASCADE"))
    label: Mapped[str] = mapped_column(String(200), nullable=False)
    value: Mapped[str] = mapped_column(String(200), nullable=False)
    display_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

    achievement = relationship("Achievement", back_populates="metrics")
