from datetime import date
from uuid import UUID

from pydantic import BaseModel

from app.schemas.common import ORMModel
from app.schemas.taxonomy import TechnologyOut


class ExperienceSubItemIn(BaseModel):
    text: str


class ExperienceSubItemOut(ORMModel):
    id: UUID
    text: str


class ExperienceCreate(BaseModel):
    slug: str | None = None
    organization: str
    position: str
    employment_type: str = "other"
    location: str | None = None
    is_remote: bool = False
    start_date: date
    end_date: date | None = None
    is_current: bool = False
    description_markdown: str = ""
    organization_logo_media_id: UUID | None = None
    external_url: str | None = None
    related_timeline_event_id: UUID | None = None
    is_featured: bool = False
    is_published: bool = False
    display_order: int = 0

    technology_ids: list[UUID] = []
    project_ids: list[UUID] = []
    responsibilities: list[ExperienceSubItemIn] = []
    achievements: list[ExperienceSubItemIn] = []


class ExperienceUpdate(BaseModel):
    slug: str | None = None
    organization: str | None = None
    position: str | None = None
    employment_type: str | None = None
    location: str | None = None
    is_remote: bool | None = None
    start_date: date | None = None
    end_date: date | None = None
    is_current: bool | None = None
    description_markdown: str | None = None
    organization_logo_media_id: UUID | None = None
    external_url: str | None = None
    related_timeline_event_id: UUID | None = None
    is_featured: bool | None = None
    is_published: bool | None = None
    display_order: int | None = None

    technology_ids: list[UUID] | None = None
    project_ids: list[UUID] | None = None
    responsibilities: list[ExperienceSubItemIn] | None = None
    achievements: list[ExperienceSubItemIn] | None = None


class ExperiencePublicOut(ORMModel):
    id: UUID
    slug: str
    organization: str
    position: str
    employment_type: str
    location: str | None = None
    is_remote: bool
    start_date: date
    end_date: date | None = None
    is_current: bool
    description_markdown: str
    external_url: str | None = None
    is_featured: bool
    technologies: list[TechnologyOut] = []
    responsibilities: list[ExperienceSubItemOut] = []
    achievements: list[ExperienceSubItemOut] = []


class ExperienceAdminOut(ExperiencePublicOut):
    is_published: bool
    display_order: int
