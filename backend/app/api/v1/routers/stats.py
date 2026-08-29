from fastapi import APIRouter

from app.api.v1.deps import CurrentAdmin, DbSession
from app.services.stats_service import compute_admin_stats, compute_public_stats

router = APIRouter(prefix="/stats", tags=["stats"])


@router.get("")
async def get_public_stats(db: DbSession):
    return await compute_public_stats(db)


@router.get("/admin")
async def get_admin_stats(db: DbSession, current_user: CurrentAdmin):
    return await compute_admin_stats(db)
