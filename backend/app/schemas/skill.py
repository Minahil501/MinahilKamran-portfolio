from decimal import Decimal
from uuid import UUID

from pydantic import BaseModel

from app.schemas.common import ORMModel


class SkillCreate(BaseModel):
    name: str
    slug: str | None = None
    category: str = "other"
    proficiency_level: str | None = None
    years_experience: Decimal | None = None
    icon_media_id: UUID | None = None
    is_featured: bool = False
    display_order: int = 0

    project_ids: list[UUID] = []


class SkillUpdate(BaseModel):
    name: str | None = None
    slug: str | None = None
    category: str | None = None
    proficiency_level: str | None = None
    years_experience: Decimal | None = None
    icon_media_id: UUID | None = None
    is_featured: bool | None = None
    display_order: int | None = None

    project_ids: list[UUID] | None = None


class SkillProjectMiniOut(ORMModel):
    id: UUID
    name: str
    slug: str


class SkillOut(ORMModel):
    id: UUID
    name: str
    slug: str
    category: str
    proficiency_level: str | None = None
    years_experience: Decimal | None = None
    is_featured: bool
    display_order: int
    projects: list[SkillProjectMiniOut] = []
