"""Keeps content_embeddings in sync with the real source tables (projects,
skills, experiences). Called from those routers' create/update/delete
endpoints via FastAPI BackgroundTasks — see docs/API.md — so admin saves
don't wait on the embedding round-trip.

Each function opens its own AsyncSession rather than reusing the request's,
since background tasks run after the response is sent, by which point a
request-scoped session may already be closed.
"""
import logging
import uuid

from sqlalchemy import delete, select

from app.db.session import AsyncSessionLocal
from app.models.certification import Certification
from app.models.experience import Experience
from app.models.project import Project
from app.models.skill import Skill
from app.rag.chunking import (
    build_certification_meta,
    build_certification_text,
    build_experience_meta,
    build_experience_text,
    build_project_meta,
    build_project_text,
    build_skill_meta,
    build_skill_text,
)
from app.rag.clients import embed_text
from app.rag.models import ContentEmbedding, SourceType

logger = logging.getLogger(__name__)


async def _upsert(source_type: str, source_id: uuid.UUID, content: str, meta: dict) -> None:
    if not content.strip():
        return
    try:
        embedding = await embed_text(content)
    except Exception:
        # Best-effort — a flaky embedding call should never break the admin
        # save that triggered it (this always runs in a background task).
        logger.exception("Failed to embed %s %s", source_type, source_id)
        return

    async with AsyncSessionLocal() as db:
        result = await db.execute(
            select(ContentEmbedding).where(
                ContentEmbedding.source_type == source_type, ContentEmbedding.source_id == source_id
            )
        )
        row = result.scalar_one_or_none()
        if row is None:
            db.add(ContentEmbedding(source_type=source_type, source_id=source_id, content=content, embedding=embedding, meta=meta))
        else:
            row.content = content
            row.embedding = embedding
            row.meta = meta
        await db.commit()


async def sync_project_embedding(project_id: uuid.UUID) -> None:
    async with AsyncSessionLocal() as db:
        project = await db.get(Project, project_id)
        if project is None:
            return
        content = build_project_text(project)
        meta = build_project_meta(project)
    await _upsert(SourceType.PROJECT, project_id, content, meta)


async def sync_skill_embedding(skill_id: uuid.UUID) -> None:
    async with AsyncSessionLocal() as db:
        skill = await db.get(Skill, skill_id)
        if skill is None:
            return
        content = build_skill_text(skill)
        meta = build_skill_meta(skill)
    await _upsert(SourceType.SKILL, skill_id, content, meta)


async def sync_experience_embedding(experience_id: uuid.UUID) -> None:
    async with AsyncSessionLocal() as db:
        experience = await db.get(Experience, experience_id)
        if experience is None:
            return
        content = build_experience_text(experience)
        meta = build_experience_meta(experience)
    await _upsert(SourceType.EXPERIENCE, experience_id, content, meta)


async def sync_certification_embedding(certification_id: uuid.UUID) -> None:
    async with AsyncSessionLocal() as db:
        certification = await db.get(Certification, certification_id)
        if certification is None:
            return
        content = build_certification_text(certification)
        meta = build_certification_meta(certification)
    await _upsert(SourceType.CERTIFICATION, certification_id, content, meta)


async def delete_embedding(source_type: str, source_id: uuid.UUID) -> None:
    async with AsyncSessionLocal() as db:
        await db.execute(
            delete(ContentEmbedding).where(
                ContentEmbedding.source_type == source_type, ContentEmbedding.source_id == source_id
            )
        )
        await db.commit()
