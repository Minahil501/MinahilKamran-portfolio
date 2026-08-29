from datetime import date
from uuid import UUID

from pydantic import BaseModel

from app.schemas.common import ORMModel
from app.schemas.taxonomy import TechnologyOut


class TimelineEventCreate(BaseModel):
    title: str
    organization: str | None = None
    category: str = "other"
    start_date: date
    end_date: date | None = None
    description_markdown: str | None = None
    image_media_id: UUID | None = None
    logo_media_id: UUID | None = None
    external_url: str | None = None
    related_project_id: UUID | None = None
    related_experience_id: UUID | None = None
    related_publication_id: UUID | None = None
    is_featured: bool = False
    is_published: bool = False
    display_order: int = 0

    technology_ids: list[UUID] = []


class TimelineEventUpdate(BaseModel):
    title: str | None = None
    organization: str | None = None
    category: str | None = None
    start_date: date | None = None
    end_date: date | None = None
    description_markdown: str | None = None
    image_media_id: UUID | None = None
    logo_media_id: UUID | None = None
    external_url: str | None = None
    related_project_id: UUID | None = None
    related_experience_id: UUID | None = None
    related_publication_id: UUID | None = None
    is_featured: bool | None = None
    is_published: bool | None = None
    display_order: int | None = None

    technology_ids: list[UUID] | None = None


class TimelineEventPublicOut(ORMModel):
    id: UUID
    title: str
    organization: str | None = None
    category: str
    start_date: date
    end_date: date | None = None
    description_markdown: str | None = None
    external_url: str | None = None
    related_project_id: UUID | None = None
    related_experience_id: UUID | None = None
    related_publication_id: UUID | None = None
    is_featured: bool
    technologies: list[TechnologyOut] = []


class TimelineEventAdminOut(TimelineEventPublicOut):
    is_published: bool
    display_order: int
