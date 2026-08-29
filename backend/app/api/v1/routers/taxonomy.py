"""Technologies / Tags / Project Categories — shared filter taxonomy.

These are small, admin-manageable lookup tables (no draft/publish state, no
slug-based public detail page) so they get simple hand-written CRUD rather
than the full generic factory (which assumes slug + publish semantics).
"""
import uuid

from fastapi import APIRouter, status
from sqlalchemy import select

from app.api.v1.deps import CurrentAdmin, DbSession
from app.core.exceptions import AppError
from app.core.slugs import generate_unique_slug
from app.models.taxonomy import ProjectCategory, Tag, Technology
from app.schemas.taxonomy import (
    ProjectCategoryCreate,
    ProjectCategoryOut,
    ProjectCategoryUpdate,
    TagCreate,
    TagOut,
    TagUpdate,
    TechnologyCreate,
    TechnologyOut,
    TechnologyUpdate,
)

router = APIRouter(tags=["taxonomy"])


def _simple_crud(prefix: str, model, create_schema, update_schema, out_schema, name_field: str = "name"):
    sub = APIRouter(prefix=prefix)

    @sub.get("", response_model=list[out_schema])
    async def list_all(db: DbSession):
        result = await db.execute(select(model).order_by(getattr(model, name_field)))
        return list(result.scalars().all())

    @sub.post("", response_model=out_schema, status_code=status.HTTP_201_CREATED)
    async def create(payload: create_schema, db: DbSession, current_user: CurrentAdmin):
        data = payload.model_dump(exclude_unset=True)
        if not data.get("slug"):
            data["slug"] = await generate_unique_slug(db, model, data.get(name_field, "item"))
        obj = model(**data)
        db.add(obj)
        await db.commit()
        await db.refresh(obj)
        return obj

    @sub.put("/{item_id}", response_model=out_schema)
    async def update(item_id: uuid.UUID, payload: update_schema, db: DbSession, current_user: CurrentAdmin):
        obj = await db.get(model, item_id)
        if obj is None:
            raise AppError("NOT_FOUND", f"{model.__name__} not found", status_code=404)
        for key, value in payload.model_dump(exclude_unset=True).items():
            setattr(obj, key, value)
        await db.commit()
        await db.refresh(obj)
        return obj

    @sub.delete("/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
    async def delete(item_id: uuid.UUID, db: DbSession, current_user: CurrentAdmin):
        obj = await db.get(model, item_id)
        if obj is None:
            raise AppError("NOT_FOUND", f"{model.__name__} not found", status_code=404)
        await db.delete(obj)
        await db.commit()

    return sub


router.include_router(
    _simple_crud("/technologies", Technology, TechnologyCreate, TechnologyUpdate, TechnologyOut)
)
router.include_router(_simple_crud("/tags", Tag, TagCreate, TagUpdate, TagOut))
router.include_router(
    _simple_crud(
        "/project-categories", ProjectCategory, ProjectCategoryCreate, ProjectCategoryUpdate, ProjectCategoryOut
    )
)
