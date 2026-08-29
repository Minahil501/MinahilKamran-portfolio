from datetime import date
from uuid import UUID

from pydantic import BaseModel

from app.schemas.common import MediaOut, ORMModel
from app.schemas.taxonomy import TechnologyOut


class PublicationAuthorIn(BaseModel):
    name: str
    is_owner: bool = False


class PublicationAuthorOut(ORMModel):
    id: UUID
    name: str
    is_owner: bool


class PublicationCreate(BaseModel):
    slug: str | None = None
    title: str
    venue: str | None = None
    venue_type: str = "other"
    publication_date: date | None = None
    abstract: str | None = None
    keywords: list[str] = []
    my_contribution: str | None = None
    research_area: str | None = None
    doi: str | None = None
    paper_url: str | None = None
    pdf_media_id: UUID | None = None
    repository_url: str | None = None
    related_project_id: UUID | None = None
    cover_image_media_id: UUID | None = None
    is_featured: bool = False
    is_published: bool = False
    display_order: int = 0

    technology_ids: list[UUID] = []
    authors: list[PublicationAuthorIn] = []


class PublicationUpdate(BaseModel):
    slug: str | None = None
    title: str | None = None
    venue: str | None = None
    venue_type: str | None = None
    publication_date: date | None = None
    abstract: str | None = None
    keywords: list[str] | None = None
    my_contribution: str | None = None
    research_area: str | None = None
    doi: str | None = None
    paper_url: str | None = None
    pdf_media_id: UUID | None = None
    repository_url: str | None = None
    related_project_id: UUID | None = None
    cover_image_media_id: UUID | None = None
    is_featured: bool | None = None
    is_published: bool | None = None
    display_order: int | None = None

    technology_ids: list[UUID] | None = None
    authors: list[PublicationAuthorIn] | None = None


class PublicationPublicOut(ORMModel):
    id: UUID
    slug: str
    title: str
    venue: str | None = None
    venue_type: str
    publication_date: date | None = None
    abstract: str | None = None
    keywords: list[str] | None = None
    my_contribution: str | None = None
    research_area: str | None = None
    doi: str | None = None
    paper_url: str | None = None
    repository_url: str | None = None
    related_project_id: UUID | None = None
    is_featured: bool
    cover_image: MediaOut | None = None
    technologies: list[TechnologyOut] = []
    authors: list[PublicationAuthorOut] = []


class PublicationAdminOut(PublicationPublicOut):
    is_published: bool
    display_order: int
