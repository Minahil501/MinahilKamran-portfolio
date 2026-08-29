from datetime import datetime
from uuid import UUID

from pydantic import BaseModel

from app.schemas.common import ORMModel


class SignUploadRequest(BaseModel):
    folder: str = "portfolio"


class SignUploadResponse(BaseModel):
    timestamp: int
    signature: str
    api_key: str
    cloud_name: str
    folder: str


class MediaCreate(BaseModel):
    cloudinary_public_id: str
    cloudinary_url: str
    resource_type: str = "image"
    width: int | None = None
    height: int | None = None
    alt_text: str | None = None
    file_size_bytes: int | None = None
    associated_entity_type: str | None = None
    associated_entity_id: UUID | None = None


class MediaDetailOut(ORMModel):
    id: UUID
    cloudinary_public_id: str
    cloudinary_url: str
    resource_type: str
    width: int | None = None
    height: int | None = None
    alt_text: str | None = None
    file_size_bytes: int | None = None
    associated_entity_type: str | None = None
    associated_entity_id: UUID | None = None
    created_at: datetime
