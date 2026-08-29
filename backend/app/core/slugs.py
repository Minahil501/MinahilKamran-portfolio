"""Slug generation + uniqueness helper shared by every sluggable resource."""
import uuid

from slugify import slugify
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession


async def generate_unique_slug(
    db: AsyncSession,
    model,
    source_text: str,
    *,
    exclude_id: uuid.UUID | None = None,
) -> str:
    base = slugify(source_text)[:180] or "item"
    slug = base
    suffix = 2
    while True:
        stmt = select(model.id).where(model.slug == slug)
        if exclude_id is not None:
            stmt = stmt.where(model.id != exclude_id)
        result = await db.execute(stmt)
        if result.scalar_one_or_none() is None:
            return slug
        slug = f"{base}-{suffix}"
        suffix += 1
