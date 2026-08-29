"""Idempotent Skills sync — run via:  python -m app.scripts.sync_skills

Upserts (by slug) the curated on-site skill list into the `skills` table
with its category/name/display_order, turns off (is_featured=False) any
existing skill not in that list, and leaves everything else about those
rows untouched. Safe to re-run; adjust TARGET_SKILLS to change what's
shown, and re-run to apply.
"""
import asyncio

from sqlalchemy import select

from app.db.session import AsyncSessionLocal
from app.models.skill import Skill, SkillCategory

# (slug, name, category, display_order) — is_featured is always set True.
# slug is the upsert key: matches an existing row (renaming/recategorizing
# it in place) or creates a new one if no row has that slug yet.
TARGET_SKILLS: list[tuple[str, str, SkillCategory, int]] = [
    # Languages
    ("python", "Python", SkillCategory.LANGUAGES, 0),
    ("c-c", "C++", SkillCategory.LANGUAGES, 1),
    ("c", "C", SkillCategory.LANGUAGES, 2),
    ("sql", "SQL", SkillCategory.LANGUAGES, 3),
    ("javascript", "JavaScript", SkillCategory.LANGUAGES, 4),
    # Frontend
    ("react", "React", SkillCategory.FRONTEND, 0),
    ("nextjs", "Next.js", SkillCategory.FRONTEND, 1),
    ("tailwind-css", "Tailwind CSS", SkillCategory.FRONTEND, 2),
    ("shadcn-ui", "shadcn/ui", SkillCategory.FRONTEND, 3),
    ("framer-motion", "Framer Motion", SkillCategory.FRONTEND, 4),
    ("streamlit", "Streamlit", SkillCategory.FRONTEND, 5),
    # Backend & DB
    ("fastapi", "FastAPI", SkillCategory.BACKEND_DB, 0),
    ("rest-api", "REST API", SkillCategory.BACKEND_DB, 1),
    ("postgresql", "PostgreSQL", SkillCategory.BACKEND_DB, 2),
    ("mysql", "MySQL", SkillCategory.BACKEND_DB, 3),
    ("vector-db", "Vector DB", SkillCategory.BACKEND_DB, 4),
    # Data Science & AI/ML
    ("seaborn", "Seaborn", SkillCategory.DATA_AI_ML, 0),
    ("numpy", "NumPy", SkillCategory.DATA_AI_ML, 1),
    ("pandas", "Pandas", SkillCategory.DATA_AI_ML, 2),
    ("scikit-learn", "Scikit-learn", SkillCategory.DATA_AI_ML, 3),
    ("tensorflow", "TensorFlow", SkillCategory.DATA_AI_ML, 4),
    ("pytorch", "PyTorch", SkillCategory.DATA_AI_ML, 5),
    ("faiss-rag-systems", "RAG / LLM", SkillCategory.DATA_AI_ML, 6),
    ("langchain", "LangChain", SkillCategory.DATA_AI_ML, 7),
    ("hugging-face", "Hugging Face", SkillCategory.DATA_AI_ML, 8),
    ("shap", "SHAP", SkillCategory.DATA_AI_ML, 9),
    # Deployment & Tools
    ("git-github", "Git / GitHub", SkillCategory.DEPLOYMENT_TOOLS, 0),
    ("knime", "KNIME", SkillCategory.DEPLOYMENT_TOOLS, 1),
    ("power-bi", "Power BI", SkillCategory.DEPLOYMENT_TOOLS, 2),
    ("google-cloud", "GCP", SkillCategory.DEPLOYMENT_TOOLS, 3),
    ("aws", "AWS", SkillCategory.DEPLOYMENT_TOOLS, 4),
    ("vercel", "Vercel", SkillCategory.DEPLOYMENT_TOOLS, 5),
    ("figma", "Figma", SkillCategory.DEPLOYMENT_TOOLS, 6),
]


async def main() -> None:
    target_slugs = {slug for slug, *_ in TARGET_SKILLS}

    async with AsyncSessionLocal() as db:
        existing = {s.slug: s for s in (await db.execute(select(Skill))).scalars().all()}

        created, updated = 0, 0
        for slug, name, category, display_order in TARGET_SKILLS:
            skill = existing.get(slug)
            if skill is None:
                db.add(Skill(slug=slug, name=name, category=category, display_order=display_order, is_featured=True))
                created += 1
            else:
                skill.name = name
                skill.category = category
                skill.display_order = display_order
                skill.is_featured = True
                updated += 1

        turned_off = 0
        for slug, skill in existing.items():
            if slug not in target_slugs and skill.is_featured:
                skill.is_featured = False
                turned_off += 1

        await db.commit()
        print(f"Skills synced: {created} created, {updated} updated, {turned_off} turned off.")


if __name__ == "__main__":
    asyncio.run(main())
