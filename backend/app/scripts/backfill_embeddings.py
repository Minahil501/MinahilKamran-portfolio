"""One-time backfill for the RAG embedding table. Run via:
  python -m app.scripts.backfill_embeddings

The auto-sync hooks (app/api/v1/factory.py's on_change/on_delete, wired in
projects.py/skills.py/experiences.py) only cover *future* create/update/
delete calls through the admin API. This script embeds everything that
already exists, so Resume Tailor has something to search from day one.
Safe to re-run any time — sync_*_embedding upserts by (source_type, source_id).
"""
import asyncio

from sqlalchemy import select

from app.db.session import AsyncSessionLocal
from app.models.certification import Certification
from app.models.experience import Experience
from app.models.project import Project
from app.models.skill import Skill
from app.rag.embedding_service import (
    sync_certification_embedding,
    sync_experience_embedding,
    sync_project_embedding,
    sync_skill_embedding,
)


async def main() -> None:
    async with AsyncSessionLocal() as db:
        project_ids = (await db.execute(select(Project.id))).scalars().all()
        skill_ids = (await db.execute(select(Skill.id))).scalars().all()
        experience_ids = (await db.execute(select(Experience.id))).scalars().all()
        certification_ids = (await db.execute(select(Certification.id))).scalars().all()

    print(
        f"Embedding {len(project_ids)} projects, {len(skill_ids)} skills, "
        f"{len(experience_ids)} experiences, {len(certification_ids)} certifications..."
    )

    for pid in project_ids:
        await sync_project_embedding(pid)
    for sid in skill_ids:
        await sync_skill_embedding(sid)
    for eid in experience_ids:
        await sync_experience_embedding(eid)
    for cid in certification_ids:
        await sync_certification_embedding(cid)

    print("Backfill complete.")


if __name__ == "__main__":
    asyncio.run(main())
