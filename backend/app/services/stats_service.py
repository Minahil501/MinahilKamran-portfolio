"""Computed homepage/dashboard stats — never hard-coded. See docs/API.md#apiv1stats-computed-not-hard-coded."""
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.achievement import Achievement, AchievementCategory
from app.models.certification import Certification
from app.models.experience import Experience
from app.models.leadership import LeadershipRole
from app.models.project import Project
from app.models.publication import Publication


async def _count(db: AsyncSession, model, *, published_only: bool = True, **filters) -> int:
    stmt = select(func.count()).select_from(model)
    if published_only and hasattr(model, "is_published"):
        stmt = stmt.where(model.is_published.is_(True))
    for key, value in filters.items():
        stmt = stmt.where(getattr(model, key) == value)
    return (await db.execute(stmt)).scalar_one()


async def compute_public_stats(db: AsyncSession) -> dict:
    """Only returns a field when there is real data behind it — no fabricated
    defaults, per the explicit "do not fabricate" instruction in the brief."""
    stats: dict = {
        "projects_count": await _count(db, Project),
        "domain_projects_count": await _count(db, Project, is_domain_project=True),
        "publications_count": await _count(db, Publication),
        "certifications_count": await _count(db, Certification),
        "experiences_count": await _count(db, Experience),
        "leadership_roles_count": await _count(db, LeadershipRole),
    }

    mentoring_count = await _count(
        db, Achievement, category=AchievementCategory.MENTORING_MILESTONE.value
    )
    if mentoring_count:
        stats["mentoring_milestones_count"] = mentoring_count

    return stats


async def compute_admin_stats(db: AsyncSession) -> dict:
    """Includes unpublished counts too, for the admin dashboard overview."""
    return {
        "projects_total": await _count(db, Project, published_only=False),
        "projects_published": await _count(db, Project),
        "publications_total": await _count(db, Publication, published_only=False),
        "certifications_total": await _count(db, Certification, published_only=False),
        "experiences_total": await _count(db, Experience, published_only=False),
        "leadership_roles_total": await _count(db, LeadershipRole, published_only=False),
    }
