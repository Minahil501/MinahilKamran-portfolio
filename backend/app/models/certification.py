import enum
import uuid
from datetime import date

from sqlalchemy import Column, Date, ForeignKey, String, Table
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base, CMSEntity


class CertificationCategory(str, enum.Enum):
    CLOUD = "cloud"
    AI_ML = "ai_ml"
    DATA = "data"
    DEV = "dev"
    OTHER = "other"


certification_skills = Table(
    "certification_skills",
    Base.metadata,
    Column("certification_id", UUID(as_uuid=True), ForeignKey("certifications.id", ondelete="CASCADE"), primary_key=True),
    Column("skill_id", UUID(as_uuid=True), ForeignKey("skills.id", ondelete="CASCADE"), primary_key=True),
)


class Certification(CMSEntity):
    __tablename__ = "certifications"

    slug: Mapped[str] = mapped_column(String(200), unique=True, index=True, nullable=False)
    name: Mapped[str] = mapped_column(String(300), nullable=False)
    issuing_organization: Mapped[str] = mapped_column(String(255), nullable=False)
    issue_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    expiry_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    credential_id: Mapped[str | None] = mapped_column(String(255), nullable=True)
    credential_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    issuing_organization_logo_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    certificate_media_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True), ForeignKey("media.id", ondelete="SET NULL"), nullable=True
    )
    category: Mapped[CertificationCategory] = mapped_column(
        String(20), default=CertificationCategory.OTHER, nullable=False
    )

    skills = relationship("Skill", secondary=certification_skills, lazy="selectin")
