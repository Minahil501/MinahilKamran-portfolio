from datetime import date
from uuid import UUID

from pydantic import BaseModel

from app.schemas.common import ORMModel


class EducationCreate(BaseModel):
    institution: str
    institution_logo_media_id: UUID | None = None
    degree: str
    field_of_study: str | None = None
    start_date: date | None = None
    end_date: date | None = None
    grade_display: str | None = None
    show_grade: bool = False
    description_markdown: str | None = None
    relevant_coursework: list[str] = []
    external_url: str | None = None
    related_timeline_event_id: UUID | None = None
    is_published: bool = False
    display_order: int = 0


class EducationUpdate(BaseModel):
    institution: str | None = None
    institution_logo_media_id: UUID | None = None
    degree: str | None = None
    field_of_study: str | None = None
    start_date: date | None = None
    end_date: date | None = None
    grade_display: str | None = None
    show_grade: bool | None = None
    description_markdown: str | None = None
    relevant_coursework: list[str] | None = None
    external_url: str | None = None
    related_timeline_event_id: UUID | None = None
    is_published: bool | None = None
    display_order: int | None = None


class EducationOut(ORMModel):
    id: UUID
    institution: str
    degree: str
    field_of_study: str | None = None
    start_date: date | None = None
    end_date: date | None = None
    grade_display: str | None = None
    show_grade: bool
    description_markdown: str | None = None
    relevant_coursework: list[str] | None = None
    external_url: str | None = None
    is_published: bool
    display_order: int
