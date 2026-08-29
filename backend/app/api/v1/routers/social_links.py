"""Social links (LinkedIn/GitHub/etc.) — fully admin-manageable, never
hard-coded in the frontend. See docs/DATABASE.md#social_links."""
import uuid

from fastapi import APIRouter, status
from sqlalchemy import select

from app.api.v1.deps import CurrentAdmin, DbSession
from app.core.exceptions import AppError
from app.models.singleton import SocialLink
from app.schemas.social_link import SocialLinkCreate, SocialLinkOut, SocialLinkUpdate

router = APIRouter(prefix="/social-links", tags=["social-links"])


@router.get("", response_model=list[SocialLinkOut])
async def list_social_links(db: DbSession, include_hidden: bool = False):
    stmt = select(SocialLink).order_by(SocialLink.display_order)
    if not include_hidden:
        stmt = stmt.where(SocialLink.is_visible.is_(True))
    result = await db.execute(stmt)
    return list(result.scalars().all())


@router.post("", response_model=SocialLinkOut, status_code=status.HTTP_201_CREATED)
async def create_social_link(payload: SocialLinkCreate, db: DbSession, current_user: CurrentAdmin):
    obj = SocialLink(**payload.model_dump())
    db.add(obj)
    await db.commit()
    await db.refresh(obj)
    return obj


@router.put("/{item_id}", response_model=SocialLinkOut)
async def update_social_link(item_id: uuid.UUID, payload: SocialLinkUpdate, db: DbSession, current_user: CurrentAdmin):
    obj = await db.get(SocialLink, item_id)
    if obj is None:
        raise AppError("NOT_FOUND", "Social link not found", status_code=404)
    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(obj, key, value)
    await db.commit()
    await db.refresh(obj)
    return obj


@router.delete("/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_social_link(item_id: uuid.UUID, db: DbSession, current_user: CurrentAdmin):
    obj = await db.get(SocialLink, item_id)
    if obj is None:
        raise AppError("NOT_FOUND", "Social link not found", status_code=404)
    await db.delete(obj)
    await db.commit()
