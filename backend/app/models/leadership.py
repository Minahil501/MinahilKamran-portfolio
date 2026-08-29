import enum
import uuid
from datetime import date

from sqlalchemy import Boolean, Date, ForeignKey, Integer, String, Text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base, CMSEntity, UUIDPrimaryKeyMixin


class LeadershipRoleKind(str, enum.Enum):
    LEADERSHIP = "leadership"
    AMBASSADORSHIP = "ambassadorship"
    VOLUNTEERING = "volunteering"


class LeadershipRole(CMSEntity):
    """Unified table for Leadership / Ambassadorships / Volunteering, filtered
    by role_kind in the UI. See docs/CONTENT_MODEL.md#leadership-ambassadorship-volunteering."""

    __tablename__ = "leadership_roles"

    slug: Mapped[str] = mapped_column(String(200), unique=True, index=True, nullable=False)
    role_kind: Mapped[LeadershipRoleKind] = mapped_column(
        String(20), default=LeadershipRoleKind.LEADERSHIP, nullable=False, index=True
    )
    organization: Mapped[str] = mapped_column(String(255), nullable=False)
    role_title: Mapped[str] = mapped_column(String(255), nullable=False)
    start_date: Mapped[date] = mapped_column(Date, nullable=False)
    end_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    is_current: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    description_markdown: Mapped[str | None] = mapped_column(Text, nullable=True)
    logo_media_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True), ForeignKey("media.id", ondelete="SET NULL"), nullable=True
    )
    external_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    related_timeline_event_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True), ForeignKey("timeline_events.id", ondelete="SET NULL"), nullable=True
    )

    responsibilities = relationship(
        "LeadershipResponsibility", back_populates="role", cascade="all, delete-orphan", lazy="selectin"
    )
    achievements = relationship(
        "LeadershipAchievement", back_populates="role", cascade="all, delete-orphan", lazy="selectin"
    )


class LeadershipResponsibility(UUIDPrimaryKeyMixin, Base):
    __tablename__ = "leadership_responsibilities"

    role_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("leadership_roles.id", ondelete="CASCADE"))
    text: Mapped[str] = mapped_column(String(500), nullable=False)
    display_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

    role = relationship("LeadershipRole", back_populates="responsibilities")


class LeadershipAchievement(UUIDPrimaryKeyMixin, Base):
    __tablename__ = "leadership_achievements"

    role_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("leadership_roles.id", ondelete="CASCADE"))
    text: Mapped[str] = mapped_column(String(500), nullable=False)
    display_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

    role = relationship("LeadershipRole", back_populates="achievements")
