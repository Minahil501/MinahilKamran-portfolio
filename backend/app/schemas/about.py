from datetime import datetime
from uuid import UUID

from pydantic import BaseModel

from app.schemas.common import MediaOut, ORMModel


class AboutProfileUpdate(BaseModel):
    full_name: str | None = None
    headline: str | None = None
    short_intro: str | None = None
    bio_markdown: str | None = None
    profile_image_media_id: UUID | None = None
    location: str | None = None
    years_experience_override: int | None = None
    career_direction: str | None = None
    resume_media_id: UUID | None = None
    meta_title: str | None = None
    meta_description: str | None = None


class AboutProfileOut(ORMModel):
    full_name: str
    headline: str
    short_intro: str
    bio_markdown: str
    profile_image: MediaOut | None = None
    location: str | None = None
    years_experience_override: int | None = None
    career_direction: str | None = None
    meta_title: str | None = None
    meta_description: str | None = None
    updated_at: datetime
