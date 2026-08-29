"""Education has no slug/featured concept (see docs/DATABASE.md#education) —
a portfolio typically has few entries, all shown on one page — so it gets a
small hand-written router rather than the generic factory."""
import uuid

from fastapi import APIRouter, status
from sqlalchemy import select

from app.api.v1.deps import CurrentAdmin, DbSession
from app.core.exceptions import AppError
from app.models.education import Education
from app.schemas.education import EducationCreate, EducationOut, EducationUpdate

router = APIRouter(prefix="/education", tags=["education"])


@router.get("", response_model=list[EducationOut])
async def list_education(db: DbSession, include_unpublished: bool = False):
    stmt = select(Education).order_by(Education.display_order, Education.start_date.desc())
    if not include_unpublished:
        stmt = stmt.where(Education.is_published.is_(True))
    result = await db.execute(stmt)
    return list(result.scalars().all())


@router.get("/admin", response_model=list[EducationOut])
async def list_education_admin(db: DbSession, current_user: CurrentAdmin):
    result = await db.execute(select(Education).order_by(Education.display_order))
    return list(result.scalars().all())


@router.get("/id/{item_id}", response_model=EducationOut)
async def get_education(item_id: uuid.UUID, db: DbSession, current_user: CurrentAdmin):
    obj = await db.get(Education, item_id)
    if obj is None:
        raise AppError("NOT_FOUND", "Education not found", status_code=404)
    return obj


@router.post("", response_model=EducationOut, status_code=status.HTTP_201_CREATED)
async def create_education(payload: EducationCreate, db: DbSession, current_user: CurrentAdmin):
    obj = Education(**payload.model_dump())
    db.add(obj)
    await db.commit()
    await db.refresh(obj)
    return obj


@router.put("/{item_id}", response_model=EducationOut)
async def update_education(item_id: uuid.UUID, payload: EducationUpdate, db: DbSession, current_user: CurrentAdmin):
    obj = await db.get(Education, item_id)
    if obj is None:
        raise AppError("NOT_FOUND", "Education not found", status_code=404)
    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(obj, key, value)
    await db.commit()
    await db.refresh(obj)
    return obj


@router.delete("/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_education(item_id: uuid.UUID, db: DbSession, current_user: CurrentAdmin):
    obj = await db.get(Education, item_id)
    if obj is None:
        raise AppError("NOT_FOUND", "Education not found", status_code=404)
    await db.delete(obj)
    await db.commit()
