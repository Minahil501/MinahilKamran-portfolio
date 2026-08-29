from datetime import date
from uuid import UUID

from pydantic import BaseModel

from app.schemas.common import ORMModel


class SkillMiniOut(ORMModel):
    id: UUID
    name: str
    slug: str


class CertificationCreate(BaseModel):
    slug: str | None = None
    name: str
    issuing_organization: str
    issue_date: date | None = None
    expiry_date: date | None = None
    credential_id: str | None = None
    credential_url: str | None = None
    issuing_organization_logo_url: str | None = None
    certificate_media_id: UUID | None = None
    category: str = "other"
    is_featured: bool = False
    is_published: bool = False
    display_order: int = 0

    skill_ids: list[UUID] = []


class CertificationUpdate(BaseModel):
    slug: str | None = None
    name: str | None = None
    issuing_organization: str | None = None
    issue_date: date | None = None
    expiry_date: date | None = None
    credential_id: str | None = None
    credential_url: str | None = None
    issuing_organization_logo_url: str | None = None
    certificate_media_id: UUID | None = None
    category: str | None = None
    is_featured: bool | None = None
    is_published: bool | None = None
    display_order: int | None = None

    skill_ids: list[UUID] | None = None


class CertificationPublicOut(ORMModel):
    id: UUID
    slug: str
    name: str
    issuing_organization: str
    issue_date: date | None = None
    expiry_date: date | None = None
    credential_id: str | None = None
    credential_url: str | None = None
    issuing_organization_logo_url: str | None = None
    category: str
    is_featured: bool
    skills: list[SkillMiniOut] = []


class CertificationAdminOut(CertificationPublicOut):
    is_published: bool
    display_order: int
