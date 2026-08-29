from datetime import date
from uuid import UUID

from pydantic import BaseModel

from app.schemas.common import ORMModel


class LeadershipSubItemIn(BaseModel):
    text: str


class LeadershipSubItemOut(ORMModel):
    id: UUID
    text: str


class LeadershipRoleCreate(BaseModel):
    slug: str | None = None
    role_kind: str = "leadership"
    organization: str
    role_title: str
    start_date: date
    end_date: date | None = None
    is_current: bool = False
    description_markdown: str | None = None
    logo_media_id: UUID | None = None
    external_url: str | None = None
    related_timeline_event_id: UUID | None = None
    is_featured: bool = False
    is_published: bool = False
    display_order: int = 0

    responsibilities: list[LeadershipSubItemIn] = []
    achievements: list[LeadershipSubItemIn] = []


class LeadershipRoleUpdate(BaseModel):
    slug: str | None = None
    role_kind: str | None = None
    organization: str | None = None
    role_title: str | None = None
    start_date: date | None = None
    end_date: date | None = None
    is_current: bool | None = None
    description_markdown: str | None = None
    logo_media_id: UUID | None = None
    external_url: str | None = None
    related_timeline_event_id: UUID | None = None
    is_featured: bool | None = None
    is_published: bool | None = None
    display_order: int | None = None

    responsibilities: list[LeadershipSubItemIn] | None = None
    achievements: list[LeadershipSubItemIn] | None = None


class LeadershipRolePublicOut(ORMModel):
    id: UUID
    slug: str
    role_kind: str
    organization: str
    role_title: str
    start_date: date
    end_date: date | None = None
    is_current: bool
    description_markdown: str | None = None
    external_url: str | None = None
    is_featured: bool
    responsibilities: list[LeadershipSubItemOut] = []
    achievements: list[LeadershipSubItemOut] = []


class LeadershipRoleAdminOut(LeadershipRolePublicOut):
    is_published: bool
    display_order: int
