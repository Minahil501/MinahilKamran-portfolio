"""About / Hero singleton. Drives Hero + About sections — see docs/DATABASE.md#about_profile-singleton.
Frontend never hard-codes bio/headline copy; it's all fetched from here."""
from fastapi import APIRouter
from sqlalchemy import select, text

from app.api.v1.deps import CurrentAdmin, DbSession
from app.models.media import Media
from app.models.singleton import AboutProfile
from app.schemas.about import AboutProfileOut, AboutProfileUpdate

router = APIRouter(prefix="/about", tags=["about"])


async def _get_or_create_singleton(db) -> AboutProfile:
    result = await db.execute(select(AboutProfile).order_by(AboutProfile.id).limit(1))
    obj = result.scalar_one_or_none()
    if obj is not None:
        return obj
    # Table was empty — take an advisory lock so concurrent requests racing
    # to create the first row (e.g. multiple components fetching this on
    # first page load) can't each insert their own row.
    await db.execute(text("SELECT pg_advisory_xact_lock(hashtext('about_profile_singleton'))"))
    result = await db.execute(select(AboutProfile).order_by(AboutProfile.id).limit(1))
    obj = result.scalar_one_or_none()
    if obj is None:
        obj = AboutProfile()
        db.add(obj)
        await db.commit()
        await db.refresh(obj)
    return obj


async def _to_out(db, obj: AboutProfile) -> AboutProfileOut:
    profile_image = None
    if obj.profile_image_media_id:
        profile_image = await db.get(Media, obj.profile_image_media_id)
    return AboutProfileOut(
        full_name=obj.full_name,
        headline=obj.headline,
        short_intro=obj.short_intro,
        bio_markdown=obj.bio_markdown,
        profile_image=profile_image,
        location=obj.location,
        years_experience_override=obj.years_experience_override,
        career_direction=obj.career_direction,
        meta_title=obj.meta_title,
        meta_description=obj.meta_description,
        updated_at=obj.updated_at,
    )


@router.get("", response_model=AboutProfileOut)
async def get_about(db: DbSession):
    obj = await _get_or_create_singleton(db)
    return await _to_out(db, obj)


@router.put("", response_model=AboutProfileOut)
async def update_about(payload: AboutProfileUpdate, db: DbSession, current_user: CurrentAdmin):
    obj = await _get_or_create_singleton(db)
    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(obj, key, value)
    await db.commit()
    await db.refresh(obj)
    return await _to_out(db, obj)
