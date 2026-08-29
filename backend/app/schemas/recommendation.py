from datetime import date
from uuid import UUID

from pydantic import BaseModel

from app.schemas.common import ORMModel


class RecommendationCreate(BaseModel):
    person_name: str
    person_position: str | None = None
    person_organization: str | None = None
    person_image_media_id: UUID | None = None
    recommendation_text: str
    linkedin_url: str | None = None
    date_received: date | None = None
    relationship_context: str | None = None
    is_featured: bool = False
    is_published: bool = False  # explicit "approve to publish" — see docs/DATABASE.md#recommendations
    display_order: int = 0


class RecommendationUpdate(BaseModel):
    person_name: str | None = None
    person_position: str | None = None
    person_organization: str | None = None
    person_image_media_id: UUID | None = None
    recommendation_text: str | None = None
    linkedin_url: str | None = None
    date_received: date | None = None
    relationship_context: str | None = None
    is_featured: bool | None = None
    is_published: bool | None = None
    display_order: int | None = None


class RecommendationPublicOut(ORMModel):
    id: UUID
    person_name: str
    person_position: str | None = None
    person_organization: str | None = None
    recommendation_text: str
    linkedin_url: str | None = None
    date_received: date | None = None
    relationship_context: str | None = None
    is_featured: bool


class RecommendationAdminOut(RecommendationPublicOut):
    is_published: bool
    display_order: int
