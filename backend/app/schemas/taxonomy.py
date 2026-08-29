from uuid import UUID

from pydantic import BaseModel

from app.schemas.common import ORMModel


class TechnologyCreate(BaseModel):
    name: str
    slug: str | None = None
    category: str = "other"
    icon_media_id: UUID | None = None
    website_url: str | None = None


class TechnologyUpdate(BaseModel):
    name: str | None = None
    slug: str | None = None
    category: str | None = None
    icon_media_id: UUID | None = None
    website_url: str | None = None


class TechnologyOut(ORMModel):
    id: UUID
    name: str
    slug: str
    category: str
    website_url: str | None = None


class TagCreate(BaseModel):
    name: str
    slug: str | None = None


class TagUpdate(BaseModel):
    name: str | None = None
    slug: str | None = None


class TagOut(ORMModel):
    id: UUID
    name: str
    slug: str


class ProjectCategoryCreate(BaseModel):
    name: str
    slug: str | None = None
    description: str | None = None


class ProjectCategoryUpdate(BaseModel):
    name: str | None = None
    slug: str | None = None
    description: str | None = None


class ProjectCategoryOut(ORMModel):
    id: UUID
    name: str
    slug: str
    description: str | None = None
