"""Site settings singleton. Public GET returns a deliberately narrow subset
(see schemas/settings.py) so nothing internal ever reaches the public API,
per docs/SECURITY.md#error-handling."""
from fastapi import APIRouter
from sqlalchemy import select, text

from app.api.v1.deps import CurrentAdmin, DbSession
from app.models.singleton import SiteSettings
from app.schemas.settings import SiteSettingsAdminOut, SiteSettingsPublicOut, SiteSettingsUpdate

router = APIRouter(prefix="/settings", tags=["settings"])


async def _get_or_create(db) -> SiteSettings:
    result = await db.execute(select(SiteSettings).order_by(SiteSettings.id).limit(1))
    obj = result.scalar_one_or_none()
    if obj is not None:
        return obj
    # Table was empty — take an advisory lock so concurrent requests racing
    # to create the first row can't each insert their own row.
    await db.execute(text("SELECT pg_advisory_xact_lock(hashtext('site_settings_singleton'))"))
    result = await db.execute(select(SiteSettings).order_by(SiteSettings.id).limit(1))
    obj = result.scalar_one_or_none()
    if obj is None:
        obj = SiteSettings()
        db.add(obj)
        await db.commit()
        await db.refresh(obj)
    return obj


@router.get("", response_model=SiteSettingsPublicOut)
async def get_settings_public(db: DbSession):
    return await _get_or_create(db)


@router.get("/admin", response_model=SiteSettingsAdminOut)
async def get_settings_admin(db: DbSession, current_user: CurrentAdmin):
    return await _get_or_create(db)


@router.put("", response_model=SiteSettingsAdminOut)
async def update_settings(payload: SiteSettingsUpdate, db: DbSession, current_user: CurrentAdmin):
    obj = await _get_or_create(db)
    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(obj, key, value)
    await db.commit()
    await db.refresh(obj)
    return obj
