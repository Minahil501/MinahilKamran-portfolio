"""Shared response envelopes used across every resource. See docs/API.md#conventions."""
from typing import Generic, TypeVar
from uuid import UUID

from pydantic import BaseModel, ConfigDict

T = TypeVar("T")


class ORMModel(BaseModel):
    """Base for schemas that read directly from SQLAlchemy ORM instances."""

    model_config = ConfigDict(from_attributes=True)


class PaginatedResponse(BaseModel, Generic[T]):
    items: list[T]
    total: int
    page: int
    page_size: int
    pages: int


class MediaOut(ORMModel):
    id: UUID
    cloudinary_url: str
    resource_type: str
    width: int | None = None
    height: int | None = None
    alt_text: str | None = None


class MessageResponse(BaseModel):
    message: str
