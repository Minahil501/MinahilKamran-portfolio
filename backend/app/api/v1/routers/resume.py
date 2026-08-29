"""Resume view/download — the resume file itself is CMS-managed (via Media +
AboutProfile.resume_media_id), never hard-coded, per spec §18."""
from fastapi import APIRouter
from sqlalchemy import select

from app.api.v1.deps import CurrentAdmin, DbSession
from app.models.media import Media
from app.models.singleton import AboutProfile
from app.schemas.resume import ResumeOut, ResumeUpdate

router = APIRouter(prefix="/resume", tags=["resume"])


async def _get_profile(db) -> AboutProfile:
    result = await db.execute(select(AboutProfile).limit(1))
    obj = result.scalar_one_or_none()
    if obj is None:
        obj = AboutProfile()
        db.add(obj)
        await db.commit()
        await db.refresh(obj)
    return obj


@router.get("", response_model=ResumeOut)
async def get_resume(db: DbSession):
    profile = await _get_profile(db)
    if profile.resume_media_id:
        media = await db.get(Media, profile.resume_media_id)
        if media is not None:
            # Cloudinary raw/PDF URLs work for both inline view and, with fl_attachment, download.
            download_url = media.cloudinary_url
            if "/upload/" in media.cloudinary_url and "fl_attachment" not in media.cloudinary_url:
                download_url = media.cloudinary_url.replace("/upload/", "/upload/fl_attachment/")
            return ResumeOut(media_id=media.id, view_url=media.cloudinary_url, download_url=download_url)
    if profile.resume_external_url:
        return ResumeOut(
            external_url=profile.resume_external_url,
            view_url=profile.resume_external_url,
            download_url=profile.resume_external_url,
        )
    return ResumeOut()


@router.put("", response_model=ResumeOut)
async def set_resume(payload: ResumeUpdate, db: DbSession, current_user: CurrentAdmin):
    profile = await _get_profile(db)
    if payload.media_id is not None:
        profile.resume_media_id = payload.media_id
        profile.resume_external_url = None
    elif payload.external_url is not None:
        profile.resume_external_url = payload.external_url
        profile.resume_media_id = None
    await db.commit()
    return await get_resume(db)
