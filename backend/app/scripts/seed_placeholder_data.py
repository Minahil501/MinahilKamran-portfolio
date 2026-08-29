"""Populates the database with clearly-labeled PLACEHOLDER content so the
site is demo-able end-to-end before real content is entered. Safe to run
multiple times (skips if data already exists). Run via:

    python -m app.scripts.seed_placeholder_data

Every string below is explicitly fake/generic — replace it via the admin
panel with real projects, bio, experience, etc. Nothing here should be
mistaken for a real credential, employer, or publication.
"""
import asyncio
from datetime import date

from sqlalchemy import select

from app.core.slugs import generate_unique_slug
from app.db.session import AsyncSessionLocal
from app.models.achievement import Achievement, AchievementCategory
from app.models.certification import Certification, CertificationCategory
from app.models.education import Education
from app.models.experience import Experience, EmploymentType
from app.models.project import Project, ProjectDomain, ProjectTier, ProjectType
from app.models.singleton import AboutProfile, SocialLink, SocialPlatform
from app.models.skill import Skill, SkillCategory
from app.models.taxonomy import ProjectCategory, Technology, TechnologyCategory
from app.models.timeline import TimelineEvent, TimelineCategory


async def seed() -> None:
    async with AsyncSessionLocal() as db:
        existing = await db.execute(select(Project).limit(1))
        if existing.scalar_one_or_none() is not None:
            print("Placeholder data already present — skipping seed.")
            return

        # About / Hero -------------------------------------------------
        about = AboutProfile(
            full_name="[Your Name]",
            headline="AI/ML Engineer & Software Developer building toward research-driven, production-grade systems.",
            short_intro="[PLACEHOLDER] Replace this in the admin panel with a 1-2 sentence value proposition covering your AI/ML focus, engineering depth, and what you're building toward.",
            bio_markdown=(
                "[PLACEHOLDER BIO] This is where your real story goes — how you got into Computer Science, "
                "what pulled you toward AI/ML and research, the projects and roles that shaped your direction, "
                "and where you're headed next. Replace this from /admin/about."
            ),
            career_direction="AI/ML Engineering · Research · Software Development",
            location="[City, Country]",
        )
        db.add(about)

        # Social links ----------------------------------------------------
        db.add_all(
            [
                SocialLink(platform=SocialPlatform.GITHUB, url="https://github.com/your-username", label="GitHub", display_order=0),
                SocialLink(platform=SocialPlatform.LINKEDIN, url="https://linkedin.com/in/your-profile", label="LinkedIn", display_order=1),
            ]
        )

        # Taxonomy ----------------------------------------------------------
        tech_names = [
            ("Python", TechnologyCategory.PROGRAMMING),
            ("PyTorch", TechnologyCategory.AI_ML),
            ("TensorFlow", TechnologyCategory.AI_ML),
            ("LangChain", TechnologyCategory.GENAI),
            ("FAISS", TechnologyCategory.GENAI),
            ("Hugging Face", TechnologyCategory.GENAI),
            ("React", TechnologyCategory.DEV),
            ("FastAPI", TechnologyCategory.DEV),
            ("PostgreSQL", TechnologyCategory.DATA),
            ("AWS", TechnologyCategory.CLOUD),
        ]
        technologies = {}
        for name, category in tech_names:
            tech = Technology(name=name, slug=await generate_unique_slug(db, Technology, name), category=category)
            db.add(tech)
            technologies[name] = tech
        await db.flush()

        category = ProjectCategory(name="AI/ML", slug=await generate_unique_slug(db, ProjectCategory, "AI/ML"))
        db.add(category)
        await db.flush()

        # Skills --------------------------------------------------------
        for name, cat in [("Python", SkillCategory.LANGUAGES), ("PyTorch", SkillCategory.DATA_AI_ML), ("LangChain", SkillCategory.DATA_AI_ML), ("React", SkillCategory.FRONTEND), ("AWS", SkillCategory.DEPLOYMENT_TOOLS)]:
            db.add(Skill(name=name, slug=await generate_unique_slug(db, Skill, name), category=cat, is_featured=True))

        # Featured project (placeholder) ---------------------------------
        project = Project(
            slug=await generate_unique_slug(db, Project, "Sample AI Project"),
            name="[Sample] AI Project Name",
            tagline="[PLACEHOLDER] One-line description of what this project does and why it matters.",
            description_markdown="[PLACEHOLDER] Full project write-up goes here — replace via /admin/projects.",
            domain=ProjectDomain.AI_ML,
            project_type=ProjectType.PROFESSIONAL,
            category_id=category.id,
            year_start=2025,
            is_domain_project=True,
            is_featured=True,
            tier=ProjectTier.FEATURED,
            is_published=True,
            technologies=[technologies["Python"], technologies["PyTorch"]],
        )
        db.add(project)

        # Experience --------------------------------------------------------
        db.add(
            Experience(
                slug=await generate_unique_slug(db, Experience, "Sample Role"),
                organization="[Sample Organization]",
                position="[Sample Position]",
                employment_type=EmploymentType.INTERNSHIP,
                start_date=date(2025, 1, 1),
                is_current=True,
                description_markdown="[PLACEHOLDER] Replace with real experience details via /admin/experiences.",
                is_published=True,
                is_featured=True,
            )
        )

        # Education -----------------------------------------------------
        db.add(
            Education(
                institution="[Your University]",
                degree="[Your Degree]",
                field_of_study="Computer Science",
                start_date=date(2022, 9, 1),
                is_published=True,
            )
        )

        # Certification ---------------------------------------------------
        db.add(
            Certification(
                slug=await generate_unique_slug(db, Certification, "Sample Certification"),
                name="[Sample Certification]",
                issuing_organization="[Issuing Organization]",
                category=CertificationCategory.CLOUD,
                is_published=True,
                is_featured=True,
            )
        )

        # Achievement -------------------------------------------------------
        db.add(
            Achievement(
                slug=await generate_unique_slug(db, Achievement, "Sample Achievement"),
                title="[Sample Achievement]",
                category=AchievementCategory.AWARD,
                is_published=True,
                is_featured=True,
            )
        )

        # Timeline ------------------------------------------------------
        db.add(
            TimelineEvent(
                title="[Sample Milestone] Started Computer Science degree",
                category=TimelineCategory.EDUCATION,
                start_date=date(2022, 9, 1),
                is_published=True,
            )
        )

        await db.commit()
        print("Seeded placeholder data. Replace it via the admin panel with your real content.")


if __name__ == "__main__":
    asyncio.run(seed())
