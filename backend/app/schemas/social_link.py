from uuid import UUID

from pydantic import BaseModel

from app.schemas.common import ORMModel


class SocialLinkCreate(BaseModel):
    platform: str = "other"
    url: str
    label: str | None = None
    display_order: int = 0
    is_visible: bool = True


class SocialLinkUpdate(BaseModel):
    platform: str | None = None
    url: str | None = None
    label: str | None = None
    display_order: int | None = None
    is_visible: bool | None = None


class SocialLinkOut(ORMModel):
    id: UUID
    platform: str
    url: str
    label: str | None = None
    display_order: int
    is_visible: bool
