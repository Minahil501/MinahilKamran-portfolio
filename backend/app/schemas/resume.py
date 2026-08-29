from uuid import UUID

from pydantic import BaseModel


class ResumeOut(BaseModel):
    media_id: UUID | None = None
    external_url: str | None = None
    view_url: str | None = None
    download_url: str | None = None


class ResumeUpdate(BaseModel):
    media_id: UUID | None = None
    external_url: str | None = None
