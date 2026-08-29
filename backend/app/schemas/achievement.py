from datetime import date as date_type
from uuid import UUID

from pydantic import BaseModel

from app.schemas.common import ORMModel


class AchievementMetricIn(BaseModel):
    label: str
    value: str


class AchievementMetricOut(ORMModel):
    id: UUID
    label: str
    value: str


class AchievementCreate(BaseModel):
    slug: str | None = None
    title: str
    date: date_type | None = None
    organization: str | None = None
    description_markdown: str | None = None
    image_media_id: UUID | None = None
    proof_url: str | None = None
    category: str = "other"
    is_featured: bool = False
    is_published: bool = False
    display_order: int = 0

    metrics: list[AchievementMetricIn] = []


class AchievementUpdate(BaseModel):
    slug: str | None = None
    title: str | None = None
    date: date_type | None = None
    organization: str | None = None
    description_markdown: str | None = None
    image_media_id: UUID | None = None
    proof_url: str | None = None
    category: str | None = None
    is_featured: bool | None = None
    is_published: bool | None = None
    display_order: int | None = None

    metrics: list[AchievementMetricIn] | None = None


class AchievementPublicOut(ORMModel):
    id: UUID
    slug: str
    title: str
    date: date_type | None = None
    organization: str | None = None
    description_markdown: str | None = None
    proof_url: str | None = None
    category: str
    is_featured: bool
    metrics: list[AchievementMetricOut] = []


class AchievementAdminOut(AchievementPublicOut):
    is_published: bool
    display_order: int
