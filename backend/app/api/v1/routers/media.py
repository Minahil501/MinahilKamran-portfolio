"""Media library — signed Cloudinary uploads + asset registry. Every upload
flow is: browser requests a signature here -> uploads directly to Cloudinary
-> browser posts the resulting URL/metadata back here to persist a Media row.
See docs/ARCHITECTURE.md and docs/ADMIN_CMS.md#media-library."""
import uuid

from fastapi import APIRouter, Query, status
from sqlalchemy import select

from app.api.v1.deps import CurrentAdmin, DbSession
from app.core.exceptions import AppError
from app.models.media import Media
from app.schemas.common import PaginatedResponse
from app.schemas.media import (
    MediaCreate,
    MediaDetailOut,
    SignUploadRequest,
    SignUploadResponse,
)
from app.services.media_service import destroy_asset, sign_upload

router = APIRouter(prefix="/media", tags=["media"])


@router.post("/sign-upload", response_model=SignUploadResponse)
async def request_signed_upload(payload: SignUploadRequest, current_user: CurrentAdmin):
    return sign_upload(folder=payload.folder)


@router.post("", response_model=MediaDetailOut, status_code=status.HTTP_201_CREATED)
async def create_media(payload: MediaCreate, db: DbSession, current_user: CurrentAdmin):
    obj = Media(**payload.model_dump(), uploaded_by_admin_id=current_user.id)
    db.add(obj)
    await db.commit()
    await db.refresh(obj)
    return obj


@router.get("", response_model=PaginatedResponse[MediaDetailOut])
async def list_media(
    db: DbSession,
    current_user: CurrentAdmin,
    resource_type: str | None = None,
    associated_entity_type: str | None = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(40, ge=1, le=200),
):
    stmt = select(Media).order_by(Media.created_at.desc())
    if resource_type:
        stmt = stmt.where(Media.resource_type == resource_type)
    if associated_entity_type:
        stmt = stmt.where(Media.associated_entity_type == associated_entity_type)

    all_rows = (await db.execute(stmt)).scalars().all()
    total = len(all_rows)
    start = (page - 1) * page_size
    items = list(all_rows[start : start + page_size])
    pages = max(1, -(-total // page_size))
    return {"items": items, "total": total, "page": page, "page_size": page_size, "pages": pages}


@router.delete("/{media_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_media(media_id: uuid.UUID, db: DbSession, current_user: CurrentAdmin):
    obj = await db.get(Media, media_id)
    if obj is None:
        raise AppError("NOT_FOUND", "Media not found", status_code=404)
    try:
        destroy_asset(obj.cloudinary_public_id, resource_type=obj.resource_type)
    except Exception:
        # Cloudinary-side failure shouldn't block removing the local record;
        # logged server-side for manual cleanup if needed.
        pass
    await db.delete(obj)
    await db.commit()
