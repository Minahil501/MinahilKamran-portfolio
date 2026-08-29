"""Skills has no is_published/slug/detail-page concept (see docs/DATABASE.md) —
it's a small curated list rendered in full on the Skills section, so it gets a
lightweight hand-written router rather than the generic factory."""
import uuid

from fastapi import APIRouter, BackgroundTasks, status
from sqlalchemy import select

from app.api.v1.deps import CurrentAdmin, DbSession
from app.core.exceptions import AppError
from app.core.slugs import generate_unique_slug
from app.models.project import Project
from app.models.skill import Skill
from app.rag.embedding_service import delete_embedding, sync_skill_embedding
from app.rag.models import SourceType
from app.schemas.skill import SkillCreate, SkillOut, SkillUpdate

router = APIRouter(prefix="/skills", tags=["skills"])


@router.get("", response_model=list[SkillOut])
async def list_skills(db: DbSession, category: str | None = None, featured_only: bool = False):
    stmt = select(Skill).order_by(Skill.category, Skill.display_order)
    if category:
        stmt = stmt.where(Skill.category == category)
    if featured_only:
        stmt = stmt.where(Skill.is_featured.is_(True))
    result = await db.execute(stmt)
    return list(result.scalars().unique().all())


@router.get("/id/{item_id}", response_model=SkillOut)
async def get_skill(item_id: uuid.UUID, db: DbSession, current_user: CurrentAdmin):
    obj = await db.get(Skill, item_id)
    if obj is None:
        raise AppError("NOT_FOUND", "Skill not found", status_code=404)
    return obj


@router.post("", response_model=SkillOut, status_code=status.HTTP_201_CREATED)
async def create_skill(payload: SkillCreate, db: DbSession, current_user: CurrentAdmin, background_tasks: BackgroundTasks):
    data = payload.model_dump(exclude={"project_ids"})
    if not data.get("slug"):
        data["slug"] = await generate_unique_slug(db, Skill, data["name"])
    obj = Skill(**data)
    if payload.project_ids:
        result = await db.execute(select(Project).where(Project.id.in_(payload.project_ids)))
        obj.projects = list(result.scalars().all())
    db.add(obj)
    await db.commit()
    await db.refresh(obj)
    background_tasks.add_task(sync_skill_embedding, obj.id)
    return obj


@router.put("/{item_id}", response_model=SkillOut)
async def update_skill(
    item_id: uuid.UUID, payload: SkillUpdate, db: DbSession, current_user: CurrentAdmin, background_tasks: BackgroundTasks
):
    obj = await db.get(Skill, item_id)
    if obj is None:
        raise AppError("NOT_FOUND", "Skill not found", status_code=404)
    data = payload.model_dump(exclude_unset=True, exclude={"project_ids"})
    for key, value in data.items():
        setattr(obj, key, value)
    if payload.project_ids is not None:
        result = await db.execute(select(Project).where(Project.id.in_(payload.project_ids)))
        obj.projects = list(result.scalars().all())
    await db.commit()
    await db.refresh(obj)
    background_tasks.add_task(sync_skill_embedding, obj.id)
    return obj


@router.delete("/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_skill(item_id: uuid.UUID, db: DbSession, current_user: CurrentAdmin, background_tasks: BackgroundTasks):
    obj = await db.get(Skill, item_id)
    if obj is None:
        raise AppError("NOT_FOUND", "Skill not found", status_code=404)
    await db.delete(obj)
    await db.commit()
    background_tasks.add_task(delete_embedding, SourceType.SKILL, item_id)
